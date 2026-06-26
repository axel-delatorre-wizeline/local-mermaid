// Electron main process — window, native menu, IPC for filesystem + persistence.
// CommonJS (package.json has no "type": "module").
const { app, BrowserWindow, Menu, dialog, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const Store = require('electron-store');

const store = new Store({
  defaults: {
    recents: [],
    settings: {
      theme: 'system',
      previewTheme: 'default',
      editorFontFamily: 'monospace',
      editorFontSize: 14,
      autoSaveInterval: 0,
    },
  },
});

let mainWindow = null;

// Dev: load the Vite dev server. Prod (packaged) or ELECTRON_USE_DIST=1: load built files.
const useDist = app.isPackaged || process.env.ELECTRON_USE_DIST === '1';
const isDev = !useDist;

function getRecents() {
  return store.get('recents', []);
}

function addRecent(filePath) {
  if (!filePath) return;
  let recents = getRecents().filter((p) => p !== filePath);
  recents.unshift(filePath);
  recents = recents.slice(0, 10); // last 10 (FR-10 groundwork)
  store.set('recents', recents);
  rebuildMenu();
}

function sendMenuAction(action, payload) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('menu:action', { action, payload });
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    title: 'Local Mermaid',
    backgroundColor: '#1e1e1e',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  if (isDev) {
    const url = process.env.ELECTRON_START_URL || 'http://localhost:5173';
    mainWindow.loadURL(url);
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  // Intercept close to allow the renderer to confirm unsaved changes (US-01).
  mainWindow.on('close', (e) => {
    if (mainWindow.__forceClose) return;
    e.preventDefault();
    sendMenuAction('app:close-request');
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function buildMenu() {
  const isMac = process.platform === 'darwin';

  const recents = getRecents();
  const recentSubmenu =
    recents.length > 0
      ? recents
          .map((p) => {
            const exists = fs.existsSync(p);
            return {
              label: exists ? p : `${path.basename(p)} (missing)`,
              enabled: exists,
              toolTip: exists ? p : 'File not found',
              click: () => openSpecificFile(p),
            };
          })
          .concat([
            { type: 'separator' },
            { label: 'Clear Recent Files', click: () => { store.set('recents', []); rebuildMenu(); } },
          ])
      : [{ label: 'No Recent Files', enabled: false }];

  const template = [
    ...(isMac
      ? [{
          label: app.name,
          submenu: [
            { role: 'about' },
            { type: 'separator' },
            { label: 'Preferences…', accelerator: 'CmdOrCtrl+,', click: () => sendMenuAction('app:preferences') },
            { type: 'separator' },
            { role: 'services' },
            { type: 'separator' },
            { role: 'hide' },
            { role: 'hideOthers' },
            { role: 'unhide' },
            { type: 'separator' },
            { role: 'quit' },
          ],
        }]
      : []),
    {
      label: 'File',
      submenu: [
        { label: 'New…', accelerator: 'CmdOrCtrl+N', click: () => sendMenuAction('file:new') },
        { label: 'Open…', accelerator: 'CmdOrCtrl+O', click: () => openFileDialog() },
        { label: 'Open Recent', submenu: recentSubmenu },
        { type: 'separator' },
        { label: 'Save', accelerator: 'CmdOrCtrl+S', click: () => sendMenuAction('file:save') },
        { label: 'Save As…', accelerator: 'CmdOrCtrl+Shift+S', click: () => sendMenuAction('file:saveAs') },
        { label: 'Close Tab', accelerator: 'CmdOrCtrl+W', click: () => sendMenuAction('tab:close') },
        { type: 'separator' },
        {
          label: 'Export',
          submenu: [
            { label: 'SVG…', accelerator: 'CmdOrCtrl+E', click: () => sendMenuAction('export:svg') },
            { label: 'PNG (1x)…', click: () => sendMenuAction('export:png', { scale: 1 }) },
            { label: 'PNG (2x)…', click: () => sendMenuAction('export:png', { scale: 2 }) },
            { label: 'PNG (3x)…', click: () => sendMenuAction('export:png', { scale: 3 }) },
          ],
        },
        { label: 'Copy Diagram as SVG', accelerator: 'CmdOrCtrl+Shift+C', click: () => sendMenuAction('file:copySVG') },
        ...(isMac ? [] : [
          { type: 'separator' },
          { label: 'Preferences…', accelerator: 'CmdOrCtrl+,', click: () => sendMenuAction('app:preferences') },
        ]),
        { type: 'separator' },
        isMac ? { role: 'close' } : { role: 'quit' },
      ],
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' },
        { type: 'separator' },
        { label: 'Find / Replace', accelerator: 'CmdOrCtrl+F', click: () => sendMenuAction('edit:find') },
      ],
    },
    {
      label: 'View',
      submenu: [
        { label: 'Command Palette…', accelerator: 'CmdOrCtrl+P', click: () => sendMenuAction('app:commandPalette') },
        { type: 'separator' },
        { label: 'Toggle Theme', accelerator: 'CmdOrCtrl+Shift+L', click: () => sendMenuAction('view:toggle-theme') },
        { type: 'separator' },
        { label: 'Zoom In', accelerator: 'CmdOrCtrl+Plus', click: () => sendMenuAction('view:zoom-in') },
        { label: 'Zoom Out', accelerator: 'CmdOrCtrl+-', click: () => sendMenuAction('view:zoom-out') },
        { label: 'Reset Zoom', accelerator: 'CmdOrCtrl+0', click: () => sendMenuAction('view:zoom-reset') },
        { type: 'separator' },
        { role: 'toggleDevTools' },
        { role: 'reload' },
      ],
    },
  ];

  return Menu.buildFromTemplate(template);
}

function rebuildMenu() {
  Menu.setApplicationMenu(buildMenu());
}

// --- File operations ---------------------------------------------------------

async function openFileDialog() {
  if (!mainWindow) return;
  const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
    title: 'Open Mermaid File',
    filters: [
      { name: 'Mermaid', extensions: ['mmd', 'mermaid'] },
      { name: 'All Files', extensions: ['*'] },
    ],
    properties: ['openFile'],
  });
  if (canceled || !filePaths.length) return;
  openSpecificFile(filePaths[0]);
}

function openSpecificFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    addRecent(filePath);
    sendMenuAction('file:opened', { filePath, content });
  } catch (err) {
    dialog.showErrorBox('Open Failed', `Could not open file:\n${err.message}`);
  }
}

