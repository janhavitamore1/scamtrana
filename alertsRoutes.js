// alertsRoutes.js - live scam alerts from Reddit + community reports
const express = require("express");

module.exports = function (db) {
  const router = express.Router();

  // Table for reports submitted by visitors (created automatically)
  db.query(`CREATE TABLE IF NOT EXISTS scam_reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    body TEXT,
    category VARCHAR(30),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);

  const SOURCES = [
    "https://www.reddit.com/r/Scams/new.json?limit=25",
    "https://www.reddit.com/r/phishing/new.json?limit=15",
    "https://www.reddit.com/r/india/search.json?q=scam&restrict_sr=1&sort=new&limit=15",
  ];

  // Backup alerts so the page is never empty (used if Reddit is unreachable)
  const now = () => Math.floor(Date.now() / 1000);
  const SEED = [
    ["Fake 'electricity bill unpaid' SMS", "SMS says power will be cut tonight unless you call a number or click a link. The link steals UPI and card details.", "Bank & UPI"],
    ["KYC update call: 'share the OTP to keep your account'", "Caller claims to be from your bank. No bank ever asks for your OTP, PIN or CVV.", "OTP & KYC"],
    ["Work-from-home job: pay a small fee to start", "Fake recruiters ask for a registration fee, then vanish. Real employers never charge to hire you.", "Job"],
    ["'Digital arrest' video call from fake police", "Scammers pose as police or CBI on video and demand money. There is no such thing as a digital arrest.", "Impersonation"],
  ].map((a, i) => ({ id: "seed" + i, title: a[0], summary: a[1], category: a[2], severity: "HIGH", source: "ScamTrana Advisory", url: "", time: now() - i * 5400 }));

  const CATS = [
    ["Bank & UPI", /upi|bank|paytm|phonepe|gpay|card|payment|transfer|refund/i],
    ["OTP & KYC", /otp|kyc|pan|aadhaar|verification code/i],
    ["Investment", /invest|crypto|bitcoin|trading|forex|stock/i],
    ["Job", /job|recruit|hiring|work from home|internship/i],
    ["Delivery", /parcel|courier|delivery|package|customs/i],
    ["Romance", /romance|dating|catfish|girlfriend|boyfriend/i],
    ["Prize", /lottery|prize|winner|giveaway|reward/i],
    ["Impersonation", /police|cbi|arrest|officer|tech support|microsoft|amazon/i],
  ];
  const category = (t) => (CATS.find((c) => c[1].test(t)) || ["Other"])[0];
  const severity = (t) => (/otp|upi|bank|arrest|account|money|crypto|invest|password|urgent/i.test(t) ? "HIGH" : "MEDIUM");

  let cache = { at: 0, items: [] };

  async function fromReddit() {
    const lists = await Promise.all(SOURCES.map(async (u) => {
      try {
        const r = await fetch(u, { headers: { "User-Agent": "ScamTrana/1.0 (college project)" }, signal: AbortSignal.timeout(6000) });
        const j = await r.json();
        return j.data.children.map((c) => c.data).filter((p) => !p.over_18 && !p.stickied).map((p) => {
          const text = p.title + " " + (p.selftext || "");
          return { id: "r" + p.id, title: p.title.slice(0, 140), summary: (p.selftext || "").replace(/\s+/g, " ").slice(0, 220),
            category: category(text), severity: severity(text), source: "r/" + p.subreddit, url: "https://www.reddit.com" + p.permalink, time: Math.floor(p.created_utc) };
        });
      } catch (e) { return []; }
    }));
    return lists.flat();
  }

  router.get("/", async (req, res) => {
    if (Date.now() - cache.at > 10 * 60 * 1000) { // refresh every 10 minutes
      cache = { at: Date.now(), items: await fromReddit() };
    }
    db.query("SELECT * FROM scam_reports ORDER BY created_at DESC LIMIT 20", (err, rows) => {
      const community = err ? [] : rows.map((r) => ({ id: "c" + r.id, title: r.title, summary: r.body || "", category: r.category || "Other",
        severity: severity(r.title + " " + r.body), source: "Community report", url: "", time: Math.floor(new Date(r.created_at).getTime() / 1000) }));
      let items = [...community, ...cache.items];
      if (items.length < 4) items = [...items, ...SEED];
      items.sort((a, b) => b.time - a.time);
      res.json({ updated: Date.now(), alerts: items.slice(0, 40) });
    });
  });

  router.post("/report", (req, res) => {
    const title = String(req.body.title || "").trim().slice(0, 150);
    const body = String(req.body.body || "").trim().slice(0, 1000);
    const cat = String(req.body.category || "Other").slice(0, 30);
    if (title.length < 5) return res.status(400).json({ error: "Please add a short title (5+ characters)." });
    db.query("INSERT INTO scam_reports (title, body, category) VALUES (?, ?, ?)", [title, body, cat], (err) => {
      if (err) return res.status(500).json({ error: "Could not save your report." });
      res.json({ message: "Thanks! Your warning is now live." });
    });
  });

  return router;
};
