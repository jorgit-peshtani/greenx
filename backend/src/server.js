import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import rateLimit from 'express-rate-limit';

// Load environment variables
dotenv.config();

// Ensure model associations are loaded before routes (hoisted safe)
import './models/associations.js';

// Import routes
import authRoutes from './api/routes/auth.routes.js';
import stationRoutes from './api/routes/station.routes.js';
import reservationRoutes from './api/routes/reservation.routes.js';
import paymentRoutes from './api/routes/payment.routes.js';
import userRoutes from './api/routes/user.routes.js';

// Import middleware
import { errorHandler } from './api/middleware/errorHandler.js';
import { notFound } from './api/middleware/notFound.js';

// Import services
import { initializeDatabase, getDbConnectionStatus } from './services/database.service.js';
import ChargingStation from './models/ChargingStation.model.js';
import User from './models/User.model.js';
import Reservation from './models/Reservation.model.js';
import { stationsData } from './config/demoData.js';

import { initializeRedis } from './services/redis.service.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    }
});

// Middleware
// Temporarily disabled helmet for demo standalone connectivity
// app.use(helmet()); 

app.use(cors({
    origin: '*', 
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
    credentials: true
}));
app.use(morgan('dev'));
app.use((req, res, next) => {
    console.log(`>>> [CLOUD-GATE] ${req.method} ${req.url} from ${req.ip}`);
    next();
});
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
    message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// API Routes
const API_VERSION = process.env.API_VERSION || 'v1';
app.use(`/api/${API_VERSION}/auth`, authRoutes);
app.use(`/api/${API_VERSION}/stations`, stationRoutes);
app.use(`/api/${API_VERSION}/reservations`, reservationRoutes);
app.use(`/api/${API_VERSION}/payments`, paymentRoutes);
app.use(`/api/${API_VERSION}/users`, userRoutes);

// [IN-APP BACKEND PROXY]
// This endpoint allows the mobile app's internal logic to reach Railway 
// while bypassing browser CORS / Network restrictions during the demo.
import { sequelize } from './services/database.service.js';
app.post('/query', async (req, res) => {
    try {
        const { query, params } = req.body;
        // For SELECT queries, Sequelize returns the results directly when type is SET.
        const results = await sequelize.query(query, {
            bind: params,
            type: query.trim().toUpperCase().startsWith('SELECT') ? 'SELECT' : undefined
        });
        
        // Ensure rows is always an array
        const rows = Array.isArray(results) ? results : (results[0] || []);
        res.json({ rows });
    } catch (error) {
        console.error('Proxy Query Error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Error handling
app.use(notFound);
app.use(errorHandler);

// Socket.IO for real-time updates (Stations only)
io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
    });
});

// Make io accessible to routes
app.set('io', io);

// Initialize services and start server
const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        // Initialize database (Now non-blocking/resilient)
        await initializeDatabase();
        
        // Initialize Redis
        await initializeRedis();

        // Start HTTP server
        httpServer.listen(PORT, '0.0.0.0', async () => {
            console.log(`✓ Server running on all interfaces at port ${PORT}`);
            console.log(`✓ Local Access: http://localhost:${PORT}`);

            // Only sync stations if DB is actually connected
            if (getDbConnectionStatus()) {
                console.log('🌱 Synchronizing Tirana charging stations to database...');
                for (const stationInfo of stationsData) {
                    try {
                        const existing = await ChargingStation.findOne({ where: { stationId: stationInfo.stationId } });
                        if (existing) {
                            await existing.update(stationInfo);
                        } else {
                            await ChargingStation.create(stationInfo);
                        }
                    } catch (err) {
                        console.warn(`Failed to sync station ${stationInfo.stationId}:`, err.message);
                    }
                }
                console.log('✓ Tirana stations synchronized');

                // SYNC DEMO USER
                try {
                    const existingUser = await User.findByPk(1);
                    const userData = {
                        id: 1,
                        username: 'demo',
                        email: 'demo@greenx.com',
                        password: 'password123',
                        firstName: 'Demo',
                        lastName: 'User',
                        role: 'user',
                        isActive: true
                    };
                    if (existingUser) {
                        await existingUser.update(userData);
                    } else {
                        await User.create(userData);
                    }
                    console.log('✓ Demo user (ID 1) verified');
                } catch (userErr) {
                    console.warn('⚠️ Demo user sync skipped:', userErr.message);
                }
            } else {
                console.warn('⚡ DATABASE DISCONNECTED - Running in pure Mock Data mode');
            }
        });
    } catch (error) {
        console.error('CRITICAL: Failed to start server components:', error);
        // Even in critical failure, try to keep process alive if possible
    }
}

// Handle graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully...');
    httpServer.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});

startServer();

export { io };
