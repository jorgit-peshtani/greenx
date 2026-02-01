import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { Op } from 'sequelize';
import Reservation from '../../models/Reservation.model.js';
import ChargingStation from '../../models/ChargingStation.model.js';
import { authenticate } from '../middleware/auth.js';
import { sendReserveNow, sendCancelReservation } from '../../ocpp/ocppServer.js';

const router = express.Router();

// Get user reservations
router.get('/my-reservations', authenticate, async (req, res) => {
    try {
        const { status, page = 1, limit = 10 } = req.query;

        const where = { userId: req.user.id };
        if (status) {
            where.status = status;
        }

        const offset = (parseInt(page) - 1) * parseInt(limit);

        const { count, rows: reservations } = await Reservation.findAndCountAll({
            where,
            include: [
                {
                    model: ChargingStation,
                    as: 'station'
                }
            ],
            limit: parseInt(limit),
            offset,
            order: [['createdAt', 'DESC']]
        });

        res.json({
            success: true,
            data: {
                reservations,
                pagination: {
                    total: count,
                    page: parseInt(page),
                    limit: parseInt(limit),
                    pages: Math.ceil(count / parseInt(limit))
                }
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: { message: error.message }
        });
    }
});

// Create reservation
router.post('/', authenticate, async (req, res) => {
    try {
        const { stationId, connectorId, startTime, duration } = req.body;

        // Validate station exists
        const station = await ChargingStation.findByPk(stationId);
        if (!station) {
            return res.status(404).json({
                success: false,
                error: { message: 'Station not found' }
            });
        }

        // Check if connector is available
        const connector = station.connectors.find(c => c.id === connectorId);
        if (!connector) {
            return res.status(404).json({
                success: false,
                error: { message: 'Connector not found' }
            });
        }

        if (connector.status !== 'available') {
            return res.status(400).json({
                success: false,
                error: { message: 'Connector not available' }
            });
        }

        // Check for conflicting reservations
        const start = new Date(startTime);
        const end = new Date(start.getTime() + duration * 60000);

        const conflictingReservation = await Reservation.findOne({
            where: {
                stationId,
                connectorId,
                status: { [Op.in]: ['pending', 'confirmed', 'active'] },
                [Op.or]: [
                    {
                        startTime: { [Op.between]: [start, end] }
                    },
                    {
                        endTime: { [Op.between]: [start, end] }
                    },
                    {
                        [Op.and]: [
                            { startTime: { [Op.lte]: start } },
                            { endTime: { [Op.gte]: end } }
                        ]
                    }
                ]
            }
        });

        if (conflictingReservation) {
            return res.status(400).json({
                success: false,
                error: { message: 'Time slot already reserved' }
            });
        }

        // Calculate estimated cost
        const estimatedEnergy = (duration / 60) * connector.power; // Rough estimate
        const estimatedCost = estimatedEnergy * station.pricing.perKwh;

        // Create reservation
        const reservationToken = uuidv4();
        const expiryTime = new Date(start.getTime() + 15 * 60000); // 15 minutes grace period

        const reservation = await Reservation.create({
            userId: req.user.id,
            stationId,
            connectorId,
            reservationToken,
            startTime: start,
            endTime: end,
            expiryTime,
            estimatedCost,
            status: 'pending'
        });

        // Send OCPP ReserveNow command
        try {
            const ocppReservationId = Math.floor(Math.random() * 1000000);
            await sendReserveNow(
                station.stationId,
                connectorId,
                expiryTime.toISOString(),
                ocppReservationId,
                req.user.id
            );

            await reservation.update({
                status: 'confirmed',
                ocppReservationId
            });
        } catch (ocppError) {
            console.error('OCPP reservation failed:', ocppError);
            // Continue anyway - reservation is created in our system
        }

        res.status(201).json({
            success: true,
            data: { reservation }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: { message: error.message }
        });
    }
});

// Cancel reservation
router.delete('/:id', authenticate, async (req, res) => {
    try {
        const { id } = req.params;

        const reservation = await Reservation.findOne({
            where: {
                id,
                userId: req.user.id
            },
            include: [{ model: ChargingStation, as: 'station' }]
        });

        if (!reservation) {
            return res.status(404).json({
                success: false,
                error: { message: 'Reservation not found' }
            });
        }

        if (!['pending', 'confirmed'].includes(reservation.status)) {
            return res.status(400).json({
                success: false,
                error: { message: 'Cannot cancel this reservation' }
            });
        }

        // Send OCPP CancelReservation command
        if (reservation.ocppReservationId) {
            try {
                await sendCancelReservation(
                    reservation.station.stationId,
                    reservation.ocppReservationId
                );
            } catch (ocppError) {
                console.error('OCPP cancellation failed:', ocppError);
            }
        }

        await reservation.update({
            status: 'cancelled',
            cancellationReason: 'User cancelled'
        });

        res.json({
            success: true,
            data: { reservation }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: { message: error.message }
        });
    }
});

// Get reservation by ID
router.get('/:id', authenticate, async (req, res) => {
    try {
        const { id } = req.params;

        const reservation = await Reservation.findOne({
            where: { id },
            include: [{ model: ChargingStation, as: 'station' }]
        });

        if (!reservation) {
            return res.status(404).json({
                success: false,
                error: { message: 'Reservation not found' }
            });
        }

        // Check permissions
        if (reservation.userId !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                error: { message: 'Access denied' }
            });
        }

        res.json({
            success: true,
            data: { reservation }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: { message: error.message }
        });
    }
});

export default router;
