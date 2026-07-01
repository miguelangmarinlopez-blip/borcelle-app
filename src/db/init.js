require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function init() {
  const sqlPath = path.join(__dirname, 'schema.sql');
  const sql = fs.readFileSync(sqlPath, 'utf8');

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  });

  console.log('Conectado a MySQL, creando base de datos "borcelle"...');
  await connection.query(sql);
  console.log('Listo. Base de datos y datos de ejemplo creados correctamente.');
  await connection.end();
}

init().catch((err) => {
  console.error('Error inicializando la base de datos:', err.message);
  process.exit(1);
});
