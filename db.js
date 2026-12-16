// db.js
// If your project already has a db.js / pool from Module 1, skip this file
// and just import your existing pool inside helplineController.js instead.

const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',            // your XAMPP MySQL password, if any
    database: 'scamtrana',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = pool;
