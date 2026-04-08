import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../services/database.service.js';

class Reservation extends Model { }

Reservation.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'users',
                key: 'id'
            }
        },
        stationId: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: 'charging_stations',
                key: 'id'
            }
        },
        connectorId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            comment: 'Connector number at the station'
        },
        reservationToken: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        status: {
            type: DataTypes.ENUM('pending', 'confirmed', 'active', 'completed', 'cancelled', 'expired'),
            defaultValue: 'pending'
        },
        startTime: {
            type: DataTypes.DATE,
            allowNull: false
        },
        endTime: {
            type: DataTypes.DATE,
            allowNull: false
        },
        actualStartTime: {
            type: DataTypes.DATE,
            allowNull: true
        },
        actualEndTime: {
            type: DataTypes.DATE,
            allowNull: true
        },
        expiryTime: {
            type: DataTypes.DATE,
            allowNull: false,
            comment: 'Time when reservation expires if not used'
        },
        estimatedCost: {
            type: DataTypes.FLOAT,
            allowNull: true
        },
        actualCost: {
            type: DataTypes.FLOAT,
            allowNull: true
        },
        energyDelivered: {
            type: DataTypes.FLOAT,
            allowNull: true,
            comment: 'Energy delivered in kWh'
        },
        duration: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'Actual duration in minutes'
        },
        cancellationReason: {
            type: DataTypes.STRING,
            allowNull: true
        },
        billingAddress: {
            type: DataTypes.STRING,
            allowNull: true
        },
        paymentMethod: {
            type: DataTypes.STRING,
            allowNull: true
        }
    },
    {
        sequelize,
        modelName: 'Reservation',
        tableName: 'reservations',
        timestamps: true,
        indexes: [
            {
                name: 'reservation_user_idx',
                fields: ['userId']
            },
            {
                name: 'reservation_station_idx',
                fields: ['stationId']
            },
            {
                name: 'reservation_status_idx',
                fields: ['status']
            },
            {
                name: 'reservation_time_idx',
                fields: ['startTime', 'endTime']
            }
        ]
    }
);

export default Reservation;
