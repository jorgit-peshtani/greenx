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
import { initializeDatabase } from './services/database.service.js';
import { initializeRedis } from './services/redis.service.js';
import { startOCPPServer } from './ocpp/ocppServer.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:3000',
        methods: ['GET', 'POST']
    }
});

// Middleware
app.use(helmet());
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
}));
app.use(morgan('dev'));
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

// Error handling
app.use(notFound);
app.use(errorHandler);

// Socket.IO for real-time updates
io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    socket.on('subscribe:station', (stationId) => {
        socket.join(`station:${stationId}`);
        console.log(`Client ${socket.id} subscribed to station ${stationId}`);
    });

    socket.on('unsubscribe:station', (stationId) => {
        socket.leave(`station:${stationId}`);
        console.log(`Client ${socket.id} unsubscribed from station ${stationId}`);
    });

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
        // Initialize database
        await initializeDatabase();
        console.log('✓ Database connected');

        // Initialize Redis
        await initializeRedis();
        console.log('✓ Redis connected');

        // Start OCPP server
        await startOCPPServer();
        console.log('✓ OCPP server started');

        // Start HTTP server
        httpServer.listen(PORT, () => {
            console.log(`✓ Server running on port ${PORT}`);
            console.log(`✓ Environment: ${process.env.NODE_ENV}`);
            console.log(`✓ API Version: ${API_VERSION}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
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
