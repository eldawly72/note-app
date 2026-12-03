const { app, BrowserWindow, shell, Menu, session } = require('electron');
const path = require('path');
const URL_APP = 'https://daftar-notes.pages.dev/';
const HOST = 'daftar-notes.pages.dev';
const GOOGLE = /^https:\/\/accounts\.google\.com\//;
if (!app.requestSingleInstanceLock()) { app.quit(); }
let win;
function create() {
  const ua = session.defaultSession.getUserAgent().replace(/\s?Electron\/[\d.]+/, '').replace(/\s?note-app\/[\d.]+/i, '').replace(/\s?Note\/[\d.]+/, '');
  session.defaultSession.setUserAgent(ua);
  win = new BrowserWindow({ width: 1100, height: 760, minWidth: 380, minHeight: 500, title: 'نوته', icon: path.join(__dirname, 'icon.png'), backgroundColor: '#faf7f0', autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true } });
  Menu.setApplicationMenu(null);
  win.loadURL(URL_APP, { userAgent: ua });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (GOOGLE.test(url)) return { action: 'allow', overrideBrowserWindowOptions: { width: 500, height: 680, autoHideMenuBar: true, title: 'Google', parent: win, modal: false, webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true } } };
    if (/^https?:\/\//.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    let h = ''; try { h = new URL(url).hostname; } catch (_) {}
    if (h !== HOST) { e.preventDefault(); if (/^https?:\/\//.test(url)) shell.openExternal(url); }
  });
  win.webContents.on('did-fail-load', (_e, code, _d, _u, isMain) => { if (isMain && code !== -3) setTimeout(() => win && win.loadURL(URL_APP), 4000); });
}
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(create);
app.on('window-all-closed', () => app.quit());
