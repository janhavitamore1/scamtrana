// Add these two lines to your existing server.js (Module 1 file)
// -----------------------------------------------------------------
// const helplineRoutes = require('./helplineRoutes');
// app.use('/api/helpline', helplineRoutes);
// -----------------------------------------------------------------
// That's it. Your endpoints become:
//   GET  /api/helpline/scam-types
//   POST /api/helpline/submit
//   GET  /api/helpline/resources
//   GET  /api/helpline/resources?category=bank
//   GET  /api/helpline/history/:user_id
