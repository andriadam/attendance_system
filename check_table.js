const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkTable() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || '127.0.0.1',
      port: parseInt(process.env.DB_PORT) || 3306,
      user: process.env.DB_USERNAME || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || process.env.DB_DATABASE || 'attendance_system',
    });

    console.log('Checking attendances table structure...');
    const [rows] = await connection.execute('DESCRIBE attendances;');
    console.log('Columns in attendances table:');
    rows.forEach(row => console.log(`- ${row.Field}: ${row.Type} ${row.Null} ${row.Key} ${row.Extra || ''}`));
    
    await connection.end();
  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkTable();