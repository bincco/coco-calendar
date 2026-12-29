const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('cocoDesktop', {
  mode: (name) => ipcRenderer.send('mode', name),
  win: (action) => ipcRenderer.send('win', action),
});
