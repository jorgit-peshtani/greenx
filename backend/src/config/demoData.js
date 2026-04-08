export const stationsData = [
    {
        id: 'e3b2b4e5-1a2c-4e3d-8f1a-2b3c4d5e6f7a',
        stationId: 'GX-TEG-001',
        name: 'TEG East Exit (Fast)',
        location: { latitude: 41.2938, longitude: 19.8594, address: 'Tirana East Gate, Lunder' },
        status: 'available',
        maxPower: 150,
        connectors: [
            { id: 1, type: 'CCS2', power: 150, status: 'available', price: 0.45 },
            { id: 2, type: 'Type 2', power: 22, status: 'available', price: 0.25 }
        ],
        amenities: ['wifi', 'shopping', 'cafe'],
        pricing: { perKwh: 0.45, currency: 'EUR' }
    },
    {
        id: 'f4c3c5f6-2b3d-5f4e-9a2b-3c4d5e6f7a8b',
        stationId: 'GX-PARK-002',
        name: 'Tirana Parking (Delvina)',
        location: { latitude: 41.3218, longitude: 19.8055, address: 'Rruga Sulejman Delvina' },
        status: 'available',
        maxPower: 22,
        connectors: [
            { id: 1, type: 'Type2', power: 22, status: 'available', price: 0.25 }
        ],
        amenities: ['parking'],
        pricing: { perKwh: 0.25, currency: 'EUR' }
    },
    {
        id: 'd2b1b3d4-0a1b-3c2d-7e0a-1b2c3d4e5f6a',
        stationId: 'GX-PLUG-003',
        name: 'Pluggo Sauk',
        location: { latitude: 41.3005, longitude: 19.8312, address: 'Sauk, Tirana' },
        status: 'available',
        maxPower: 22,
        connectors: [
            { id: 1, type: 'Type2', power: 22, status: 'available', price: 0.30 }
        ],
        amenities: ['cafe', 'restroom'],
        pricing: { perKwh: 0.30, currency: 'EUR' }
    },
    {
        id: 'c1a0a2c3-f9a0-2b1c-6d9f-0a1b2c3d4e5f',
        stationId: 'GX-PALM-004',
        name: 'Palmanova Resort',
        location: { latitude: 41.2483, longitude: 19.8942, address: 'Bërzhitë, Albania' },
        status: 'available',
        maxPower: 22,
        connectors: [
            { id: 1, type: 'Type2', power: 22, status: 'available', price: 0.25 }
        ],
        amenities: ['pool', 'restaurant', 'scenic'],
        pricing: { perKwh: 0.25, currency: 'EUR' }
    },
    {
        id: 'a8b9c0d1-e2f3-4a5b-6c7d-8e9f0a1b2c3d',
        stationId: 'GX-AIR-005',
        name: 'Air Albania Stadium',
        location: { latitude: 41.3188, longitude: 19.8239, address: 'Sheshi Italia, Tirana' },
        status: 'available',
        maxPower: 80,
        connectors: [
            { id: 1, type: 'CCS2', power: 80, status: 'available', price: 0.45 }
        ],
        amenities: ['stadium', 'cafe', 'shopping'],
        pricing: { perKwh: 0.45, currency: 'EUR' }
    },
    {
        id: 'b9c0d1e2-f3a4-5b6c-7d8e-9f0a1b2c3d4e',
        stationId: 'GX-QTU-006',
        name: 'QTU Univers (Hyper)',
        location: { latitude: 41.3578, longitude: 19.7431, address: 'Autostrada Tirane-Durres' },
        status: 'available',
        maxPower: 150,
        connectors: [
            { id: 1, type: 'CCS2', power: 150, status: 'available', price: 0.50 },
            { id: 2, type: 'Type 2', power: 22, status: 'available', price: 0.25 }
        ],
        amenities: ['shopping', 'hypermarket', 'food-court'],
        pricing: { perKwh: 0.50, currency: 'EUR' }
    },
    {
        id: 'c0d1e2f3-a4b5-6c7d-8e9f-0a1b2c3d4e5f',
        stationId: 'GX-SKY-007',
        name: 'Sky Tower Blloku',
        location: { latitude: 41.3214, longitude: 19.8173, address: 'Rruga Ibrahim Rugova' },
        status: 'available',
        maxPower: 22,
        connectors: [
            { id: 1, type: 'Type 2', power: 22, status: 'available', price: 0.35 }
        ],
        amenities: ['restaurant', 'night-life', 'hotel'],
        pricing: { perKwh: 0.35, currency: 'EUR' }
    },
    {
        id: 'd1e2f3a4-b5c6-7d8e-9f0a-1b2c3d4e5f6a',
        stationId: 'GX-NTER-008',
        name: 'Mother Teresa Square',
        location: { latitude: 41.3175, longitude: 19.8228, address: 'Sheshi Nene Tereza' },
        status: 'available',
        maxPower: 50,
        connectors: [
            { id: 1, type: 'CCS2', power: 50, status: 'available', price: 0.40 }
        ],
        amenities: ['university', 'museum', 'park'],
        pricing: { perKwh: 0.40, currency: 'EUR' }
    },
    {
        id: 'e2f3a4b5-c6d7-8e9f-0a1b-2c3d4e5f6a7b',
        stationId: 'GX-SKAN-009',
        name: 'Skanderbeg Square (Museum)',
        location: { latitude: 41.3283, longitude: 19.8182, address: 'Sheshi Skenderbej' },
        status: 'available',
        maxPower: 22,
        connectors: [
            { id: 1, type: 'Type 2', power: 22, status: 'available', price: 0.30 }
        ],
        amenities: ['museum', 'landmark', 'government'],
        pricing: { perKwh: 0.30, currency: 'EUR' }
    }
];
