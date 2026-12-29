const { app, BrowserWindow, Tray, Menu, ipcMain, screen } = require('electron');
const path = require('path');

let win, tray, normalBounds, quitting = false;
const icon = path.join(__dirname, 'icon.png');

function show() { win.show(); win.focus(); }

// full: 큰 캘린더 / float: 항상 위에 뜨는 작은 캘린더
let floatBounds;
function setMode(name) {
  if (name === 'float' && !normalBounds) {
    if (win.isMaximized()) win.unmaximize();
    normalBounds = win.getBounds();
    const area = screen.getDisplayMatching(normalBounds).workArea;
    win.setBounds(floatBounds || { x: area.x + area.width - 356, y: area.y + 16, width: 340, height: 580 });
    win.setAlwaysOnTop(true);
  } else if (name === 'full' && normalBounds) {
    floatBounds = win.getBounds();
    win.setAlwaysOnTop(false);
    win.setBounds(normalBounds);
    normalBounds = null;
  }
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', show);
  app.on('before-quit', () => { quitting = true; });
  app.whenReady().then(() => {
    app.setAppUserModelId('kr.coco.calendar'); // 윈도우 알림에 필요
    win = new BrowserWindow({
      width: 1200, height: 860, minWidth: 340, minHeight: 420,
      icon, frame: false,
      webPreferences: { preload: path.join(__dirname, 'preload.js'), backgroundThrottling: false },
    });
    win.removeMenu();
    win.loadFile('index.html');
    ipcMain.on('mode', (_e, name) => setMode(name));
    ipcMain.on('win', (_e, action) => (action === 'min' ? win.minimize() : win.close()));

    // 닫기(X)를 눌러도 트레이에 남아 알람이 울림
    win.on('close', (e) => { if (!quitting) { e.preventDefault(); win.hide(); } });

    tray = new Tray(icon);
    tray.setToolTip('코코캘린더');
    tray.on('click', show);
    tray.setContextMenu(Menu.buildFromTemplate([
      { label: '열기', click: show },
      {
        label: '윈도우 시작 시 자동 실행', type: 'checkbox',
        checked: app.getLoginItemSettings().openAtLogin,
        click: (item) => app.setLoginItemSettings({ openAtLogin: item.checked }),
      },
      { type: 'separator' },
      { label: '종료', click: () => app.quit() },
    ]));
  });
}
