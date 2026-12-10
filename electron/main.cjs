const { app, BrowserWindow, Menu, shell, screen } = require('electron');
const path = require('path');

// Chromium scales by 1.2^level, so one level is +20% — a step that is actually noticeable.
const ZOOM_STEP = 1;

// The test build and `electron .` have the same app identity as the release, so Electron would put
// them in the release profile (%APPDATA%\youtube-dashboard-vision). Anything added while testing
// then shows up when the release exe is started on the same machine, which looks like channels
// shipped inside the build. Only the packaged release uses the normal profile; the test build marks
// itself with build.extraMetadata.testBuild (see the electron:build:test script).
const isTestProfile = !app.isPackaged || require('../package.json').testBuild === true;
if (isTestProfile) {
  app.setPath('userData', path.join(app.getPath('appData'), 'youtube-dashboard-vision-test'));
}

let mainWindow = null;

function createWindow() {
  // Never open larger than the display's work area. On a scaled screen the work area is
  // smaller in DIP than 1280x800 (1366x768 @150% is roughly 911x465), and a taller window
  // puts its bottom edge off-screen, where the last cards cannot be reached. The minimum
  // sizes are clamped too, otherwise minHeight would force the window back past the edge.
  const { workArea } = screen.getPrimaryDisplay();
  const win = new BrowserWindow({
    width: Math.min(1280, workArea.width),
    height: Math.min(800, workArea.height),
    minWidth: Math.min(800, workArea.width),
    minHeight: Math.min(600, workArea.height),
    title: 'YouTube Dashboard Vision',
    icon: path.join(__dirname, '../public/app-icon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
    autoHideMenuBar: true,
    show: false,
  });

  mainWindow = win;
  win.on('closed', () => { mainWindow = null; });

  // Load the built single-file HTML
  win.loadFile(path.join(__dirname, '../dist/index.html'));

  // Channel links point at youtube.com with target="_blank". Open them in the user's own
  // browser, where their YouTube session lives, instead of spawning a second app window
  // that would show the consent page without any login.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  // Show window when ready to prevent visual flash + restore saved zoom
  win.once('ready-to-show', () => {
    win.show();
    // Restore saved zoom level
    win.webContents.executeJavaScript(
      `try { JSON.parse(localStorage.getItem('yt-zoom') || '0') } catch { 0 }`
    ).then((level) => {
      if (level && typeof level === 'number') win.webContents.setZoomLevel(level);
    }).catch(() => {});
  });

  // Save zoom helper
  const saveZoom = () => {
    const level = win.webContents.getZoomLevel();
    win.webContents.executeJavaScript(`localStorage.setItem('yt-zoom', '${level}')`).catch(() => {});
  };

  // Zoom shortcuts via before-input-event (selective — only intercepts Ctrl+zoom keys)
  win.webContents.on('before-input-event', (event, input) => {
    if (!input.control && !input.meta) return;
    if (input.key === '=' || input.key === '+') {
      win.webContents.setZoomLevel(win.webContents.getZoomLevel() + ZOOM_STEP);
      saveZoom();
      event.preventDefault();
    } else if (input.key === '-') {
      win.webContents.setZoomLevel(win.webContents.getZoomLevel() - ZOOM_STEP);
      saveZoom();
      event.preventDefault();
    } else if (input.key === '0') {
      win.webContents.setZoomLevel(0);
      saveZoom();
      event.preventDefault();
    }
  });

  // Application menu (hidden) — DevTools, reload, fullscreen only
  const menuTemplate = [
    {
      label: 'View',
      submenu: [
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'reload' },
        { role: 'forceReload' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ]
    }
  ];
  const menu = Menu.buildFromTemplate(menuTemplate);
  Menu.setApplicationMenu(menu);

  // Right-click context menu with Cut/Copy/Paste/Select All
  win.webContents.on('context-menu', (event, params) => {
    const template = [];
    if (params.isEditable) {
      template.push({ label: 'Cut', accelerator: 'CmdOrCtrl+X', role: 'cut' });
    }
    if (params.selectionText) {
      template.push({ label: 'Copy', accelerator: 'CmdOrCtrl+C', role: 'copy' });
    }
    if (params.isEditable) {
      template.push({ label: 'Paste', accelerator: 'CmdOrCtrl+V', role: 'paste' });
      template.push({ label: 'Select All', accelerator: 'CmdOrCtrl+A', role: 'selectAll' });
    }
    if (template.length > 0) {
      const menu = Menu.buildFromTemplate(template);
      menu.popup({ window: win });
    }
  });
}

// Two instances would share one userData profile, and the second one can read
// but not write it — anything changed there is lost when it closes. Keep a single
// instance and bring the existing window forward instead.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  });

  app.whenReady().then(createWindow);
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
