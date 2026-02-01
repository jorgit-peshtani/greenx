import { Sequelize } from 'sequelize';
import { databaseConfig } from '../config/database.config.js';

const env = process.env.NODE_ENV || 'development';
const config = databaseConfig[env];

const sequelize = new Sequelize(
    config.database,
    config.username,
    config.password,
    {
        host: config.host,
        port: config.port,
        dialect: config.dialect,
        logging: config.logging,
        pool: config.pool,
        dialectOptions: config.dialectOptions
    }
);

export async function initializeDatabase() {
    try {
        await sequelize.authenticate();
        console.log('Database connection established successfully.');

        // Sync models (in development only)
        if (env === 'development') {
            await sequelize.sync({ alter: true });
            console.log('Database models synchronized.');
        }

        return sequelize;
    } catch (error) {
        console.error('Unable to connect to the database:', error);
        throw error;
    }
}

export { sequelize };
