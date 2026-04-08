const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const bcrypt = require('bcryptjs');
const { 
    initDb, createUser, updateUser, deleteUser, getUserByEmail, getAllUsers,
    getAllStations, createStation, updateStation, deleteStation,
    getAllReservations, deleteReservation
} = require('./db.cjs');

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            preload: path.join(__dirname, 'preload.cjs'),
            nodeIntegration: false,
            contextIsolation: true,
        },
    });

    const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
    const startUrl = isDev
        ? 'http://localhost:5173'
        : `file://${path.join(__dirname, '../dist/index.html')}`;

    mainWindow.loadURL(startUrl);

    // mainWindow.webContents.openDevTools();
}

app.whenReady().then(() => {
    initDb();
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

// IPC Handlers
ipcMain.handle('login', async (event, { email, password }) => {
    try {
        const user = await getUserByEmail(email);
        if (!user) throw new Error('User not found');
        
        // Use bcrypt for hashed passwords (default from backend)
        const isMatch = await bcrypt.compare(password, user.password);
        // Fallback for plain text (legacy/admin seeds)
        const isPlainMatch = user.password === password;
        
        if (!isMatch && !isPlainMatch) {
            throw new Error('Invalid credentials');
        }

        // ROLE CHECK
        if (user.role !== 'admin') {
            throw new Error('Access Denied: Only administrators can log in here.');
        }

        return { success: true, user: { id: user.id, username: user.username, email: user.email, role: user.role } };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('register', async (event, { username, email, password, role }) => {
    try {
        const user = await createUser(username, email, password, role || 'admin');
        return { success: true, userId: user.id };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('add-user', async (event, { username, email, password, role }) => {
    try {
        const user = await createUser(username, email, password, role);
        return { success: true, user };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('update-user', async (event, { id, username, email, role }) => {
    try {
        const user = await updateUser(id, { username, email, role });
        return { success: true, user };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('delete-user', async (event, id) => {
    try {
        await deleteUser(id);
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('get-users', async () => {
    try {
        const users = await getAllUsers();
        return { success: true, users };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

// Stations Handlers
ipcMain.handle('get-stations', async () => {
    try {
        const stations = await getAllStations();
        return { success: true, stations };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('add-station', async (event, data) => {
    try {
        const station = await createStation(data);
        return { success: true, station };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('update-station', async (event, { id, ...data }) => {
    try {
        const station = await updateStation(id, data);
        return { success: true, station };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('delete-station', async (event, id) => {
    try {
        await deleteStation(id);
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

// Reservations Handlers
ipcMain.handle('get-reservations', async () => {
    try {
        const reservations = await getAllReservations();
        return { success: true, reservations };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('delete-reservation', async (event, id) => {
    try {
        await deleteReservation(id);
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
});
