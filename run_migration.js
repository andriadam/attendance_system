const mysql = require('mysql2/promise');

// Load environment variables
require('dotenv').config();

async function runMigration() {
  try {
    console.log('Connecting to database...');

    // Create connection using the same config as the app
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || '127.0.0.1',
      port: parseInt(process.env.DB_PORT) || 3306,
      user: process.env.DB_USERNAME || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || process.env.DB_DATABASE || 'attendance_system',
    });

    console.log('Connected to database');

    // Migration SQL
    const migrationSQL = `
      -- Add new columns for separate check-out data
      ALTER TABLE attendances
      ADD COLUMN check_out_photo_url VARCHAR(255) AFTER photo_url,
      ADD COLUMN check_in_notes TEXT AFTER notes,
      ADD COLUMN check_out_notes TEXT AFTER check_in_notes;

      -- Migrate existing notes to check_in_notes (optional)
      UPDATE attendances
      SET check_in_notes = notes
      WHERE notes IS NOT NULL AND check_out_time IS NULL;

      -- Verification query
      SELECT
        id,
        date,
        photo_url as check_in_photo,
        check_out_photo_url as checkout_photo,
        check_in_notes,
        check_out_notes
      FROM attendances
      ORDER BY id DESC
      LIMIT 10;
    `;

    console.log('Running migration...');

    // Split and execute each statement separately
    const statements = migrationSQL.split(';').filter(stmt => stmt.trim() !== '');

    for (const statement of statements) {
      if (statement.trim()) {
        console.log(`Executing: ${statement.substring(0, 100)}...`);
        await connection.execute(statement.trim());
      }
    }

    console.log('Migration completed successfully!');

    // Close connection
    await connection.end();
  } catch (error) {
    console.error('Migration failed:', error.message);
    process.exit(1);
  }
}

// Run the migration
runMigration();
