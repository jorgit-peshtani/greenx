import ChargingStation from '../models/ChargingStation.model.js';

export const getSmartSuggestions = async (userLat, userLng, limit = 5) => {
    try {
        const stations = await ChargingStation.findAll({
            where: { isPublic: true }
        });

        const scoredStations = stations.map(station => {
            const distance = calculateDistance(
                userLat, 
                userLng, 
                station.location.latitude, 
                station.location.longitude
            );

            // AI SCORING ALGORITHM
            // Lower score is better (priority ranking)
            let score = distance * 2; // Distance weight

            // Status weight
            if (station.status === 'available') score -= 5;
            if (station.status === 'occupied') score += 10;
            if (station.status === 'offline') score += 100;

            // Power weight (prefer fast chargers)
            if (station.maxPower >= 150) score -= 3;
            else if (station.maxPower >= 50) score -= 1;

            return {
                ...station.toJSON(),
                distance,
                aiScore: score
            };
        });

        // Sort by AI score and return top results
        return scoredStations
            .sort((a, b) => a.aiScore - b.aiScore)
            .slice(0, limit);

    } catch (error) {
        console.error('AI Suggestion Error:', error);
        return [];
    }
};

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
