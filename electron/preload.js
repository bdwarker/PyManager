const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  getVersions: () => ipcRenderer.invoke('get-versions'),
  getAvailableVersions: () => ipcRenderer.invoke('get-available-versions'),
  installVersion: (versionObj) => ipcRenderer.invoke('install-version', versionObj),
  getPipPackages: (version) => ipcRenderer.invoke('get-pip-packages', version),
  onProgress: (callback) => ipcRenderer.on('install-progress', (_event, value) => callback(value)),
  removeProgressListeners: () => ipcRenderer.removeAllListeners('install-progress')
})
