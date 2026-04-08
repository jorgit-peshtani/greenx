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
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Get all stationIds for reservations of this user
    const findReservationsQuery = 'SELECT "stationId" FROM reservations WHERE "userId" = $1';
    const resReservations = await client.query(findReservationsQuery, [id]);
    const stationIds = resReservations.rows.map(r => r.stationId).filter(sid => sid != null);

    // 2. Delete all reservations for this user
    await client.query('DELETE FROM reservations WHERE "userId" = $1', [id]);

    // 3. Reset statuses for those stations to 'available'
    if (stationIds.length > 0) {
      await client.query('UPDATE charging_stations SET status = \'available\' WHERE id = ANY($1)', [stationIds]);
    }

    // 4. Delete the user
    await client.query('DELETE FROM users WHERE id = $1', [id]);

    await client.query('COMMIT');
    return true;
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error in multi-step deleteUser:', err);
    throw err;
  } finally {
    client.release();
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
  const query = 'SELECT id, username, email, role FROM users ORDER BY id DESC';
  try {
    const res = await pool.query(query);
    return res.rows;
  } catch (err) {
    throw err;
  }
}

// Stations Management
async function getAllStations() {
  const query = 'SELECT * FROM charging_stations ORDER BY "createdAt" DESC';
  try {
    const res = await pool.query(query);
    return res.rows;
  } catch (err) {
    throw err;
  }
}

async function createStation(data) {
  const { stationId, name, description, location, status, connectors, pricing, maxPower } = data;
  const query = `
    INSERT INTO charging_stations 
    (id, "stationId", name, description, location, status, connectors, pricing, "maxPower", "createdAt", "updatedAt") 
    VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW()) 
    RETURNING *`;
  const values = [stationId, name, description, JSON.stringify(location), status, JSON.stringify(connectors), JSON.stringify(pricing), maxPower];
  
  try {
    const res = await pool.query(query, values);
    return res.rows[0];
  } catch (err) {
    throw err;
  }
}

async function updateStation(id, data) {
  const { name, description, location, status, connectors, pricing, maxPower } = data;
  const query = `
    UPDATE charging_stations 
    SET name = $1, description = $2, location = $3, status = $4, connectors = $5, pricing = $6, "maxPower" = $7, "updatedAt" = NOW() 
    WHERE id = $8 
    RETURNING *`;
  const values = [name, description, JSON.stringify(location), status, JSON.stringify(connectors), JSON.stringify(pricing), maxPower, id];
  
  try {
    const res = await pool.query(query, values);
    return res.rows[0];
  } catch (err) {
    throw err;
  }
}

async function deleteStation(id) {
  const query = 'DELETE FROM charging_stations WHERE id = $1';
  try {
    await pool.query(query, [id]);
    return true;
  } catch (err) {
    throw err;
  }
}

// Reservations Management
async function getAllReservations() {
  const query = `
    SELECT r.*, u.username, u.email as "userEmail", s.name as "stationName" 
    FROM reservations r 
    LEFT JOIN users u ON r."userId" = u.id 
    LEFT JOIN charging_stations s ON r."stationId" = s.id 
    ORDER BY r."startTime" DESC`;
  try {
    const res = await pool.query(query);
    return res.rows;
  } catch (err) {
    throw err;
  }
}

async function deleteReservation(id) {
  try {
    // 1. Find the stationId associated with this reservation before deleting it
    const findQuery = 'SELECT "stationId" FROM reservations WHERE id = $1';
    const findRes = await pool.query(findQuery, [id]);
    
    if (findRes.rows.length === 0) return { success: false, error: 'Reservation not found' };
    const stationId = findRes.rows[0].stationId;

    // 2. Delete the reservation
    const deleteQuery = 'DELETE FROM reservations WHERE id = $1';
    await pool.query(deleteQuery, [id]);

    // 3. Reset the station status to 'available'
    const updateQuery = 'UPDATE charging_stations SET status = \'available\' WHERE id = $1';
    await pool.query(updateQuery, [stationId]);

    return { success: true };
  } catch (err) {
    console.error('Error in deleteReservation:', err);
    throw err;
  }
}

module.exports = {
  initDb,
  createUser,
  updateUser,
  deleteUser,
  getUserByEmail,
  getAllUsers,
  getAllStations,
  createStation,
  updateStation,
  deleteStation,
  getAllReservations,
  deleteReservation
};
