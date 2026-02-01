const { Pool } = require('pg');

const connectionString = 'postgresql://postgres:DkEjVKIfPvkHBfhPJIjCmnDZXmVlTSdi@shuttle.proxy.rlwy.net:29586/railway';

const pool = new Pool({
    connectionString,
    ssl: {
        rejectUnauthorized: false
    }
});

async function seedAdmin() {
    const client = await pool.connect();
    try {
        console.log('Connected to database...');

        // Check if admin exists
        const checkRes = await client.query("SELECT * FROM users WHERE email = 'admin@greenx.com'");
        if (checkRes.rows.length > 0) {
            console.log('Admin user already exists.');
            return;
        }

        console.log('Creating admin user...');
        // Simple text password as per previous simplified implementation requests
        // In a real app this would be hashed
        const query = `
      INSERT INTO users (username, email, password, role) 
      VALUES ($1, $2, $3, $4) 
      RETURNING id, username, email, role
    `;
        const values = ['SuperAdmin', 'admin@greenx.com', 'admin123', 'admin'];

        const res = await client.query(query, values);
        console.log('Admin user created successfully:', res.rows[0]);
        console.log('Credentials -> Email: admin@greenx.com | Password: admin123');

    } catch (err) {
        console.error('Error seeding admin:', err);
    } finally {
        client.release();
        pool.end();
    }
}

seedAdmin();
