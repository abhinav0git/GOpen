const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  checkAuth: () => ipcRenderer.invoke('check-auth'),
  getAuthUrl: () => ipcRenderer.invoke('get-auth-url'),
  uploadFile: (filePath) => ipcRenderer.invoke('upload-file', filePath),
  getRecentFiles: () => ipcRenderer.invoke('get-recent-files'),
  clearAuth: () => ipcRenderer.invoke('clear-auth'),
  quitApp: () => ipcRenderer.invoke('quit-app'),
  openCredentialsFolder: () => ipcRenderer.invoke('open-credentials-folder'),
  onFileError: (callback) => {
    const listener = (event, message) => callback(message);
    ipcRenderer.on('file-error', listener);
    return () => ipcRenderer.removeListener('file-error', listener);
  },
  onAuthSuccess: (callback) => {
    const listener = () => callback();
    ipcRenderer.on('auth-success', listener);
    return () => ipcRenderer.removeListener('auth-success', listener);
  },
  onRecentFilesUpdated: (callback) => {
    const listener = (event, files) => callback(files);
    ipcRenderer.on('recent-files-updated', listener);
    return () => ipcRenderer.removeListener('recent-files-updated', listener);
  },
});
