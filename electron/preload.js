// Preload — exposes a minimal, safe API surface to the renderer via contextBridge.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // File operations
  readFile: (filePath) => ipcRenderer.invoke('file:read', filePath),
  saveFile: (filePath, content) => ipcRenderer.invoke('file:save', { filePath, content }),
  saveFileAs: (content, defaultName) => ipcRenderer.invoke('file:saveAs', { content, defaultName }),

  // Export
  exportSave: ({ data, ext, defaultName, isBase64 }) =>
    ipcRenderer.invoke('export:save', { data, ext, defaultName, isBase64 }),

  // Settings & recents
  getSettings: () => ipcRenderer.invoke('store:getSettings'),
  setSettings: (settings) => ipcRenderer.invoke('store:setSettings', settings),
  getRecents: () => ipcRenderer.invoke('store:getRecents'),
  clearRecents: () => ipcRenderer.invoke('store:clearRecents'),

  // Window
  setTitle: (title) => ipcRenderer.invoke('window:setTitle', title),
  confirmClose: () => ipcRenderer.invoke('window:confirmClose'),

  // Menu / main-process driven actions
  onMenuAction: (handler) => {
    const listener = (_e, payload) => handler(payload);
    ipcRenderer.on('menu:action', listener);
    return () => ipcRenderer.removeListener('menu:action', listener);
  },
});
