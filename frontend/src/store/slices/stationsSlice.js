import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { mockStations } from '../../data/mockStations';

// Helper delay to simulate network request
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const initialState = {
    stations: [],
    selectedStation: null,
    nearbyStations: [],
    loading: false,
    error: null,
    filters: {
        status: null,
        connectorType: null,
        minPower: null,
        maxPower: null
    }
};

// Async thunks
export const fetchStations = createAsyncThunk(
    'stations/fetchStations',
    async (params = {}, { rejectWithValue }) => {
        try {
            await delay(800); // Simulate network delay
            return mockStations;
        } catch (error) {
            return rejectWithValue('Failed to fetch stations');
        }
    }
);

export const fetchNearbyStations = createAsyncThunk(
    'stations/fetchNearbyStations',
    async ({ lat, lng, radius = 5000 }, { rejectWithValue }) => {
        try {
            await delay(600);

            // In a real app we'd calculate distance, but for prototype 
            // we just return all mock stations + add a dummy distance field
            const stationsWithDistance = mockStations.map(station => ({
                ...station,
                distance: Math.random() * 5 // Random distance 0-5km
            }));

            return stationsWithDistance;
        } catch (error) {
            return rejectWithValue('Failed to fetch nearby stations');
        }
    }
);

export const fetchStationById = createAsyncThunk(
    'stations/fetchStationById',
    async (id, { rejectWithValue }) => {
        try {
            await delay(400);
            const station = mockStations.find(s => s.id === parseInt(id));
            if (!station) throw new Error('Station not found');
            return station;
        } catch (error) {
            return rejectWithValue(error.message || 'Failed to fetch station');
        }
    }
);

const stationsSlice = createSlice({
    name: 'stations',
    initialState,
    reducers: {
        setSelectedStation: (state, action) => {
            state.selectedStation = action.payload;
        },
        clearSelectedStation: (state) => {
            state.selectedStation = null;
        },
        setFilters: (state, action) => {
            state.filters = { ...state.filters, ...action.payload };
        },
        clearFilters: (state) => {
            state.filters = {
                status: null,
                connectorType: null,
                minPower: null,
                maxPower: null
            };
        }
    },
    extraReducers: (builder) => {
        builder
            // Fetch stations
            .addCase(fetchStations.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchStations.fulfilled, (state, action) => {
                state.loading = false;
                state.stations = action.payload;
            })
            .addCase(fetchStations.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Fetch nearby stations
            .addCase(fetchNearbyStations.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchNearbyStations.fulfilled, (state, action) => {
                state.loading = false;
                state.nearbyStations = action.payload;
            })
            .addCase(fetchNearbyStations.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Fetch station by ID
            .addCase(fetchStationById.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchStationById.fulfilled, (state, action) => {
                state.loading = false;
                state.selectedStation = action.payload;
            })
            .addCase(fetchStationById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
});

export const { setSelectedStation, clearSelectedStation, setFilters, clearFilters } = stationsSlice.actions;
export default stationsSlice.reducer;
