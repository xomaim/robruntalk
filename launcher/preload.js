const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('launcher', {
  getData: () => ipcRenderer.invoke('data:get'),
  getSettings: () => ipcRenderer.invoke('settings:get'),
  setSettings: (s) => ipcRenderer.invoke('settings:set', s),
  pickAvatar: () => ipcRenderer.invoke('avatar:pick'),
  play: () => ipcRenderer.invoke('game:play'),
  maximize: () => ipcRenderer.send('win:maximize'),
  minimize: () => ipcRenderer.send('win:minimize'),
  close: () => ipcRenderer.send('win:close')
});
