const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  checkAuth: () => ipcRenderer.invoke('check-auth'),
  getAuthUrl: () => ipcRenderer.invoke('get-auth-url'),
  uploadCSV: (filePath) => ipcRenderer.invoke('upload-csv', filePath),
  clearAuth: () => ipcRenderer.invoke('clear-auth'),
  onFileError: (callback) => {
    ipcRenderer.on('file-error', (event, message) => callback(message));
  },
  onAuthSuccess: (callback) => {
    ipcRenderer.on('auth-success', (event) => callback());
  },
});
