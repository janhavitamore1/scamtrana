/* ============================================================
   SCAMTRANA — backend: language preference
   ------------------------------------------------------------
   HOW TO INTEGRATE:

   1) Run this SQL once in phpMyAdmin (database: scamtrana1):

      ALTER TABLE users
      ADD COLUMN language VARCHAR(5) DEFAULT 'en';

   2) In your server.js, require this file and mount the router
      AFTER your session/auth middleware is set up (it reads
      req.session.userId — adjust to match your existing login
      code, e.g. req.session.user.id):

      const languageRoutes = require('./language-preference');
      app.use('/api/user', languageRoutes(db));  // db = your mysql pool/connection

   That's it — i18n.js in the frontend already calls
   POST /api/user/language automatically whenever someone
   switches languages, and you can call GET /api/user/language
   on login to restore their saved choice.
   ============================================================ */

const express = require("express");

module.exports = function (db) {
  const router = express.Router();
  const ALLOWED_LANGUAGES = ["en", "hi", "mr"];

  // Save the logged-in user's language preference
  router.post("/language", (req, res) => {
    const { language } = req.body;

    if (!ALLOWED_LANGUAGES.includes(language)) {
      return res.status(400).json({ error: "Unsupported language" });
    }

    // Not logged in? Just acknowledge — the frontend already
    // saved the choice in localStorage, so nothing is lost.
    if (!req.session || !req.session.userId) {
      return res.status(200).json({ saved: false, reason: "not_logged_in" });
    }

    const sql = "UPDATE users SET language = ? WHERE id = ?";
    db.query(sql, [language, req.session.userId], (err) => {
      if (err) {
        console.error("Failed to save language preference:", err);
        return res.status(500).json({ error: "Database error" });
      }
      res.json({ saved: true, language });
    });
  });

  // Fetch the logged-in user's saved language (call this on login)
  router.get("/language", (req, res) => {
    if (!req.session || !req.session.userId) {
      return res.status(200).json({ language: "en" });
    }

    const sql = "SELECT language FROM users WHERE id = ?";
    db.query(sql, [req.session.userId], (err, rows) => {
      if (err) {
        console.error("Failed to fetch language preference:", err);
        return res.status(500).json({ error: "Database error" });
      }
      const lang = rows && rows[0] ? rows[0].language : "en";
      res.json({ language: lang || "en" });
    });
  });

  return router;
};
