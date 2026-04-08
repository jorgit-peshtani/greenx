const { Pool } = require('pg');

const connectionString = 'postgresql://postgres:DkEjVKIfPvkHBfhPJIjCmnDZXmVlTSdi@shuttle.proxy.rlwy.net:29586/railway';

const pool = new Pool({
  connectionString,
  ssl: {
    rejectUnauthorized: false
  }
});

async function checkSchema() {
  try {
    const res = await pool.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'users'
    `);
    console.log('--- Users Table Columns ---');
    console.table(res.rows);
    
    if (res.rows.find(c => c.column_name === 'created_at')) {
        console.log('✓ created_at column exists');
    } else {
        console.log('✗ created_at column is MISSING');
    }

    const userCount = await pool.query('SELECT COUNT(*) FROM users');
    console.log('Total Users:', userCount.rows[0].count);

  } catch (err) {
    console.error('Error checking schema:', err);
  } finally {
    await pool.end();
  }
}

checkSchema();
