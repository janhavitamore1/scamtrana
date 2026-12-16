// helplineController.js
const pool = require('./db');

// -----------------------------------------------------
// GET /api/helpline/scam-types
// Sends the list of scam types for the questionnaire dropdown
// -----------------------------------------------------
async function getScamTypes(req, res) {
    try {
        const [rows] = await pool.query(
            'SELECT scam_type_id, scam_name, scam_description FROM scam_types ORDER BY scam_type_id'
        );
        res.json({ success: true, data: rows });
    } catch (err) {
        console.error('getScamTypes error:', err);
        res.status(500).json({ success: false, message: 'Could not load scam types' });
    }
}

// -----------------------------------------------------
// POST /api/helpline/submit
// Body: { user_id (optional), scam_type_id, additional_details,
//         money_lost (bool), amount_lost (number, optional) }
// Saves the response and returns the recommended helpline(s)
// -----------------------------------------------------
async function submitQuestionnaire(req, res) {
    const { user_id, scam_type_id, additional_details, money_lost, amount_lost } = req.body;

    if (!scam_type_id) {
        return res.status(400).json({ success: false, message: 'scam_type_id is required' });
    }

    try {
        // 1. Find recommended helplines for this scam type, ordered by priority
        const [helplineRows] = await pool.query(
            `SELECT h.helpline_id, h.helpline_name, h.category, h.phone_number,
                    h.website, h.description
             FROM scam_helpline_map m
             JOIN helplines h ON h.helpline_id = m.helpline_id
             WHERE m.scam_type_id = ? AND h.is_active = 1
             ORDER BY m.priority ASC`,
            [scam_type_id]
        );

        if (helplineRows.length === 0) {
            // Fallback: always recommend the national helpline
            const [fallback] = await pool.query(
                `SELECT helpline_id, helpline_name, category, phone_number, website, description
                 FROM helplines WHERE helpline_name = 'National Cyber Crime Helpline' LIMIT 1`
            );
            helplineRows.push(...fallback);
        }

        const recommendedIds = helplineRows.map(h => h.helpline_id).join(',');

        // 2. Log the submission (useful for your dashboard/analytics later)
        await pool.query(
            `INSERT INTO helpline_queries
                (user_id, scam_type_id, additional_details, money_lost, amount_lost, recommended_helpline_ids)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
                user_id || null,
                scam_type_id,
                additional_details || null,
                money_lost ? 1 : 0,
                amount_lost || null,
                recommendedIds
            ]
        );

        // 3. Respond with urgency note if money was lost
        res.json({
            success: true,
            urgent: !!money_lost,
            message: money_lost
                ? 'Call 1930 immediately — quick reporting improves the chance of freezing the transaction.'
                : 'Here are the helplines recommended for your case.',
            recommended_helplines: helplineRows
        });
    } catch (err) {
        console.error('submitQuestionnaire error:', err);
        res.status(500).json({ success: false, message: 'Could not process your submission' });
    }
}

// -----------------------------------------------------
// GET /api/helpline/resources
// Full static directory for the footer section (cybercrime + bank + general)
// Optional query param: ?category=bank | cybercrime | general | women_child | financial_fraud
// -----------------------------------------------------
async function getResources(req, res) {
    const { category } = req.query;
    try {
        let query = 'SELECT helpline_id, helpline_name, category, phone_number, website, description FROM helplines WHERE is_active = 1';
        const params = [];

        if (category) {
            query += ' AND category = ?';
            params.push(category);
        }
        query += ' ORDER BY category, helpline_name';

        const [rows] = await pool.query(query, params);

        // Group by category for easy rendering in the footer
        const grouped = rows.reduce((acc, row) => {
            acc[row.category] = acc[row.category] || [];
            acc[row.category].push(row);
            return acc;
        }, {});

        res.json({ success: true, data: grouped });
    } catch (err) {
        console.error('getResources error:', err);
        res.status(500).json({ success: false, message: 'Could not load resources' });
    }
}

// -----------------------------------------------------
// GET /api/helpline/history/:user_id
// Optional: lets a logged-in user see their past submissions
// -----------------------------------------------------
async function getUserHistory(req, res) {
    const { user_id } = req.params;
    try {
        const [rows] = await pool.query(
            `SELECT q.query_id, s.scam_name, q.additional_details, q.money_lost,
                    q.amount_lost, q.recommended_helpline_ids, q.created_at
             FROM helpline_queries q
             JOIN scam_types s ON s.scam_type_id = q.scam_type_id
             WHERE q.user_id = ?
             ORDER BY q.created_at DESC`,
            [user_id]
        );
        res.json({ success: true, data: rows });
    } catch (err) {
        console.error('getUserHistory error:', err);
        res.status(500).json({ success: false, message: 'Could not load history' });
    }
}

module.exports = {
    getScamTypes,
    submitQuestionnaire,
    getResources,
    getUserHistory
};
