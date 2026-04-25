// db.js — MySQL connection pool
// All routes import this single shared pool instance.

const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host:               'localhost',
    user:               'root',
    password:           '@Dishant123',
    database:           'dbmscp',
    port:               3306,
    waitForConnections: true,
    connectionLimit:    10,
    queueLimit:         0,
    // Return JS Date objects for DATE columns
    dateStrings:        false,
});

module.exports = pool;
