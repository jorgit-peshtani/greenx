import express from 'express';
import { Op } from 'sequelize';
import ChargingStation from '../../models/ChargingStation.model.js';
import { authenticate } from '../middleware/auth.js';
import { getCache, setCache } from '../../services/redis.service.js';
import { getSmartSuggestions } from '../../services/ai.service.js';
import { getDbConnectionStatus } from '../../services/database.service.js';
import { stationsData } from '../../config/demoData.js';

const router = express.Router();

// Get AI Smart Suggestions
router.get('/suggested', async (req, res) => {
    try {
        const { latitude, longitude } = req.query;
        if (!latitude || !longitude) {
            return res.status(400).json({ success: false, message: 'GPS coordinates required' });
        }
        const suggestions = await getSmartSuggestions(parseFloat(latitude), parseFloat(longitude));
        res.json({ success: true, data: { stations: suggestions } });
    } catch (error) {
        res.status(500).json({ success: false, error: { message: error.message } });
    }
});

// Get all stations with filters
router.get('/', async (req, res) => {
    try {
        // [DEMO FALLBACK] If DB is NOT connected, return mock data immediately
        if (!getDbConnectionStatus()) {
            console.log('GET /stations - [DEMO FALLBACK] Database down, serving mock data');
            return res.json({
                success: true,
                data: {
                    stations: stationsData
                },
                isDemoData: true
            });
        }

        const {
            latitude,
            longitude,
            radius = 10, // km
            status,
            connectorType,
            minPower,
            maxPower,
            isPublic,
            page = 1,
            limit = 20
        } = req.query;

        // Build query
        const where = {};

        if (status) {
            where.status = status;
        }

        if (isPublic !== undefined) {
            where.isPublic = isPublic === 'true';
        }

        if (maxPower) {
            where.maxPower = { [Op.lte]: parseFloat(maxPower) };
        }

        if (minPower) {
            where.maxPower = { [Op.gte]: parseFloat(minPower) };
        }

        // Calculate offset
        const offset = (parseInt(page) - 1) * parseInt(limit);

        // Fetch stations
        const { count, rows: stations } = await ChargingStation.findAndCountAll({
            where,
            limit: parseInt(limit),
            offset,
            order: [['createdAt', 'DESC']]
        });

        // Filter by location if provided
        let filteredStations = stations;
        if (latitude && longitude) {
            filteredStations = filterByDistance(
                stations,
                parseFloat(latitude),
                parseFloat(longitude),
                parseFloat(radius)
            );
        }

        // Filter by connector type if provided
        if (connectorType) {
            filteredStations = filteredStations.filter(station =>
                station.connectors.some(c => c.type === connectorType)
            );
        }

        res.json({
            success: true,
            data: {
                stations: filteredStations,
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

// Get station by ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        // Try cache first
        const cacheKey = `station:${id}`;
        const cached = await getCache(cacheKey);

        if (cached) {
            return res.json({
                success: true,
                data: { station: cached }
            });
        }

        const station = await ChargingStation.findByPk(id);

        if (!station) {
            return res.status(404).json({
                success: false,
                error: { message: 'Station not found' }
            });
        }

        // Cache for 5 minutes
        await setCache(cacheKey, station, 300);

        res.json({
            success: true,
            data: { station }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: { message: error.message }
        });
    }
});

// Get nearby stations
router.get('/nearby/:latitude/:longitude', async (req, res) => {
    try {
        const { latitude, longitude } = req.params;
        const { radius = 10, limit = 20 } = req.query;

        const stations = await ChargingStation.findAll({
            where: { isPublic: true, status: { [Op.ne]: 'offline' } },
            limit: parseInt(limit)
        });

        const nearbyStations = filterByDistance(
            stations,
            parseFloat(latitude),
            parseFloat(longitude),
            parseFloat(radius)
        );

        res.json({
            success: true,
            data: { stations: nearbyStations }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: { message: error.message }
        });
    }
});

// Create station (admin only)
router.post('/', authenticate, async (req, res) => {
    try {
        if (req.user.role !== 'admin' && req.user.role !== 'operator') {
            return res.status(403).json({
                success: false,
                error: { message: 'Insufficient permissions' }
            });
        }

        const station = await ChargingStation.create({
            ...req.body,
            operatorId: req.user.id
        });

        res.status(201).json({
            success: true,
            data: { station }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: { message: error.message }
        });
    }
});

// Update station
router.put('/:id', authenticate, async (req, res) => {
    try {
        if (req.user.role !== 'admin' && req.user.role !== 'operator') {
            return res.status(403).json({
                success: false,
                error: { message: 'Insufficient permissions' }
            });
        }

        const { id } = req.params;
        const station = await ChargingStation.findByPk(id);

        if (!station) {
            return res.status(404).json({
                success: false,
                error: { message: 'Station not found' }
            });
        }

        await station.update(req.body);

        res.json({
            success: true,
            data: { station }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: { message: error.message }
        });
    }
});

// Helper function to calculate distance
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in km
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

function toRad(degrees) {
    return degrees * (Math.PI / 180);
}

function filterByDistance(stations, latitude, longitude, radiusKm) {
    return stations
        .map(station => {
            const distance = calculateDistance(
                latitude,
                longitude,
                station.location.latitude,
                station.location.longitude
            );
            return { ...station.toJSON(), distance };
        })
        .filter(station => station.distance <= radiusKm)
        .sort((a, b) => a.distance - b.distance);
}

export default router;
