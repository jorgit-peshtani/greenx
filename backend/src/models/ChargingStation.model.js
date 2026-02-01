import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../services/database.service.js';

class ChargingStation extends Model { }

ChargingStation.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        stationId: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            comment: 'OCPP Station ID'
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        tenantId: {
            type: DataTypes.STRING,
            allowNull: true,
            defaultValue: 'default'
        },
        location: {
            type: DataTypes.JSONB,
            allowNull: false,
            validate: {
                isValidLocation(value) {
                    if (!value.latitude || !value.longitude) {
                        throw new Error('Location must have latitude and longitude');
                    }
                }
            },
            comment: 'JSON: {latitude, longitude, address, city, country, postalCode}'
        },
        status: {
            type: DataTypes.ENUM('available', 'occupied', 'reserved', 'offline', 'maintenance'),
            defaultValue: 'offline'
        },
        connectors: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: [],
            comment: 'Array of connector objects with type, power, status, price'
        },
        pricing: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: {
                perKwh: 0.30,
                perMinute: 0.05,
                currency: 'EUR'
            }
        },
        amenities: {
            type: DataTypes.ARRAY(DataTypes.STRING),
            defaultValue: [],
            comment: 'e.g., ["wifi", "restroom", "cafe", "parking"]'
        },
        operatorId: {
            type: DataTypes.UUID,
            allowNull: true,
            references: {
                model: 'users',
                key: 'id'
            }
        },
        maxPower: {
            type: DataTypes.FLOAT,
            allowNull: false,
            comment: 'Maximum power in kW'
        },
        isPublic: {
            type: DataTypes.BOOLEAN,
            defaultValue: true
        },
        openingHours: {
            type: DataTypes.JSONB,
            defaultValue: {
                monday: { open: '00:00', close: '23:59' },
                tuesday: { open: '00:00', close: '23:59' },
                wednesday: { open: '00:00', close: '23:59' },
                thursday: { open: '00:00', close: '23:59' },
                friday: { open: '00:00', close: '23:59' },
                saturday: { open: '00:00', close: '23:59' },
                sunday: { open: '00:00', close: '23:59' }
            }
        },
        images: {
            type: DataTypes.ARRAY(DataTypes.STRING),
            defaultValue: []
        },
        rating: {
            type: DataTypes.FLOAT,
            defaultValue: 0,
            validate: {
                min: 0,
                max: 5
            }
        },
        totalRatings: {
            type: DataTypes.INTEGER,
            defaultValue: 0
        },
        lastHeartbeat: {
            type: DataTypes.DATE,
            allowNull: true
        }
    },
    {
        sequelize,
        modelName: 'ChargingStation',
        tableName: 'charging_stations',
        timestamps: true,
        indexes: [
            {
                name: 'station_location_idx',
                fields: ['location'],
                using: 'GIN'
            },
            {
                name: 'station_status_idx',
                fields: ['status']
            },
            {
                name: 'station_tenant_idx',
                fields: ['tenantId']
            }
        ]
    }
);

export default ChargingStation;
