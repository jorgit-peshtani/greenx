import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import stationsReducer from './slices/stationsSlice';
import reservationsReducer from './slices/reservationsSlice';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        stations: stationsReducer,
        reservations: reservationsReducer
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: ['stations/setSelectedStation'],
                ignoredPaths: ['stations.selectedStation']
            }
        })
});
