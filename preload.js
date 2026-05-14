const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  notify: (opts) => ipcRenderer.invoke('notify', opts),
  setAlwaysOnTop: (flag) => ipcRenderer.invoke('set-always-on-top', flag),
});
