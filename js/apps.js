/* ==========================================================================
   AuraOS Built-in Applications Suite
   ========================================================================== */

(function (global) {
  function escHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatDateShort(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ' ' +
        d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: false });
    } catch { return ''; }
  }

  function fileIconSvg(item, size = 34) {
    if (item.type === 'folder') {
      return `<svg viewBox="0 0 36 36" width="${size}" height="${size}" fill="none">
        <path d="M4 10.5A3.5 3.5 0 0 1 7.5 7h6.4a2.5 2.5 0 0 1 1.9.9l1.7 2.1h11A3.5 3.5 0 0 1 32 13.5v13A3.5 3.5 0 0 1 28.5 30h-21A3.5 3.5 0 0 1 4 26.5v-16Z" fill="#38bdf8"/>
        <path d="M4 13.5h28v13A3.5 3.5 0 0 1 28.5 30h-21A3.5 3.5 0 0 1 4 26.5v-13Z" fill="url(#fldG)"/>
        <defs><linearGradient id="fldG" x1="4" y1="13" x2="32" y2="30" gradientUnits="userSpaceOnUse"><stop stop-color="#60a5fa"/><stop offset="1" stop-color="#2563eb"/></linearGradient></defs>
      </svg>`;
    }
    const ext = (item.ext || '').toLowerCase();
    if (['png', 'jpg', 'jpeg', 'svg', 'webp'].includes(ext)) {
      if (item.imageUrl) {
        return `<img src="${item.imageUrl}" alt="" style="width:${size}px;height:${size}px;object-fit:cover;border-radius:7px;box-shadow:0 3px 8px rgba(0,0,0,0.28);" />`;
      }
      return `<svg viewBox="0 0 36 36" width="${size}" height="${size}" fill="none">
        <rect x="4" y="6" width="28" height="24" rx="5" fill="#10b981"/>
        <circle cx="13" cy="14" r="2.8" fill="#fff"/>
        <path d="m7 26 7-7 5 5 4-4 6 6H7Z" fill="#d1fae5"/>
      </svg>`;
    }
    const color = ext === 'js' ? '#f59e0b' : ext === 'md' ? '#6366f1' : '#94a3b8';
    return `<svg viewBox="0 0 36 36" width="${size}" height="${size}" fill="none">
      <path d="M9 4h12l8 8v18a2.5 2.5 0 0 1-2.5 2.5h-17A2.5 2.5 0 0 1 7 30V6.5A2.5 2.5 0 0 1 9 4Z" fill="${color}" opacity="0.9"/>
      <path d="M21 4v6.5A1.5 1.5 0 0 0 22.5 12H29l-8-8Z" fill="#fff" opacity="0.45"/>
      <rect x="11" y="17" width="14" height="2" rx="1" fill="#fff" opacity="0.85"/>
      <rect x="11" y="21.5" width="10" height="2" rx="1" fill="#fff" opacity="0.7"/>
    </svg>`;
  }

  /* ------------------------------------------------------------------------
     App Registry Metadata & SVG Icons
     ------------------------------------------------------------------------ */
  const APPS = {
    explorer: {
      id: 'explorer',
      name: 'Explorer',
      subtitle: 'Finder × File Explorer',
      iconClass: 'app-ic-explorer',
      defaultSize: { width: 880, height: 530 },
      iconSvg: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4.5l2 2H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/></svg>`,
      mount: mountExplorer
    },
    notes: {
      id: 'notes',
      name: 'Notes',
      subtitle: 'Rich Text & Markdown Pad',
      iconClass: 'app-ic-notes',
      defaultSize: { width: 760, height: 500 },
      iconSvg: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/><path d="M8 13h8M8 17h5"/></svg>`,
      mount: mountNotes
    },
    terminal: {
      id: 'terminal',
      name: 'Terminal',
      subtitle: 'Zsh × PowerShell Hybrid',
      iconClass: 'app-ic-terminal',
      defaultSize: { width: 680, height: 430 },
      iconSvg: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 8 5 4-5 4"/><path d="M12 16h7"/></svg>`,
      mount: mountTerminal
    },
    studio: {
      id: 'studio',
      name: 'Design Studio',
      subtitle: 'Canvas Sketch & Export',
      iconClass: 'app-ic-studio',
      defaultSize: { width: 820, height: 560 },
      iconSvg: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>`,
      mount: mountStudio
    },
    browser: {
      id: 'browser',
      name: 'Aura Browser',
      subtitle: 'Web & OS Showcase',
      iconClass: 'app-ic-browser',
      defaultSize: { width: 860, height: 560 },
      iconSvg: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/><path d="M12 3a13.5 13.5 0 0 0 0 18M12 3a13.5 13.5 0 0 1 0 18"/></svg>`,
      mount: mountBrowser
    },
    photos: {
      id: 'photos',
      name: 'Photos',
      subtitle: 'Gallery & Wallpapers',
      iconClass: 'app-ic-photos',
      defaultSize: { width: 760, height: 520 },
      iconSvg: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 16-5-5-8 8"/></svg>`,
      mount: mountPhotos
    },
    clock: {
      id: 'clock',
      name: 'Clock',
      subtitle: 'World Clock, Timer & Stopwatch',
      iconClass: 'app-ic-clock',
      defaultSize: { width: 620, height: 450 },
      iconSvg: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>`,
      mount: mountClock
    },
    calculator: {
      id: 'calculator',
      name: 'Calculator',
      subtitle: 'Standard Calculator',
      iconClass: 'app-ic-calculator',
      defaultSize: { width: 350, height: 480 },
      iconSvg: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2"/></svg>`,
      mount: mountCalculator
    },
    settings: {
      id: 'settings',
      name: 'Settings',
      subtitle: 'Appearance & System',
      iconClass: 'app-ic-settings',
      defaultSize: { width: 780, height: 530 },
      iconSvg: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
      mount: mountSettings
    },
    code: {
      id: 'code',
      name: 'Code Studio',
      subtitle: 'JS Editor & Live Console',
      iconClass: 'app-ic-code',
      defaultSize: { width: 820, height: 540 },
      iconSvg: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
      mount: mountCodeStudio
    },
    music: {
      id: 'music',
      name: 'Music',
      subtitle: 'Lo-Fi Synth & Visualizer',
      iconClass: 'app-ic-music',
      defaultSize: { width: 460, height: 540 },
      iconSvg: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
      mount: mountMusic
    },
    monitor: {
      id: 'monitor',
      name: 'System Monitor',
      subtitle: 'Task Manager & Live CPU/RAM',
      iconClass: 'app-ic-monitor',
      defaultSize: { width: 720, height: 500 },
      iconSvg: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
      mount: mountMonitor
    },
    weather: {
      id: 'weather',
      name: 'Weather',
      subtitle: 'Forecast & World Cities',
      iconClass: 'app-ic-weather',
      defaultSize: { width: 640, height: 480 },
      iconSvg: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v2M4.93 4.93l1.41 1.41M20 12h2M17.66 6.34l1.41-1.41"/><path d="M17.5 19H9a5 5 0 0 1-.5-9.97A6 6 0 0 1 19.8 11a4 4 0 0 1-2.3 8Z"/></svg>`,
      mount: mountWeather
    },
    tasks: {
      id: 'tasks',
      name: 'Tasks',
      subtitle: 'Kanban Board & To-Do',
      iconClass: 'app-ic-tasks',
      defaultSize: { width: 760, height: 490 },
      iconSvg: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="m9 12 2 2 4-4"/></svg>`,
      mount: mountTasks
    },
    arcade: {
      id: 'arcade',
      name: 'Arcade',
      subtitle: '2048 & Neon Snake',
      iconClass: 'app-ic-arcade',
      defaultSize: { width: 520, height: 540 },
      iconSvg: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="4"/><path d="M6 12h4M8 10v4"/><circle cx="15.5" cy="11" r="1" fill="currentColor"/><circle cx="17.5" cy="13" r="1" fill="currentColor"/></svg>`,
      mount: mountArcade
    }
  };

  /* ------------------------------------------------------------------------
     1. EXPLORER / FINDER
     ------------------------------------------------------------------------ */
  function mountExplorer(win, params = {}) {
    let currentPath = VFS.normalizePath(params.path || '/Desktop');
    if (!VFS.getNode(currentPath)) currentPath = '/';
    const history = [currentPath];
    let histIdx = 0;
    let viewMode = 'grid';
    let searchQuery = '';
    let selectedPath = null;

    win.body.innerHTML = `
      <div class="app-split">
        <aside class="app-sidebar">
          <div>
            <div class="sidebar-group-title">FAVORITES</div>
            <button class="sidebar-btn" data-nav="/Desktop">🖥️ Desktop</button>
            <button class="sidebar-btn" data-nav="/Documents">📄 Documents</button>
            <button class="sidebar-btn" data-nav="/Downloads">⬇️ Downloads</button>
            <button class="sidebar-btn" data-nav="/Pictures">🖼️ Pictures</button>
            <button class="sidebar-btn" data-nav="/Trash">🗑️ Trash</button>
          </div>
          <div>
            <div class="sidebar-group-title">LOCATIONS &amp; DRIVES</div>
            <button class="sidebar-btn" data-nav="/">💿 Aura HD (C:)</button>
            <button class="sidebar-btn" data-nav="/Documents/Projects">📁 Projects</button>
          </div>
        </aside>
        <section class="app-main">
          <div class="exp-toolbar">
            <div class="exp-nav-group">
              <button class="tool-btn" id="exp-back" title="Back">←</button>
              <button class="tool-btn" id="exp-fwd" title="Forward">→</button>
              <button class="tool-btn" id="exp-up" title="Up">↑</button>
            </div>
            <div class="exp-breadcrumb" id="exp-crumbs"></div>
            <input class="exp-search" id="exp-search" type="text" placeholder="Filter folder..." />
            <button class="tool-btn" id="exp-view" title="Toggle Grid/List">⊞ Grid</button>
            <button class="tool-btn" id="exp-new-folder">+ Folder</button>
            <button class="tool-btn" id="exp-new-file">+ File</button>
            <button class="tool-btn" id="exp-action-del">Delete</button>
          </div>
          <div class="exp-files" id="exp-files"></div>
          <div class="exp-statusbar">
            <span id="exp-count">0 items</span>
            <span id="exp-path-label">/</span>
          </div>
        </section>
      </div>
    `;

    const elFiles = win.body.querySelector('#exp-files');
    const elCrumbs = win.body.querySelector('#exp-crumbs');
    const elCount = win.body.querySelector('#exp-count');
    const elPathLabel = win.body.querySelector('#exp-path-label');
    const btnBack = win.body.querySelector('#exp-back');
    const btnFwd = win.body.querySelector('#exp-fwd');
    const btnUp = win.body.querySelector('#exp-up');
    const btnView = win.body.querySelector('#exp-view');
    const btnDel = win.body.querySelector('#exp-action-del');
    const inputSearch = win.body.querySelector('#exp-search');

    function navigate(path, push = true) {
      const norm = VFS.normalizePath(path);
      if (!VFS.getNode(norm)) return;
      currentPath = norm;
      selectedPath = null;
      if (push) {
        history.splice(histIdx + 1);
        history.push(norm);
        histIdx = history.length - 1;
      }
      render();
    }

    function openItem(item) {
      if (item.type === 'folder') {
        navigate(item.path);
      } else if (['png', 'jpg', 'jpeg', 'svg', 'webp'].includes((item.ext || '').toLowerCase())) {
        global.AuraOS.launchApp('photos', { openPath: item.path });
      } else if (['js', 'ts', 'json', 'html', 'css'].includes((item.ext || '').toLowerCase())) {
        global.AuraOS.launchApp('code', { openPath: item.path });
      } else {
        global.AuraOS.launchApp('notes', { openPath: item.path });
      }
    }

    function render() {
      win.setTitle(`Explorer — ${currentPath === '/' ? 'Aura HD (C:)' : currentPath.split('/').pop()}`);
      win.body.querySelectorAll('.sidebar-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.nav === currentPath);
      });
      btnBack.disabled = histIdx <= 0;
      btnFwd.disabled = histIdx >= history.length - 1;
      btnUp.disabled = currentPath === '/';
      btnView.textContent = viewMode === 'grid' ? '☰ List' : '⊞ Grid';
      btnDel.textContent = currentPath === '/Trash' && !selectedPath ? 'Empty Trash' : 'Delete';

      // Breadcrumbs
      const parts = currentPath === '/' ? [] : currentPath.slice(1).split('/');
      let crumbHtml = `<button class="crumb-btn" data-crumb="/">Aura HD</button>`;
      let acc = '';
      parts.forEach(p => {
        acc += '/' + p;
        crumbHtml += `<span class="crumb-sep">›</span><button class="crumb-btn" data-crumb="${escHtml(acc)}">${escHtml(p)}</button>`;
      });
      elCrumbs.innerHTML = crumbHtml;
      elCrumbs.querySelectorAll('.crumb-btn').forEach(b => {
        b.addEventListener('click', () => navigate(b.dataset.crumb));
      });

      // Items
      let items = VFS.listDir(currentPath);
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        items = items.filter(i => i.name.toLowerCase().includes(q));
      }

      elCount.textContent = `${items.length} item${items.length === 1 ? '' : 's'}${selectedPath ? ' · 1 selected' : ''}`;
      elPathLabel.textContent = currentPath;

      if (items.length === 0) {
        elFiles.innerHTML = `<div style="text-align:center;padding:56px 20px;color:var(--text-muted);">This folder is empty</div>`;
        return;
      }

      if (viewMode === 'grid') {
        elFiles.innerHTML = `<div class="exp-grid">${items.map(item => `
          <div class="exp-item ${selectedPath === item.path ? 'selected' : ''}" data-path="${escHtml(item.path)}">
            ${fileIconSvg(item, 42)}
            <div class="exp-item-name">${escHtml(item.name)}</div>
          </div>
        `).join('')}</div>`;
      } else {
        elFiles.innerHTML = `<div class="exp-list">${items.map(item => `
          <div class="exp-list-row ${selectedPath === item.path ? 'selected' : ''}" data-path="${escHtml(item.path)}">
            <div class="exp-list-name">${fileIconSvg(item, 20)}<span>${escHtml(item.name)}</span></div>
            <span style="color:var(--text-muted);">${item.type === 'folder' ? 'Folder' : (item.ext || 'file').toUpperCase()}</span>
            <span style="color:var(--text-muted);text-align:right;">${formatDateShort(item.modified)}</span>
          </div>
        `).join('')}</div>`;
      }

      elFiles.querySelectorAll('[data-path]').forEach(nodeEl => {
        const p = nodeEl.dataset.path;
        const item = items.find(i => i.path === p);
        nodeEl.addEventListener('click', e => {
          e.stopPropagation();
          selectedPath = p;
          render();
        });
        nodeEl.addEventListener('dblclick', e => {
          e.stopPropagation();
          if (item) openItem(item);
        });
        nodeEl.addEventListener('contextmenu', e => {
          e.preventDefault();
          e.stopPropagation();
          selectedPath = p;
          render();
          global.AuraOS.showContextMenu(e.clientX, e.clientY, [
            { label: 'Open', action: () => openItem(item) },
            {
              label: 'Rename...',
              kbd: 'F2',
              action: () => {
                global.AuraOS.showInputDialog({
                  title: 'Rename Item',
                  subtitle: `Current: ${item.name}`,
                  initialValue: item.name,
                  confirmLabel: 'Rename',
                  selectStem: item.type === 'file',
                  onConfirm: next => {
                    if (next === item.name) return { ok: true };
                    const res = VFS.renameItem(p, next);
                    if (res.ok) global.AuraOS.toast('Renamed', `${item.name} → ${next}`);
                    return res;
                  }
                });
              }
            },
            { sep: true },
            {
              label: currentPath === '/Trash' ? 'Delete Permanently' : 'Move to Trash',
              danger: true,
              action: () => {
                VFS.deleteItem(p, currentPath === '/Trash');
                selectedPath = null;
              }
            }
          ]);
        });
      });
    }

    // Bind events
    win.body.querySelectorAll('.sidebar-btn').forEach(b => {
      b.addEventListener('click', () => navigate(b.dataset.nav));
    });
    btnBack.addEventListener('click', () => {
      if (histIdx > 0) { histIdx--; navigate(history[histIdx], false); }
    });
    btnFwd.addEventListener('click', () => {
      if (histIdx < history.length - 1) { histIdx++; navigate(history[histIdx], false); }
    });
    btnUp.addEventListener('click', () => {
      const { parentPath } = VFS.splitParent(currentPath);
      if (parentPath) navigate(parentPath);
    });
    btnView.addEventListener('click', () => {
      viewMode = viewMode === 'grid' ? 'list' : 'grid';
      render();
    });
    inputSearch.addEventListener('input', e => {
      searchQuery = e.target.value;
      render();
    });
    win.body.querySelector('#exp-new-folder').addEventListener('click', () => {
      global.AuraOS.showInputDialog({
        title: 'New Folder',
        subtitle: `Create inside ${currentPath}`,
        initialValue: 'New Folder',
        confirmLabel: 'Create',
        onConfirm: name => {
          const res = VFS.createFolder(currentPath, name);
          if (res.ok) global.AuraOS.toast('Folder Created', `Created "${name}"`);
          return res;
        }
      });
    });
    win.body.querySelector('#exp-new-file').addEventListener('click', () => {
      global.AuraOS.showInputDialog({
        title: 'New File',
        subtitle: `Create inside ${currentPath}`,
        initialValue: 'Untitled.txt',
        confirmLabel: 'Create',
        selectStem: true,
        onConfirm: name => {
          const res = VFS.writeFile(currentPath, name, '');
          if (res.ok) global.AuraOS.toast('File Created', `Created "${name}"`);
          return res;
        }
      });
    });
    btnDel.addEventListener('click', () => {
      if (selectedPath) {
        VFS.deleteItem(selectedPath, currentPath === '/Trash');
        selectedPath = null;
      } else if (currentPath === '/Trash') {
        VFS.emptyTrash();
        global.AuraOS.toast('Trash Emptied', 'All items in Trash were permanently removed.');
      }
    });
    elFiles.addEventListener('click', () => {
      if (selectedPath) { selectedPath = null; render(); }
    });
    win.el.addEventListener('keydown', e => {
      if (e.key === 'F2' && selectedPath) {
        e.preventDefault();
        const node = VFS.getNode(selectedPath);
        if (!node) return;
        global.AuraOS.showInputDialog({
          title: 'Rename Item',
          subtitle: `Current: ${node.name}`,
          initialValue: node.name,
          confirmLabel: 'Rename',
          selectStem: node.type === 'file',
          onConfirm: next => {
            if (next === node.name) return { ok: true };
            const res = VFS.renameItem(selectedPath, next);
            if (res.ok) {
              selectedPath = res.path;
              global.AuraOS.toast('Renamed', `${node.name} → ${next}`);
            }
            return res;
          }
        });
      }
    });

    const unsub = VFS.subscribe(render);
    win.onClose = unsub;
    render();
  }

  /* ------------------------------------------------------------------------
     2. NOTES / TEXT EDITOR
     ------------------------------------------------------------------------ */
  function mountNotes(win, params = {}) {
    let activePath = params.openPath || null;

    win.body.innerHTML = `
      <div class="app-split">
        <aside class="app-sidebar" style="width:215px;">
          <div style="display:flex;justify-content:space-between;align-items:center;padding:0 4px;">
            <span class="sidebar-group-title" style="padding:0;">DOCUMENTS</span>
            <button class="tool-btn primary" id="notes-new" style="height:24px;padding:0 8px;">+ New</button>
          </div>
          <div id="notes-list" style="display:flex;flex-direction:column;gap:4px;"></div>
        </aside>
        <section class="app-main">
          <div class="exp-toolbar" style="justify-content:space-between;">
            <span id="notes-path-badge" style="font-size:11.5px;color:var(--text-muted);">No file selected</span>
            <div style="display:flex;gap:6px;">
              <button class="tool-btn" id="notes-save">Save</button>
              <button class="tool-btn" id="notes-delete">Delete</button>
            </div>
          </div>
          <div class="notes-editor-wrap">
            <input id="notes-title" class="notes-title-input" type="text" placeholder="Note filename..." />
            <textarea id="notes-content" class="notes-textarea" placeholder="Write your thoughts, code snippets, or design specs..."></textarea>
          </div>
          <div class="exp-statusbar">
            <span id="notes-stats">0 words · 0 chars</span>
            <span id="notes-saved-state">Synced to AuraOS VFS</span>
          </div>
        </section>
      </div>
    `;

    const listEl = win.body.querySelector('#notes-list');
    const titleInput = win.body.querySelector('#notes-title');
    const contentArea = win.body.querySelector('#notes-content');
    const pathBadge = win.body.querySelector('#notes-path-badge');
    const statsEl = win.body.querySelector('#notes-stats');
    const savedEl = win.body.querySelector('#notes-saved-state');

    function getEditableFiles() {
      return VFS.walkAll('/').filter(i =>
        i.type === 'file' && !['png', 'jpg', 'jpeg', 'svg', 'webp'].includes((i.ext || '').toLowerCase())
      );
    }

    function updateStats() {
      const txt = contentArea.value;
      const words = txt.trim() ? txt.trim().split(/\s+/).length : 0;
      statsEl.textContent = `${words} words · ${txt.length} chars`;
    }

    function loadFile(path) {
      const node = VFS.getNode(path);
      if (!node || node.type !== 'file') return;
      activePath = path;
      titleInput.value = node.name;
      contentArea.value = node.content || '';
      pathBadge.textContent = path;
      win.setTitle(`Notes — ${node.name}`);
      updateStats();
      renderList();
    }

    function renderList() {
      const files = getEditableFiles();
      if (!activePath && files.length) {
        activePath = files[0].path;
        loadFile(activePath);
        return;
      }
      listEl.innerHTML = files.map(f => `
        <button class="notes-list-item ${f.path === activePath ? 'active' : ''}" data-path="${escHtml(f.path)}">
          <strong>${escHtml(f.name)}</strong>
          <small>${escHtml((f.content || '').split('\n')[0] || 'Empty file')}</small>
        </button>
      `).join('');
      listEl.querySelectorAll('.notes-list-item').forEach(btn => {
        btn.addEventListener('click', () => loadFile(btn.dataset.path));
      });
    }

    let saveTimer = null;
    function saveCurrent(showToast = false) {
      if (!activePath) return;
      const node = VFS.getNode(activePath);
      if (!node) return;
      VFS.updateFileContent(activePath, contentArea.value);
      const wantedName = titleInput.value.trim();
      if (wantedName && wantedName !== node.name) {
        const res = VFS.renameItem(activePath, wantedName);
        if (res.ok) {
          activePath = res.path;
          pathBadge.textContent = activePath;
          win.setTitle(`Notes — ${wantedName}`);
        }
      }
      savedEl.textContent = 'Saved ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      if (showToast) global.AuraOS.toast('Notes', `Saved ${titleInput.value}`);
    }

    contentArea.addEventListener('input', () => {
      updateStats();
      savedEl.textContent = 'Editing...';
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => saveCurrent(false), 400);
    });
    titleInput.addEventListener('blur', () => saveCurrent(false));
    win.body.querySelector('#notes-save').addEventListener('click', () => saveCurrent(true));
    win.body.querySelector('#notes-new').addEventListener('click', () => {
      const fname = `Note_${Date.now().toString().slice(-4)}.md`;
      const res = VFS.writeFile('/Documents', fname, '# New Note\n\n');
      if (res.ok) loadFile(res.path);
    });
    win.body.querySelector('#notes-delete').addEventListener('click', () => {
      if (!activePath) return;
      VFS.deleteItem(activePath);
      activePath = null;
      titleInput.value = '';
      contentArea.value = '';
      pathBadge.textContent = 'No file selected';
      renderList();
    });

    if (activePath) loadFile(activePath);
    else renderList();
  }

  /* ------------------------------------------------------------------------
     3. TERMINAL (Zsh × PowerShell Hybrid)
     ------------------------------------------------------------------------ */
  function mountTerminal(win) {
    let cwd = '/Desktop';
    const cmdHistory = [];
    let histPtr = 0;

    win.body.innerHTML = `
      <div class="terminal-body" id="term-body">
        <div class="term-line accent">AuraOS Hybrid Shell [Version 1.0.26] — macOS Zsh × Windows PowerShell</div>
        <div class="term-line" style="opacity:0.65;">Type 'help' for available commands or 'neofetch' for system specs.</div>
        <div id="term-output"></div>
        <div class="term-input-row">
          <span class="term-prompt" id="term-prompt">aura@macwin:~/Desktop $</span>
          <input class="term-input" id="term-input" type="text" autocomplete="off" spellcheck="false" />
        </div>
      </div>
    `;

    const termBody = win.body.querySelector('#term-body');
    const outEl = win.body.querySelector('#term-output');
    const promptEl = win.body.querySelector('#term-prompt');
    const inputEl = win.body.querySelector('#term-input');

    function print(text, cls = '') {
      const div = document.createElement('div');
      div.className = 'term-line' + (cls ? ' ' + cls : '');
      div.textContent = text;
      outEl.appendChild(div);
      termBody.scrollTop = termBody.scrollHeight;
    }

    function updatePrompt() {
      promptEl.textContent = `aura@macwin:${cwd === '/' ? '/' : '~' + cwd} $`;
    }

    function resolveTarget(arg) {
      if (!arg || arg === '~') return '/Desktop';
      if (arg.startsWith('/')) return VFS.normalizePath(arg);
      return VFS.normalizePath(cwd + '/' + arg);
    }

    function exec(raw) {
      const line = raw.trim();
      print(`${promptEl.textContent} ${line}`, 'accent');
      if (!line) return;
      cmdHistory.push(line);
      histPtr = cmdHistory.length;

      const parts = line.match(/(?:[^\s"]+|"[^"]*")+/g) || [];
      const cmd = (parts[0] || '').toLowerCase();
      const args = parts.slice(1).map(s => s.replace(/^"|"$/g, ''));

      switch (cmd) {
        case 'help':
          print(
`Commands:
  ls / dir [path]     List directory contents
  cd <path>           Change directory
  pwd                 Print working directory
  mkdir <name>        Create folder
  touch <name>        Create empty file
  cat <file>          Print file content
  rm <name>           Move item to Trash
  echo <text>         Print text
  open <app>          Launch app (explorer, notes, studio, clock, calculator, settings, photos, browser)
  theme <dark|light>  Switch OS theme
  calc <expr>         Evaluate math expression
  neofetch            Show AuraOS system info
  date / whoami       System info
  clear / cls         Clear terminal`);
          break;
        case 'clear':
        case 'cls':
          outEl.innerHTML = '';
          break;
        case 'pwd':
          print(cwd);
          break;
        case 'whoami':
          print('aura-designer (Administrator)');
          break;
        case 'date':
          print(new Date().toString());
          break;
        case 'ls':
        case 'dir': {
          const target = args[0] ? resolveTarget(args[0]) : cwd;
          const items = VFS.listDir(target);
          if (!VFS.getNode(target)) { print(`ls: cannot access '${target}': No such directory`, 'err'); break; }
          if (!items.length) { print('(empty directory)'); break; }
          items.forEach(i => print(`${i.type === 'folder' ? '📁 [DIR] ' : '📄 [FILE]'} ${i.name}`));
          break;
        }
        case 'cd': {
          const target = resolveTarget(args[0] || '/');
          const node = VFS.getNode(target);
          if (!node || node.type !== 'folder') {
            print(`cd: no such directory: ${args[0]}`, 'err');
          } else {
            cwd = target;
            updatePrompt();
          }
          break;
        }
        case 'mkdir': {
          if (!args[0]) { print('Usage: mkdir <foldername>', 'err'); break; }
          const res = VFS.createFolder(cwd, args[0]);
          print(res.ok ? `Created folder ${res.path}` : res.error, res.ok ? 'ok' : 'err');
          break;
        }
        case 'touch': {
          if (!args[0]) { print('Usage: touch <filename>', 'err'); break; }
          const res = VFS.writeFile(cwd, args[0], '');
          print(res.ok ? `Created file ${res.path}` : res.error, res.ok ? 'ok' : 'err');
          break;
        }
        case 'cat': {
          if (!args[0]) { print('Usage: cat <filename>', 'err'); break; }
          const node = VFS.getNode(resolveTarget(args[0]));
          if (!node || node.type !== 'file') print(`cat: file not found: ${args[0]}`, 'err');
          else print(node.content || '(empty)');
          break;
        }
        case 'rm': {
          if (!args[0]) { print('Usage: rm <name>', 'err'); break; }
          const res = VFS.deleteItem(resolveTarget(args[0]));
          print(res.ok ? `Moved '${args[0]}' to Trash` : res.error, res.ok ? 'ok' : 'err');
          break;
        }
        case 'echo':
          print(args.join(' '));
          break;
        case 'theme':
          if (args[0] === 'dark' || args[0] === 'light') {
            global.AuraOS.setTheme(args[0]);
            print(`Switched theme to ${args[0]}`, 'ok');
          } else {
            print('Usage: theme dark | light', 'err');
          }
          break;
        case 'open':
          if (args[0] && APPS[args[0].toLowerCase()]) {
            global.AuraOS.launchApp(args[0].toLowerCase());
            print(`Launched ${args[0]}`, 'ok');
          } else {
            print(`Unknown app. Available: ${Object.keys(APPS).join(', ')}`, 'err');
          }
          break;
        case 'calc': {
          const expr = args.join(' ');
          if (!/^[0-9+\-*/().\s%]+$/.test(expr)) { print('Invalid math expression', 'err'); break; }
          try { print('= ' + Function('"use strict"; return (' + expr + ')')(), 'ok'); }
          catch { print('Calculation error', 'err'); }
          break;
        }
        case 'neofetch':
          print(
`   ▄▄▄▄   ▄▄▄▄    aura@macwin
  ██████ ██████   -------------------------
  ██████ ██████   OS: AuraOS 1.0 Hybrid (macOS × Win11)
   ▀▀▀▀   ▀▀▀▀    Kernel: WebKit / Chromium HTML5 Engine
  ██████ ██████   Shell: AuraShell (Zsh × PowerShell)
  ██████ ██████   WM: AuraWM (Aero Snap + Traffic Lights)
   ▀▀▀▀   ▀▀▀▀    Theme: ${document.documentElement.dataset.theme} (${document.documentElement.dataset.accent})
                  Resolution: ${window.innerWidth}x${window.innerHeight}`, 'ok');
          break;
        default:
          print(`Command not found: ${cmd}. Type 'help' for a list of commands.`, 'err');
      }
    }

    termBody.addEventListener('click', () => inputEl.focus());
    inputEl.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        exec(inputEl.value);
        inputEl.value = '';
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (histPtr > 0) inputEl.value = cmdHistory[--histPtr] || '';
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (histPtr < cmdHistory.length - 1) inputEl.value = cmdHistory[++histPtr] || '';
        else { histPtr = cmdHistory.length; inputEl.value = ''; }
      }
    });
    setTimeout(() => inputEl.focus(), 40);
  }

  /* ------------------------------------------------------------------------
     4. DESIGN STUDIO (Canvas Sketch & Export to Pictures)
     ------------------------------------------------------------------------ */
  function mountStudio(win) {
    let tool = 'brush';
    let color = '#2563eb';
    let size = 5;
    let drawing = false;
    let startX = 0, startY = 0;
    let snapshot = null;
    const undoStack = [];

    const swatches = ['#0f172a', '#2563eb', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#ffffff'];

    win.body.innerHTML = `
      <div class="studio-toolbar">
        <div class="segmented" id="st-tools">
          <button class="active" data-tool="brush">Brush</button>
          <button data-tool="line">Line</button>
          <button data-tool="rect">Rect</button>
          <button data-tool="circle">Circle</button>
          <button data-tool="eraser">Eraser</button>
        </div>
        <div style="display:flex;align-items:center;gap:5px;" id="st-swatches">
          ${swatches.map(c => `<button class="swatch-btn ${c === color ? 'active' : ''}" data-c="${c}" style="background:${c};"></button>`).join('')}
          <input type="color" id="st-color-picker" value="${color}" title="Custom Color" style="width:24px;height:24px;border:none;background:none;cursor:pointer;" />
        </div>
        <label style="display:flex;align-items:center;gap:6px;font-size:11.5px;color:var(--text-secondary);">
          Size <input id="st-size" type="range" min="1" max="36" value="${size}" style="width:76px;accent-color:var(--accent);" />
        </label>
        <div style="margin-left:auto;display:flex;gap:6px;">
          <button class="tool-btn" id="st-undo">Undo</button>
          <button class="tool-btn" id="st-clear">Clear</button>
          <button class="tool-btn primary" id="st-save">Save to Pictures</button>
        </div>
      </div>
      <div class="studio-canvas-wrap">
        <canvas id="st-canvas" class="studio-canvas" width="760" height="440"></canvas>
      </div>
    `;

    const canvas = win.body.querySelector('#st-canvas');
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    function pushUndo() {
      if (undoStack.length > 20) undoStack.shift();
      undoStack.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    }

    function getPos(e) {
      const r = canvas.getBoundingClientRect();
      return {
        x: (e.clientX - r.left) * (canvas.width / r.width),
        y: (e.clientY - r.top) * (canvas.height / r.height)
      };
    }

    canvas.addEventListener('mousedown', e => {
      drawing = true;
      pushUndo();
      const pos = getPos(e);
      startX = pos.x;
      startY = pos.y;
      snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
      ctx.lineWidth = size;
    });

    canvas.addEventListener('mousemove', e => {
      if (!drawing) return;
      const pos = getPos(e);
      if (tool === 'brush' || tool === 'eraser') {
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
      } else {
        ctx.putImageData(snapshot, 0, 0);
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = size;
        if (tool === 'line') {
          ctx.moveTo(startX, startY);
          ctx.lineTo(pos.x, pos.y);
          ctx.stroke();
        } else if (tool === 'rect') {
          ctx.strokeRect(startX, startY, pos.x - startX, pos.y - startY);
        } else if (tool === 'circle') {
          const rx = Math.abs(pos.x - startX) / 2;
          const ry = Math.abs(pos.y - startY) / 2;
          const cx = (startX + pos.x) / 2;
          const cy = (startY + pos.y) / 2;
          ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    });

    window.addEventListener('mouseup', () => { drawing = false; });

    win.body.querySelectorAll('#st-tools button').forEach(btn => {
      btn.addEventListener('click', () => {
        win.body.querySelectorAll('#st-tools button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        tool = btn.dataset.tool;
      });
    });

    win.body.querySelectorAll('.swatch-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        win.body.querySelectorAll('.swatch-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        color = btn.dataset.c;
        win.body.querySelector('#st-color-picker').value = color;
      });
    });

    win.body.querySelector('#st-color-picker').addEventListener('input', e => {
      color = e.target.value;
      win.body.querySelectorAll('.swatch-btn').forEach(b => b.classList.remove('active'));
    });

    win.body.querySelector('#st-size').addEventListener('input', e => {
      size = Number(e.target.value);
    });

    win.body.querySelector('#st-undo').addEventListener('click', () => {
      if (undoStack.length) ctx.putImageData(undoStack.pop(), 0, 0);
    });

    win.body.querySelector('#st-clear').addEventListener('click', () => {
      pushUndo();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    });

    win.body.querySelector('#st-save').addEventListener('click', () => {
      const dataUrl = canvas.toDataURL('image/png');
      const fname = `Artwork_${Date.now().toString().slice(-4)}.png`;
      VFS.writeFile('/Pictures', fname, '[Canvas Export]', { imageUrl: dataUrl });
      global.AuraOS.toast('Design Studio', `Saved ${fname} to /Pictures!`);
    });
  }

  /* ------------------------------------------------------------------------
     5. CALCULATOR
     ------------------------------------------------------------------------ */
  function mountCalculator(win) {
    let current = '0';
    let expr = '';
    let resetNext = false;

    win.body.innerHTML = `
      <div class="calc-wrap">
        <div class="calc-display">
          <div class="calc-expr" id="calc-expr"></div>
          <div class="calc-val" id="calc-val">0</div>
        </div>
        <div class="calc-grid">
          <button class="calc-btn fn" data-k="C">AC</button>
          <button class="calc-btn fn" data-k="±">±</button>
          <button class="calc-btn fn" data-k="%">%</button>
          <button class="calc-btn op" data-k="/">÷</button>
          <button class="calc-btn" data-k="7">7</button>
          <button class="calc-btn" data-k="8">8</button>
          <button class="calc-btn" data-k="9">9</button>
          <button class="calc-btn op" data-k="*">×</button>
          <button class="calc-btn" data-k="4">4</button>
          <button class="calc-btn" data-k="5">5</button>
          <button class="calc-btn" data-k="6">6</button>
          <button class="calc-btn op" data-k="-">−</button>
          <button class="calc-btn" data-k="1">1</button>
          <button class="calc-btn" data-k="2">2</button>
          <button class="calc-btn" data-k="3">3</button>
          <button class="calc-btn op" data-k="+">+</button>
          <button class="calc-btn span-2" data-k="0">0</button>
          <button class="calc-btn" data-k=".">.</button>
          <button class="calc-btn eq" data-k="=">=</button>
        </div>
      </div>
    `;

    const exprEl = win.body.querySelector('#calc-expr');
    const valEl = win.body.querySelector('#calc-val');

    function render() {
      exprEl.textContent = expr;
      valEl.textContent = current;
    }

    function press(k) {
      if (k === 'C') {
        current = '0'; expr = ''; resetNext = false;
      } else if (k === '±') {
        if (current !== '0') current = current.startsWith('-') ? current.slice(1) : '-' + current;
      } else if (k === '%') {
        current = String(parseFloat(current) / 100);
      } else if (['+', '-', '*', '/'].includes(k)) {
        expr = (expr && !resetNext ? expr + ' ' + current : current) + ' ' + k;
        resetNext = true;
      } else if (k === '=') {
        if (!expr) return;
        const full = expr + ' ' + current;
        try {
          const res = Function('"use strict"; return (' + full + ')')();
          expr = full + ' =';
          current = Number.isFinite(res) ? String(Number(res.toFixed(10))) : 'Error';
          resetNext = true;
        } catch {
          current = 'Error'; resetNext = true;
        }
      } else {
        if (resetNext || current === '0' || current === 'Error') {
          current = k === '.' ? '0.' : k;
          resetNext = false;
        } else {
          if (k === '.' && current.includes('.')) return;
          current += k;
        }
      }
      render();
    }

    win.body.querySelectorAll('.calc-btn').forEach(btn => {
      btn.addEventListener('click', () => press(btn.dataset.k));
    });
  }

  /* ------------------------------------------------------------------------
     6. CLOCK (World Clock, Stopwatch, Countdown Timer)
     ------------------------------------------------------------------------ */
  function mountClock(win) {
    let tab = 'world';
    let swRunning = false, swElapsed = 0, swLast = 0;
    let laps = [];
    let tmRunning = false, tmRemaining = 300; // 5 mins

    win.body.innerHTML = `
      <div class="clock-tabs">
        <button class="clock-tab active" data-tab="world">World Clock</button>
        <button class="clock-tab" data-tab="stopwatch">Stopwatch</button>
        <button class="clock-tab" data-tab="timer">Timer</button>
      </div>
      <div class="clock-view" id="clock-view"></div>
    `;

    const viewEl = win.body.querySelector('#clock-view');

    function playChime() {
      try {
        const ac = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(660, ac.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, ac.currentTime + 0.18);
        gain.gain.setValueAtTime(0.14, ac.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.6);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start();
        osc.stop(ac.currentTime + 0.6);
      } catch (_) {}
    }

    function fmtMs(ms) {
      const m = Math.floor(ms / 60000);
      const s = Math.floor((ms % 60000) / 1000);
      const cs = Math.floor((ms % 1000) / 10);
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
    }

    function fmtSec(sec) {
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    function renderTab() {
      if (tab === 'world') {
        const zones = [
          { city: 'Ho Chi Minh City', tz: 'Asia/Ho_Chi_Minh' },
          { city: 'Tokyo', tz: 'Asia/Tokyo' },
          { city: 'London', tz: 'Europe/London' },
          { city: 'New York', tz: 'America/New_York' },
          { city: 'San Francisco', tz: 'America/Los_Angeles' },
          { city: 'Singapore', tz: 'Asia/Singapore' }
        ];
        const now = new Date();
        viewEl.innerHTML = `<div class="world-clock-grid">${zones.map(z => {
          const t = now.toLocaleTimeString('en-GB', { timeZone: z.tz, hour: '2-digit', minute: '2-digit', second: '2-digit' });
          const d = now.toLocaleDateString('en-US', { timeZone: z.tz, weekday: 'short', month: 'short', day: 'numeric' });
          return `<div class="world-card"><small>${d}</small><div class="city">${z.city}</div><div class="time">${t}</div></div>`;
        }).join('')}</div>`;
      } else if (tab === 'stopwatch') {
        viewEl.innerHTML = `
          <div class="big-timer-display" id="sw-disp">${fmtMs(swElapsed)}</div>
          <div class="timer-actions">
            <button class="tool-btn primary" id="sw-toggle">${swRunning ? 'Pause' : 'Start'}</button>
            <button class="tool-btn" id="sw-lap" ${!swRunning ? 'disabled' : ''}>Lap</button>
            <button class="tool-btn" id="sw-reset">Reset</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:5px;max-width:300px;margin:0 auto;">
            ${laps.map((l, idx) => `<div style="display:flex;justify-content:space-between;padding:6px 10px;border-radius:8px;background:var(--bg-card);"><span>Lap ${laps.length - idx}</span><strong style="font-variant-numeric:tabular-nums;">${l}</strong></div>`).join('')}
          </div>
        `;
        viewEl.querySelector('#sw-toggle').addEventListener('click', () => {
          swRunning = !swRunning;
          swLast = performance.now();
          renderTab();
        });
        viewEl.querySelector('#sw-lap').addEventListener('click', () => {
          laps.unshift(fmtMs(swElapsed));
          renderTab();
        });
        viewEl.querySelector('#sw-reset').addEventListener('click', () => {
          swRunning = false; swElapsed = 0; laps = [];
          renderTab();
        });
      } else {
        viewEl.innerHTML = `
          <div class="big-timer-display" id="tm-disp">${fmtSec(tmRemaining)}</div>
          <div class="timer-actions">
            <button class="tool-btn" data-add="60">1 min</button>
            <button class="tool-btn" data-add="300">5 min</button>
            <button class="tool-btn" data-add="900">15 min</button>
            <button class="tool-btn" data-add="15">15 sec</button>
          </div>
          <div class="timer-actions">
            <button class="tool-btn primary" id="tm-toggle">${tmRunning ? 'Pause' : 'Start Timer'}</button>
            <button class="tool-btn" id="tm-reset">Reset</button>
          </div>
        `;
        viewEl.querySelectorAll('[data-add]').forEach(b => {
          b.addEventListener('click', () => {
            tmRunning = false;
            tmRemaining = Number(b.dataset.add);
            renderTab();
          });
        });
        viewEl.querySelector('#tm-toggle').addEventListener('click', () => {
          if (tmRemaining <= 0) tmRemaining = 60;
          tmRunning = !tmRunning;
          renderTab();
        });
        viewEl.querySelector('#tm-reset').addEventListener('click', () => {
          tmRunning = false; tmRemaining = 300; renderTab();
        });
      }
    }

    win.body.querySelectorAll('.clock-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        win.body.querySelectorAll('.clock-tab').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        tab = btn.dataset.tab;
        renderTab();
      });
    });

    const swTimer = setInterval(() => {
      if (swRunning) {
        const now = performance.now();
        swElapsed += now - swLast;
        swLast = now;
        const d = viewEl.querySelector('#sw-disp');
        if (d) d.textContent = fmtMs(swElapsed);
      }
    }, 50);

    const secTimer = setInterval(() => {
      if (tab === 'world') renderTab();
      if (tmRunning) {
        tmRemaining = Math.max(0, tmRemaining - 1);
        const d = viewEl.querySelector('#tm-disp');
        if (d) d.textContent = fmtSec(tmRemaining);
        if (tmRemaining === 0) {
          tmRunning = false;
          playChime();
          global.AuraOS.toast('Clock Timer', 'Countdown finished!');
          if (tab === 'timer') renderTab();
        }
      }
    }, 1000);

    win.onClose = () => { clearInterval(swTimer); clearInterval(secTimer); };
    renderTab();
  }

  /* ------------------------------------------------------------------------
     7. PHOTOS GALLERY
     ------------------------------------------------------------------------ */
  function mountPhotos(win, params = {}) {
    let previewPath = params.openPath || null;

    function render() {
      const pics = VFS.listDir('/Pictures').filter(i => i.type === 'file' && i.imageUrl);
      const selected = previewPath ? pics.find(p => p.path === previewPath) : null;

      if (selected) {
        win.body.innerHTML = `
          <div class="exp-toolbar" style="justify-content:space-between;">
            <button class="tool-btn" id="ph-back">← All Photos</button>
            <strong>${escHtml(selected.name)}</strong>
            <button class="tool-btn primary" id="ph-set-wp">Set as Wallpaper</button>
          </div>
          <div style="flex:1;display:flex;align-items:center;justify-content:center;padding:18px;background:#0a0d14;overflow:hidden;">
            <img src="${selected.imageUrl}" alt="${escHtml(selected.name)}" style="max-width:100%;max-height:100%;border-radius:10px;box-shadow:0 16px 40px rgba(0,0,0,0.5);" />
          </div>
        `;
        win.body.querySelector('#ph-back').addEventListener('click', () => { previewPath = null; render(); });
        win.body.querySelector('#ph-set-wp').addEventListener('click', () => {
          global.AuraOS.setCustomWallpaper(selected.imageUrl);
          global.AuraOS.toast('Wallpaper Updated', `Applied "${selected.name}" to your desktop.`);
        });
      } else {
        win.body.innerHTML = `
          <div class="exp-toolbar" style="justify-content:space-between;">
            <strong>Pictures Library (${pics.length})</strong>
            <button class="tool-btn" id="ph-open-studio">Create in Design Studio</button>
          </div>
          <div class="photos-grid">
            ${pics.map(p => `
              <div class="photo-card" data-p="${escHtml(p.path)}">
                <img class="photo-thumb" src="${p.imageUrl}" alt="${escHtml(p.name)}" />
                <div class="photo-meta">${escHtml(p.name)}</div>
              </div>
            `).join('')}
          </div>
        `;
        win.body.querySelector('#ph-open-studio').addEventListener('click', () => global.AuraOS.launchApp('studio'));
        win.body.querySelectorAll('.photo-card').forEach(c => {
          c.addEventListener('click', () => { previewPath = c.dataset.p; render(); });
        });
      }
    }

    const unsub = VFS.subscribe(render);
    win.onClose = unsub;
    render();
  }

  /* ------------------------------------------------------------------------
     8. AURA BROWSER
     ------------------------------------------------------------------------ */
  function mountBrowser(win) {
    let url = 'aura://home';

    win.body.innerHTML = `
      <div class="browser-bar">
        <button class="tool-btn" id="br-home" title="Home">⌂</button>
        <input class="browser-url" id="br-url" type="text" value="${url}" />
        <button class="tool-btn primary" id="br-go">Go</button>
      </div>
      <div class="browser-viewport" id="br-view"></div>
    `;

    const urlInput = win.body.querySelector('#br-url');
    const view = win.body.querySelector('#br-view');

    function renderPage(target) {
      url = target.trim() || 'aura://home';
      urlInput.value = url;

      if (url === 'aura://home') {
        view.innerHTML = `
          <div style="max-width:680px;margin:34px auto;padding:0 22px;">
            <h1 style="margin:0 0 6px;font-size:26px;letter-spacing:-0.02em;">Aura Surf</h1>
            <p style="margin:0 0 22px;color:var(--text-secondary);">Fast built-in hybrid browser with local Design OS showcases &amp; live web embeds.</p>
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px;">
              <button class="setting-card" data-goto="aura://design" style="text-align:left;cursor:pointer;">
                <strong style="display:block;margin-bottom:4px;">🎨 AuraOS Design System</strong>
                <small style="color:var(--text-muted);">Tokens, Mica glass &amp; hybrid UI guidelines</small>
              </button>
              <button class="setting-card" data-goto="https://en.wikipedia.org/wiki/Desktop_environment" style="text-align:left;cursor:pointer;">
                <strong style="display:block;margin-bottom:4px;">🌐 Wikipedia</strong>
                <small style="color:var(--text-muted);">Desktop Environments</small>
              </button>
              <button class="setting-card" data-goto="https://www.openstreetmap.org/export/embed.html?bbox=106.62%2C10.74%2C106.74%2C10.82" style="text-align:left;cursor:pointer;">
                <strong style="display:block;margin-bottom:4px;">🗺️ OpenStreetMap</strong>
                <small style="color:var(--text-muted);">Ho Chi Minh City Live Map</small>
              </button>
            </div>
          </div>
        `;
        view.querySelectorAll('[data-goto]').forEach(b => {
          b.addEventListener('click', () => renderPage(b.dataset.goto));
        });
      } else if (url === 'aura://design') {
        view.innerHTML = `
          <div style="max-width:680px;margin:28px auto;padding:0 22px;line-height:1.6;">
            <button class="subtle-pill-btn" id="back-home" style="margin-bottom:14px;">← Back to Home</button>
            <h2 style="margin:0 0 8px;">AuraOS Hybrid Design Philosophy</h2>
            <p style="color:var(--text-secondary);">AuraOS combines the serene spatial clarity of <strong>macOS</strong> with the multitasking ergonomics of <strong>Windows 11</strong>.</p>
            <div class="setting-card">
              <strong>1. Dual Navigation Paradigm</strong>
              <p style="margin:6px 0 0;color:var(--text-secondary);font-size:12.5px;">A persistent macOS top menu bar gives instant context and Control Center access, while a centered floating Dock hosts the Windows 11 Start Menu and running app indicators.</p>
            </div>
            <div class="setting-card">
              <strong>2. Adaptive Window Chrome</strong>
              <p style="margin:6px 0 0;color:var(--text-secondary);font-size:12.5px;">Enjoy macOS traffic lights paired with Windows 11 Snap Layouts &amp; edge Aero Snap — or switch cleanly to pure macOS or pure Windows 11 controls in Settings.</p>
            </div>
          </div>
        `;
        view.querySelector('#back-home').addEventListener('click', () => renderPage('aura://home'));
      } else {
        const safeUrl = /^https?:\/\//i.test(url) ? url : 'https://' + url;
        urlInput.value = safeUrl;
        view.innerHTML = `<iframe class="browser-iframe" src="${escHtml(safeUrl)}" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>`;
      }
    }

    win.body.querySelector('#br-home').addEventListener('click', () => renderPage('aura://home'));
    win.body.querySelector('#br-go').addEventListener('click', () => renderPage(urlInput.value));
    urlInput.addEventListener('keydown', e => { if (e.key === 'Enter') renderPage(urlInput.value); });
    renderPage(url);
  }

  /* ------------------------------------------------------------------------
     9. SETTINGS (Appearance, Wallpapers, Hybrid Window Controls, About)
     ------------------------------------------------------------------------ */
  function mountSettings(win) {
    let section = 'appearance';

    win.body.innerHTML = `
      <div class="app-split">
        <aside class="app-sidebar">
          <div class="sidebar-group-title">SYSTEM SETTINGS</div>
          <button class="sidebar-btn active" data-sec="appearance">🎨 Appearance</button>
          <button class="sidebar-btn" data-sec="wallpaper">🖼️ Wallpaper</button>
          <button class="sidebar-btn" data-sec="windows">🪟 Window Style</button>
          <button class="sidebar-btn" data-sec="about">ℹ️ About AuraOS</button>
        </aside>
        <section class="app-main">
          <div class="settings-pane" id="set-pane"></div>
        </section>
      </div>
    `;

    const pane = win.body.querySelector('#set-pane');

    function render() {
      win.body.querySelectorAll('.sidebar-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.sec === section);
      });

      const cfg = global.AuraOS.getConfig();

      if (section === 'appearance') {
        const accents = [
          { id: 'blue', hex: '#3b82f6' },
          { id: 'indigo', hex: '#6366f1' },
          { id: 'teal', hex: '#14b8a6' },
          { id: 'emerald', hex: '#10b981' },
          { id: 'amber', hex: '#f59e0b' },
          { id: 'rose', hex: '#f43f5e' }
        ];
        pane.innerHTML = `
          <h2>Appearance</h2>
          <div class="setting-card">
            <div class="setting-row">
              <div>
                <strong>Color Mode</strong>
                <small>Switch between frosted Dark Mica and Light Vibrancy</small>
              </div>
              <div class="segmented" id="set-theme">
                <button data-val="dark" class="${cfg.theme === 'dark' ? 'active' : ''}">Dark</button>
                <button data-val="light" class="${cfg.theme === 'light' ? 'active' : ''}">Light</button>
              </div>
            </div>
          </div>
          <div class="setting-card">
            <strong>Accent Color</strong>
            <div class="accent-pills">
              ${accents.map(a => `<button class="accent-dot ${cfg.accent === a.id ? 'active' : ''}" data-acc="${a.id}" style="background:${a.hex};" title="${a.id}"></button>`).join('')}
            </div>
          </div>
          <div class="setting-card">
            <div class="setting-row">
              <div>
                <strong>Glass Blur Intensity</strong>
                <small>Adjust Acrylic / Vibrancy translucency across windows and dock</small>
              </div>
              <span id="blur-val">${cfg.blur}px</span>
            </div>
            <input id="set-blur" type="range" min="8" max="42" value="${cfg.blur}" style="width:100%;margin-top:10px;accent-color:var(--accent);" />
          </div>
        `;
        pane.querySelectorAll('#set-theme button').forEach(b => {
          b.addEventListener('click', () => { global.AuraOS.setTheme(b.dataset.val); render(); });
        });
        pane.querySelectorAll('.accent-dot').forEach(b => {
          b.addEventListener('click', () => { global.AuraOS.setAccent(b.dataset.acc); render(); });
        });
        pane.querySelector('#set-blur').addEventListener('input', e => {
          const val = Number(e.target.value);
          pane.querySelector('#blur-val').textContent = val + 'px';
          global.AuraOS.setBlur(val);
        });
      } else if (section === 'wallpaper') {
        const wps = [
          { id: 'wp-aura', name: 'Aura Signature' },
          { id: 'wp-bloom', name: 'Windows Bloom' },
          { id: 'wp-sequoia', name: 'Sequoia Dusk' },
          { id: 'wp-sand', name: 'Warm Sand' },
          { id: 'wp-graphite', name: 'Minimal Graphite' }
        ];
        pane.innerHTML = `
          <h2>Desktop Wallpaper</h2>
          <div class="setting-card">
            <strong>Built-in Wallpapers</strong>
            <div class="wallpaper-grid">
              ${wps.map(w => `
                <button class="wp-option ${w.id} ${cfg.wallpaper === w.id && !cfg.customWallpaper ? 'active' : ''}" data-wp="${w.id}">
                  <span>${w.name}</span>
                </button>
              `).join('')}
            </div>
          </div>
          <div class="setting-card">
            <div class="setting-row">
              <div>
                <strong>Upload Custom Image</strong>
                <small>Use any local photo from your computer as the OS backdrop</small>
              </div>
              <label class="tool-btn primary" style="cursor:pointer;">
                Choose File
                <input id="wp-upload" type="file" accept="image/*" style="display:none;" />
              </label>
            </div>
          </div>
        `;
        pane.querySelectorAll('.wp-option').forEach(b => {
          b.addEventListener('click', () => { global.AuraOS.setWallpaper(b.dataset.wp); render(); });
        });
        pane.querySelector('#wp-upload').addEventListener('change', e => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            global.AuraOS.setCustomWallpaper(reader.result);
            render();
          };
          reader.readAsDataURL(file);
        });
      } else if (section === 'windows') {
        pane.innerHTML = `
          <h2>Window Controls &amp; Hybrid Ergonomics</h2>
          <div class="setting-card">
            <div class="setting-row">
              <div>
                <strong>Window Control Layout</strong>
                <small>Choose Hybrid (Traffic lights + Win11 Snap), pure macOS, or pure Windows 11</small>
              </div>
              <div class="segmented" id="set-ctrl">
                <button data-val="hybrid" class="${cfg.controls === 'hybrid' ? 'active' : ''}">Hybrid</button>
                <button data-val="macos" class="${cfg.controls === 'macos' ? 'active' : ''}">macOS</button>
                <button data-val="windows" class="${cfg.controls === 'windows' ? 'active' : ''}">Windows</button>
              </div>
            </div>
          </div>
          <div class="setting-card">
            <div class="setting-row">
              <div>
                <strong>Background Window Depth Blur</strong>
                <small>Automatically blur inactive windows behind the currently active app</small>
              </div>
              <div class="segmented" id="set-depth-blur">
                <button data-val="on" class="${cfg.depthBlur !== 'off' ? 'active' : ''}">On</button>
                <button data-val="off" class="${cfg.depthBlur === 'off' ? 'active' : ''}">Off</button>
              </div>
            </div>
          </div>
          <div class="setting-card">
            <strong>Multitasking Shortcuts</strong>
            <ul style="margin:8px 0 0;padding-left:18px;color:var(--text-secondary);line-height:1.7;">
              <li><code>Ctrl + K</code> — Open macOS Spotlight Search</li>
              <li><code>Alt + S</code> — Toggle Windows 11 Start Menu</li>
              <li>Drag any window to the left, right, or top screen edge for <strong>Aero Snap</strong></li>
              <li>Hover the maximize dot or snap icon for <strong>Windows 11 Snap Layouts</strong></li>
            </ul>
          </div>
        `;
        pane.querySelectorAll('#set-ctrl button').forEach(b => {
          b.addEventListener('click', () => { global.AuraOS.setControls(b.dataset.val); render(); });
        });
        pane.querySelectorAll('#set-depth-blur button').forEach(b => {
          b.addEventListener('click', () => { global.AuraOS.setDepthBlur(b.dataset.val); render(); });
        });
      } else {
        pane.innerHTML = `
          <h2>About AuraOS</h2>
          <div class="setting-card" style="display:flex;align-items:center;gap:16px;">
            <div class="dock-icon app-ic-explorer" style="width:54px;height:54px;border-radius:14px;">
              <svg viewBox="0 0 24 24" width="28" height="28" fill="none">
                <rect x="3" y="3" width="8" height="8" rx="2.5" fill="#fff"/>
                <rect x="13" y="3" width="8" height="8" rx="4" fill="#fff" opacity="0.75"/>
                <rect x="3" y="13" width="8" height="8" rx="4" fill="#fff" opacity="0.75"/>
                <rect x="13" y="13" width="8" height="8" rx="2.5" fill="#fff"/>
              </svg>
            </div>
            <div>
              <strong style="font-size:16px;display:block;">AuraOS 1.0 Hybrid Edition</strong>
              <small style="color:var(--text-secondary);">macOS Clarity × Windows 11 Productivity — Pure HTML5/CSS/JS</small>
            </div>
          </div>
          <div class="setting-card">
            <div class="setting-row">
              <div>
                <strong>Reset Virtual File System</strong>
                <small>Restore default Desktop, Documents, and Pictures files</small>
              </div>
              <button class="tool-btn" id="reset-vfs">Reset Files</button>
            </div>
          </div>
        `;
        pane.querySelector('#reset-vfs').addEventListener('click', () => {
          VFS.resetFS();
          global.AuraOS.toast('System Reset', 'Default files and folders have been restored.');
        });
      }
    }

    win.body.querySelectorAll('.sidebar-btn').forEach(b => {
      b.addEventListener('click', () => { section = b.dataset.sec; render(); });
    });
    render();
  }

  /* ------------------------------------------------------------------------
     10. CODE STUDIO (Mini IDE with Live JS Console)
     ------------------------------------------------------------------------ */
  function mountCodeStudio(win, params = {}) {
    let activePath = params.openPath || '/Documents/Projects/hello.js';
    if (!VFS.getNode(activePath)) {
      VFS.writeFile('/Documents/Projects', 'hello.js', `// AuraOS Code Studio\nconst items = ['macOS Clarity', 'Windows 11 Snap', 'Frosted Glass'];\nitems.forEach((x, i) => console.log(\`\${i + 1}. \${x}\`));\n`);
      activePath = '/Documents/Projects/hello.js';
    }

    win.body.innerHTML = `
      <div class="app-split">
        <aside class="app-sidebar" style="width:190px;">
          <div style="display:flex;justify-content:space-between;align-items:center;padding:0 4px;">
            <span class="sidebar-group-title" style="padding:0;">WORKSPACE</span>
            <button class="tool-btn primary" id="cs-new" style="height:24px;padding:0 7px;">+ .js</button>
          </div>
          <div id="cs-tree" style="display:flex;flex-direction:column;gap:3px;"></div>
        </aside>
        <section class="app-main">
          <div class="exp-toolbar" style="justify-content:space-between;">
            <span id="cs-file-label" style="font-family:var(--font-mono);font-size:12px;">hello.js</span>
            <div style="display:flex;gap:6px;">
              <button class="tool-btn" id="cs-save">Save</button>
              <button class="tool-btn primary" id="cs-run">▶ Run JS</button>
            </div>
          </div>
          <div class="code-editor-area">
            <div id="cs-gutter" class="code-gutter">1</div>
            <textarea id="cs-editor" class="code-textarea" spellcheck="false"></textarea>
          </div>
          <div id="cs-console" class="code-console">
            <div style="opacity:0.6;">// Console ready — press ▶ Run JS to execute</div>
          </div>
        </section>
      </div>
    `;

    const treeEl = win.body.querySelector('#cs-tree');
    const editor = win.body.querySelector('#cs-editor');
    const gutter = win.body.querySelector('#cs-gutter');
    const cons = win.body.querySelector('#cs-console');
    const fileLabel = win.body.querySelector('#cs-file-label');

    function updateLines() {
      const n = Math.max(1, editor.value.split('\n').length);
      gutter.textContent = Array.from({ length: n }, (_, i) => i + 1).join('\n');
    }

    function openFile(p) {
      const node = VFS.getNode(p);
      if (!node || node.type !== 'file') return;
      activePath = p;
      editor.value = node.content || '';
      fileLabel.textContent = p;
      win.setTitle(`Code Studio — ${node.name}`);
      updateLines();
      renderTree();
    }

    function renderTree() {
      const files = VFS.walkAll('/').filter(i => i.type === 'file' && !['png', 'jpg', 'jpeg', 'svg', 'webp'].includes((i.ext || '').toLowerCase()));
      treeEl.innerHTML = files.map(f => `
        <button class="sidebar-btn ${f.path === activePath ? 'active' : ''}" data-p="${escHtml(f.path)}">
          <span style="opacity:0.75;">${f.ext === 'js' ? '🟨' : '📄'}</span>
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(f.name)}</span>
        </button>
      `).join('');
      treeEl.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => openFile(b.dataset.p)));
    }

    editor.addEventListener('input', updateLines);
    editor.addEventListener('scroll', () => { gutter.scrollTop = editor.scrollTop; });
    editor.addEventListener('keydown', e => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const s = editor.selectionStart, end = editor.selectionEnd;
        editor.value = editor.value.slice(0, s) + '  ' + editor.value.slice(end);
        editor.selectionStart = editor.selectionEnd = s + 2;
        updateLines();
      }
    });

    win.body.querySelector('#cs-save').addEventListener('click', () => {
      VFS.updateFileContent(activePath, editor.value);
      global.AuraOS.toast('Code Studio', `Saved ${activePath}`);
    });

    win.body.querySelector('#cs-new').addEventListener('click', () => {
      global.AuraOS.showInputDialog({
        title: 'New Script',
        subtitle: 'Create inside /Documents/Projects',
        initialValue: 'script.js',
        confirmLabel: 'Create',
        selectStem: true,
        onConfirm: name => {
          const res = VFS.writeFile('/Documents/Projects', name, `// ${name}\nconsole.log('Running ${name} on AuraOS!');\n`);
          if (res.ok) openFile(res.path);
          return res;
        }
      });
    });

    win.body.querySelector('#cs-run').addEventListener('click', () => {
      VFS.updateFileContent(activePath, editor.value);
      cons.innerHTML = '';
      const logs = [];
      const customConsole = {
        log: (...a) => logs.push({ t: 'ok', msg: a.map(x => typeof x === 'object' ? JSON.stringify(x) : String(x)).join(' ') }),
        error: (...a) => logs.push({ t: 'err', msg: a.join(' ') }),
        warn: (...a) => logs.push({ t: 'accent', msg: a.join(' ') })
      };
      try {
        const fn = new Function('console', editor.value);
        const ret = fn(customConsole);
        if (ret !== undefined) logs.push({ t: 'accent', msg: '← ' + String(ret) });
        if (!logs.length) logs.push({ t: 'ok', msg: '✓ Executed with no output.' });
      } catch (err) {
        logs.push({ t: 'err', msg: 'Error: ' + err.message });
      }
      cons.innerHTML = logs.map(l => `<div class="term-line ${l.t}">${escHtml(l.msg)}</div>`).join('');
    });

    const unsub = VFS.subscribe(renderTree);
    win.onClose = unsub;
    openFile(activePath);
  }

  /* ------------------------------------------------------------------------
     11. MUSIC SYNTH PLAYER (Real Web Audio Lo-Fi Chords + Visualizer)
     ------------------------------------------------------------------------ */
  function mountMusic(win) {
    const tracks = [
      { title: 'Midnight Glass Lo-Fi', artist: 'Aura Synth Lab', bpm: 78, chords: [[220, 261.6, 329.6, 392], [174.6, 220, 261.6, 329.6], [196, 246.9, 293.7, 392], [164.8, 196, 246.9, 329.6]], dur: '02:48' },
      { title: 'Sequoia Sunset Pad', artist: 'Hybrid Ambient', bpm: 68, chords: [[261.6, 329.6, 392, 493.9], [220, 261.6, 329.6, 440], [174.6, 220, 261.6, 349.2], [196, 246.9, 293.7, 392]], dur: '03:15' },
      { title: 'Cobalt Bloom Drift', artist: 'Mica Waves', bpm: 84, chords: [[293.7, 349.2, 440, 523.3], [246.9, 293.7, 392, 493.9], [220, 261.6, 329.6, 440], [196, 246.9, 329.6, 392]], dur: '02:32' },
      { title: 'Neon Rain Pulse', artist: 'AuraOS Studio', bpm: 92, chords: [[196, 233.1, 293.7, 349.2], [174.6, 207.7, 261.6, 311.1], [155.6, 196, 233.1, 293.7], [146.8, 185, 220, 293.7]], dur: '03:04' }
    ];

    let idx = 0;
    let playing = false;
    let step = 0;
    let audioCtx = null;
    let beatTimer = null;
    let vizTimer = null;
    let vol = 0.25;

    win.body.innerHTML = `
      <div class="music-layout">
        <div class="music-hero">
          <div id="mu-disc" class="music-disc"></div>
          <div style="flex:1;min-width:0;">
            <strong id="mu-title" style="font-size:17px;display:block;">${tracks[0].title}</strong>
            <small id="mu-artist" style="color:var(--text-secondary);">${tracks[0].artist}</small>
            <div id="mu-viz" class="music-viz">${Array.from({ length: 16 }, () => `<span></span>`).join('')}</div>
          </div>
        </div>
        <div class="music-controls">
          <button class="icon-circle-btn" id="mu-prev" title="Previous">⏮</button>
          <button class="music-play-btn" id="mu-play" title="Play / Pause">▶</button>
          <button class="icon-circle-btn" id="mu-next" title="Next">⏭</button>
          <label style="display:flex;align-items:center;gap:6px;margin-left:10px;font-size:11.5px;color:var(--text-secondary);">
            🔊 <input id="mu-vol" type="range" min="0" max="60" value="25" style="width:74px;accent-color:var(--accent);" />
          </label>
        </div>
        <div id="mu-list" class="music-track-list"></div>
      </div>
    `;

    const disc = win.body.querySelector('#mu-disc');
    const titleEl = win.body.querySelector('#mu-title');
    const artistEl = win.body.querySelector('#mu-artist');
    const playBtn = win.body.querySelector('#mu-play');
    const listEl = win.body.querySelector('#mu-list');
    const bars = Array.from(win.body.querySelectorAll('#mu-viz span'));

    function playChord(freqs) {
      try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const now = audioCtx.currentTime;
        freqs.forEach((f, i) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = i % 2 === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(f, now);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(vol / freqs.length, now + 0.14);
          gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.45);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now);
          osc.stop(now + 1.5);
        });
      } catch (_) {}
    }

    function stopAudio() {
      clearInterval(beatTimer);
      clearInterval(vizTimer);
      playing = false;
      disc.classList.remove('playing');
      playBtn.textContent = '▶';
      bars.forEach(b => (b.style.height = '18%'));
    }

    function startAudio() {
      stopAudio();
      playing = true;
      disc.classList.add('playing');
      playBtn.textContent = '⏸';
      const tr = tracks[idx];
      const intervalMs = Math.round((60000 / tr.bpm) * 2);
      playChord(tr.chords[step % tr.chords.length]);
      step++;
      beatTimer = setInterval(() => {
        playChord(tracks[idx].chords[step % tracks[idx].chords.length]);
        step++;
      }, intervalMs);
      vizTimer = setInterval(() => {
        bars.forEach((b, bi) => {
          const wave = 22 + Math.round(Math.random() * 68 + Math.sin(Date.now() / 220 + bi) * 14);
          b.style.height = Math.max(14, Math.min(100, wave)) + '%';
        });
      }, 140);
    }

    function renderTracks() {
      const tr = tracks[idx];
      titleEl.textContent = tr.title;
      artistEl.textContent = `${tr.artist} · ${tr.bpm} BPM`;
      listEl.innerHTML = tracks.map((t, i) => `
        <button class="music-track-row ${i === idx ? 'active' : ''}" data-ti="${i}">
          <div style="text-align:left;">
            <strong style="display:block;font-size:12.5px;">${escHtml(t.title)}</strong>
            <small style="color:var(--text-muted);font-size:11px;">${escHtml(t.artist)}</small>
          </div>
          <span style="font-size:11.5px;color:var(--text-muted);font-variant-numeric:tabular-nums;">${t.dur}</span>
        </button>
      `).join('');
      listEl.querySelectorAll('[data-ti]').forEach(b => {
        b.addEventListener('click', () => {
          idx = Number(b.dataset.ti);
          step = 0;
          renderTracks();
          startAudio();
        });
      });
    }

    playBtn.addEventListener('click', () => (playing ? stopAudio() : startAudio()));
    win.body.querySelector('#mu-prev').addEventListener('click', () => {
      idx = (idx - 1 + tracks.length) % tracks.length;
      renderTracks();
      if (playing) startAudio();
    });
    win.body.querySelector('#mu-next').addEventListener('click', () => {
      idx = (idx + 1) % tracks.length;
      renderTracks();
      if (playing) startAudio();
    });
    win.body.querySelector('#mu-vol').addEventListener('input', e => {
      vol = Number(e.target.value) / 100;
    });

    win.onClose = () => {
      stopAudio();
      if (audioCtx) audioCtx.close().catch(() => {});
    };
    renderTracks();
  }

  /* ------------------------------------------------------------------------
     12. SYSTEM MONITOR / TASK MANAGER (Live Charts + End Task)
     ------------------------------------------------------------------------ */
  function mountMonitor(win) {
    const cpuHist = Array.from({ length: 24 }, () => 14 + Math.random() * 14);
    const ramHist = Array.from({ length: 24 }, () => 38 + Math.random() * 8);
    const gpuHist = Array.from({ length: 24 }, () => 10 + Math.random() * 12);

    win.body.innerHTML = `
      <div class="app-main">
        <div class="mon-metrics">
          <div class="mon-card">
            <div class="mon-card-head"><small>CPU LOAD</small><strong id="mon-cpu-val">18%</strong></div>
            <svg id="mon-cpu-svg" class="mon-spark" viewBox="0 0 200 42" preserveAspectRatio="none"></svg>
          </div>
          <div class="mon-card">
            <div class="mon-card-head"><small>MEMORY (16 GB)</small><strong id="mon-ram-val">42%</strong></div>
            <svg id="mon-ram-svg" class="mon-spark" viewBox="0 0 200 42" preserveAspectRatio="none"></svg>
          </div>
          <div class="mon-card">
            <div class="mon-card-head"><small>GLASS COMPOSITOR</small><strong id="mon-gpu-val">14%</strong></div>
            <svg id="mon-gpu-svg" class="mon-spark" viewBox="0 0 200 42" preserveAspectRatio="none"></svg>
          </div>
        </div>
        <div class="mon-table-wrap">
          <div class="mon-proc-row head">
            <span>Running Application / Process</span><span>CPU</span><span>Memory</span><span style="text-align:right;">Action</span>
          </div>
          <div id="mon-procs"></div>
        </div>
      </div>
    `;

    function drawSpark(svgEl, data, color) {
      const pts = data.map((v, i) => `${(i / (data.length - 1)) * 200},${40 - (v / 100) * 36}`).join(' ');
      svgEl.innerHTML = `
        <polyline fill="none" stroke="${color}" stroke-width="2" points="${pts}" />
        <polygon fill="${color}" fill-opacity="0.18" points="0,42 ${pts} 200,42" />
      `;
    }

    function tick() {
      const wins = WM.getAllWindows();
      const baseCpu = Math.min(88, 9 + wins.length * 4.5 + (Math.random() * 8 - 3));
      const baseRam = Math.min(92, 26 + wins.length * 5.2 + (Math.random() * 3 - 1.5));
      const baseGpu = Math.min(80, 8 + wins.length * 3.8 + (Math.random() * 6 - 2));

      cpuHist.shift(); cpuHist.push(baseCpu);
      ramHist.shift(); ramHist.push(baseRam);
      gpuHist.shift(); gpuHist.push(baseGpu);

      win.body.querySelector('#mon-cpu-val').textContent = Math.round(baseCpu) + '%';
      win.body.querySelector('#mon-ram-val').textContent = Math.round(baseRam) + '%';
      win.body.querySelector('#mon-gpu-val').textContent = Math.round(baseGpu) + '%';

      drawSpark(win.body.querySelector('#mon-cpu-svg'), cpuHist, '#38bdf8');
      drawSpark(win.body.querySelector('#mon-ram-svg'), ramHist, '#34d399');
      drawSpark(win.body.querySelector('#mon-gpu-svg'), gpuHist, '#f43f5e');

      const procEl = win.body.querySelector('#mon-procs');
      procEl.innerHTML = wins.map(w => {
        const pCpu = (1.2 + ((w.z % 7) * 0.9) + Math.random() * 1.4).toFixed(1);
        const pRam = 64 + ((w.appId.length * 19) % 140);
        return `
          <div class="mon-proc-row">
            <span style="display:flex;align-items:center;gap:8px;min-width:0;">
              <strong style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(w.title)}</strong>
              ${w.minimized ? '<small style="color:var(--text-muted);">(Minimized)</small>' : ''}
            </span>
            <span style="font-variant-numeric:tabular-nums;">${pCpu}%</span>
            <span style="font-variant-numeric:tabular-nums;">${pRam} MB</span>
            <span style="text-align:right;">
              <button class="tool-btn" data-end="${w.id}" style="height:24px;padding:0 8px;">End Task</button>
            </span>
          </div>
        `;
      }).join('') || `<div style="padding:20px;text-align:center;color:var(--text-muted);">No user apps running</div>`;

      procEl.querySelectorAll('[data-end]').forEach(btn => {
        btn.addEventListener('click', () => {
          WM.closeWindow(btn.dataset.end);
          setTimeout(tick, 220);
        });
      });
    }

    const timer = setInterval(tick, 1200);
    win.onClose = () => clearInterval(timer);
    tick();
  }

  /* ------------------------------------------------------------------------
     13. WEATHER APP
     ------------------------------------------------------------------------ */
  function mountWeather(win) {
    const cities = [
      { name: 'Ho Chi Minh City', temp: 31, cond: 'Partly Cloudy', icon: '⛅', feels: 35, hum: '72%', wind: '12 km/h', uv: '7 High', days: [['Mon', '⛅', '32°/25°'], ['Tue', '🌦️', '30°/24°'], ['Wed', '☀️', '33°/25°'], ['Thu', '⛈️', '29°/24°'], ['Fri', '⛅', '31°/25°']] },
      { name: 'Hanoi', temp: 22, cond: 'Crisp Breeze', icon: '🌤️', feels: 21, hum: '64%', wind: '14 km/h', uv: '4 Mod', days: [['Mon', '🌤️', '23°/17°'], ['Tue', '☁️', '21°/16°'], ['Wed', '🌦️', '20°/16°'], ['Thu', '☀️', '24°/17°'], ['Fri', '🌤️', '23°/18°']] },
      { name: 'Tokyo', temp: 14, cond: 'Clear Sky', icon: '☀️', feels: 13, hum: '48%', wind: '16 km/h', uv: '3 Low', days: [['Mon', '☀️', '15°/8°'], ['Tue', '🌤️', '14°/7°'], ['Wed', '🌧️', '12°/6°'], ['Thu', '☀️', '16°/9°'], ['Fri', '⛅', '15°/8°']] },
      { name: 'Seoul', temp: 8, cond: 'Cool & Clear', icon: '🌬️', feels: 5, hum: '42%', wind: '19 km/h', uv: '2 Low', days: [['Mon', '☀️', '9°/1°'], ['Tue', '⛅', '8°/0°'], ['Wed', '❄️', '5°/-2°'], ['Thu', '☀️', '7°/-1°'], ['Fri', '🌤️', '10°/2°']] },
      { name: 'London', temp: 11, cond: 'Light Drizzle', icon: '🌧️', feels: 9, hum: '84%', wind: '21 km/h', uv: '1 Low', days: [['Mon', '🌧️', '11°/7°'], ['Tue', '☁️', '12°/8°'], ['Wed', '🌦️', '10°/6°'], ['Thu', '⛅', '12°/7°'], ['Fri', '🌧️', '11°/7°']] }
    ];
    let cur = 0;

    function render() {
      const c = cities[cur];
      win.body.innerHTML = `
        <div class="weather-wrap">
          <div class="weather-cities">
            ${cities.map((ct, i) => `<button class="tool-btn ${i === cur ? 'primary' : ''}" data-ci="${i}">${ct.name}</button>`).join('')}
          </div>
          <div class="weather-hero">
            <div>
              <div style="font-size:15px;font-weight:600;margin-bottom:4px;">${c.name}</div>
              <div class="weather-temp">${c.temp}°</div>
              <div style="color:var(--text-secondary);margin-top:4px;">${c.cond}</div>
            </div>
            <div style="font-size:64px;line-height:1;">${c.icon}</div>
          </div>
          <div class="weather-stats-grid">
            <div class="weather-stat"><small>Feels Like</small><strong>${c.feels}°C</strong></div>
            <div class="weather-stat"><small>Humidity</small><strong>${c.hum}</strong></div>
            <div class="weather-stat"><small>Wind</small><strong>${c.wind}</strong></div>
            <div class="weather-stat"><small>UV Index</small><strong>${c.uv}</strong></div>
          </div>
          <div class="weather-forecast">
            ${c.days.map(([d, ic, hi]) => `
              <div class="weather-day-card">
                <small style="color:var(--text-muted);">${d}</small>
                <div style="font-size:24px;margin:6px 0;">${ic}</div>
                <strong style="font-size:11.5px;">${hi}</strong>
              </div>
            `).join('')}
          </div>
        </div>
      `;
      win.body.querySelectorAll('[data-ci]').forEach(b => {
        b.addEventListener('click', () => { cur = Number(b.dataset.ci); render(); });
      });
    }
    render();
  }

  /* ------------------------------------------------------------------------
     14. TASKS / KANBAN BOARD (Persisted in localStorage)
     ------------------------------------------------------------------------ */
  function mountTasks(win) {
    const KEY = 'auraos_tasks_v1';
    let tasks = [];
    try {
      tasks = JSON.parse(localStorage.getItem(KEY) || 'null') || [
        { id: 1, title: 'Polish frosted glass blur', col: 'done' },
        { id: 2, title: 'Build 6 new AuraOS apps', col: 'doing' },
        { id: 3, title: 'Sketch wallpaper in Design Studio', col: 'todo' },
        { id: 4, title: 'Try 2048 & Snake in Arcade', col: 'todo' }
      ];
    } catch { tasks = []; }

    function save() { try { localStorage.setItem(KEY, JSON.stringify(tasks)); } catch (_) {} }

    const cols = [
      { id: 'todo', label: 'To Do' },
      { id: 'doing', label: 'In Progress' },
      { id: 'done', label: 'Done' }
    ];

    function render() {
      win.body.innerHTML = `
        <div class="exp-toolbar" style="justify-content:space-between;">
          <strong>AuraOS Kanban Board (${tasks.length} tasks)</strong>
          <button class="tool-btn primary" id="tk-add">+ New Task</button>
        </div>
        <div class="kanban-board">
          ${cols.map(c => {
            const list = tasks.filter(t => t.col === c.id);
            return `
              <div class="kanban-col">
                <div class="kanban-col-head"><span>${c.label}</span><small style="color:var(--text-muted);">${list.length}</small></div>
                ${list.map(t => `
                  <div class="kanban-card">
                    <div style="font-size:12.5px;line-height:1.4;">${escHtml(t.title)}</div>
                    <div class="kanban-card-actions">
                      <div>
                        ${c.id !== 'todo' ? `<button class="tool-btn" data-mv="${t.id}" data-to="${c.id === 'done' ? 'doing' : 'todo'}" style="height:22px;padding:0 6px;">←</button>` : ''}
                        ${c.id !== 'done' ? `<button class="tool-btn" data-mv="${t.id}" data-to="${c.id === 'todo' ? 'doing' : 'done'}" style="height:22px;padding:0 6px;">→</button>` : ''}
                      </div>
                      <button class="tool-btn" data-del="${t.id}" style="height:22px;padding:0 6px;">✕</button>
                    </div>
                  </div>
                `).join('')}
              </div>
            `;
          }).join('')}
        </div>
      `;

      win.body.querySelector('#tk-add').addEventListener('click', () => {
        global.AuraOS.showInputDialog({
          title: 'New Task',
          subtitle: 'Add a task to your To Do column',
          initialValue: '',
          confirmLabel: 'Add Task',
          onConfirm: text => {
            tasks.unshift({ id: Date.now(), title: text, col: 'todo' });
            save();
            render();
            return { ok: true };
          }
        });
      });

      win.body.querySelectorAll('[data-mv]').forEach(b => {
        b.addEventListener('click', () => {
          const t = tasks.find(x => x.id === Number(b.dataset.mv));
          if (t) { t.col = b.dataset.to; save(); render(); }
        });
      });
      win.body.querySelectorAll('[data-del]').forEach(b => {
        b.addEventListener('click', () => {
          tasks = tasks.filter(x => x.id !== Number(b.dataset.del));
          save(); render();
        });
      });
    }
    render();
  }

  /* ------------------------------------------------------------------------
     15. ARCADE (Playable 2048 & Neon Snake)
     ------------------------------------------------------------------------ */
  function mountArcade(win) {
    let mode = '2048';
    let snakeTimer = null;

    win.body.innerHTML = `
      <div class="clock-tabs" style="justify-content:space-between;align-items:center;">
        <div style="display:flex;gap:6px;">
          <button class="clock-tab active" data-g="2048">2048</button>
          <button class="clock-tab" data-g="snake">Neon Snake</button>
        </div>
        <span id="arc-score" style="font-size:12px;font-weight:600;color:var(--text-secondary);">Score: 0</span>
      </div>
      <div class="arcade-body" id="arc-body"></div>
    `;

    const body = win.body.querySelector('#arc-body');
    const scoreEl = win.body.querySelector('#arc-score');

    // --- 2048 ---
    let board = [];
    let score2048 = 0;
    const tileColors = {
      2: '#334155', 4: '#475569', 8: '#0284c7', 16: '#2563eb', 32: '#4f46e5',
      64: '#7c3aed', 128: '#059669', 256: '#d97706', 512: '#ea580c', 1024: '#e11d48', 2048: '#f59e0b'
    };

    function spawn2048() {
      const empty = [];
      board.forEach((v, i) => { if (!v) empty.push(i); });
      if (empty.length) board[empty[Math.floor(Math.random() * empty.length)]] = Math.random() < 0.9 ? 2 : 4;
    }

    function init2048() {
      clearInterval(snakeTimer);
      board = Array(16).fill(0);
      score2048 = 0;
      spawn2048(); spawn2048();
      render2048();
    }

    function slideLine(line) {
      let arr = line.filter(Boolean);
      for (let i = 0; i < arr.length - 1; i++) {
        if (arr[i] === arr[i + 1]) {
          arr[i] *= 2;
          score2048 += arr[i];
          arr.splice(i + 1, 1);
        }
      }
      while (arr.length < 4) arr.push(0);
      return arr;
    }

    function move2048(dir) {
      const before = board.join(',');
      if (dir === 'left' || dir === 'right') {
        for (let r = 0; r < 4; r++) {
          let row = [board[r*4], board[r*4+1], board[r*4+2], board[r*4+3]];
          if (dir === 'right') row.reverse();
          row = slideLine(row);
          if (dir === 'right') row.reverse();
          for (let c = 0; c < 4; c++) board[r*4+c] = row[c];
        }
      } else {
        for (let c = 0; c < 4; c++) {
          let col = [board[c], board[c+4], board[c+8], board[c+12]];
          if (dir === 'down') col.reverse();
          col = slideLine(col);
          if (dir === 'down') col.reverse();
          for (let r = 0; r < 4; r++) board[r*4+c] = col[r];
        }
      }
      if (board.join(',') !== before) {
        spawn2048();
        render2048();
      }
    }

    function render2048() {
      scoreEl.textContent = `Score: ${score2048}`;
      body.innerHTML = `
        <div class="g2048-grid">
          ${board.map(v => `<div class="g2048-cell" style="${v ? `background:${tileColors[v] || '#f43f5e'};color:#fff;` : ''}">${v || ''}</div>`).join('')}
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <small style="color:var(--text-muted);">Use Arrow Keys or WASD</small>
          <button class="tool-btn primary" id="g2048-rst">New Game</button>
        </div>
      `;
      body.querySelector('#g2048-rst').addEventListener('click', init2048);
    }

    // --- Neon Snake ---
    let snake = [], food = { x: 10, y: 10 }, dir = { x: 1, y: 0 }, nextDir = { x: 1, y: 0 }, snakeScore = 0;
    function initSnake() {
      clearInterval(snakeTimer);
      snake = [{ x: 8, y: 8 }, { x: 7, y: 8 }, { x: 6, y: 8 }];
      dir = { x: 1, y: 0 }; nextDir = { x: 1, y: 0 };
      food = { x: 14, y: 10 };
      snakeScore = 0;
      scoreEl.textContent = 'Score: 0';
      body.innerHTML = `
        <canvas id="snk-cv" class="snake-canvas" width="320" height="320"></canvas>
        <div style="display:flex;gap:8px;align-items:center;">
          <small style="color:var(--text-muted);">Use Arrow Keys or WASD</small>
          <button class="tool-btn primary" id="snk-rst">Restart</button>
        </div>
      `;
      body.querySelector('#snk-rst').addEventListener('click', initSnake);
      const cv = body.querySelector('#snk-cv');
      const ctx = cv.getContext('2d');

      snakeTimer = setInterval(() => {
        dir = nextDir;
        const head = { x: (snake[0].x + dir.x + 20) % 20, y: (snake[0].y + dir.y + 20) % 20 };
        if (snake.some(s => s.x === head.x && s.y === head.y)) {
          clearInterval(snakeTimer);
          global.AuraOS.toast('Neon Snake', `Game Over! Final Score: ${snakeScore}`);
          return;
        }
        snake.unshift(head);
        if (head.x === food.x && head.y === food.y) {
          snakeScore += 10;
          scoreEl.textContent = `Score: ${snakeScore}`;
          food = { x: Math.floor(Math.random() * 20), y: Math.floor(Math.random() * 20) };
        } else {
          snake.pop();
        }
        ctx.fillStyle = '#090d18';
        ctx.fillRect(0, 0, 320, 320);
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath();
        ctx.arc(food.x * 16 + 8, food.y * 16 + 8, 6, 0, Math.PI * 2);
        ctx.fill();
        snake.forEach((s, i) => {
          ctx.fillStyle = i === 0 ? '#38bdf8' : '#2563eb';
          ctx.fillRect(s.x * 16 + 1, s.y * 16 + 1, 14, 14);
        });
      }, 115);
    }

    function onKey(e) {
      if (WM.getActiveWindow()?.id !== win.id) return;
      const k = e.key.toLowerCase();
      if (mode === '2048') {
        if (k === 'arrowleft' || k === 'a') { e.preventDefault(); move2048('left'); }
        else if (k === 'arrowright' || k === 'd') { e.preventDefault(); move2048('right'); }
        else if (k === 'arrowup' || k === 'w') { e.preventDefault(); move2048('up'); }
        else if (k === 'arrowdown' || k === 's') { e.preventDefault(); move2048('down'); }
      } else {
        if ((k === 'arrowleft' || k === 'a') && dir.x !== 1) { e.preventDefault(); nextDir = { x: -1, y: 0 }; }
        else if ((k === 'arrowright' || k === 'd') && dir.x !== -1) { e.preventDefault(); nextDir = { x: 1, y: 0 }; }
        else if ((k === 'arrowup' || k === 'w') && dir.y !== 1) { e.preventDefault(); nextDir = { x: 0, y: -1 }; }
        else if ((k === 'arrowdown' || k === 's') && dir.y !== -1) { e.preventDefault(); nextDir = { x: 0, y: 1 }; }
      }
    }

    document.addEventListener('keydown', onKey);
    win.body.querySelectorAll('[data-g]').forEach(btn => {
      btn.addEventListener('click', () => {
        win.body.querySelectorAll('[data-g]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        mode = btn.dataset.g;
        if (mode === '2048') init2048();
        else initSnake();
      });
    });

    win.onClose = () => {
      clearInterval(snakeTimer);
      document.removeEventListener('keydown', onKey);
    };
    init2048();
  }

  global.AuraApps = {
    APPS,
    fileIconSvg
  };
})(window);
