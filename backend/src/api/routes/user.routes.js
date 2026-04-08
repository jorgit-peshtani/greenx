import express from 'express';
import { authenticate } from '../middleware/auth.js';
import User from '../../models/User.model.js';
import Reservation from '../../models/Reservation.model.js';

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
        const reservations = await Reservation.findAll({
            where: { 
                userId: req.user.id,
                status: 'completed'
            }
        });

        const totalEnergy = reservations.reduce((sum, res) => sum + (res.energyDelivered || 0), 0);
        const totalSpent = reservations.reduce((sum, res) => sum + (res.actualCost || 0), 0);
        
        const stats = {
            totalChargingSessions: reservations.length,
            totalEnergyConsumed: parseFloat(totalEnergy.toFixed(2)),
            totalCO2Saved: parseFloat((totalEnergy * 0.4).toFixed(2)), // 0.4kg per kWh
            totalPoints: req.user.totalPoints || 0,
            totalSpent: parseFloat(totalSpent.toFixed(2))
        };

        res.json({
            success: true,
            data: { stats }
        });
    } catch (error) {
        console.error('Stats aggregation error:', error);
        res.status(500).json({
            success: false,
            error: { message: error.message }
        });
    }
});

export default router;
