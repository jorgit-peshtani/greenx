import express from 'express';
import { authenticate } from '../middleware/auth.js';
import User from '../../models/User.model.js';

const router = express.Router();

// Get current user profile
router.get('/me', authenticate, async (req, res) => {
    try {
        res.json({
            success: true,
            data: { user: req.user }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: { message: error.message }
        });
    }
});

// Update user profile
router.put('/me', authenticate, async (req, res) => {
    try {
        const { firstName, lastName, phone, preferences } = req.body;

        await req.user.update({
            firstName,
            lastName,
            phone,
            preferences: { ...req.user.preferences, ...preferences }
        });

        res.json({
            success: true,
            data: { user: req.user }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: { message: error.message }
        });
    }
});

// Get user statistics
router.get('/me/stats', authenticate, async (req, res) => {
    try {
        // This would include charging history, CO2 saved, points, etc.
        const stats = {
            totalChargingSessions: 0,
            totalEnergyConsumed: 0,
            totalCO2Saved: req.user.co2Saved,
            totalPoints: req.user.totalPoints,
            totalSpent: 0
        };

        res.json({
            success: true,
            data: { stats }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: { message: error.message }
        });
    }
});

export default router;
