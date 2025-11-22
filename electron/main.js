const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')

function createWindow() {
    const win = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true
        },
        titleBarStyle: 'hidden', // Custom title bar
        titleBarOverlay: {
            color: '#00000000',
            symbolColor: '#ffffff',
            height: 30
        }
    })

    // Load the built index.html
    win.loadFile(path.join(__dirname, '../dist/index.html'));

    // Open DevTools in development
    // win.webContents.openDevTools();
}

app.whenReady().then(() => {
    createWindow()

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow()
        }
    })
})

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit()
    }
})

const pythonManager = require('./python-manager');

// IPC Handlers
ipcMain.handle('get-versions', async () => {
    return await pythonManager.getInstalledVersions();
});

ipcMain.handle('get-available-versions', async () => {
    return await pythonManager.getAvailableVersions();
});

ipcMain.handle('install-version', async (event, versionObj) => {
    return await pythonManager.installVersion(versionObj, (progress) => {
        event.sender.send('install-progress', progress);
    });
});

ipcMain.handle('get-pip-packages', async (event, version) => {
    return await pythonManager.getPipPackages(version);
});
