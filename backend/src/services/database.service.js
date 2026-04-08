import { Sequelize } from 'sequelize';
import { databaseConfig } from '../config/database.config.js';

const env = process.env.NODE_ENV || 'development';
const config = databaseConfig[env];

const RAILWAY_DB_URL = process.env.DATABASE_URL || 'postgresql://postgres:DkEjVKIfPvkHBfhPJIjCmnDZXmVlTSdi@shuttle.proxy.rlwy.net:29586/railway';

const sequelize = new Sequelize(RAILWAY_DB_URL, {
    dialect: 'postgres',
    logging: false, // Cleaner logs
    pool: {
        max: 5,
        min: 0,
        acquire: 60000,
        idle: 10000
    },
    dialectOptions: {
        ssl: {
            require: true,
            rejectUnauthorized: false // Often needed for Railway/Render
        }
    }
});

let isDbConnected = false;

export async function initializeDatabase() {
    let retries = 3;
    while (retries > 0) {
        try {
            console.log(`⏳ [${4 - retries}/3] Connecting to Railway PostgreSQL at shuttle.proxy.rlwy.net:29586...`);
            await sequelize.authenticate();
            isDbConnected = true;
            console.log('✅ Railway PostgreSQL connected successfully.');
            
            // Sync models
            await sequelize.sync({ alter: true });
            console.log('✅ Database tables synchronized.');
            return sequelize; // Successfully connected
        } catch (error) {
            retries -= 1;
            console.warn(`❌ Connection attempt failed: ${error.message}`);
            if (retries > 0) {
                console.log(`Waiting 2s before retry... (${retries} retries left)`);
                await new Promise(resolve => setTimeout(resolve, 2000));
            } else {
                console.warn('❌ ALL DATABASE CONNECTION ATTEMPTS FAILED!');
                console.warn('⚠️ Entering Demo Fallback Mode with hardcoded data.');
                isDbConnected = false;
            }
        }
    }
    return sequelize;
}

export function getDbConnectionStatus() {
    return isDbConnected;
}

// Export the global shared instance
export { sequelize };
