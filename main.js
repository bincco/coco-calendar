const { app, BrowserWindow, Tray, Menu, ipcMain, screen, dialog } = require('electron');
const { autoUpdater } = require('electron-updater');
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

// 자동 업데이트: GitHub Releases의 새 버전을 받아 설치
let manualCheck = false;
function tell(message) { dialog.showMessageBox({ title: '코코캘린더', message }); }

function setupUpdater() {
  autoUpdater.on('update-not-available', () => {
    if (manualCheck) tell(`최신 버전이에요. (v${app.getVersion()})`);
    manualCheck = false;
  });
  autoUpdater.on('update-available', (info) => {
    if (manualCheck) tell(`새 버전 v${info.version}을 내려받는 중이에요.`);
    manualCheck = false;
  });
  autoUpdater.on('error', () => {
    if (manualCheck) tell('업데이트를 확인하지 못했어요. 잠시 후 다시 시도해 주세요.');
    manualCheck = false;
  });
  autoUpdater.on('update-downloaded', async (info) => {
    const { response } = await dialog.showMessageBox({
      title: '코코캘린더 업데이트',
      message: `새 버전 v${info.version}이 준비됐어요.`,
      detail: '지금 다시 시작해 설치할까요? "나중에"를 고르면 종료할 때 설치돼요.',
      buttons: ['지금 설치', '나중에'], defaultId: 0, cancelId: 1,
    });
    if (response === 0) { quitting = true; autoUpdater.quitAndInstall(); }
  });
  check();
  setInterval(check, 4 * 60 * 60 * 1000);
}

function check() {
  if (app.isPackaged) autoUpdater.checkForUpdates().catch(() => {});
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
      {
        label: `업데이트 확인 (현재 v${app.getVersion()})`,
        click: () => {
          if (!app.isPackaged) return tell('설치한 프로그램에서만 업데이트를 확인할 수 있어요.');
          manualCheck = true;
          check();
        },
      },
      { type: 'separator' },
      { label: '종료', click: () => app.quit() },
    ]));
    setupUpdater();
  });
}
