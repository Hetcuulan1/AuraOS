/* ==========================================================================
   AuraOS Shell Controller — Boot Menu, 1234 Login, 3-Island Bar, App Menus
   ========================================================================== */

(function (global) {
  const CFG_KEY = 'auraos_cfg_v4';
  const ALL_APP_ORDER = ['explorer', 'notes', 'code', 'terminal', 'studio', 'music', 'monitor', 'browser', 'settings'];

  const defaultCfg = {
    theme: 'dark',
    accent: 'blue',
    wallpaper: 'wp-aura',
    customWallpaper: null,
    controls: 'hybrid',
    blur: 28,
    depthBlur: 'on',
    gpuEco: 'off',
    reduceMotion: 'off',
    clock24h: true,
    showSeconds: false,
    defaultBootMode: 'hybrid-dark',
    fastBoot: false,
    requirePin: true,
    pin: '1234',
    pinnedDock: [...ALL_APP_ORDER],
    desktopShortcuts: ['studio'],
    desktopPositions: {},
    widgetPos: null,
    widgetPinned: false,
    widgetVisible: true
  };

  let cfg = { ...defaultCfg };
  let firstUnlockDone = false;
  const notifications = [
    { title: 'Welcome to AuraOS 1.0', body: 'macOS clarity × Windows 11 productivity. Right-click any app icon or press Ctrl+K for Spotlight.', time: 'Just now' },
    { title: 'Tip: Native Rename & Snap', body: 'Right-click files (or press F2) for the in-OS rename dialog, and hover Maximize for Snap Layouts.', time: 'Just now' }
  ];

  let calViewDate = new Date();
  let spotlightIdx = 0;
  let spotlightItems = [];
  let activeDialogCleanup = null;

  /* ------------------------------------------------------------------------
     Config & Appearance
     ------------------------------------------------------------------------ */
  function loadCfg() {
    try {
      const saved = JSON.parse(localStorage.getItem(CFG_KEY) || 'null');
      if (saved) cfg = { ...defaultCfg, ...saved };
      if (!Array.isArray(cfg.pinnedDock) || !cfg.pinnedDock.length) {
        cfg.pinnedDock = [...ALL_APP_ORDER];
      }
    } catch (_) {}
    applyCfg();
  }

  function saveCfg() {
    try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch (_) {}
  }

  function applyCfg() {
    document.documentElement.dataset.theme = cfg.theme;
    document.documentElement.dataset.accent = cfg.accent;
    document.documentElement.dataset.controls = cfg.controls;
    document.documentElement.dataset.depthBlur = cfg.depthBlur || 'on';
    document.documentElement.dataset.gpuEco = cfg.gpuEco || 'off';
    document.documentElement.dataset.reduceMotion = cfg.reduceMotion || 'off';
    document.documentElement.style.setProperty('--blur-strength', (cfg.gpuEco === 'on' ? Math.min(cfg.blur, 12) : cfg.blur) + 'px');

    const wp = document.getElementById('wallpaper');
    wp.className = 'wallpaper ' + (cfg.customWallpaper ? '' : cfg.wallpaper);
    wp.style.backgroundImage = cfg.customWallpaper ? `url("${cfg.customWallpaper}")` : '';

    const themeLabel = document.getElementById('cc-theme-label');
    if (themeLabel) themeLabel.textContent = cfg.theme === 'dark' ? 'Dark Mode' : 'Light Mode';
    const ctrlBtn = document.getElementById('cc-controls-toggle');
    if (ctrlBtn) {
      const map = { hybrid: 'Hybrid', macos: 'macOS', windows: 'Windows' };
      ctrlBtn.textContent = 'Controls: ' + (map[cfg.controls] || 'Hybrid');
    }
    applyWidgetState();
  }

  function setTheme(theme) { cfg.theme = theme; saveCfg(); applyCfg(); }
  function setAccent(accent) { cfg.accent = accent; saveCfg(); applyCfg(); }
  function setWallpaper(wp) { cfg.wallpaper = wp; cfg.customWallpaper = null; saveCfg(); applyCfg(); }
  function setCustomWallpaper(url) { cfg.customWallpaper = url; saveCfg(); applyCfg(); }
  function setControls(mode) { cfg.controls = mode; saveCfg(); applyCfg(); }
  function setBlur(px) { cfg.blur = px; saveCfg(); applyCfg(); }
  function setDepthBlur(val) { cfg.depthBlur = val; saveCfg(); applyCfg(); }
  function setGpuEco(val) { cfg.gpuEco = val; saveCfg(); applyCfg(); }
  function setReduceMotion(val) { cfg.reduceMotion = val; saveCfg(); applyCfg(); }
  function updateSettings(patch) {
    Object.assign(cfg, patch);
    saveCfg();
    applyCfg();
    updateClocks();
  }
  function resetDockDefaults() {
    cfg.pinnedDock = [...ALL_APP_ORDER];
    saveCfg();
    renderDock();
    onWindowStateChange(WM.getActiveWindow(), WM.getAllWindows());
    toast('Dock Reset', 'Restored default Dock apps and removed custom separators.');
  }

  function toggleDesktopShortcut(appId) {
    if (!Array.isArray(cfg.desktopShortcuts)) cfg.desktopShortcuts = [];
    const idx = cfg.desktopShortcuts.indexOf(appId);
    const appName = AuraApps.APPS[appId]?.name || appId;
    if (idx >= 0) {
      cfg.desktopShortcuts.splice(idx, 1);
      if (cfg.desktopPositions) delete cfg.desktopPositions['app:' + appId];
      toast('Desktop Shortcut', `Removed ${appName} from Desktop.`);
    } else {
      cfg.desktopShortcuts.push(appId);
      toast('Desktop Shortcut', `Added ${appName} shortcut to Desktop.`);
    }
    saveCfg();
    renderDesktopIcons();
  }

  function autoArrangeDesktop() {
    cfg.desktopPositions = {};
    saveCfg();
    renderDesktopIcons();
    toast('Desktop', 'Auto-arranged desktop icons.');
  }

  function togglePinDock(appId) {
    const idx = cfg.pinnedDock.indexOf(appId);
    if (idx >= 0) {
      cfg.pinnedDock.splice(idx, 1);
      toast('Dock Updated', `Unpinned ${AuraApps.APPS[appId]?.name || appId} from Dock.`);
    } else {
      cfg.pinnedDock.push(appId);
      toast('Dock Updated', `Pinned ${AuraApps.APPS[appId]?.name || appId} to Dock.`);
    }
    saveCfg();
    renderDock();
    onWindowStateChange(WM.getActiveWindow(), WM.getAllWindows());
  }

  /* ------------------------------------------------------------------------
     Native In-OS Modal Dialog (Rename / New Folder / New File)
     ------------------------------------------------------------------------ */
  function showInputDialog({ title, subtitle, initialValue = '', confirmLabel = 'Confirm', selectStem = false, onConfirm }) {
    closeAllPopovers();
    const overlay = document.getElementById('os-dialog-overlay');
    const card = overlay.querySelector('.os-dialog-card');
    const iconEl = document.getElementById('os-dialog-icon');
    const titleEl = document.getElementById('os-dialog-title');
    const subEl = document.getElementById('os-dialog-subtitle');
    const inputEl = document.getElementById('os-dialog-input');
    const errEl = document.getElementById('os-dialog-error');
    const btnCancel = document.getElementById('os-dialog-cancel');
    const btnConfirm = document.getElementById('os-dialog-confirm');

    if (activeDialogCleanup) activeDialogCleanup();

    iconEl.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/></svg>`;
    titleEl.textContent = title || 'Input';
    subEl.textContent = subtitle || '';
    btnConfirm.textContent = confirmLabel || 'Confirm';
    inputEl.value = initialValue;
    errEl.textContent = '';
    errEl.classList.add('hidden');
    card.classList.remove('shake');
    overlay.classList.remove('hidden');

    function close() {
      overlay.classList.add('hidden');
      cleanup();
    }

    function submit() {
      const val = inputEl.value.trim();
      if (!val) {
        showErr('Name cannot be empty.');
        return;
      }
      const res = typeof onConfirm === 'function' ? onConfirm(val) : { ok: true };
      if (res && res.ok === false) {
        showErr(res.error || 'Operation failed.');
        return;
      }
      close();
    }

    function showErr(msg) {
      errEl.textContent = msg;
      errEl.classList.remove('hidden');
      card.classList.remove('shake');
      void card.offsetWidth;
      card.classList.add('shake');
      inputEl.focus();
    }

    function onKey(e) {
      if (e.key === 'Enter') { e.preventDefault(); submit(); }
      else if (e.key === 'Escape') { e.preventDefault(); close(); }
    }
    function onOverlayClick(e) { if (e.target === overlay) close(); }

    btnCancel.addEventListener('click', close);
    btnConfirm.addEventListener('click', submit);
    inputEl.addEventListener('keydown', onKey);
    overlay.addEventListener('click', onOverlayClick);

    function cleanup() {
      btnCancel.removeEventListener('click', close);
      btnConfirm.removeEventListener('click', submit);
      inputEl.removeEventListener('keydown', onKey);
      overlay.removeEventListener('click', onOverlayClick);
      activeDialogCleanup = null;
    }
    activeDialogCleanup = cleanup;

    setTimeout(() => {
      inputEl.focus();
      const dot = selectStem ? initialValue.lastIndexOf('.') : -1;
      if (dot > 0) inputEl.setSelectionRange(0, dot);
      else inputEl.select();
    }, 30);
  }

  /* ------------------------------------------------------------------------
     Notifications & Toasts
     ------------------------------------------------------------------------ */
  function toast(title, body) {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    notifications.unshift({ title, body, time });
    if (notifications.length > 20) notifications.pop();
    renderNotifications();

    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<strong>${title}</strong><p>${body}</p>`;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(20px) scale(0.95)';
      el.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 3400);
  }

  function renderNotifications() {
    const list = document.getElementById('notif-list');
    if (!list) return;
    if (!notifications.length) {
      list.innerHTML = `<div style="text-align:center;padding:16px;color:var(--text-muted);font-size:12px;">No new notifications</div>`;
      return;
    }
    list.innerHTML = notifications.map(n => `
      <div class="notif-card">
        <strong>${n.title}</strong>
        <p>${n.body}</p>
        <small>${n.time}</small>
      </div>
    `).join('');
  }

  /* ------------------------------------------------------------------------
     App Launching, Dock Bounce & App Right-Click Context Menus
     ------------------------------------------------------------------------ */
  function bounceDockApp(appId) {
    const btn = document.querySelector(`#dock-apps .dock-item[data-app="${appId}"]`);
    if (!btn) return;
    btn.classList.remove('bouncing');
    void btn.offsetWidth;
    btn.classList.add('bouncing');
    setTimeout(() => btn.classList.remove('bouncing'), 580);
  }

  function launchApp(appId, params = {}) {
    const app = AuraApps.APPS[appId];
    if (!app) return null;
    closeAllPopovers();
    bounceDockApp(appId);

    if (['settings', 'clock', 'calculator'].includes(appId) && !params.forceNew) {
      const existing = WM.getWindowsByApp(appId);
      if (existing.length) {
        WM.focusWindow(existing[0].id);
        return existing[0];
      }
    }

    const win = WM.createWindow({
      appId: app.id,
      appName: app.name,
      title: app.name,
      iconClass: app.iconClass,
      iconSvg: app.iconSvg,
      width: app.defaultSize.width,
      height: app.defaultSize.height,
      left: params.left,
      top: params.top
    });
    app.mount(win, params);
    if (!cfg.pinnedDock.includes(appId)) {
      renderDock();
      onWindowStateChange(WM.getActiveWindow(), WM.getAllWindows());
    }
    return win;
  }

  function cleanDockList(list) {
    const out = [];
    for (const entry of list) {
      if (entry === 'sep') {
        if (out.length && out[out.length - 1] !== 'sep') out.push('sep');
      } else if (AuraApps.APPS[entry] && !out.includes(entry)) {
        out.push(entry);
      }
    }
    while (out.length && out[out.length - 1] === 'sep') out.pop();
    return out;
  }

  function toggleDockSeparatorAfter(appId) {
    const idx = cfg.pinnedDock.indexOf(appId);
    if (idx < 0) return;
    if (cfg.pinnedDock[idx + 1] === 'sep') {
      cfg.pinnedDock.splice(idx + 1, 1);
      toast('Dock', 'Removed group separator.');
    } else {
      cfg.pinnedDock.splice(idx + 1, 0, 'sep');
      toast('Dock', 'Added group separator on Dock.');
    }
    cfg.pinnedDock = cleanDockList(cfg.pinnedDock);
    saveCfg();
    renderDock();
    onWindowStateChange(WM.getActiveWindow(), WM.getAllWindows());
  }

  function removeDockSeparatorAt(sepIdx) {
    if (cfg.pinnedDock[sepIdx] === 'sep') {
      cfg.pinnedDock.splice(sepIdx, 1);
      cfg.pinnedDock = cleanDockList(cfg.pinnedDock);
      saveCfg();
      renderDock();
      onWindowStateChange(WM.getActiveWindow(), WM.getAllWindows());
      toast('Dock', 'Removed group separator.');
    }
  }

  function reorderDockApp(fromAppId, toAppId, insertAfter) {
    if (!fromAppId || !toAppId || fromAppId === toAppId) return;
    if (!cfg.pinnedDock.includes(fromAppId)) cfg.pinnedDock.push(fromAppId);
    const fromIdx = cfg.pinnedDock.indexOf(fromAppId);
    if (fromIdx < 0) return;
    cfg.pinnedDock.splice(fromIdx, 1);
    let toIdx = cfg.pinnedDock.indexOf(toAppId);
    if (toIdx < 0) cfg.pinnedDock.push(fromAppId);
    else cfg.pinnedDock.splice(insertAfter ? toIdx + 1 : toIdx, 0, fromAppId);
    cfg.pinnedDock = cleanDockList(cfg.pinnedDock);
    saveCfg();
    renderDock();
    onWindowStateChange(WM.getActiveWindow(), WM.getAllWindows());
  }

  function showAppContextMenu(x, y, appId) {
    const app = AuraApps.APPS[appId];
    if (!app) return;
    const wins = WM.getWindowsByApp(appId);
    const isPinned = cfg.pinnedDock.includes(appId);

    const items = [
      { label: wins.length ? `New ${app.name} Window` : `Open ${app.name}`, action: () => launchApp(appId, { forceNew: true }) }
    ];

    if (wins.length) {
      const topWin = wins[wins.length - 1];
      items.push(
        { label: topWin.minimized ? 'Restore Window' : 'Bring to Front', action: () => WM.focusWindow(topWin.id) },
        { label: 'Minimize', action: () => WM.minimizeWindow(topWin.id) },
        { sep: true },
        { label: 'Snap Left Half', action: () => WM.snapWindow(topWin.id, 'left') },
        { label: 'Snap Right Half', action: () => WM.snapWindow(topWin.id, 'right') }
      );
    } else {
      items.push(
        { sep: true },
        { label: 'Open Snapped Left', action: () => { const w = launchApp(appId); if (w) WM.snapWindow(w.id, 'left'); } },
        { label: 'Open Snapped Right', action: () => { const w = launchApp(appId); if (w) WM.snapWindow(w.id, 'right'); } }
      );
    }

    const onDesktop = Array.isArray(cfg.desktopShortcuts) && cfg.desktopShortcuts.includes(appId);
    const pinIdx = cfg.pinnedDock.indexOf(appId);
    const hasSepAfter = pinIdx >= 0 && cfg.pinnedDock[pinIdx + 1] === 'sep';
    items.push(
      { sep: true },
      { label: isPinned ? 'Unpin from Dock' : 'Pin to Dock', action: () => togglePinDock(appId) },
      { label: onDesktop ? 'Remove from Desktop' : 'Add Shortcut to Desktop', action: () => toggleDesktopShortcut(appId) }
    );
    if (isPinned && pinIdx < cfg.pinnedDock.length - 1) {
      items.push({
        label: hasSepAfter ? 'Remove Separator After' : 'Add Separator After',
        action: () => toggleDockSeparatorAfter(appId)
      });
    }

    if (wins.length) {
      items.push({
        label: wins.length > 1 ? `Close All (${wins.length})` : `Quit ${app.name}`,
        danger: true,
        action: () => wins.forEach(w => WM.closeWindow(w.id))
      });
    }

    showContextMenu(x, y, items, { aboveDock: y > window.innerHeight - 90 });
  }

  function renderDock() {
    const container = document.getElementById('dock-apps');
    const runningIds = Array.from(new Set(WM.getAllWindows().map(w => w.appId)));
    const extraRunning = runningIds.filter(id => AuraApps.APPS[id] && !cfg.pinnedDock.includes(id));
    const entries = [...cfg.pinnedDock, ...extraRunning];

    let html = '';
    entries.forEach((entry, idx) => {
      if (entry === 'sep') {
        html += `<div class="dock-custom-sep" data-sep-idx="${idx}" title="Group Separator (Right-click to remove)"></div>`;
      } else if (AuraApps.APPS[entry]) {
        const app = AuraApps.APPS[entry];
        html += `
          <button class="dock-item" draggable="true" data-app="${entry}" title="${app.name}">
            <span class="dock-icon ${app.iconClass}">${app.iconSvg}</span>
            <span class="dock-tooltip">${app.name}</span>
          </button>
        `;
      }
    });
    container.innerHTML = html;

    const items = Array.from(document.querySelectorAll('#dock .dock-item'));
    items.forEach((btn, idx) => {
      btn.onmouseenter = () => {
        items.forEach(x => x.classList.remove('dock-neighbor'));
        if (items[idx - 1]) items[idx - 1].classList.add('dock-neighbor');
        if (items[idx + 1]) items[idx + 1].classList.add('dock-neighbor');
      };
      btn.onmouseleave = () => items.forEach(x => x.classList.remove('dock-neighbor'));
    });

    // Right-click on custom separators to remove
    container.querySelectorAll('.dock-custom-sep').forEach(sep => {
      sep.addEventListener('contextmenu', e => {
        e.preventDefault();
        e.stopPropagation();
        const sepIdx = Number(sep.dataset.sepIdx);
        showContextMenu(e.clientX, e.clientY, [
          { label: 'Remove Separator', danger: true, action: () => removeDockSeparatorAt(sepIdx) }
        ], { aboveDock: true });
      });
    });

    let draggedAppId = null;

    container.querySelectorAll('.dock-item').forEach(btn => {
      const id = btn.dataset.app;
      btn.addEventListener('click', () => {
        const wins = WM.getWindowsByApp(id);
        if (!wins.length) {
          launchApp(id);
        } else {
          const active = WM.getActiveWindow();
          if (active && active.appId === id && !active.minimized) {
            WM.minimizeWindow(active.id);
          } else {
            WM.focusWindow(wins[wins.length - 1].id);
          }
        }
      });
      btn.addEventListener('contextmenu', e => {
        e.preventDefault();
        e.stopPropagation();
        showAppContextMenu(e.clientX, e.clientY, id);
      });

      // Drag-and-drop reorder on Dock
      btn.addEventListener('dragstart', e => {
        draggedAppId = id;
        btn.classList.add('dock-dragging');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', id);
        }
      });
      btn.addEventListener('dragend', () => {
        draggedAppId = null;
        btn.classList.remove('dock-dragging');
        container.querySelectorAll('.dock-drop-before, .dock-drop-after').forEach(x => {
          x.classList.remove('dock-drop-before', 'dock-drop-after');
        });
      });
      btn.addEventListener('dragover', e => {
        if (!draggedAppId || draggedAppId === id) return;
        e.preventDefault();
        const r = btn.getBoundingClientRect();
        const after = e.clientX > r.left + r.width / 2;
        btn.classList.toggle('dock-drop-before', !after);
        btn.classList.toggle('dock-drop-after', after);
      });
      btn.addEventListener('dragleave', () => {
        btn.classList.remove('dock-drop-before', 'dock-drop-after');
      });
      btn.addEventListener('drop', e => {
        e.preventDefault();
        const fromId = draggedAppId || e.dataTransfer?.getData('text/plain');
        const r = btn.getBoundingClientRect();
        const after = e.clientX > r.left + r.width / 2;
        btn.classList.remove('dock-drop-before', 'dock-drop-after');
        if (fromId && fromId !== id) {
          reorderDockApp(fromId, id, after);
        }
      });
    });
  }

  function onWindowStateChange(activeWin, allWins) {
    const appNameEl = document.getElementById('active-app-name');
    if (appNameEl) appNameEl.textContent = activeWin ? activeWin.appName : 'Finder';

    // Remove unpinned closed apps cleanly
    const dockBtns = Array.from(document.querySelectorAll('#dock-apps .dock-item'));
    const needsRebuild = dockBtns.some(btn => {
      const id = btn.dataset.app;
      return !cfg.pinnedDock.includes(id) && !allWins.some(w => w.appId === id);
    });
    if (needsRebuild) renderDock();

    document.querySelectorAll('#dock-apps .dock-item').forEach(btn => {
      const id = btn.dataset.app;
      const hasWins = allWins.some(w => w.appId === id);
      const isFocused = activeWin && activeWin.appId === id && !activeWin.minimized;
      btn.classList.toggle('running', hasWins);
      btn.classList.toggle('active-app', Boolean(isFocused));
    });
  }

  /* ------------------------------------------------------------------------
     Desktop Icons (Free Drag-and-Drop, Drop to Folder/Trash, App Shortcuts)
     ------------------------------------------------------------------------ */
  function getAutoIconPos(idx) {
    const viewH = Math.max(600, window.innerHeight || 720);
    const colH = Math.max(4, Math.floor((viewH - 104) / 98));
    const col = Math.floor(idx / colH);
    const row = idx % colH;
    return { x: 18 + col * 92, y: 18 + row * 98 };
  }

  function renderDesktopIcons() {
    const wrap = document.getElementById('desktop-icons');
    const desktopItems = VFS.listDir('/Desktop');
    const totalFiles = VFS.walkAll('/').filter(i => i.type === 'file').length;
    const countEl = document.getElementById('widget-files-count');
    if (countEl) countEl.textContent = `${totalFiles} files`;

    const pinned = [
      {
        key: 'sys:aura-hd',
        label: 'Aura HD',
        appId: 'explorer',
        dropFolder: '/',
        onOpen: () => launchApp('explorer', { path: '/' }),
        icon: `<span class="desktop-icon-glyph app-ic-explorer">${AuraApps.APPS.explorer.iconSvg}</span>`
      },
      {
        key: 'sys:documents',
        label: 'Documents',
        appId: 'explorer',
        dropFolder: '/Documents',
        onOpen: () => launchApp('explorer', { path: '/Documents' }),
        icon: `<span class="desktop-icon-glyph" style="background:linear-gradient(145deg,#60a5fa,#2563eb);">${AuraApps.fileIconSvg({ type: 'folder' }, 30)}</span>`
      }
    ];

    const appShortcuts = (Array.isArray(cfg.desktopShortcuts) ? cfg.desktopShortcuts : [])
      .filter(id => AuraApps.APPS[id])
      .map(id => {
        const app = AuraApps.APPS[id];
        return {
          key: 'app:' + id,
          label: app.name,
          appId: id,
          isShortcut: true,
          onOpen: () => launchApp(id),
          icon: `<span class="desktop-icon-glyph ${app.iconClass}">${app.iconSvg}</span>`
        };
      });

    const vfsIcons = desktopItems.map(item => ({
      key: 'vfs:' + item.path,
      label: item.name,
      path: item.path,
      dropFolder: item.type === 'folder' ? item.path : null,
      item,
      onOpen: () => {
        if (item.type === 'folder') launchApp('explorer', { path: item.path });
        else if (['png', 'jpg', 'jpeg', 'svg', 'webp'].includes((item.ext || '').toLowerCase())) launchApp('photos', { openPath: item.path });
        else if (['js', 'ts', 'json', 'html', 'css'].includes((item.ext || '').toLowerCase())) launchApp('code', { openPath: item.path });
        else launchApp('notes', { openPath: item.path });
      },
      icon: `<span class="desktop-icon-glyph" style="background:rgba(15,23,42,0.34);backdrop-filter:blur(8px);">${AuraApps.fileIconSvg(item, 32)}</span>`
    }));

    const all = [...pinned, ...appShortcuts, ...vfsIcons];
    const savedPos = cfg.desktopPositions || {};
    const maxX = Math.max(400, (window.innerWidth || 1280) - 102);
    const maxY = Math.max(480, (window.innerHeight || 720) - 172);

    wrap.innerHTML = all.map((entry, i) => {
      const pos = savedPos[entry.key] || getAutoIconPos(i);
      const x = Math.max(8, Math.min(maxX, pos.x));
      const y = Math.max(8, Math.min(maxY, pos.y));
      return `
        <div class="desktop-icon" data-idx="${i}" data-key="${entry.key}" ${entry.dropFolder ? `data-drop-folder="${entry.dropFolder}"` : ''} style="left:${x}px;top:${y}px;--stagger:${i}">
          ${entry.icon}
          <span class="desktop-icon-label">${entry.label}</span>
        </div>
      `;
    }).join('');

    wrap.querySelectorAll('.desktop-icon').forEach(el => {
      const entry = all[Number(el.dataset.idx)];

      el.addEventListener('click', e => {
        e.stopPropagation();
        if (el.dataset.wasDragged === '1') {
          el.dataset.wasDragged = '';
          return;
        }
        if (!e.ctrlKey && !e.metaKey) {
          wrap.querySelectorAll('.desktop-icon').forEach(x => x.classList.remove('selected'));
        }
        el.classList.toggle('selected');
      });

      el.addEventListener('dblclick', e => {
        e.stopPropagation();
        entry.onOpen();
      });

      // Drag & Drop Desktop Icon (reposition freely OR drop VFS item into folder / Trash)
      el.addEventListener('mousedown', e => {
        if (e.button !== 0) return;
        e.stopPropagation();
        const startX = e.clientX;
        const startY = e.clientY;
        const origLeft = parseFloat(el.style.left) || 18;
        const origTop = parseFloat(el.style.top) || 18;
        let moved = false;
        let hoverTarget = null;

        function clearDropHighlights() {
          document.querySelectorAll('.drop-target').forEach(n => n.classList.remove('drop-target'));
          hoverTarget = null;
        }

        function onMove(ev) {
          const dx = ev.clientX - startX;
          const dy = ev.clientY - startY;
          if (!moved && Math.hypot(dx, dy) < 6) return;
          if (!moved) {
            moved = true;
            el.classList.add('dragging');
          }
          const nx = Math.max(8, Math.min(window.innerWidth - 96, origLeft + dx));
          const ny = Math.max(8, Math.min(window.innerHeight - 166, origTop + dy));
          el.style.left = nx + 'px';
          el.style.top = ny + 'px';

          // Drop target detection for VFS items (folders + Trash)
          clearDropHighlights();
          if (entry.path) {
            const trashEl = document.getElementById('trash-btn');
            const tr = trashEl?.getBoundingClientRect();
            if (tr && ev.clientX >= tr.left && ev.clientX <= tr.right && ev.clientY >= tr.top && ev.clientY <= tr.bottom) {
              trashEl.classList.add('drop-target');
              hoverTarget = { type: 'trash' };
              return;
            }
            const candidates = wrap.querySelectorAll('.desktop-icon[data-drop-folder]');
            for (const cand of candidates) {
              if (cand === el) continue;
              const r = cand.getBoundingClientRect();
              if (ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom) {
                cand.classList.add('drop-target');
                hoverTarget = { type: 'folder', path: cand.dataset.dropFolder, label: cand.querySelector('.desktop-icon-label')?.textContent || cand.dataset.dropFolder };
                break;
              }
            }
          }
        }

        function onUp() {
          document.removeEventListener('mousemove', onMove);
          document.removeEventListener('mouseup', onUp);
          el.classList.remove('dragging');
          const target = hoverTarget;
          clearDropHighlights();
          if (!moved) return;
          el.dataset.wasDragged = '1';

          if (target && entry.path) {
            if (target.type === 'trash') {
              VFS.deleteItem(entry.path);
              if (cfg.desktopPositions) delete cfg.desktopPositions[entry.key];
              saveCfg();
              toast('Trash', `Moved "${entry.label}" to Trash.`);
              return;
            }
            if (target.type === 'folder') {
              const res = VFS.moveItem(entry.path, target.path);
              if (res.ok) {
                if (cfg.desktopPositions) delete cfg.desktopPositions[entry.key];
                saveCfg();
                toast('File Moved', `Moved "${entry.label}" → ${target.label}`);
              } else {
                toast('Move Failed', res.error || 'Could not move item.');
                el.style.left = origLeft + 'px';
                el.style.top = origTop + 'px';
              }
              return;
            }
          }

          // Snap gently to 12px grid & persist coordinates
          const finalX = Math.round((parseFloat(el.style.left) || origLeft) / 12) * 12;
          const finalY = Math.round((parseFloat(el.style.top) || origTop) / 12) * 12;
          el.style.left = finalX + 'px';
          el.style.top = finalY + 'px';
          if (!cfg.desktopPositions) cfg.desktopPositions = {};
          cfg.desktopPositions[entry.key] = { x: finalX, y: finalY };
          saveCfg();
        }

        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
      });

      el.addEventListener('contextmenu', e => {
        e.preventDefault();
        e.stopPropagation();
        if (entry.path) {
          showContextMenu(e.clientX, e.clientY, [
            { label: 'Open', action: entry.onOpen },
            {
              label: 'Rename...',
              kbd: 'F2',
              action: () => {
                showInputDialog({
                  title: 'Rename Item',
                  subtitle: `Current: ${entry.label}`,
                  initialValue: entry.label,
                  confirmLabel: 'Rename',
                  selectStem: entry.item?.type === 'file',
                  onConfirm: next => {
                    if (next === entry.label) return { ok: true };
                    const res = VFS.renameItem(entry.path, next);
                    if (res.ok) toast('Renamed', `${entry.label} → ${next}`);
                    return res;
                  }
                });
              }
            },
            { sep: true },
            { label: 'Move to Trash', danger: true, action: () => VFS.deleteItem(entry.path) }
          ]);
        } else if (entry.appId) {
          showAppContextMenu(e.clientX, e.clientY, entry.appId);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Draggable & Pinnable Desktop Clock Widget
     ------------------------------------------------------------------------ */
  function applyWidgetState() {
    const widget = document.getElementById('desktop-widget');
    if (!widget) return;
    widget.classList.toggle('hidden', cfg.widgetVisible === false);
    widget.classList.toggle('pinned', Boolean(cfg.widgetPinned));
    const pinBtn = document.getElementById('widget-pin-btn');
    if (pinBtn) pinBtn.title = cfg.widgetPinned ? 'Unpin Widget (Allow Moving)' : 'Pin Widget Position';

    if (cfg.widgetPos && typeof cfg.widgetPos.left === 'number' && typeof cfg.widgetPos.top === 'number') {
      widget.style.right = 'auto';
      widget.style.left = Math.max(12, Math.min(window.innerWidth - 266, cfg.widgetPos.left)) + 'px';
      widget.style.top = Math.max(12, Math.min(window.innerHeight - 200, cfg.widgetPos.top)) + 'px';
    } else {
      widget.style.left = 'auto';
      widget.style.right = '22px';
      widget.style.top = '20px';
    }
  }

  function snapWidget(corner) {
    const w = 254, h = 148, pad = 20;
    if (corner === 'tr') cfg.widgetPos = null;
    else if (corner === 'tl') cfg.widgetPos = { left: pad, top: pad };
    else if (corner === 'br') cfg.widgetPos = { left: window.innerWidth - w - pad, top: window.innerHeight - h - 88 };
    else if (corner === 'center') cfg.widgetPos = { left: Math.round((window.innerWidth - w) / 2), top: 28 };
    saveCfg();
    applyWidgetState();
  }

  function setupWidgetInteractions() {
    const widget = document.getElementById('desktop-widget');
    const pinBtn = document.getElementById('widget-pin-btn');
    if (!widget) return;

    pinBtn?.addEventListener('click', e => {
      e.stopPropagation();
      cfg.widgetPinned = !cfg.widgetPinned;
      saveCfg();
      applyWidgetState();
      toast('Clock Widget', cfg.widgetPinned ? 'Widget pinned in place.' : 'Widget unpinned — drag to move.');
    });

    widget.addEventListener('mousedown', e => {
      if (e.button !== 0 || cfg.widgetPinned || e.target.closest('button')) return;
      e.stopPropagation();
      const rect = widget.getBoundingClientRect();
      const startX = e.clientX;
      const startY = e.clientY;
      let moved = false;

      function onMove(ev) {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (!moved && Math.hypot(dx, dy) < 4) return;
        if (!moved) {
          moved = true;
          widget.classList.add('dragging');
          widget.style.right = 'auto';
        }
        const left = Math.max(10, Math.min(window.innerWidth - rect.width - 10, rect.left + dx));
        const top = Math.max(10, Math.min(window.innerHeight - rect.height - 80, rect.top + dy));
        widget.style.left = left + 'px';
        widget.style.top = top + 'px';
      }

      function onUp() {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
        widget.classList.remove('dragging');
        if (!moved) return;
        cfg.widgetPos = { left: parseFloat(widget.style.left), top: parseFloat(widget.style.top) };
        saveCfg();
      }

      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
    });

    widget.addEventListener('contextmenu', e => {
      e.preventDefault();
      e.stopPropagation();
      showContextMenu(e.clientX, e.clientY, [
        {
          label: cfg.widgetPinned ? 'Unpin Widget (Allow Drag)' : 'Pin Widget Position',
          action: () => { cfg.widgetPinned = !cfg.widgetPinned; saveCfg(); applyWidgetState(); }
        },
        { sep: true },
        { label: 'Snap Top-Right', action: () => snapWidget('tr') },
        { label: 'Snap Top-Left', action: () => snapWidget('tl') },
        { label: 'Snap Bottom-Right', action: () => snapWidget('br') },
        { sep: true },
        {
          label: 'Hide Widget',
          danger: true,
          action: () => { cfg.widgetVisible = false; saveCfg(); applyWidgetState(); }
        }
      ]);
    });
  }

  function setupDesktopInteractions() {
    const desktop = document.getElementById('desktop');
    const selBox = document.getElementById('selection-box');

    desktop.addEventListener('mousedown', e => {
      if (e.target !== desktop && e.target.id !== 'desktop-icons') return;
      closeAllPopovers();
      document.querySelectorAll('.desktop-icon').forEach(x => x.classList.remove('selected'));

      if (e.button !== 0) return;
      const sx = e.clientX, sy = e.clientY;
      selBox.style.left = sx + 'px';
      selBox.style.top = sy + 'px';
      selBox.style.width = '0px';
      selBox.style.height = '0px';

      function onMove(ev) {
        const x = Math.min(sx, ev.clientX);
        const y = Math.min(sy, ev.clientY);
        const w = Math.abs(ev.clientX - sx);
        const h = Math.abs(ev.clientY - sy);
        if (w > 4 || h > 4) selBox.classList.remove('hidden');
        selBox.style.left = x + 'px';
        selBox.style.top = y + 'px';
        selBox.style.width = w + 'px';
        selBox.style.height = h + 'px';

        const boxR = { left: x, top: y, right: x + w, bottom: y + h };
        document.querySelectorAll('.desktop-icon').forEach(icon => {
          const r = icon.getBoundingClientRect();
          const hit = !(r.right < boxR.left || r.left > boxR.right || r.bottom < boxR.top || r.top > boxR.bottom);
          icon.classList.toggle('selected', hit);
        });
      }

      function onUp() {
        selBox.classList.add('hidden');
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
      }

      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
    });

    desktop.addEventListener('contextmenu', e => {
      if (e.target.closest('.os-window') || e.target.closest('.desktop-icon')) return;
      e.preventDefault();
      showContextMenu(e.clientX, e.clientY, [
        {
          label: 'New Folder',
          action: () => showInputDialog({
            title: 'New Desktop Folder',
            subtitle: 'Create a folder on Desktop',
            initialValue: 'New Folder',
            confirmLabel: 'Create',
            onConfirm: name => {
              const res = VFS.createFolder('/Desktop', name);
              if (res.ok) toast('Desktop', `Created folder "${name}"`);
              return res;
            }
          })
        },
        {
          label: 'New Text Note',
          action: () => showInputDialog({
            title: 'New Text Note',
            subtitle: 'Create a text file on Desktop',
            initialValue: 'QuickNote.txt',
            confirmLabel: 'Create',
            selectStem: true,
            onConfirm: name => {
              const res = VFS.writeFile('/Desktop', name, '');
              if (res.ok) launchApp('notes', { openPath: res.path });
              return res;
            }
          })
        },
        { sep: true },
        { label: 'Auto-Arrange Icons', action: autoArrangeDesktop },
        {
          label: cfg.widgetVisible === false ? 'Show Clock Widget' : 'Hide Clock Widget',
          action: () => { cfg.widgetVisible = cfg.widgetVisible === false; saveCfg(); applyWidgetState(); }
        },
        { sep: true },
        { label: 'Switch Theme (Dark / Light)', action: () => setTheme(cfg.theme === 'dark' ? 'light' : 'dark') },
        { label: 'Change Wallpaper...', action: () => launchApp('settings') },
        { sep: true },
        { label: 'Open Terminal', action: () => launchApp('terminal') },
        { label: 'Lock Screen', action: () => lockScreen(false) },
        { label: 'Restart to Boot Menu', action: openBootMenu }
      ]);
    });
  }

  /* ------------------------------------------------------------------------
     Context Menu & Bottom-Left Pill Dropdowns (Opening UPWARD)
     ------------------------------------------------------------------------ */
  function showContextMenu(x, y, items, opts = {}) {
    closeAllPopovers();
    const menu = document.getElementById('context-menu');
    menu.innerHTML = items.map((it, idx) =>
      it.sep
        ? `<div class="menu-sep"></div>`
        : `<button class="menu-row ${it.danger ? 'danger' : ''}" data-cm="${idx}"><span>${it.label}</span>${it.kbd ? `<span class="menu-kbd">${it.kbd}</span>` : ''}</button>`
    ).join('');
    menu.classList.remove('hidden');
    const mw = menu.offsetWidth || 210;
    const mh = menu.offsetHeight || 190;
    const maxBottom = opts.aboveDock ? window.innerHeight - mh - 74 : window.innerHeight - mh - 8;
    menu.style.left = Math.max(8, Math.min(window.innerWidth - mw - 8, x)) + 'px';
    menu.style.top = Math.max(8, Math.min(maxBottom, y)) + 'px';

    menu.querySelectorAll('[data-cm]').forEach(btn => {
      btn.addEventListener('click', () => {
        const it = items[Number(btn.dataset.cm)];
        closeAllPopovers();
        if (it && it.action) it.action();
      });
    });
  }

  function setupBottomLeftMenus() {
    const dropdown = document.getElementById('menubar-dropdown');

    function openDropdown(anchorEl, items) {
      const key = anchorEl.id + (anchorEl.dataset.menu || '');
      const wasSame = !dropdown.classList.contains('hidden') && dropdown.dataset.owner === key;
      closeAllPopovers();
      if (wasSame) return;

      dropdown.dataset.owner = key;
      dropdown.innerHTML = items.map((it, i) =>
        it.sep
          ? `<div class="menu-sep"></div>`
          : `<button class="menu-row ${it.danger ? 'danger' : ''}" data-mi="${i}"><span>${it.label}</span>${it.kbd ? `<span class="menu-kbd">${it.kbd}</span>` : ''}</button>`
      ).join('');

      const rect = anchorEl.getBoundingClientRect();
      dropdown.style.left = Math.max(12, Math.min(window.innerWidth - 230, rect.left)) + 'px';
      dropdown.classList.remove('hidden');
      anchorEl.classList.add('active');

      dropdown.querySelectorAll('[data-mi]').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = items[Number(btn.dataset.mi)];
          closeAllPopovers();
          if (item && item.action) item.action();
        });
      });
    }

    document.getElementById('os-menu-btn').addEventListener('click', e => {
      e.stopPropagation();
      openDropdown(e.currentTarget, [
        { label: 'About AuraOS', action: () => launchApp('settings') },
        { sep: true },
        { label: 'System Settings...', action: () => launchApp('settings') },
        { label: 'Spotlight Search', kbd: 'Ctrl+K', action: openSpotlight },
        { sep: true },
        { label: 'Toggle Dark / Light', action: () => setTheme(cfg.theme === 'dark' ? 'light' : 'dark') },
        { label: 'Lock Screen', action: lockScreen },
        { label: 'Restart to Boot Menu', action: openBootMenu }
      ]);
    });

    const menuConfigs = {
      file: () => [
        { label: 'New Explorer Window', action: () => launchApp('explorer') },
        { label: 'New Note', action: () => launchApp('notes') },
        { label: 'New Design Canvas', action: () => launchApp('studio') },
        { sep: true },
        {
          label: 'Close Active Window',
          danger: true,
          action: () => { const w = WM.getActiveWindow(); if (w) WM.closeWindow(w.id); }
        }
      ],
      edit: () => [
        { label: 'Spotlight Search', kbd: 'Ctrl+K', action: openSpotlight },
        { label: 'Open Calculator', action: () => launchApp('calculator') }
      ],
      view: () => [
        { label: 'Dark Mode', action: () => setTheme('dark') },
        { label: 'Light Mode', action: () => setTheme('light') },
        { sep: true },
        {
          label: `Background Blur: ${cfg.depthBlur === 'off' ? 'Off' : 'On'}`,
          action: () => {
            const next = cfg.depthBlur === 'off' ? 'on' : 'off';
            setDepthBlur(next);
            toast('Window Focus Blur', `Background window blur turned ${next.toUpperCase()}.`);
          }
        },
        {
          label: `GPU Eco Mode: ${cfg.gpuEco === 'on' ? 'On' : 'Off'}`,
          action: () => {
            const next = cfg.gpuEco === 'on' ? 'off' : 'on';
            setGpuEco(next);
            toast('GPU Eco Mode', next === 'on' ? 'Enabled lighter blur for lower GPU load.' : 'Restored full frosted glass blur.');
          }
        },
        { sep: true },
        { label: 'Hybrid Controls (Mac + Win)', action: () => setControls('hybrid') },
        { label: 'macOS Traffic Lights', action: () => setControls('macos') },
        { label: 'Windows 11 Controls', action: () => setControls('windows') }
      ],
      window: () => {
        const w = WM.getActiveWindow();
        return [
          { label: 'Minimize', action: () => w && WM.minimizeWindow(w.id) },
          { label: 'Maximize / Restore', action: () => w && WM.toggleMaximize(w.id) },
          { sep: true },
          { label: 'Snap Left Half', action: () => w && WM.snapWindow(w.id, 'left') },
          { label: 'Snap Right Half', action: () => w && WM.snapWindow(w.id, 'right') },
          { label: 'Center Floating', action: () => w && WM.snapWindow(w.id, 'center') }
        ];
      },
      help: () => [
        { label: 'AuraOS Design Guide', action: () => launchApp('browser') },
        { label: 'Welcome Markdown', action: () => launchApp('notes', { openPath: '/Desktop/Welcome to AuraOS.md' }) }
      ]
    };

    document.querySelectorAll('#menubar-menus .pill-menu-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const factory = menuConfigs[btn.dataset.menu];
        if (factory) openDropdown(btn, factory());
      });
    });
  }

  /* ------------------------------------------------------------------------
     Start Menu (with App Right-Click & Staggered Tiles)
     ------------------------------------------------------------------------ */
  function renderStartMenu(filter = '') {
    const grid = document.getElementById('start-apps-grid');
    const recent = document.getElementById('start-recent-list');
    const q = filter.trim().toLowerCase();

    const apps = Object.values(AuraApps.APPS).filter(a =>
      !q || a.name.toLowerCase().includes(q) || a.subtitle.toLowerCase().includes(q)
    );

    grid.innerHTML = apps.map((a, i) => `
      <button class="start-app-tile" data-app="${a.id}" style="--i:${i}">
        <span class="dock-icon ${a.iconClass}">${a.iconSvg}</span>
        <span class="label">${a.name}</span>
      </button>
    `).join('');

    grid.querySelectorAll('.start-app-tile').forEach(btn => {
      const id = btn.dataset.app;
      btn.addEventListener('click', () => launchApp(id));
      btn.addEventListener('contextmenu', e => {
        e.preventDefault();
        e.stopPropagation();
        showAppContextMenu(e.clientX, e.clientY, id);
      });
    });

    const files = VFS.walkAll('/')
      .filter(f => f.type === 'file' && (!q || f.name.toLowerCase().includes(q)))
      .slice(0, 6);

    recent.innerHTML = files.map(f => `
      <button class="start-recent-item" data-path="${f.path}" data-ext="${f.ext || ''}">
        ${AuraApps.fileIconSvg(f, 24)}
        <span class="start-recent-meta">
          <strong>${f.name}</strong>
          <small>${f.path}</small>
        </span>
      </button>
    `).join('') || `<div style="grid-column:1/-1;color:var(--text-muted);padding:8px;font-size:12px;">No matching files</div>`;

    recent.querySelectorAll('.start-recent-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const ext = btn.dataset.ext.toLowerCase();
        if (['png', 'jpg', 'jpeg', 'svg', 'webp'].includes(ext)) launchApp('photos', { openPath: btn.dataset.path });
        else launchApp('notes', { openPath: btn.dataset.path });
      });
    });
  }

  function toggleStartMenu() {
    const menu = document.getElementById('start-menu');
    const isHidden = menu.classList.contains('hidden');
    closeAllPopovers();
    if (isHidden) {
      renderStartMenu('');
      menu.classList.remove('hidden');
      const input = document.getElementById('start-search-input');
      input.value = '';
      setTimeout(() => input.focus(), 30);
    }
  }

  /* ------------------------------------------------------------------------
     Spotlight Command Palette
     ------------------------------------------------------------------------ */
  function openSpotlight() {
    closeAllPopovers();
    const overlay = document.getElementById('spotlight-overlay');
    const input = document.getElementById('spotlight-input');
    overlay.classList.remove('hidden');
    input.value = '';
    renderSpotlight('');
    setTimeout(() => input.focus(), 25);
  }

  function closeSpotlight() {
    document.getElementById('spotlight-overlay').classList.add('hidden');
  }

  function renderSpotlight(query) {
    const resEl = document.getElementById('spotlight-results');
    const q = query.trim();
    const ql = q.toLowerCase();
    spotlightItems = [];

    if (q && /^[0-9+\-*/().\s%]+$/.test(q) && /[+\-*/%]/.test(q)) {
      try {
        const val = Function('"use strict"; return (' + q + ')')();
        if (Number.isFinite(val)) {
          spotlightItems.push({
            icon: `<span class="win-title-icon app-ic-calculator" style="width:26px;height:26px;border-radius:7px;">=</span>`,
            label: `${q} = ${Number(val.toFixed(8))}`,
            tag: 'Calculation',
            action: () => {
              navigator.clipboard?.writeText(String(val)).catch(() => {});
              toast('Spotlight Math', `Copied ${val} to clipboard.`);
            }
          });
        }
      } catch (_) {}
    }

    Object.values(AuraApps.APPS).forEach(a => {
      if (!ql || a.name.toLowerCase().includes(ql) || a.subtitle.toLowerCase().includes(ql)) {
        spotlightItems.push({
          icon: `<span class="win-title-icon ${a.iconClass}" style="width:26px;height:26px;border-radius:7px;">${a.iconSvg}</span>`,
          label: a.name,
          tag: 'App · ' + a.subtitle,
          action: () => launchApp(a.id)
        });
      }
    });

    if (ql) {
      VFS.walkAll('/').forEach(item => {
        if (item.name.toLowerCase().includes(ql)) {
          spotlightItems.push({
            icon: AuraApps.fileIconSvg(item, 24),
            label: item.name,
            tag: item.path,
            action: () => {
              if (item.type === 'folder') launchApp('explorer', { path: item.path });
              else if (['png', 'jpg', 'jpeg', 'svg', 'webp'].includes((item.ext || '').toLowerCase())) launchApp('photos', { openPath: item.path });
              else launchApp('notes', { openPath: item.path });
            }
          });
        }
      });
    }

    spotlightItems = spotlightItems.slice(0, 9);
    spotlightIdx = 0;

    if (!spotlightItems.length) {
      resEl.innerHTML = `<div class="spotlight-empty">No matching apps or files</div>`;
      return;
    }

    resEl.innerHTML = spotlightItems.map((it, idx) => `
      <button class="spotlight-item ${idx === 0 ? 'active' : ''}" data-sp="${idx}">
        ${it.icon}
        <span>${it.label}</span>
        <small>${it.tag}</small>
      </button>
    `).join('');

    resEl.querySelectorAll('.spotlight-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const it = spotlightItems[Number(btn.dataset.sp)];
        closeSpotlight();
        if (it) it.action();
      });
    });
  }

  /* ------------------------------------------------------------------------
     Clock & Calendar
     ------------------------------------------------------------------------ */
  function updateClocks() {
    const now = new Date();
    const hour12 = cfg.clock24h === false;
    const hm = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12 });
    const hms = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12 });
    const trayTime = cfg.showSeconds ? hms : hm;
    const numericDate = now.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const fullDate = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    const weekday = now.toLocaleDateString('en-US', { weekday: 'long' });
    const monthDay = now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('menubar-time', trayTime);
    set('menubar-date', numericDate);
    set('widget-time', hm);
    set('widget-day', weekday);
    set('widget-date', monthDay);
    set('cal-live-clock', hms);
    set('cal-live-date', fullDate);
    set('lock-time', hm);
    set('lock-date', now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }));
  }

  function renderCalendar() {
    const grid = document.getElementById('cal-days-grid');
    const label = document.getElementById('cal-month-label');
    const y = calViewDate.getFullYear();
    const m = calViewDate.getMonth();
    label.textContent = calViewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    const firstDay = new Date(y, m, 1).getDay();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const prevDays = new Date(y, m, 0).getDate();
    const today = new Date();
    const isThisMonth = today.getFullYear() === y && today.getMonth() === m;

    let cells = '';
    for (let i = firstDay - 1; i >= 0; i--) cells += `<span class="cal-day other-month">${prevDays - i}</span>`;
    for (let d = 1; d <= daysInMonth; d++) {
      const isToday = isThisMonth && d === today.getDate();
      cells += `<span class="cal-day ${isToday ? 'today' : ''}">${d}</span>`;
    }
    const rem = (firstDay + daysInMonth) % 7;
    if (rem) {
      for (let d = 1; d <= 7 - rem; d++) cells += `<span class="cal-day other-month">${d}</span>`;
    }
    grid.innerHTML = cells;
  }

  /* ------------------------------------------------------------------------
     Boot Manager + Real UEFI Utility + Windows Boot Splash + Dynamic PIN Lock
     ------------------------------------------------------------------------ */
  let selectedBootIdx = 0;
  let bootingInProgress = false;

  function syncUefiForm() {
    const stats = VFS.getStats();
    const badge = document.getElementById('uefi-vfs-stats');
    if (badge) badge.textContent = `${stats.files} files · ${stats.folders} folders · ${stats.kb} KB`;

    const selMode = document.getElementById('uefi-default-mode');
    const pinInput = document.getElementById('uefi-pin-input');
    const chkFast = document.getElementById('uefi-fast-boot');
    const chkReqPin = document.getElementById('uefi-require-pin');
    const chkDepth = document.getElementById('uefi-depth-blur');
    const chkEco = document.getElementById('uefi-gpu-eco');

    if (selMode) selMode.value = cfg.defaultBootMode || 'hybrid-dark';
    if (pinInput) pinInput.value = cfg.pin || '1234';
    if (chkFast) chkFast.checked = Boolean(cfg.fastBoot);
    if (chkReqPin) chkReqPin.checked = cfg.requirePin !== false;
    if (chkDepth) chkDepth.checked = cfg.depthBlur !== 'off';
    if (chkEco) chkEco.checked = cfg.gpuEco === 'on';
  }

  function saveUefiFromForm() {
    const selMode = document.getElementById('uefi-default-mode');
    const pinInput = document.getElementById('uefi-pin-input');
    const chkFast = document.getElementById('uefi-fast-boot');
    const chkReqPin = document.getElementById('uefi-require-pin');
    const chkDepth = document.getElementById('uefi-depth-blur');
    const chkEco = document.getElementById('uefi-gpu-eco');

    const newPin = (pinInput?.value || '').trim();
    if (chkReqPin?.checked && newPin.length < 1) {
      document.getElementById('boot-hint').textContent = 'UEFI Error: PIN cannot be empty when Require PIN is enabled.';
      pinInput?.focus();
      return false;
    }

    cfg.defaultBootMode = selMode?.value || 'hybrid-dark';
    cfg.fastBoot = Boolean(chkFast?.checked);
    cfg.requirePin = Boolean(chkReqPin?.checked);
    if (newPin) cfg.pin = newPin;
    cfg.depthBlur = chkDepth?.checked ? 'on' : 'off';
    cfg.gpuEco = chkEco?.checked ? 'on' : 'off';
    saveCfg();
    applyCfg();
    return true;
  }

  function exportVfsBackup() {
    const json = VFS.exportJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `auraos-vfs-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    const hint = document.getElementById('boot-hint');
    if (hint) hint.textContent = 'Exported VFS JSON backup to your computer.';
  }

  function openBootMenu() {
    closeAllPopovers();
    bootingInProgress = false;
    document.body.classList.add('os-booting');
    document.body.classList.remove('os-reveal');

    const screen = document.getElementById('boot-screen');
    const picker = document.getElementById('boot-picker');
    const splash = document.getElementById('boot-splash');
    const uefi = document.getElementById('boot-uefi-panel');
    const lock = document.getElementById('lockscreen');

    lock.classList.add('hidden');
    screen.classList.remove('hidden', 'fade-out');
    picker.classList.remove('hidden');
    splash.classList.add('hidden');
    uefi.classList.add('hidden');
    selectedBootIdx = cfg.defaultBootMode === 'hybrid-light' ? 1 : 0;
    syncBootSelection();
  }

  function syncBootSelection() {
    const opts = Array.from(document.querySelectorAll('#boot-options .boot-option'));
    opts.forEach((o, i) => o.classList.toggle('selected', i === selectedBootIdx));
    const uefiPanel = document.getElementById('boot-uefi-panel');
    const mode = opts[selectedBootIdx]?.dataset.bootMode;
    const isUefi = mode === 'uefi';
    uefiPanel.classList.toggle('hidden', !isUefi);
    if (isUefi) syncUefiForm();
  }

  function startBootSequence(mode) {
    if (bootingInProgress) return;
    if (mode === 'uefi') {
      document.getElementById('boot-uefi-panel').classList.remove('hidden');
      syncUefiForm();
      return;
    }
    bootingInProgress = true;
    if (mode === 'hybrid-light') setTheme('light');
    else if (mode === 'hybrid-dark') setTheme('dark');

    const screen = document.getElementById('boot-screen');
    const picker = document.getElementById('boot-picker');
    const splash = document.getElementById('boot-splash');
    const status = document.getElementById('boot-status-text');

    screen.classList.remove('hidden', 'fade-out');
    picker.classList.add('hidden');
    splash.classList.remove('hidden');
    status.textContent = 'Starting AuraOS...';

    const steps = [
      { delay: 280, text: 'Mounting Virtual File System...' },
      { delay: 620, text: 'Loading Hybrid Window Manager...' },
      { delay: 980, text: cfg.requirePin === false ? 'Welcome back, Aura Designer' : 'Preparing AuraLogin...' }
    ];

    steps.forEach(st => {
      setTimeout(() => { status.textContent = st.text; }, st.delay);
    });

    setTimeout(() => {
      screen.classList.add('fade-out');
      document.body.classList.remove('os-booting');
      if (cfg.requirePin === false) {
        unlockScreen();
      } else {
        lockScreen(true);
      }
      setTimeout(() => {
        screen.classList.add('hidden');
        screen.classList.remove('fade-out');
        bootingInProgress = false;
      }, 450);
    }, 1260);
  }

  function setupBootMenu() {
    const opts = Array.from(document.querySelectorAll('#boot-options .boot-option'));
    opts.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        selectedBootIdx = idx;
        syncBootSelection();
      });
      btn.addEventListener('dblclick', () => {
        selectedBootIdx = idx;
        syncBootSelection();
        startBootSequence(btn.dataset.bootMode);
      });
    });

    document.getElementById('boot-start-now').addEventListener('click', () => {
      const mode = opts[selectedBootIdx]?.dataset.bootMode || cfg.defaultBootMode || 'hybrid-dark';
      if (mode === 'uefi') {
        if (saveUefiFromForm()) startBootSequence(cfg.defaultBootMode);
      } else {
        startBootSequence(mode);
      }
    });

    document.getElementById('uefi-export-vfs').addEventListener('click', exportVfsBackup);
    document.getElementById('uefi-reset-vfs').addEventListener('click', () => {
      VFS.resetFS();
      syncUefiForm();
      document.getElementById('boot-hint').textContent = 'VFS storage restored to factory defaults.';
    });
    document.getElementById('uefi-boot-now').addEventListener('click', () => {
      if (saveUefiFromForm()) startBootSequence(cfg.defaultBootMode);
    });

    document.addEventListener('keydown', e => {
      const screen = document.getElementById('boot-screen');
      if (screen.classList.contains('hidden') || bootingInProgress) return;
      if (e.target.closest('input, select')) return;
      if (e.key === 'ArrowRight') {
        selectedBootIdx = (selectedBootIdx + 1) % opts.length;
        syncBootSelection();
      } else if (e.key === 'ArrowLeft') {
        selectedBootIdx = (selectedBootIdx - 1 + opts.length) % opts.length;
        syncBootSelection();
      } else if (e.key === 'Enter') {
        const mode = opts[selectedBootIdx]?.dataset.bootMode || cfg.defaultBootMode || 'hybrid-dark';
        if (mode === 'uefi') {
          if (saveUefiFromForm()) startBootSequence(cfg.defaultBootMode);
        } else {
          startBootSequence(mode);
        }
      }
    });
  }

  function getActivePin() {
    return (cfg.pin && String(cfg.pin).trim()) || '1234';
  }

  function lockScreen(fromBoot = false) {
    closeAllPopovers();
    document.body.classList.add('os-locked');
    document.body.classList.remove('os-reveal');
    const lock = document.getElementById('lockscreen');
    const input = document.getElementById('lock-password');
    const err = document.getElementById('lock-error');
    const wrap = document.getElementById('lock-input-wrap');
    const dotsWrap = document.getElementById('lock-dots');
    const activePin = getActivePin();

    if (dotsWrap) {
      dotsWrap.innerHTML = Array.from({ length: Math.max(4, activePin.length) }, () => '<span></span>').join('');
    }
    input.placeholder = activePin === '1234' ? 'Enter PIN (1234)' : 'Enter your PIN';

    lock.classList.remove('hidden', 'unlocking');
    wrap.classList.remove('error');
    input.value = '';
    updateLockDots('');
    err.textContent = activePin === '1234' ? 'PIN mặc định: 1234' : 'Nhập mã PIN UEFI đã đặt';
    err.classList.remove('is-err');
    setTimeout(() => input.focus(), fromBoot ? 140 : 60);
  }

  function updateLockDots(val) {
    document.querySelectorAll('#lock-dots span').forEach((dot, i) => {
      dot.classList.toggle('filled', i < val.length);
    });
  }

  function unlockScreen() {
    const lock = document.getElementById('lockscreen');
    lock.classList.add('unlocking');
    document.body.classList.remove('os-locked');

    document.body.classList.remove('os-reveal');
    void document.body.offsetWidth;
    document.body.classList.add('os-reveal');

    setTimeout(() => {
      lock.classList.add('hidden');
      lock.classList.remove('unlocking');
      renderDesktopIcons();
      applyWidgetState();
      if (!firstUnlockDone) {
        firstUnlockDone = true;
        launchApp('explorer', { path: '/Desktop', left: 132, top: 38 });
      }
    }, 340);
  }

  function setupLockScreen() {
    const form = document.getElementById('lock-form');
    const input = document.getElementById('lock-password');
    const wrap = document.getElementById('lock-input-wrap');
    const err = document.getElementById('lock-error');

    input.addEventListener('input', e => {
      const val = e.target.value;
      updateLockDots(val);
      wrap.classList.remove('error');
      if (val === getActivePin()) {
        setTimeout(() => unlockScreen(), 140);
      }
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      const expected = getActivePin();
      if (input.value === expected) {
        unlockScreen();
      } else {
        wrap.classList.remove('error');
        void wrap.offsetWidth;
        wrap.classList.add('error');
        err.textContent = expected === '1234' ? 'Sai mật khẩu! Thử lại (mật khẩu: 1234)' : 'Sai mã PIN! Thử lại hoặc mở Boot Menu → UEFI.';
        err.classList.add('is-err');
        input.value = '';
        updateLockDots('');
        input.focus();
      }
    });

    document.getElementById('lock-to-boot').addEventListener('click', openBootMenu);
  }

  /* ------------------------------------------------------------------------
     Popover Management & Global Bindings
     ------------------------------------------------------------------------ */
  function closeAllPopovers() {
    ['start-menu', 'control-center', 'calendar-panel', 'menubar-dropdown', 'context-menu', 'snap-flyout'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.classList.add('hidden');
    });
    document.querySelectorAll('.pill-menu-btn, .pill-icon-btn, .tray-clock-btn').forEach(el => {
      el.classList.remove('active');
    });
  }

  function bindGlobalUI() {
    // Start Menu (Left-Click & Power User Right-Click Menu)
    const startBtn = document.getElementById('start-btn');
    startBtn.addEventListener('click', e => {
      e.stopPropagation();
      toggleStartMenu();
    });
    startBtn.addEventListener('contextmenu', e => {
      e.preventDefault();
      e.stopPropagation();
      showContextMenu(e.clientX, e.clientY, [
        { label: 'Explorer', action: () => launchApp('explorer') },
        { label: 'Terminal', action: () => launchApp('terminal') },
        { label: 'System Monitor', action: () => launchApp('monitor') },
        { label: 'Settings', action: () => launchApp('settings') },
        { label: 'Spotlight Search', kbd: 'Ctrl+K', action: openSpotlight },
        { sep: true },
        { label: 'Lock Screen', action: () => lockScreen(false) },
        { label: 'Restart to Boot / UEFI', danger: true, action: openBootMenu }
      ], { aboveDock: true });
    });
    document.getElementById('start-search-input').addEventListener('input', e => renderStartMenu(e.target.value));
    document.getElementById('start-open-explorer').addEventListener('click', () => launchApp('explorer'));
    document.getElementById('start-settings-btn').addEventListener('click', () => launchApp('settings'));
    document.getElementById('start-reboot-btn').addEventListener('click', openBootMenu);
    document.getElementById('start-lock-btn').addEventListener('click', () => lockScreen(false));

    // Trash Right-Click Menu + Quick Launchers
    const trashBtn = document.getElementById('trash-btn');
    trashBtn.addEventListener('contextmenu', e => {
      e.preventDefault();
      e.stopPropagation();
      const count = VFS.listDir('/Trash').length;
      showContextMenu(e.clientX, e.clientY, [
        { label: `Open Trash (${count})`, action: () => launchApp('explorer', { path: '/Trash' }) },
        { sep: true },
        {
          label: 'Empty Trash',
          danger: true,
          action: () => {
            VFS.emptyTrash();
            toast('Trash Emptied', 'All items in Trash have been permanently removed.');
          }
        }
      ], { aboveDock: true });
    });

    document.querySelectorAll('[data-launch]').forEach(el => {
      el.addEventListener('click', () => launchApp(el.dataset.launch, el.dataset.path ? { path: el.dataset.path } : {}));
    });

    // Spotlight
    document.getElementById('spotlight-trigger').addEventListener('click', e => {
      e.stopPropagation();
      openSpotlight();
    });
    const spOverlay = document.getElementById('spotlight-overlay');
    const spInput = document.getElementById('spotlight-input');
    spOverlay.addEventListener('click', e => { if (e.target === spOverlay) closeSpotlight(); });
    spInput.addEventListener('input', e => renderSpotlight(e.target.value));
    spInput.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeSpotlight();
      else if (e.key === 'ArrowDown' && spotlightItems.length) {
        e.preventDefault();
        spotlightIdx = (spotlightIdx + 1) % spotlightItems.length;
        updateSpotlightActive();
      } else if (e.key === 'ArrowUp' && spotlightItems.length) {
        e.preventDefault();
        spotlightIdx = (spotlightIdx - 1 + spotlightItems.length) % spotlightItems.length;
        updateSpotlightActive();
      } else if (e.key === 'Enter' && spotlightItems[spotlightIdx]) {
        const it = spotlightItems[spotlightIdx];
        closeSpotlight();
        it.action();
      }
    });

    function updateSpotlightActive() {
      document.querySelectorAll('.spotlight-item').forEach((el, i) => {
        el.classList.toggle('active', i === spotlightIdx);
      });
    }

    // Control Center (Bottom-Right)
    document.getElementById('control-center-trigger').addEventListener('click', e => {
      e.stopPropagation();
      const cc = document.getElementById('control-center');
      const wasHidden = cc.classList.contains('hidden');
      closeAllPopovers();
      if (wasHidden) {
        cc.classList.remove('hidden');
        e.currentTarget.classList.add('active');
      }
    });

    document.querySelectorAll('[data-cc-toggle]').forEach(tile => {
      tile.addEventListener('click', () => {
        tile.classList.toggle('active');
        const sub = tile.querySelector('small');
        const key = tile.dataset.ccToggle;
        if (key === 'wifi') sub.textContent = tile.classList.contains('active') ? 'Aura Fiber 6G' : 'Off';
        if (key === 'bluetooth') sub.textContent = tile.classList.contains('active') ? 'Connected' : 'Off';
        if (key === 'focus') sub.textContent = tile.classList.contains('active') ? 'Do Not Disturb' : 'Off';
      });
    });

    document.getElementById('cc-theme-btn').addEventListener('click', () => {
      setTheme(cfg.theme === 'dark' ? 'light' : 'dark');
    });

    document.getElementById('cc-brightness').addEventListener('input', e => {
      const val = Number(e.target.value);
      document.getElementById('cc-brightness-val').textContent = val + '%';
      const filter = document.getElementById('brightness-filter');
      filter.style.opacity = val < 100 ? String((100 - val) / 100) : '0';
    });

    document.getElementById('cc-volume').addEventListener('input', e => {
      document.getElementById('cc-volume-val').textContent = e.target.value + '%';
    });

    document.getElementById('cc-controls-toggle').addEventListener('click', () => {
      const order = ['hybrid', 'macos', 'windows'];
      const next = order[(order.indexOf(cfg.controls) + 1) % order.length];
      setControls(next);
      toast('Window Chrome Updated', `Switched window controls to ${next.toUpperCase()} mode.`);
    });

    document.getElementById('cc-open-settings').addEventListener('click', () => launchApp('settings'));

    // Calendar & Notifications (Bottom-Right)
    document.getElementById('clock-trigger').addEventListener('click', e => {
      e.stopPropagation();
      const panel = document.getElementById('calendar-panel');
      const wasHidden = panel.classList.contains('hidden');
      closeAllPopovers();
      if (wasHidden) {
        calViewDate = new Date();
        renderCalendar();
        renderNotifications();
        panel.classList.remove('hidden');
        e.currentTarget.classList.add('active');
      }
    });
    document.getElementById('cal-prev').addEventListener('click', () => {
      calViewDate.setMonth(calViewDate.getMonth() - 1);
      renderCalendar();
    });
    document.getElementById('cal-next').addEventListener('click', () => {
      calViewDate.setMonth(calViewDate.getMonth() + 1);
      renderCalendar();
    });
    document.getElementById('clear-notifs-btn').addEventListener('click', () => {
      notifications.length = 0;
      renderNotifications();
    });

    // Close popovers on outside click
    document.addEventListener('click', e => {
      if (!e.target.closest('.glass-panel') && !e.target.closest('.glass-popover') && !e.target.closest('.nav-pill') && !e.target.closest('#start-btn')) {
        closeAllPopovers();
      }
    });

    // Global Context Menu Guard: block default browser right-click everywhere except text inputs
    document.addEventListener('contextmenu', e => {
      if (e.target.closest('input, textarea, [contenteditable="true"]')) return;
      e.preventDefault();
    });

    // Global Keyboard Shortcuts
    document.addEventListener('keydown', e => {
      if (!document.getElementById('boot-screen').classList.contains('hidden')) return;
      if (!document.getElementById('lockscreen').classList.contains('hidden')) return;
      if (!document.getElementById('os-dialog-overlay').classList.contains('hidden')) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSpotlight();
      } else if (e.altKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        toggleStartMenu();
      } else if (e.key === 'Escape') {
        closeAllPopovers();
        closeSpotlight();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Boot Entry
     ------------------------------------------------------------------------ */
  function boot() {
    loadCfg();
    renderDock();
    renderDesktopIcons();
    renderNotifications();
    setupDesktopInteractions();
    setupWidgetInteractions();
    setupBottomLeftMenus();
    setupBootMenu();
    setupLockScreen();
    bindGlobalUI();
    updateClocks();
    setInterval(updateClocks, 1000);
    VFS.subscribe(renderDesktopIcons);
    window.addEventListener('resize', () => {
      renderDesktopIcons();
      applyWidgetState();
    });

    // Respect UEFI Fast Boot setting!
    if (cfg.fastBoot) {
      document.body.classList.add('os-booting');
      startBootSequence(cfg.defaultBootMode || 'hybrid-dark');
    } else {
      openBootMenu();
    }
  }

  global.AuraOS = {
    launchApp,
    toast,
    showContextMenu,
    showInputDialog,
    onWindowStateChange,
    getConfig: () => ({ ...cfg }),
    setTheme,
    setAccent,
    setWallpaper,
    setCustomWallpaper,
    setControls,
    setBlur,
    setDepthBlur,
    setGpuEco,
    setReduceMotion,
    updateSettings,
    resetDockDefaults,
    exportVfsBackup,
    toggleDesktopShortcut,
    autoArrangeDesktop,
    lockScreen: () => lockScreen(false),
    openBootMenu
  };

  window.addEventListener('DOMContentLoaded', boot);
})(window);
