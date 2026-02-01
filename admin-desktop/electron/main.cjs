const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { initDb, createUser, updateUser, deleteUser, getUserByEmail, getAllUsers } = require('./db.cjs');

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

    if (isDev) {
        mainWindow.webContents.openDevTools();
    }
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
        if (user.password !== password) throw new Error('Invalid password');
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
