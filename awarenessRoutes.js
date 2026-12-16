const express = require("express");
const router = express.Router();

const pool = require("./db");

// ==========================================
// GET ALL QUIZ QUESTIONS
// ==========================================

router.get("/quiz", async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT
                id,
                sender,
                content,
                is_scam,
                explanation
            FROM quiz_items
            ORDER BY id
        `);

        res.json(rows);

    } catch (error) {
        console.error("Quiz fetch error:", error);

        res.status(500).json({
            error: "Unable to load quiz questions"
        });
    }
});


// ==========================================
// SAVE QUIZ SCORE
// ==========================================

router.post("/quiz-score", async (req, res) => {

    try {

        const { score, total } = req.body;

        const numericScore = Number(score);
        const numericTotal = Number(total);

        if (
            !Number.isInteger(numericScore) ||
            !Number.isInteger(numericTotal) ||
            numericTotal < 1 ||
            numericTotal > 50 ||
            numericScore < 0 ||
            numericScore > numericTotal
        ) {
            return res.status(400).json({
                error: "Invalid score"
            });
        }

        await pool.query(
            `INSERT INTO scores (user_id, score, total)
             VALUES (?, ?, ?)`,
            [null, numericScore, numericTotal]
        );

        res.json({
            saved: true
        });

    } catch (error) {

        console.error("Score save error:", error);

        res.status(500).json({
            error: "Unable to save score"
        });
    }
});


module.exports = router;