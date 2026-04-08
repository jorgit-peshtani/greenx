const { Pool } = require('pg');

const connectionString = 'postgresql://postgres:DkEjVKIfPvkHBfhPJIjCmnDZXmVlTSdi@shuttle.proxy.rlwy.net:29586/railway';

const pool = new Pool({
  connectionString,
  ssl: {
    rejectUnauthorized: false
  }
});

async function fixSchema() {
  try {
    console.log('Adding created_at column to users table...');
    await pool.query(`
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    `);
    console.log('✓ Column added or already exists');

    // Update existing users to have a non-null created_at if needed 
    // (though DEFAULT should handle it for new, let's ensure existing)
    await pool.query('UPDATE users SET created_at = NOW() WHERE created_at IS NULL');
    console.log('✓ Existing rows updated');

  } catch (err) {
    console.error('Error fixing schema:', err);
  } finally {
    await pool.end();
  }
}

fixSchema();
