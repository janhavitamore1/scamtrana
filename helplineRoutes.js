// helplineRoutes.js
const express = require('express');
const router = express.Router();
const {
    getScamTypes,
    submitQuestionnaire,
    getResources,
    getUserHistory
} = require('./helplineController');

router.get('/scam-types', getScamTypes);          // dropdown data
router.post('/submit', submitQuestionnaire);       // questionnaire answer -> recommendation
router.get('/resources', getResources);            // full cybercrime + bank directory (footer)
router.get('/history/:user_id', getUserHistory);   // optional: past submissions for a user

module.exports = router;
