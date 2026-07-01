const mysql = require('mysql2/promise');

// Pool de conexiones a MySQL. Se usa mysql2 directamente desde Node,
// sin pasar por phpMyAdmin (phpMyAdmin es solo una interfaz web opcional
// para MIRAR la base de datos, pero el servidor le habla a MySQL directo).
const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'borcelle',
  waitForConnections: true,
  connectionLimit: 10,
});

async function checkConnection() {
  try {
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();
    return true;
  } catch (err) {
    return false;
  }
}

module.exports = { pool, checkConnection };
