/* ==========================================================================
   AuraOS Window Manager — Drag, Resize, Animated Close/Snap & Titlebar Menu
   ========================================================================== */

(function (global) {
  let nextZ = 30;
  let winCounter = 0;
  const windows = new Map();
  let activeWinId = null;
  let snapFlyoutTargetId = null;
  let snapFlyoutTimer = null;

  const layer = () => document.getElementById('windows-layer');
  const snapPreviewEl = () => document.getElementById('snap-preview');
  const snapFlyoutEl = () => document.getElementById('snap-flyout');

  function getWorkArea() {
    const dockReserve = 74;
    return {
      top: 0,
      left: 0,
      width: window.innerWidth,
      height: Math.max(300, window.innerHeight - dockReserve),
      fullHeight: window.innerHeight
    };
  }

  function notifyShell() {
    if (global.AuraOS && typeof global.AuraOS.onWindowStateChange === 'function') {
      global.AuraOS.onWindowStateChange(getActiveWindow(), Array.from(windows.values()));
    }
  }

  function getActiveWindow() {
    return activeWinId ? windows.get(activeWinId) || null : null;
  }

  function getWindowsByApp(appId) {
    return Array.from(windows.values()).filter(w => w.appId === appId);
  }

  function focusWindow(id) {
    const win = windows.get(id);
    if (!win) return;
    if (win.minimized) {
      win.minimized = false;
      win.el.classList.remove('minimized');
    }
    windows.forEach(w => w.el.classList.remove('focused'));
    win.z = ++nextZ;
    win.el.style.zIndex = String(win.z);
    win.el.classList.add('focused');
    activeWinId = id;
    notifyShell();
  }

  function minimizeWindow(id) {
    const win = windows.get(id);
    if (!win) return;
    win.minimized = true;
    win.el.classList.add('minimized');
    win.el.classList.remove('focused');
    if (activeWinId === id) {
      const remaining = Array.from(windows.values())
        .filter(w => !w.minimized && w.id !== id)
        .sort((a, b) => b.z - a.z);
      activeWinId = remaining[0] ? remaining[0].id : null;
      if (activeWinId) windows.get(activeWinId).el.classList.add('focused');
    }
    notifyShell();
  }

  function closeWindow(id) {
    const win = windows.get(id);
    if (!win || win.closing) return;
    win.closing = true;
    if (typeof win.onClose === 'function') {
      try { win.onClose(); } catch (_) {}
    }
    windows.delete(id);
    if (activeWinId === id) {
      const remaining = Array.from(windows.values())
        .filter(w => !w.minimized)
        .sort((a, b) => b.z - a.z);
      activeWinId = remaining[0] ? remaining[0].id : null;
      if (activeWinId) windows.get(activeWinId).el.classList.add('focused');
    }
    hideSnapFlyout();
    notifyShell();

    // Smooth closing animation before DOM removal
    win.el.classList.add('closing');
    setTimeout(() => win.el.remove(), 190);
  }

  function applyRect(win, rect, isMax = false, animate = true) {
    if (animate) {
      win.el.classList.add('animating-rect');
      clearTimeout(win._animTimer);
      win._animTimer = setTimeout(() => win.el.classList.remove('animating-rect'), 290);
    }
    win.el.style.left = rect.left + 'px';
    win.el.style.top = rect.top + 'px';
    win.el.style.width = rect.width + 'px';
    win.el.style.height = rect.height + 'px';
    win.maximized = isMax;
    win.el.classList.toggle('maximized', isMax);
  }

  function saveRestoreRect(win) {
    if (!win.maximized && !win.snapped) {
      win.restoreRect = {
        left: parseFloat(win.el.style.left) || 80,
        top: parseFloat(win.el.style.top) || 32,
        width: win.el.offsetWidth,
        height: win.el.offsetHeight
      };
    }
  }

  function toggleMaximize(id) {
    const win = windows.get(id);
    if (!win) return;
    const area = getWorkArea();
    if (win.maximized) {
      win.snapped = false;
      const r = win.restoreRect || { left: 90, top: 36, width: 780, height: 520 };
      applyRect(win, r, false, true);
    } else {
      saveRestoreRect(win);
      win.snapped = false;
      applyRect(win, { left: 0, top: 0, width: area.width, height: area.height }, true, true);
    }
    focusWindow(id);
  }

  function snapWindow(id, mode) {
    const win = windows.get(id);
    if (!win) return;
    const area = getWorkArea();
    const pad = 10;
    saveRestoreRect(win);
    win.snapped = true;

    const halfW = Math.floor((area.width - pad * 3) / 2);
    const halfH = Math.floor((area.height - pad * 3) / 2);

    if (mode === 'full') {
      toggleMaximize(id);
      return;
    } else if (mode === 'left') {
      applyRect(win, { left: pad, top: pad, width: halfW, height: area.height - pad * 2 }, false, true);
    } else if (mode === 'right') {
      applyRect(win, { left: halfW + pad * 2, top: pad, width: halfW, height: area.height - pad * 2 }, false, true);
    } else if (mode === 'tl') {
      applyRect(win, { left: pad, top: pad, width: halfW, height: halfH }, false, true);
    } else if (mode === 'tr') {
      applyRect(win, { left: halfW + pad * 2, top: pad, width: halfW, height: halfH }, false, true);
    } else if (mode === 'center') {
      win.snapped = false;
      const w = Math.min(820, area.width - 40);
      const h = Math.min(540, area.height - 40);
      applyRect(win, {
        left: Math.round((area.width - w) / 2),
        top: Math.round((area.height - h) / 2),
        width: w,
        height: h
      }, false, true);
    }
    focusWindow(id);
    hideSnapFlyout();
  }

  function showSnapFlyout(winId, anchorEl) {
    clearTimeout(snapFlyoutTimer);
    snapFlyoutTargetId = winId;
    const fly = snapFlyoutEl();
    const rect = anchorEl.getBoundingClientRect();
    fly.classList.remove('hidden');
    const fw = fly.offsetWidth || 210;
    const left = Math.min(window.innerWidth - fw - 10, Math.max(10, rect.left - fw / 2 + rect.width / 2));
    const top = Math.min(window.innerHeight - 170, rect.bottom + 6);
    fly.style.left = left + 'px';
    fly.style.top = top + 'px';
  }

  function scheduleHideSnapFlyout() {
    clearTimeout(snapFlyoutTimer);
    snapFlyoutTimer = setTimeout(hideSnapFlyout, 220);
  }

  function hideSnapFlyout() {
    clearTimeout(snapFlyoutTimer);
    const fly = snapFlyoutEl();
    if (fly) fly.classList.add('hidden');
    snapFlyoutTargetId = null;
  }

  function setupSnapFlyoutEvents() {
    const fly = snapFlyoutEl();
    if (!fly || fly.dataset.bound) return;
    fly.dataset.bound = '1';
    fly.addEventListener('mouseenter', () => clearTimeout(snapFlyoutTimer));
    fly.addEventListener('mouseleave', () => scheduleHideSnapFlyout());
    fly.querySelectorAll('.snap-layout-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (snapFlyoutTargetId) snapWindow(snapFlyoutTargetId, btn.dataset.snap);
      });
    });
  }

  function createWindow(opts) {
    setupSnapFlyoutEvents();
    const id = 'win-' + (++winCounter);
    const area = getWorkArea();
    const cascade = (windows.size % 7) * 26;
    const width = Math.min(opts.width || 760, area.width - 24);
    const height = Math.min(opts.height || 500, area.height - 20);
    const left = opts.left ?? Math.max(16, Math.min(area.width - width - 16, Math.round((area.width - width) / 2) + cascade - 40));
    const top = opts.top ?? Math.max(16, Math.min(area.height - height - 16, Math.round((area.height - height) / 2) + cascade - 30));

    const el = document.createElement('section');
    el.className = 'os-window';
    el.dataset.winId = id;
    el.dataset.appId = opts.appId;
    el.style.left = left + 'px';
    el.style.top = top + 'px';
    el.style.width = width + 'px';
    el.style.height = height + 'px';

    el.innerHTML = `
      <header class="win-titlebar">
        <div class="win-left-group">
          <div class="mac-controls">
            <button class="mac-dot close" data-action="close" title="Close">×</button>
            <button class="mac-dot min" data-action="min" title="Minimize">−</button>
            <button class="mac-dot max" data-action="max" title="Maximize / Snap">+</button>
          </div>
        </div>
        <div class="win-title-center">
          <span class="win-title-icon ${opts.iconClass || ''}">${opts.iconSvg || ''}</span>
          <span class="win-title-text">${opts.title || 'Window'}</span>
        </div>
        <div class="win-right-group">
          <div class="win-controls">
            <button class="win-ctrl-btn snap-trigger" data-action="snap" title="Snap Layouts">
              <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4">
                <rect x="2" y="2.5" width="5" height="11" rx="1"/>
                <rect x="9" y="2.5" width="5" height="11" rx="1"/>
              </svg>
            </button>
            <button class="win-ctrl-btn" data-action="min" title="Minimize">─</button>
            <button class="win-ctrl-btn" data-action="max" title="Maximize / Snap">□</button>
            <button class="win-ctrl-btn close" data-action="close" title="Close">✕</button>
          </div>
        </div>
      </header>
      <div class="win-body"></div>
      <div class="resize-handle resize-n" data-dir="n"></div>
      <div class="resize-handle resize-s" data-dir="s"></div>
      <div class="resize-handle resize-e" data-dir="e"></div>
      <div class="resize-handle resize-w" data-dir="w"></div>
      <div class="resize-handle resize-nw" data-dir="nw"></div>
      <div class="resize-handle resize-ne" data-dir="ne"></div>
      <div class="resize-handle resize-sw" data-dir="sw"></div>
      <div class="resize-handle resize-se" data-dir="se"></div>
    `;

    const win = {
      id,
      appId: opts.appId,
      appName: opts.appName || opts.title || 'App',
      title: opts.title || 'Window',
      el,
      body: el.querySelector('.win-body'),
      z: ++nextZ,
      minimized: false,
      maximized: false,
      snapped: false,
      restoreRect: { left, top, width, height },
      onClose: null,
      setTitle(newTitle) {
        this.title = newTitle;
        const span = el.querySelector('.win-title-text');
        if (span) span.textContent = newTitle;
      }
    };

    windows.set(id, win);
    layer().appendChild(el);
    bindWindowInteractions(win);
    focusWindow(id);
    return win;
  }

  function bindWindowInteractions(win) {
    const el = win.el;
    const titlebar = el.querySelector('.win-titlebar');

    el.addEventListener('mousedown', () => focusWindow(win.id));

    // Right-click menu on Window Titlebar
    titlebar.addEventListener('contextmenu', e => {
      e.preventDefault();
      e.stopPropagation();
      focusWindow(win.id);
      if (global.AuraOS && global.AuraOS.showContextMenu) {
        global.AuraOS.showContextMenu(e.clientX, e.clientY, [
          { label: win.maximized ? 'Restore Window' : 'Maximize Window', action: () => toggleMaximize(win.id) },
          { label: 'Minimize to Dock', action: () => minimizeWindow(win.id) },
          { sep: true },
          { label: 'Snap Left Half', action: () => snapWindow(win.id, 'left') },
          { label: 'Snap Right Half', action: () => snapWindow(win.id, 'right') },
          { label: 'Center Floating', action: () => snapWindow(win.id, 'center') },
          { sep: true },
          { label: 'New Window', action: () => global.AuraOS.launchApp(win.appId) },
          { label: 'Close Window', danger: true, action: () => closeWindow(win.id) }
        ]);
      }
    });

    // Titlebar Buttons
    el.querySelectorAll('[data-action]').forEach(btn => {
      const action = btn.dataset.action;
      btn.addEventListener('click', e => {
        e.stopPropagation();
        if (action === 'close') closeWindow(win.id);
        else if (action === 'min') minimizeWindow(win.id);
        else if (action === 'max') toggleMaximize(win.id);
        else if (action === 'snap') showSnapFlyout(win.id, btn);
      });

      if (action === 'max' || action === 'snap') {
        btn.addEventListener('mouseenter', () => showSnapFlyout(win.id, btn));
        btn.addEventListener('mouseleave', () => scheduleHideSnapFlyout());
      }
    });

    titlebar.addEventListener('dblclick', e => {
      if (e.target.closest('button')) return;
      toggleMaximize(win.id);
    });

    // Dragging + Aero Snap Edge Detection
    titlebar.addEventListener('mousedown', e => {
      if (e.button !== 0 || e.target.closest('button')) return;
      focusWindow(win.id);
      el.classList.remove('animating-rect');
      const startX = e.clientX;
      const startY = e.clientY;
      let startLeft = parseFloat(el.style.left) || 0;
      let startTop = parseFloat(el.style.top) || 0;
      let pendingSnap = null;
      const preview = snapPreviewEl();

      function onMove(ev) {
        if (win.maximized) {
          const r = win.restoreRect || { width: 760, height: 500 };
          win.maximized = false;
          el.classList.remove('maximized');
          el.style.width = r.width + 'px';
          el.style.height = r.height + 'px';
          startLeft = Math.max(0, ev.clientX - r.width / 2);
          startTop = Math.max(0, ev.clientY - 18);
        }
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        el.style.left = (startLeft + dx) + 'px';
        el.style.top = Math.max(0, startTop + dy) + 'px';
        win.snapped = false;

        // Aero Snap Zones (top edge is now y <= 12)
        const area = getWorkArea();
        const edge = 18;
        if (ev.clientX <= edge) {
          pendingSnap = 'left';
          preview.style.left = '10px';
          preview.style.top = '10px';
          preview.style.width = (area.width / 2 - 15) + 'px';
          preview.style.height = (area.height - 20) + 'px';
          preview.classList.remove('hidden');
        } else if (ev.clientX >= window.innerWidth - edge) {
          pendingSnap = 'right';
          preview.style.left = (area.width / 2 + 5) + 'px';
          preview.style.top = '10px';
          preview.style.width = (area.width / 2 - 15) + 'px';
          preview.style.height = (area.height - 20) + 'px';
          preview.classList.remove('hidden');
        } else if (ev.clientY <= 12) {
          pendingSnap = 'full';
          preview.style.left = '8px';
          preview.style.top = '8px';
          preview.style.width = (area.width - 16) + 'px';
          preview.style.height = (area.height - 16) + 'px';
          preview.classList.remove('hidden');
        } else {
          pendingSnap = null;
          preview.classList.add('hidden');
        }
      }

      function onUp() {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
        preview.classList.add('hidden');
        if (pendingSnap) snapWindow(win.id, pendingSnap);
      }

      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
    });

    // Edge & Corner Resizing
    el.querySelectorAll('.resize-handle').forEach(handle => {
      handle.addEventListener('mousedown', e => {
        if (e.button !== 0 || win.maximized) return;
        e.stopPropagation();
        focusWindow(win.id);
        el.classList.remove('animating-rect');
        const dir = handle.dataset.dir;
        const startX = e.clientX;
        const startY = e.clientY;
        const startRect = {
          left: parseFloat(el.style.left) || 0,
          top: parseFloat(el.style.top) || 0,
          width: el.offsetWidth,
          height: el.offsetHeight
        };
        const minW = 340;
        const minH = 240;

        function onMove(ev) {
          const dx = ev.clientX - startX;
          const dy = ev.clientY - startY;
          let { left, top, width, height } = startRect;

          if (dir.includes('e')) width = Math.max(minW, startRect.width + dx);
          if (dir.includes('s')) height = Math.max(minH, startRect.height + dy);
          if (dir.includes('w')) {
            const newW = Math.max(minW, startRect.width - dx);
            left = startRect.left + (startRect.width - newW);
            width = newW;
          }
          if (dir.includes('n')) {
            const newH = Math.max(minH, startRect.height - dy);
            const newTop = Math.max(0, startRect.top + (startRect.height - newH));
            height = startRect.height + (startRect.top - newTop);
            top = newTop;
          }

          el.style.left = left + 'px';
          el.style.top = top + 'px';
          el.style.width = width + 'px';
          el.style.height = height + 'px';
        }

        function onUp() {
          document.removeEventListener('mousemove', onMove);
          document.removeEventListener('mouseup', onUp);
        }

        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
      });
    });
  }

  global.WM = {
    createWindow,
    focusWindow,
    minimizeWindow,
    closeWindow,
    toggleMaximize,
    snapWindow,
    getActiveWindow,
    getWindowsByApp,
    getAllWindows: () => Array.from(windows.values())
  };
})(window);
