const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
    login: (credentials) => ipcRenderer.invoke('login', credentials),
    register: (user) => ipcRenderer.invoke('register', user), // keep for public register if needed
    addUser: (user) => ipcRenderer.invoke('add-user', user),
    updateUser: (user) => ipcRenderer.invoke('update-user', user),
    deleteUser: (id) => ipcRenderer.invoke('delete-user', id),
    getUsers: () => ipcRenderer.invoke('get-users'),
    // Stations
    getStations: () => ipcRenderer.invoke('get-stations'),
    addStation: (data) => ipcRenderer.invoke('add-station', data),
    updateStation: (data) => ipcRenderer.invoke('update-station', data),
    deleteStation: (id) => ipcRenderer.invoke('delete-station', id),
    // Reservations
    getReservations: () => ipcRenderer.invoke('get-reservations'),
    deleteReservation: (id) => ipcRenderer.invoke('delete-reservation', id),
});
