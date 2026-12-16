// translateRoutes.js - translates any website text into Hindi / Marathi.
// Every translation is saved in MySQL, so each sentence is translated ONCE and then served from the database.
// server.js:  app.use("/api/translate", require("./translateRoutes"));
// Optional (raises the free daily limit): set TRANSLATE_EMAIL=you@example.com before starting the server.
const express = require("express");
const crypto = require("crypto");
const pool = require("./db");
const router = express.Router();

const EMAIL = process.env.TRANSLATE_EMAIL || "";
const LANGS = ["hi", "mr"];

pool.query(`CREATE TABLE IF NOT EXISTS translations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  lang VARCHAR(5) NOT NULL,
  src_hash CHAR(32) NOT NULL,
  source TEXT NOT NULL,
  translated TEXT NOT NULL,
  UNIQUE KEY uq_lang_hash (lang, src_hash))`).catch((e) => console.error("translations table:", e.message));

const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");

const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

// The free translator accepts ~500 characters at a time, so long text is split at sentence ends
function chunk(text, max = 450) {
  const sentences = text.split(/(?<=[.!?])\s+/);
  const parts = [];
  let cur = "";
  sentences.forEach((s) => {
    while (s.length > max) { parts.push(s.slice(0, max)); s = s.slice(max); }
    if ((cur + " " + s).trim().length > max) { parts.push(cur); cur = s; }
    else cur = (cur + " " + s).trim();
  });
  if (cur) parts.push(cur);
  return parts;
}

async function callTranslator(q, lang) {
  const url = "https://api.mymemory.translated.net/get?q=" + encodeURIComponent(q) +
    "&langpair=en|" + lang + (EMAIL ? "&de=" + encodeURIComponent(EMAIL) : "");
  const r = await fetch(url, { signal: AbortSignal.timeout(10000) });
  const j = await r.json();
  const out = j && j.responseData && j.responseData.translatedText;
  if (!out || Number(j.responseStatus) !== 200 || /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(out)) {
    throw new Error("translator unavailable or daily limit reached");
  }
  return decode(out);
}

async function translateOne(text, lang) {
  const out = [];
  for (const part of chunk(text)) out.push(await callTranslator(part, lang));
  return out.join(" ");
}

// POST /api/translate   body: { lang: "hi" | "mr", texts: ["...", "..."] }
router.post("/", async (req, res) => {
  const { lang, texts } = req.body || {};
  if (!LANGS.includes(lang) || !Array.isArray(texts) || texts.length === 0 || texts.length > 60) {
    return res.status(400).json({ error: "Bad request" });
  }
  try {
    const clean = texts.map((t) => String(t).slice(0, 2000));
    const hashes = clean.map(md5);
    const [rows] = await pool.query("SELECT src_hash, translated FROM translations WHERE lang = ? AND src_hash IN (?)", [lang, hashes]);
    const found = new Map(rows.map((r) => [r.src_hash, r.translated]));

    const result = new Array(clean.length).fill(null);
    const misses = [];
    clean.forEach((t, i) => (found.has(hashes[i]) ? (result[i] = found.get(hashes[i])) : misses.push(i)));

    for (let k = 0; k < misses.length; k += 4) {   // 4 at a time, to be gentle on the free service
      await Promise.all(misses.slice(k, k + 4).map(async (i) => {
        try {
          const tr = await translateOne(clean[i], lang);
          result[i] = tr;
          await pool.query("INSERT IGNORE INTO translations (lang, src_hash, source, translated) VALUES (?, ?, ?, ?)", [lang, hashes[i], clean[i], tr]);
        } catch (e) { result[i] = null; } // stays English if it fails
      }));
    }
    res.json({ translations: result });
  } catch (err) {
    console.error("translate error:", err);
    res.status(500).json({ error: "Translation failed" });
  }
});

module.exports = router;
