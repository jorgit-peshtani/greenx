export const mockStations = [
    // Tirana
    {
        id: 1,
        name: "Tirana Parking - Sulejman Delvina",
        location: {
            address: "Rruga Sulejman Delvina 90, Tirana",
            lat: 41.318638,
            lng: 19.810388,
            city: "Tirana",
            country: "Albania"
        },
        status: "available",
        connectors: [
            { id: 1, type: "Type 2", power: 22, status: "available", price: 0 }
        ],
        rating: 4.2,
        amenities: ["Parking", "Cafe nearby"],
        provider: "Tirana Parking"
    },
    {
        id: 2,
        name: "ProCredit Bank Charging Station",
        location: {
            address: "Rruga 28 Nëntori, Tirana",
            lat: 41.327888,
            lng: 19.821060,
            city: "Tirana",
            country: "Albania"
        },
        status: "busy",
        connectors: [
            { id: 1, type: "Type 2", power: 11, status: "charging", price: 0 }
        ],
        rating: 4.5,
        amenities: ["Bank", "City Center"],
        provider: "ProCredit Bank"
    },
    {
        id: 3,
        name: "ECA EV Station",
        location: {
            address: "Rruga Gjin Bue Shpata, Tirana",
            lat: 41.319088,
            lng: 19.812226,
            city: "Tirana",
            country: "Albania"
        },
        status: "available",
        connectors: [
            { id: 1, type: "CCS2", power: 50, status: "available", price: 40 },
            { id: 2, type: "CHAdeMO", power: 50, status: "available", price: 40 }
        ],
        rating: 4.8,
        amenities: ["Fast Charging"],
        provider: "ECA"
    },
    {
        id: 4,
        name: "TEG Shopping Center - iCharge",
        location: {
            address: "Lundër 1, Tirana East Gate",
            lat: 41.295800,
            lng: 19.855000,
            city: "Tirana",
            country: "Albania"
        },
        status: "available",
        connectors: [
            { id: 1, type: "Type 2", power: 22, status: "available", price: 35 },
            { id: 2, type: "CCS2", power: 60, status: "available", price: 45 }
        ],
        rating: 4.6,
        amenities: ["Shopping Mall", "Restrooms", "Food Court"],
        provider: "iCharge"
    },

    // Durres
    {
        id: 5,
        name: "Green Charge Station - Port",
        location: {
            address: "Rruga Doganes, Durrës",
            lat: 41.313176,
            lng: 19.450338,
            city: "Durrës",
            country: "Albania"
        },
        status: "available",
        connectors: [
            { id: 1, type: "CCS2", power: 40, status: "available", price: 45 },
            { id: 2, type: "Type 2", power: 22, status: "available", price: 35 }
        ],
        rating: 4.3,
        amenities: ["Port", "Customs"],
        provider: "Green Charge"
    },
    {
        id: 6,
        name: "Green Charge - City Center",
        location: {
            address: "Center, Durrës",
            lat: 41.311979,
            lng: 19.436107,
            city: "Durrës",
            country: "Albania"
        },
        status: "offline",
        connectors: [
            { id: 1, type: "Type 2", power: 22, status: "unavailable", price: 35 }
        ],
        rating: 3.9,
        amenities: ["City Center"],
        provider: "Green Charge"
    },

    // Shkoder
    {
        id: 7,
        name: "VEGA Charging Shkodër",
        location: {
            address: "Boulevard Zogu I, Shkodër",
            lat: 42.054905,
            lng: 19.499381,
            city: "Shkodër",
            country: "Albania"
        },
        status: "available",
        connectors: [
            { id: 1, type: "Type 2", power: 22, status: "available", price: 30 }
        ],
        rating: 4.4,
        amenities: ["City Center", "Museum"],
        provider: "VEGA"
    },

    // Vlore
    {
        id: 8,
        name: "iCharge Lungomare",
        location: {
            address: "Rruga Murat Tërbaçi, Vlorë",
            lat: 40.446273,
            lng: 19.494715,
            city: "Vlorë",
            country: "Albania"
        },
        status: "busy",
        connectors: [
            { id: 1, type: "CCS2", power: 120, status: "charging", price: 50 }
        ],
        rating: 4.9,
        amenities: ["Beach", "Promenade", "Restaurants"],
        provider: "iCharge"
    }
];
