const { Pool } = require('pg');

const connectionString = 'postgresql://postgres:DkEjVKIfPvkHBfhPJIjCmnDZXmVlTSdi@shuttle.proxy.rlwy.net:29586/railway';

const pool = new Pool({
  connectionString,
  ssl: {
    rejectUnauthorized: false
  }
});

async function initDb() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(255) UNIQUE,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('Database initialized successfully');
  } catch (err) {
    console.error('Error initializing database:', err);
  } finally {
    client.release();
  }
}

async function createUser(username, email, password, role = 'user') {
  const query = 'INSERT INTO users (username, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, username, email, role';
  const values = [username, email, password, role];

  try {
    const res = await pool.query(query, values);
    return res.rows[0];
  } catch (err) {
    throw err;
  }
}

async function updateUser(id, { username, email, role }) {
  const query = 'UPDATE users SET username = $1, email = $2, role = $3 WHERE id = $4 RETURNING id, username, email, role';
  const values = [username, email, role, id];
  try {
    const res = await pool.query(query, values);
    return res.rows[0];
  } catch (err) {
    throw err;
  }
}

async function deleteUser(id) {
  const query = 'DELETE FROM users WHERE id = $1';
  try {
    await pool.query(query, [id]);
    return true;
  } catch (err) {
    throw err;
  }
}

async function getUserByEmail(email) {
  const query = 'SELECT * FROM users WHERE email = $1';
  try {
    const res = await pool.query(query, [email]);
    return res.rows[0];
  } catch (err) {
    throw err;
  }
}

async function getAllUsers() {
  const query = 'SELECT id, username, email, role, created_at FROM users ORDER BY created_at DESC';
  try {
    const res = await pool.query(query);
    return res.rows;
  } catch (err) {
    throw err;
  }
}

module.exports = {
  initDb,
  createUser,
  updateUser,
  deleteUser,
  getUserByEmail,
  getAllUsers
};
