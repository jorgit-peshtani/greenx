import User from './User.model.js';
import ChargingStation from './ChargingStation.model.js';
import Reservation from './Reservation.model.js';

// Define associations to enable .include() in queries
export const initAssociations = () => {
    // Reservation <-> User
    Reservation.belongsTo(User, { foreignKey: 'userId' });
    User.hasMany(Reservation, { foreignKey: 'userId' });

    // Reservation <-> ChargingStation
    Reservation.belongsTo(ChargingStation, { 
        as: 'station', 
        foreignKey: 'stationId' 
    });
    ChargingStation.hasMany(Reservation, { 
        foreignKey: 'stationId' 
    });

    console.log('✓ Model associations initialized');
};

// Also run them once if this file is imported
initAssociations();
