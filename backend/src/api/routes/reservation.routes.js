import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { Op } from 'sequelize';
import Reservation from '../../models/Reservation.model.js';
import ChargingStation from '../../models/ChargingStation.model.js';
import User from '../../models/User.model.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

/**
 * @route GET /api/v1/reservations/my-reservations
 * @desc Get user reservations
 */
router.get('/my-reservations', async (req, res) => {
    try {
        const { status } = req.query;
        // Use req.user.id if authenticated, else default to Demo User 1
        const targetUserId = req.user ? req.user.id : 1;

        const where = { userId: targetUserId };
        if (status) {
            where.status = status;
        }

        const reservations = await Reservation.findAll({
            where,
            include: [{ model: ChargingStation, as: 'station' }],
            order: [['startTime', 'DESC']]
        });

        res.json({
            success: true,
            data: { reservations }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: { message: error.message }
        });
    }
});

/**
 * @route GET /api/v1/reservations/check-availability
 * @desc Pre-check if a slot is free
 */
router.get('/check-availability', async (req, res) => {
    try {
        const { stationId, connectorId, startTime } = req.query;
        
        const start = startTime ? new Date(startTime) : new Date();
        const end = new Date(start.getTime() + 60 * 60000); // 1 hour window

        let station = await ChargingStation.findByPk(stationId);
        if (!station) {
            station = await ChargingStation.findOne({ where: { stationId } });
        }

        if (!station) {
            return res.json({ available: false, error: 'Station not found' });
        }

        const connectorNum = connectorId || 1;

        // Check for conflicts
        const conflict = await Reservation.findOne({
            where: {
                stationId: station.id,
                connectorId: connectorNum,
                status: { [Op.in]: ['pending', 'confirmed', 'active'] },
                [Op.or]: [
                    {
                        startTime: { [Op.lt]: end },
                        endTime: { [Op.gt]: start }
                    }
                ]
            }
        });

        if (conflict) {
            return res.json({
                available: false,
                conflictsWith: {
                    endTime: conflict.endTime
                }
            });
        }

        res.json({ available: true });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

/**
 * @route POST /api/v1/reservations
 * @desc Create a new reservation
 */
router.post('/', async (req, res) => {
    try {
        const { stationId, connectorId, startTime, billingAddress, paymentMethod } = req.body;
        const userId = req.user ? req.user.id : 1;

        let station = await ChargingStation.findByPk(stationId);
        if (!station) {
            station = await ChargingStation.findOne({ where: { stationId } });
        }

        if (!station) {
            return res.status(404).json({ success: false, error: { message: 'Station not found' } });
        }

        const connectorNum = connectorId || 1;
        const start = startTime ? new Date(startTime) : new Date();
        const end = new Date(start.getTime() + 60 * 60000);

        // Final conflict check
        const conflict = await Reservation.findOne({
            where: {
                stationId: station.id,
                connectorId: connectorNum,
                status: { [Op.in]: ['pending', 'confirmed', 'active'] },
                [Op.or]: [
                    {
                        startTime: { [Op.lt]: end },
                        endTime: { [Op.gt]: start }
                    }
                ]
            }
        });

        if (conflict) {
            return res.status(409).json({
                success: false,
                error: { 
                    message: 'This charger is currently occupied.',
                    conflictsWith: { endTime: conflict.endTime }
                }
            });
        }

        const reservation = await Reservation.create({
            userId,
            stationId: station.id,
            connectorId: connectorNum,
            reservationToken: uuidv4(),
            startTime: start,
            endTime: end,
            expiryTime: new Date(start.getTime() + 15 * 60000),
            estimatedCost: 2.00,
            status: 'confirmed', // Auto-confirm for demo
            billingAddress: billingAddress || null,
            paymentMethod: paymentMethod || 'In-App Payment'
        });

        res.status(201).json({ success: true, data: { reservation } });
    } catch (error) {
        res.status(500).json({ success: false, error: { message: error.message } });
    }
});

/**
 * @route DELETE /api/v1/reservations/:id
 * @desc Cancel a reservation
 */
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const targetUserId = req.user ? req.user.id : 1;

        const reservation = await Reservation.findOne({
            where: { id, userId: targetUserId }
        });

        if (!reservation) {
            return res.status(404).json({ success: false, error: { message: 'Reservation not found' } });
        }

        await reservation.destroy();
        res.json({ success: true, message: 'Reservation deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: { message: error.message } });
    }
});

/**
 * @route GET /api/v1/reservations/:id
 * @desc Get reservation by ID
 */
router.get('/:id', authenticate, async (req, res) => {
    try {
        const { id } = req.params;
        const reservation = await Reservation.findOne({
            where: { id },
            include: [{ model: ChargingStation, as: 'station' }]
        });

        if (!reservation) {
            return res.status(404).json({ success: false, error: { message: 'Reservation not found' } });
        }

        if (reservation.userId !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, error: { message: 'Access denied' } });
        }

        res.json({ success: true, data: { reservation } });
    } catch (error) {
        res.status(500).json({ success: false, error: { message: error.message } });
    }
});

export default router;