ipcMain.handle('file:read', async (_e, filePath) => {
  const content = fs.readFileSync(filePath, 'utf-8');
  return { filePath, content };
});

ipcMain.handle('file:save', async (_e, { filePath, content }) => {
  if (!filePath) {
    return await saveAs(content);
  }
  fs.writeFileSync(filePath, content, 'utf-8');
  addRecent(filePath);
  return { filePath, canceled: false };
});

ipcMain.handle('file:saveAs', async (_e, { content, defaultName }) => {
  return await saveAs(content, defaultName);
});

async function saveAs(content, defaultName) {
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: 'Save Mermaid File',
    defaultPath: defaultName || 'diagram.mmd',
    filters: [{ name: 'Mermaid', extensions: ['mmd'] }],
  });
  if (canceled || !filePath) return { canceled: true };
  fs.writeFileSync(filePath, content ?? '', 'utf-8');
  addRecent(filePath);
  return { filePath, canceled: false };
}

// --- Export (write rendered bytes produced by the renderer) ------------------

ipcMain.handle('export:save', async (_e, { data, ext, defaultName, isBase64 }) => {
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: `Export ${ext.toUpperCase()}`,
    defaultPath: defaultName || `diagram.${ext}`,
    filters: [{ name: ext.toUpperCase(), extensions: [ext] }],
  });
  if (canceled || !filePath) return { canceled: true };
  const buffer = isBase64 ? Buffer.from(data, 'base64') : Buffer.from(data, 'utf-8');
  fs.writeFileSync(filePath, buffer);
  return { filePath, canceled: false };
});

// --- Settings / recents persistence ------------------------------------------

ipcMain.handle('store:getSettings', () => store.get('settings'));
ipcMain.handle('store:setSettings', (_e, settings) => {
  store.set('settings', { ...store.get('settings'), ...settings });
  return store.get('settings');
});
ipcMain.handle('store:getRecents', () => getRecents());
ipcMain.handle('store:clearRecents', () => { store.set('recents', []); rebuildMenu(); return []; });

// --- Window title (dirty indicator, FR-14) -----------------------------------

ipcMain.handle('window:setTitle', (_e, title) => {
  if (mainWindow) mainWindow.setTitle(title);
});

// Renderer confirms it is safe to close (after handling unsaved changes).
ipcMain.handle('window:confirmClose', () => {
  if (mainWindow) {
    mainWindow.__forceClose = true;
    mainWindow.close();
  }
});

// --- App lifecycle -----------------------------------------------------------

app.whenReady().then(() => {
  createWindow();
  rebuildMenu();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
