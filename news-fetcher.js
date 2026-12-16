/* ============================================================
   SCAMTRANA — backend: news-fetcher.js
   ------------------------------------------------------------
   Automatically pulls real scam/fraud news from live sources
   (no paid API key needed) and stores it in MySQL. Serves it via
   GET /api/news for the frontend, and re-fetches on a schedule
   so the News page updates itself with zero manual work.

   SOURCES (edit the FEEDS array to add/remove):
   - Google News RSS search for "scam OR fraud" (India-focused)
   - Google News RSS search for "cyber fraud" (India-focused)
   - FTC (US Federal Trade Commission) consumer alerts RSS
   These are free, public RSS feeds — no signup, no API key.

   SETUP:
   1) Install the two packages this needs:
        npm install rss-parser node-cron

   2) Run backend/news-migration.sql once in phpMyAdmin.

   3) In server.js, wire it in (after your db connection is set up):

        const { newsRouter, startNewsScheduler } = require('./backend/news-fetcher');
        app.use('/api', newsRouter(db));
        startNewsScheduler(db); // starts the auto-refresh job

   That's it — on server start it does an immediate fetch, then
   re-fetches every hour automatically, forever, with no manual
   step needed after this.
   ============================================================ */

const express = require("express");
const Parser = require("rss-parser");
const cron = require("node-cron");
console.log("🔥 NEWS FETCHER LOADED");

const parser = new Parser({
  timeout: 30000,
  headers: { "User-Agent": "Mozilla/5.0 (Scamtrana News Bot)" },
});

const FEEDS = [
  // Each of these uses Google News' site-specific search (site:domain.com),
  // which pulls ONLY articles published on that exact newspaper's own site —
  // no other sources mixed in. No API key needed for any of them.
  {
    name: "Times of India",
    url: "https://news.google.com/rss/search?q=site:timesofindia.indiatimes.com+(scam+OR+fraud)+when:14d&hl=en-IN&gl=IN&ceid=IN:en",
  },
  {
    name: "Hindustan Times",
    url: "https://news.google.com/rss/search?q=site:hindustantimes.com+(scam+OR+fraud)+when:14d&hl=en-IN&gl=IN&ceid=IN:en",
  },
  {
    name: "Mumbai Mirror",
    url: "https://news.google.com/rss/search?q=site:mumbaimirror.com+(scam+OR+fraud)+when:30d&hl=en-IN&gl=IN&ceid=IN:en",
  },
  {
    name: "RBI Statements",
    url: "https://news.google.com/rss/search?q=%22Reserve+Bank+of+India%22+(fraud+OR+scam+OR+advisory+OR+alert)+when:14d&hl=en-IN&gl=IN&ceid=IN:en",
  },
  {
    name: "SBI Statements",
    url: "https://news.google.com/rss/search?q=%22State+Bank+of+India%22+(fraud+OR+scam+OR+advisory+OR+alert)+when:14d&hl=en-IN&gl=IN&ceid=IN:en",
  },
];

async function fetchAndStoreNews(db) {
  for (const feed of FEEDS) {
    let parsed;
    try {
      parsed = await parser.parseURL(feed.url);
    } catch (err) {
      console.error(`[news-fetcher] Failed to fetch "${feed.name}":`, err.message);
      continue; // one bad feed shouldn't stop the others
    }

    for (const item of parsed.items || []) {
      const title = (item.title || "").slice(0, 500);
      const link = (item.link || "").slice(0, 1000);
      if (!title || !link) continue;

      const summary = (item.contentSnippet || item.content || "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 1000);

      const publishedAt = item.isoDate ? new Date(item.isoDate) : new Date();

      const sql = `
        INSERT INTO news_articles (title, link, source, summary, published_at)
        VALUES (?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          title = VALUES(title),
          summary = VALUES(summary)
      `;

      db.query(sql, [title, link, feed.name, summary, publishedAt], (err) => {
        if (err) console.error("[news-fetcher] DB insert error:", err.message);
      });
    }
  }
  console.log(`[news-fetcher] Refreshed news at ${new Date().toLocaleString()}`);
}

// Runs the fetch immediately on server start, then every hour, forever.
function startNewsScheduler(db) {
  fetchAndStoreNews(db); // immediate first run so the page isn't empty on launch
  cron.schedule("0 * * * *", () => fetchAndStoreNews(db)); // every hour, on the hour
}

function newsRouter(db) {
  const router = express.Router();

  // GET /api/news?limit=20 — latest articles, newest first
  router.get("/news", (req, res) => {
    console.log("🔥 /api/news ROUTE CALLED");
    const limit = Math.min(parseInt(req.query.limit, 10) || 20, 50);
    const sql = `
      SELECT title, link, source, summary, published_at
      FROM news_articles
      ORDER BY published_at DESC
      LIMIT ?
    `;
    db.query(sql, [limit], (err, rows) => {
      if (err) {
        console.error("[news-fetcher] DB fetch error:", err.message);
        return res.status(500).json({ error: "Database error" });
      }
      res.json(rows);
    });
  });

  return router;
}

module.exports = { newsRouter, startNewsScheduler, fetchAndStoreNews };
