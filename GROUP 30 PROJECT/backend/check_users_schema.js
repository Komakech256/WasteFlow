const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config({ path: './.env' });

(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'wasteflow_db',
  });

  const [tables] = await conn.query("SHOW TABLES LIKE 'users'");
  console.log('TABLES', JSON.stringify(tables, null, 2));

  const [cols] = await conn.query('SHOW COLUMNS FROM users');
  console.log('COLUMNS', JSON.stringify(cols, null, 2));

  const [rows] = await conn.query('SELECT * FROM users LIMIT 5');
  console.log('SAMPLE', JSON.stringify(rows, null, 2));

  await conn.end();
})().catch((err) => { console.error(err); process.exit(1); });