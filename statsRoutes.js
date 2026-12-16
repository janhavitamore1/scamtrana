// statsRoutes.js - numbers for the Scam Trends dashboard
// In server.js add:  app.use("/api/stats", require("./statsRoutes"));
const express = require("express");
const pool = require("./db");
const router = express.Router();

router.get("/", async (req, res) => {
  try {
    // Scam types people reported through the helpline questionnaire
    const [byType] = await pool.query(
      `SELECT s.scam_name AS label, COUNT(*) AS total
       FROM helpline_queries q
       JOIN scam_types s ON s.scam_type_id = q.scam_type_id
       GROUP BY s.scam_type_id, s.scam_name
       ORDER BY total DESC LIMIT 8`);

    // Community reports grouped by category
    const [byCategory] = await pool.query(
      `SELECT COALESCE(category, 'Other') AS label, COUNT(*) AS total
       FROM scam_reports GROUP BY label ORDER BY total DESC`);

    const [[totals]] = await pool.query(
      `SELECT (SELECT COUNT(*) FROM helpline_queries) AS victims,
              (SELECT COUNT(*) FROM scam_reports) AS reports,
              (SELECT COALESCE(SUM(amount_lost), 0) FROM helpline_queries WHERE money_lost = 1) AS lost`);

    res.json({ byType, byCategory, totals });
  } catch (err) {
    console.error("stats error:", err);
    res.status(500).json({ error: "Could not load statistics" });
  }
});

module.exports = router;
