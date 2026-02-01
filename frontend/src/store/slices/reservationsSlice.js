import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = '/api/v1';

const initialState = {
    reservations: [],
    currentReservation: null,
    loading: false,
    error: null
};

// Async thunks
// Helper to persist to localStorage
const saveToStorage = (reservations) => {
    localStorage.setItem('reservations', JSON.stringify(reservations));
};

const getFromStorage = () => {
    const stored = localStorage.getItem('reservations');
    return stored ? JSON.parse(stored) : [];
};

// Mock API delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const fetchMyReservations = createAsyncThunk(
    'reservations/fetchMyReservations',
    async (_, { rejectWithValue }) => {
        try {
            await delay(500);
            return getFromStorage();
        } catch (error) {
            return rejectWithValue('Failed to fetch reservations');
        }
    }
);

export const createReservation = createAsyncThunk(
    'reservations/createReservation',
    async (reservationData, { rejectWithValue }) => {
        try {
            await delay(800);

            const newReservation = {
                id: Date.now(),
                ...reservationData,
                status: 'confirmed',
                createdAt: new Date().toISOString(),
                // Add fake station details for display
                station: {
                    name: 'Charging Station #' + reservationData.stationId,
                    location: { address: 'Tirana, Albania' }
                }
            };

            const current = getFromStorage();
            const updated = [newReservation, ...current];
            saveToStorage(updated);

            return newReservation;
        } catch (error) {
            return rejectWithValue('Failed to create reservation');
        }
    }
);

export const cancelReservation = createAsyncThunk(
    'reservations/cancelReservation',
    async (id, { rejectWithValue }) => {
        try {
            await delay(600);

            const current = getFromStorage();
            const updated = current.map(r =>
                r.id === id ? { ...r, status: 'cancelled' } : r
            );
            saveToStorage(updated);

            return id;
        } catch (error) {
            return rejectWithValue('Failed to cancel reservation');
        }
    }
);

const reservationsSlice = createSlice({
    name: 'reservations',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            // Fetch reservations
            .addCase(fetchMyReservations.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchMyReservations.fulfilled, (state, action) => {
                state.loading = false;
                state.reservations = action.payload;
            })
            .addCase(fetchMyReservations.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Create reservation
            .addCase(createReservation.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createReservation.fulfilled, (state, action) => {
                state.loading = false;
                state.currentReservation = action.payload;
                state.reservations.unshift(action.payload);
            })
            .addCase(createReservation.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Cancel reservation
            .addCase(cancelReservation.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(cancelReservation.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.reservations.findIndex(r => r.id === action.payload.id);
                if (index !== -1) {
                    state.reservations[index] = action.payload;
                }
            })
            .addCase(cancelReservation.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
});

export const { clearError } = reservationsSlice.actions;
export default reservationsSlice.reducer;
