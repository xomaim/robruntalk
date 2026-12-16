const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const fs = require('fs');
const path = require('path');

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

const settingsFile = () => path.join(app.getPath('userData'), 'settings.json');
const defaults = { displayName: 'Player', avatar: '', launchUrl: '', closeOnPlay: true };

function loadSettings() {
  try { return { ...defaults, ...JSON.parse(fs.readFileSync(settingsFile(), 'utf8')) }; }
  catch { return { ...defaults }; }
}
function saveSettings(s) {
  fs.mkdirSync(path.dirname(settingsFile()), { recursive: true });
  fs.writeFileSync(settingsFile(), JSON.stringify(s, null, 2));
}

let win;
function createWindow() {
  win = new BrowserWindow({
    width: 1100, height: 650, minWidth: 900, minHeight: 560,
    backgroundColor: '#000000', frame: false, show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false }
  });
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  win.once('ready-to-show', () => win.show());
}

ipcMain.handle('data:get', () => JSON.parse(fs.readFileSync(path.join(__dirname, 'game-data.json'), 'utf8')));
ipcMain.handle('settings:get', () => loadSettings());
ipcMain.handle('settings:set', (_e, s) => { const merged = { ...loadSettings(), ...s }; saveSettings(merged); return merged; });

ipcMain.handle('avatar:pick', async () => {
  const r = await dialog.showOpenDialog(win, { title: 'Choose your avatar', properties: ['openFile'], filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif'] }] });
  if (r.canceled) return null;
  const file = r.filePaths[0];
  if (fs.statSync(file).size > 2 * 1024 * 1024) return { error: 'Image must be under 2 MB.' };
  const ext = path.extname(file).slice(1).toLowerCase().replace('jpg', 'jpeg');
  const dataUrl = `data:image/${ext};base64,` + fs.readFileSync(file).toString('base64');
  const merged = { ...loadSettings(), avatar: dataUrl };
  saveSettings(merged);
  return merged;
});

ipcMain.handle('game:play', async () => {
  const s = loadSettings();
  const gd = JSON.parse(fs.readFileSync(path.join(__dirname, 'game-data.json'), 'utf8'));
  const url = s.launchUrl || gd.launchUrl;
  try {
    await shell.openExternal(url);
    if (s.closeOnPlay) setTimeout(() => app.quit(), 2000);
    return { ok: true };
  } catch (e) { return { ok: false, error: 'Could not start the game. Is Steam installed?' }; }
});

ipcMain.on('win:minimize', () => win.minimize());
ipcMain.on('win:close', () => app.quit());

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
