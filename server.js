// ============================================
// SCAMTRANA - MODULE 1: USER & LOGIN BACKEND
// ============================================
// Run with: node server.js
// Requires: npm install express mysql2 bcrypt cors

const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcrypt');
const cors = require('cors');
const helplineRoutes = require('./helplineRoutes');
const awarenessRoutes = require("./awarenessRoutes");
const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/translate", require("./translateRoutes"));
app.use("/api/stats", require("./statsRoutes"));
app.use(require("./scamCheckRoute")); 
const path = require('path');
app.use(express.static(path.join(__dirname, '../frontend of mini project')));
// ---------- DATABASE CONNECTION ----------
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',        // default XAMPP password is empty
  database: 'scamtrana'
});

db.connect((err) => {
  if (err) {
    console.log('❌ Database connection failed:', err.message);
    return;
  }
  console.log('✅ Connected to MySQL database!');
});
const { newsRouter, startNewsScheduler } = require('./news-fetcher');
app.use('/api', newsRouter(db));
startNewsScheduler(db);
// ---------- HELPLINE ROUTES ----------
app.use('/api/helpline', helplineRoutes);
// ---------- awareness route ---------- 
app.use("/api/awareness", awarenessRoutes);
//----------- Alert Route ---------------
app.use("/api/alerts", require("./alertsRoutes")(db));
// ---------- SIGNUP ROUTE ----------
app.post('/signup', async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const sql = 'INSERT INTO users (name, email, password) VALUES (?, ?, ?)';

    db.query(sql, [name, email, hashedPassword], (err, result) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(400).json({ error: 'Email already registered' });
        }
        return res.status(500).json({ error: 'Something went wrong. Try again.' });
      }
      res.json({ message: 'Signup successful!', userId: result.insertId });
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error during signup' });
  }
});

// ---------- LOGIN ROUTE ----------
app.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const sql = 'SELECT * FROM users WHERE email = ?';
  db.query(sql, [email], async (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Server error during login' });
    }
    if (results.length === 0) {
      return res.status(400).json({ error: 'No account found with that email' });
    }

    const user = results[0];
    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(400).json({ error: 'Incorrect password' });
    }

    res.json({
      message: 'Login successful!',
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  });
});

// ---------- GET ALL USERS (for testing / admin use later) ----------
app.get('/users', (req, res) => {
  db.query('SELECT id, name, email, role, created_at FROM users', (err, results) => {
    if (err) return res.status(500).json({ error: 'Could not fetch users' });
    res.json(results);
  });
});

// ---------- START SERVER ----------
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
