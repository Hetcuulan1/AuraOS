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
     1. EXPLORER / FINDER (Multi-Tab, Windows Tree View, Marquee & Drag-Drop)
     ------------------------------------------------------------------------ */
  function mountExplorer(win, params = {}) {
    let tabCounter = 1;
    function makeTab(startPath) {
      let norm = VFS.normalizePath(startPath || '/Desktop');
      if (!VFS.getNode(norm)) norm = '/';
      return {
        id: 'tab-' + (tabCounter++),
        path: norm,
        history: [norm],
        histIdx: 0,
        searchQuery: '',
        selectedPaths: new Set()
      };
    }

    const tabs = [makeTab(params.path || '/Desktop')];
    let activeTabId = tabs[0].id;
    let viewMode = 'grid';
    const expandedFolders = new Set(['/', '/Documents']);
    let draggedPaths = [];

    const activeTab = () => tabs.find(t => t.id === activeTabId) || tabs[0];

    win.body.innerHTML = `
      <div class="exp-tabbar" id="exp-tabbar"></div>
      <div class="app-split">
        <aside class="app-sidebar" style="width:214px;">
          <div>
            <div class="sidebar-group-title">QUICK ACCESS</div>
            <button class="sidebar-btn" data-nav="/Desktop">🖥️ Desktop</button>
            <button class="sidebar-btn" data-nav="/Documents">📄 Documents</button>
            <button class="sidebar-btn" data-nav="/Downloads">⬇️ Downloads</button>
            <button class="sidebar-btn" data-nav="/Pictures">🖼️ Pictures</button>
            <button class="sidebar-btn" data-nav="/Trash">🗑️ Trash</button>
          </div>
          <div>
            <div class="sidebar-group-title">THIS PC · NAVIGATION TREE</div>
            <div class="tree-list" id="exp-tree"></div>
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

    const elTabbar = win.body.querySelector('#exp-tabbar');
    const elTree = win.body.querySelector('#exp-tree');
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

    function folderLabel(p) {
      return p === '/' ? 'Aura HD (C:)' : p.split('/').pop();
    }

    function navigate(path, push = true) {
      const tab = activeTab();
      const norm = VFS.normalizePath(path);
      if (!VFS.getNode(norm)) return;
      tab.path = norm;
      tab.selectedPaths.clear();
      if (push) {
        tab.history.splice(tab.histIdx + 1);
        tab.history.push(norm);
        tab.histIdx = tab.history.length - 1;
      }
      // Auto-expand ancestor folders in the Navigation Tree
      const parts = norm === '/' ? [] : norm.slice(1).split('/');
      let acc = '';
      expandedFolders.add('/');
      for (let i = 0; i < parts.length - 1; i++) {
        acc += '/' + parts[i];
        expandedFolders.add(acc);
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

    function movePathsTo(paths, destFolderPath) {
      const list = paths.filter(Boolean);
      if (!list.length) return;
      let moved = 0;
      const toTrash = destFolderPath === '/Trash';
      list.forEach(p => {
        if (p === destFolderPath) return;
        const res = toTrash ? VFS.deleteItem(p, false) : VFS.moveItem(p, destFolderPath);
        if (res && res.ok) moved++;
      });
      if (moved > 0) {
        activeTab().selectedPaths.clear();
        global.AuraOS.toast(
          toTrash ? 'Moved to Trash' : 'Files Moved',
          `Moved ${moved} item${moved > 1 ? 's' : ''} → ${folderLabel(destFolderPath)}`
        );
      }
    }

    function bindDropTarget(targetEl, destPath) {
      targetEl.addEventListener('dragover', e => {
        if (!draggedPaths.length || draggedPaths.includes(destPath)) return;
        e.preventDefault();
        targetEl.classList.add('drop-target');
      });
      targetEl.addEventListener('dragleave', () => {
        targetEl.classList.remove('drop-target');
      });
      targetEl.addEventListener('drop', e => {
        e.preventDefault();
        e.stopPropagation();
        targetEl.classList.remove('drop-target');
        const paths = draggedPaths.length ? [...draggedPaths] : [];
        draggedPaths = [];
        movePathsTo(paths, destPath);
      });
    }

    function renderTabs() {
      elTabbar.innerHTML = tabs.map(t => `
        <div class="exp-tab ${t.id === activeTabId ? 'active' : ''}" data-tab-id="${t.id}">
          <span style="font-size:12px;">${t.path === '/Trash' ? '🗑️' : '📁'}</span>
          <span class="exp-tab-label">${escHtml(folderLabel(t.path))}</span>
          ${tabs.length > 1 ? `<button class="exp-tab-close" data-close-tab="${t.id}" title="Close Tab">×</button>` : ''}
        </div>
      `).join('') + `<button class="exp-tab-add" id="exp-tab-add" title="New Tab">+</button>`;

      elTabbar.querySelectorAll('.exp-tab').forEach(el => {
        el.addEventListener('click', e => {
          if (e.target.closest('.exp-tab-close')) return;
          activeTabId = el.dataset.tabId;
          inputSearch.value = activeTab().searchQuery;
          render();
        });
      });
      elTabbar.querySelectorAll('[data-close-tab]').forEach(btn => {
        btn.addEventListener('click', e => {
          e.stopPropagation();
          const cid = btn.dataset.closeTab;
          const idx = tabs.findIndex(t => t.id === cid);
          if (idx >= 0 && tabs.length > 1) {
            tabs.splice(idx, 1);
            if (activeTabId === cid) activeTabId = tabs[Math.max(0, idx - 1)].id;
            inputSearch.value = activeTab().searchQuery;
            render();
          }
        });
      });
      elTabbar.querySelector('#exp-tab-add').addEventListener('click', () => {
        const nt = makeTab('/Desktop');
        tabs.push(nt);
        activeTabId = nt.id;
        inputSearch.value = '';
        render();
      });
    }

    function renderTree() {
      const curPath = activeTab().path;
      const rows = [];

      function buildBranch(dirPath, depth) {
        const children = VFS.listDir(dirPath).filter(c => c.type === 'folder');
        const hasSubs = children.length > 0;
        const expanded = expandedFolders.has(dirPath);
        const icon = dirPath === '/' ? '💿' : dirPath === '/Trash' ? '🗑️' : expanded && hasSubs ? '📂' : '📁';
        rows.push(`
          <div class="tree-row ${curPath === dirPath ? 'active' : ''}" data-tree-path="${escHtml(dirPath)}" style="padding-left:${6 + depth * 14}px;">
            <span class="tree-caret ${hasSubs ? '' : 'empty'}" data-toggle-tree="${escHtml(dirPath)}">${expanded ? '▾' : '▸'}</span>
            <span>${icon}</span>
            <span class="tree-label">${escHtml(folderLabel(dirPath))}</span>
          </div>
        `);
        if (expanded && hasSubs) {
          children.forEach(sub => buildBranch(sub.path, depth + 1));
        }
      }

      buildBranch('/', 0);
      elTree.innerHTML = rows.join('');

      elTree.querySelectorAll('[data-toggle-tree]').forEach(caret => {
        caret.addEventListener('click', e => {
          e.stopPropagation();
          const p = caret.dataset.toggleTree;
          if (expandedFolders.has(p)) expandedFolders.delete(p);
          else expandedFolders.add(p);
          renderTree();
        });
      });

      elTree.querySelectorAll('[data-tree-path]').forEach(row => {
        const p = row.dataset.treePath;
        row.addEventListener('click', () => navigate(p));
        bindDropTarget(row, p);
      });
    }

    function render() {
      const tab = activeTab();
      const currentPath = tab.path;
      const selectedPaths = tab.selectedPaths;

      win.setTitle(`Explorer — ${folderLabel(currentPath)}`);
      renderTabs();
      renderTree();

      win.body.querySelectorAll('.sidebar-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.nav === currentPath);
      });
      btnBack.disabled = tab.histIdx <= 0;
      btnFwd.disabled = tab.histIdx >= tab.history.length - 1;
      btnUp.disabled = currentPath === '/';
      btnView.textContent = viewMode === 'grid' ? '☰ List' : '⊞ Grid';
      btnDel.textContent = currentPath === '/Trash' && selectedPaths.size === 0 ? 'Empty Trash' : 'Delete';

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
      if (tab.searchQuery.trim()) {
        const q = tab.searchQuery.trim().toLowerCase();
        items = items.filter(i => i.name.toLowerCase().includes(q));
      }

      // Prune stale selections
      const existingSet = new Set(items.map(i => i.path));
      for (const sp of Array.from(selectedPaths)) {
        if (!existingSet.has(sp)) selectedPaths.delete(sp);
      }

      elCount.textContent = `${items.length} item${items.length === 1 ? '' : 's'}${selectedPaths.size ? ` · ${selectedPaths.size} selected` : ''}`;
      elPathLabel.textContent = currentPath;

      if (items.length === 0) {
        elFiles.innerHTML = `<div style="text-align:center;padding:56px 20px;color:var(--text-muted);">This folder is empty</div>`;
        return;
      }

      if (viewMode === 'grid') {
        elFiles.innerHTML = `<div class="exp-grid">${items.map(item => `
          <div class="exp-item ${selectedPaths.has(item.path) ? 'selected' : ''}" draggable="true" data-path="${escHtml(item.path)}" ${item.type === 'folder' ? `data-drop-folder="${escHtml(item.path)}"` : ''}>
            ${fileIconSvg(item, 42)}
            <div class="exp-item-name">${escHtml(item.name)}</div>
          </div>
        `).join('')}</div>`;
      } else {
        elFiles.innerHTML = `<div class="exp-list">${items.map(item => `
          <div class="exp-list-row ${selectedPaths.has(item.path) ? 'selected' : ''}" draggable="true" data-path="${escHtml(item.path)}" ${item.type === 'folder' ? `data-drop-folder="${escHtml(item.path)}"` : ''}>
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
          if (e.ctrlKey || e.metaKey) {
            if (selectedPaths.has(p)) selectedPaths.delete(p);
            else selectedPaths.add(p);
          } else {
            selectedPaths.clear();
            selectedPaths.add(p);
          }
          render();
        });

        nodeEl.addEventListener('dblclick', e => {
          e.stopPropagation();
          if (item) openItem(item);
        });

        // Drag-and-Drop Files inside Explorer
        nodeEl.addEventListener('dragstart', e => {
          if (!selectedPaths.has(p)) {
            selectedPaths.clear();
            selectedPaths.add(p);
          }
          draggedPaths = Array.from(selectedPaths);
          nodeEl.classList.add('dragging-file');
          if (e.dataTransfer) {
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', JSON.stringify(draggedPaths));
          }
        });
        nodeEl.addEventListener('dragend', () => {
          draggedPaths = [];
          nodeEl.classList.remove('dragging-file');
          win.body.querySelectorAll('.drop-target').forEach(x => x.classList.remove('drop-target'));
        });

        if (item && item.type === 'folder') {
          bindDropTarget(nodeEl, item.path);
        }

        nodeEl.addEventListener('contextmenu', e => {
          e.preventDefault();
          e.stopPropagation();
          if (!selectedPaths.has(p)) {
            selectedPaths.clear();
            selectedPaths.add(p);
            render();
          }
          const multiCount = selectedPaths.size;
          const menuItems = [];
          if (multiCount === 1) {
            menuItems.push(
              { label: 'Open', action: () => openItem(item) },
              {
                label: 'Open in New Tab',
                action: () => {
                  if (item.type === 'folder') {
                    const nt = makeTab(item.path);
                    tabs.push(nt);
                    activeTabId = nt.id;
                    inputSearch.value = '';
                    render();
                  } else {
                    openItem(item);
                  }
                }
              },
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
              { sep: true }
            );
          }
          menuItems.push({
            label: currentPath === '/Trash'
              ? `Delete Permanently${multiCount > 1 ? ` (${multiCount})` : ''}`
              : `Move to Trash${multiCount > 1 ? ` (${multiCount})` : ''}`,
            danger: true,
            action: () => {
              Array.from(selectedPaths).forEach(sp => VFS.deleteItem(sp, currentPath === '/Trash'));
              selectedPaths.clear();
            }
          });
          global.AuraOS.showContextMenu(e.clientX, e.clientY, menuItems);
        });
      });
    }

    // Marquee Selection inside Explorer file pane
    elFiles.addEventListener('mousedown', e => {
      if (e.button !== 0 || e.target.closest('[data-path]')) return;
      const tab = activeTab();
      if (!e.ctrlKey && !e.metaKey) {
        tab.selectedPaths.clear();
        elFiles.querySelectorAll('.selected').forEach(x => x.classList.remove('selected'));
        elCount.textContent = `${VFS.listDir(tab.path).length} items`;
      }

      const containerRect = elFiles.getBoundingClientRect();
      const sx = e.clientX - containerRect.left + elFiles.scrollLeft;
      const sy = e.clientY - containerRect.top + elFiles.scrollTop;
      const box = document.createElement('div');
      box.className = 'exp-marquee';
      let active = false;

      function onMove(ev) {
        const cx = ev.clientX - containerRect.left + elFiles.scrollLeft;
        const cy = ev.clientY - containerRect.top + elFiles.scrollTop;
        const x = Math.min(sx, cx);
        const y = Math.min(sy, cy);
        const w = Math.abs(cx - sx);
        const h = Math.abs(cy - sy);
        if (!active && (w > 5 || h > 5)) {
          active = true;
          elFiles.appendChild(box);
        }
        if (!active) return;
        box.style.left = x + 'px';
        box.style.top = y + 'px';
        box.style.width = w + 'px';
        box.style.height = h + 'px';

        const br = box.getBoundingClientRect();
        tab.selectedPaths.clear();
        elFiles.querySelectorAll('[data-path]').forEach(itemEl => {
          const r = itemEl.getBoundingClientRect();
          const hit = !(r.right < br.left || r.left > br.right || r.bottom < br.top || r.top > br.bottom);
          itemEl.classList.toggle('selected', hit);
          if (hit) tab.selectedPaths.add(itemEl.dataset.path);
        });
        const total = elFiles.querySelectorAll('[data-path]').length;
        elCount.textContent = `${total} item${total === 1 ? '' : 's'}${tab.selectedPaths.size ? ` · ${tab.selectedPaths.size} selected` : ''}`;
      }

      function onUp() {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
        if (box.parentNode) box.remove();
      }

      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
    });

    // Bind Quick Access Sidebar + Drop Targets
    win.body.querySelectorAll('.sidebar-btn[data-nav]').forEach(b => {
      b.addEventListener('click', () => navigate(b.dataset.nav));
      bindDropTarget(b, b.dataset.nav);
    });

    btnBack.addEventListener('click', () => {
      const tab = activeTab();
      if (tab.histIdx > 0) { tab.histIdx--; navigate(tab.history[tab.histIdx], false); }
    });
    btnFwd.addEventListener('click', () => {
      const tab = activeTab();
      if (tab.histIdx < tab.history.length - 1) { tab.histIdx++; navigate(tab.history[tab.histIdx], false); }
    });
    btnUp.addEventListener('click', () => {
      const { parentPath } = VFS.splitParent(activeTab().path);
      if (parentPath) navigate(parentPath);
    });
    btnView.addEventListener('click', () => {
      viewMode = viewMode === 'grid' ? 'list' : 'grid';
      render();
    });
    inputSearch.addEventListener('input', e => {
      activeTab().searchQuery = e.target.value;
      render();
    });
    win.body.querySelector('#exp-new-folder').addEventListener('click', () => {
      const cur = activeTab().path;
      global.AuraOS.showInputDialog({
        title: 'New Folder',
        subtitle: `Create inside ${cur}`,
        initialValue: 'New Folder',
        confirmLabel: 'Create',
        onConfirm: name => {
          const res = VFS.createFolder(cur, name);
          if (res.ok) global.AuraOS.toast('Folder Created', `Created "${name}"`);
          return res;
        }
      });
    });
    win.body.querySelector('#exp-new-file').addEventListener('click', () => {
      const cur = activeTab().path;
      global.AuraOS.showInputDialog({
        title: 'New File',
        subtitle: `Create inside ${cur}`,
        initialValue: 'Untitled.txt',
        confirmLabel: 'Create',
        selectStem: true,
        onConfirm: name => {
          const res = VFS.writeFile(cur, name, '');
          if (res.ok) global.AuraOS.toast('File Created', `Created "${name}"`);
          return res;
        }
      });
    });
    btnDel.addEventListener('click', () => {
      const tab = activeTab();
      if (tab.selectedPaths.size > 0) {
        const count = tab.selectedPaths.size;
        Array.from(tab.selectedPaths).forEach(sp => VFS.deleteItem(sp, tab.path === '/Trash'));
        tab.selectedPaths.clear();
        global.AuraOS.toast('Deleted', `Removed ${count} item${count > 1 ? 's' : ''}.`);
      } else if (tab.path === '/Trash') {
        VFS.emptyTrash();
        global.AuraOS.toast('Trash Emptied', 'All items in Trash were permanently removed.');
      }
    });
    win.el.addEventListener('keydown', e => {
      const tab = activeTab();
      if (e.key === 'F2' && tab.selectedPaths.size === 1) {
        e.preventDefault();
        const sel = Array.from(tab.selectedPaths)[0];
        const node = VFS.getNode(sel);
        if (!node) return;
        global.AuraOS.showInputDialog({
          title: 'Rename Item',
          subtitle: `Current: ${node.name}`,
          initialValue: node.name,
          confirmLabel: 'Rename',
          selectStem: node.type === 'file',
          onConfirm: next => {
            if (next === node.name) return { ok: true };
            const res = VFS.renameItem(sel, next);
            if (res.ok) {
              tab.selectedPaths.clear();
              tab.selectedPaths.add(res.path);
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
     3. TERMINAL (Zsh × PowerShell Hybrid + `exp -m / -t` File Exporter)
     ------------------------------------------------------------------------ */
  function triggerFileExport(node) {
    const a = document.createElement('a');
    a.download = node.name || 'export.txt';
    let bytes = 0;
    if (node.imageUrl) {
      a.href = node.imageUrl;
      bytes = node.imageUrl.length;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } else {
      const content = node.content || '';
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      bytes = blob.size;
      const url = URL.createObjectURL(blob);
      a.href = url;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    return bytes;
  }

  function openExportModal(preselectPath, onExported) {
    const existing = document.getElementById('aura-export-modal');
    if (existing) existing.remove();

    const allFiles = VFS.walkAll('/').filter(i => i.type === 'file');
    let selectedPath = preselectPath && allFiles.some(f => f.path === preselectPath)
      ? preselectPath
      : (allFiles[0]?.path || null);
    let query = '';

    const overlay = document.createElement('div');
    overlay.id = 'aura-export-modal';
    overlay.className = 'os-dialog-overlay';
    overlay.innerHTML = `
      <div class="glass-panel os-dialog-card" style="width:min(460px,calc(100vw - 28px));">
        <div class="os-dialog-header">
          <span class="os-dialog-icon">📤</span>
          <div>
            <h3>Export File to Computer</h3>
            <p>Select a file from AuraOS Virtual File System to download locally.</p>
          </div>
        </div>
        <div class="os-dialog-input-wrap" style="margin-bottom:8px;">
          <input id="exp-modal-filter" type="text" placeholder="Filter files by name or path..." autocomplete="off" />
        </div>
        <div id="exp-modal-list" class="exp-modal-list"></div>
        <div class="os-dialog-actions">
          <button id="exp-modal-cancel" class="tool-btn">Cancel</button>
          <button id="exp-modal-go" class="tool-btn primary">Export to PC</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const listEl = overlay.querySelector('#exp-modal-list');
    const filterEl = overlay.querySelector('#exp-modal-filter');
    const btnGo = overlay.querySelector('#exp-modal-go');

    function renderList() {
      const q = query.trim().toLowerCase();
      const filtered = allFiles.filter(f => !q || f.name.toLowerCase().includes(q) || f.path.toLowerCase().includes(q));
      if (!filtered.length) {
        listEl.innerHTML = `<div style="text-align:center;padding:24px;color:var(--text-muted);">No matching files</div>`;
        btnGo.disabled = true;
        return;
      }
      if (!filtered.some(f => f.path === selectedPath)) selectedPath = filtered[0].path;
      btnGo.disabled = !selectedPath;
      listEl.innerHTML = filtered.map(f => `
        <button class="exp-modal-row ${f.path === selectedPath ? 'active' : ''}" data-ep="${escHtml(f.path)}">
          ${fileIconSvg(f, 24)}
          <span class="exp-modal-row-meta">
            <strong>${escHtml(f.name)}</strong>
            <small>${escHtml(f.path)}</small>
          </span>
          <small style="color:var(--text-muted);">${(f.ext || 'file').toUpperCase()}</small>
        </button>
      `).join('');
      listEl.querySelectorAll('[data-ep]').forEach(btn => {
        btn.addEventListener('click', () => {
          selectedPath = btn.dataset.ep;
          renderList();
        });
      });
    }

    function close() { overlay.remove(); }
    filterEl.addEventListener('input', e => { query = e.target.value; renderList(); });
    overlay.querySelector('#exp-modal-cancel').addEventListener('click', close);
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    btnGo.addEventListener('click', () => {
      if (!selectedPath) return;
      const node = VFS.getNode(selectedPath);
      if (!node || node.type !== 'file') return;
      const bytes = triggerFileExport(node);
      global.AuraOS.toast('Exported File', `Downloaded "${node.name}" (${bytes} B)`);
      if (typeof onExported === 'function') onExported(node, selectedPath, bytes);
      close();
    });
    renderList();
    setTimeout(() => filterEl.focus(), 30);
  }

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
  exp -m [file]       Open Export File menu (download VFS file to PC)
  exp -t <file>       Export file directly from Terminal (also supports -tui)
  open <app>          Launch app (explorer, notes, code, studio, music, monitor, browser, etc.)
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
        case 'exp': {
          const flag = (args[0] || '').toLowerCase();
          const targetArg = args.slice(1).join(' ').trim();
          if (flag === '-m') {
            const resolved = targetArg ? resolveTarget(targetArg) : null;
            print(resolved ? `Opening Export Menu for ${resolved}...` : 'Opening Export Menu...', 'accent');
            openExportModal(resolved, (node, p, bytes) => {
              print(`✓ Exported "${node.name}" (${bytes} B) from ${p}`, 'ok');
            });
          } else if (flag === '-t' || flag === '-tui') {
            if (!targetArg) {
              print('Usage: exp -t <file_path>  (or exp -tui <file_path>)', 'err');
              const filesHere = VFS.listDir(cwd).filter(i => i.type === 'file');
              if (filesHere.length) {
                print('Files in ' + cwd + ': ' + filesHere.map(f => `"${f.name}"`).join(', '));
              }
              break;
            }
            const resolved = resolveTarget(targetArg);
            const node = VFS.getNode(resolved);
            if (!node || node.type !== 'file') {
              print(`exp: file not found: ${resolved}`, 'err');
              break;
            }
            const bytes = triggerFileExport(node);
            print(`✓ Exported "${node.name}" (${bytes} B) from ${resolved} to your computer.`, 'ok');
            global.AuraOS.toast('Terminal Export', `Downloaded "${node.name}"`);
          } else {
            print('Usage:\n  exp -m [file_path]   Open Export Menu dialog\n  exp -t <file_path>   Export directly in Terminal (-tui also supported)', 'err');
          }
          break;
        }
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
     5. CALCULATOR (Samsung OneUI Animations, Ripple, Live Preview & Keyboard)
     ------------------------------------------------------------------------ */
  function mountCalculator(win) {
    let current = '0';
    let expr = '';
    let activeOp = null;
    let resetNext = false;

    win.body.innerHTML = `
      <div class="calc-wrap oneui">
        <div class="calc-display">
          <div class="calc-expr" id="calc-expr"></div>
          <div class="calc-val" id="calc-val">0</div>
          <div class="calc-preview" id="calc-preview"></div>
        </div>
        <div class="calc-grid">
          <button class="calc-btn fn" data-k="C" style="color:#fb7185;">C</button>
          <button class="calc-btn fn" data-k="BS" title="Backspace">⌫</button>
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
          <button class="calc-btn fn" data-k="±">±</button>
          <button class="calc-btn" data-k="0">0</button>
          <button class="calc-btn" data-k=".">.</button>
          <button class="calc-btn eq" data-k="=">=</button>
        </div>
      </div>
    `;

    const exprEl = win.body.querySelector('#calc-expr');
    const valEl = win.body.querySelector('#calc-val');
    const previewEl = win.body.querySelector('#calc-preview');

    function spawnRipple(btn, clientX, clientY) {
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height);
      const rip = document.createElement('span');
      rip.className = 'oneui-ripple';
      rip.style.width = size + 'px';
      rip.style.height = size + 'px';
      rip.style.left = ((clientX ?? (r.left + r.width / 2)) - r.left - size / 2) + 'px';
      rip.style.top = ((clientY ?? (r.top + r.height / 2)) - r.top - size / 2) + 'px';
      btn.appendChild(rip);
      setTimeout(() => rip.remove(), 440);
    }

    function prettyExpr(raw) {
      return raw.replace(/\*/g, '×').replace(/\//g, '÷').replace(/-/g, '−');
    }

    function computePreview() {
      if (!expr || expr.endsWith('=') || resetNext) return '';
      try {
        const res = Function('"use strict"; return (' + expr + ' ' + current + ')')();
        return Number.isFinite(res) ? '= ' + Number(res.toFixed(8)) : '';
      } catch { return ''; }
    }

    function render(isFinalResult = false) {
      exprEl.textContent = prettyExpr(expr);
      valEl.textContent = current;
      previewEl.textContent = computePreview();

      win.body.querySelectorAll('.calc-btn.op').forEach(b => {
        b.classList.toggle('op-active', b.dataset.k === activeOp && resetNext);
      });

      if (isFinalResult) {
        exprEl.classList.remove('slide-up');
        valEl.classList.remove('result-pop');
        void valEl.offsetWidth;
        exprEl.classList.add('slide-up');
        valEl.classList.add('result-pop');
      } else {
        valEl.classList.remove('result-pop');
      }
    }

    function press(k) {
      if (k === 'C') {
        current = '0'; expr = ''; activeOp = null; resetNext = false;
      } else if (k === 'BS') {
        if (resetNext || current === 'Error') { current = '0'; resetNext = false; }
        else current = current.length > 1 ? current.slice(0, -1) : '0';
      } else if (k === '±') {
        if (current !== '0') current = current.startsWith('-') ? current.slice(1) : '-' + current;
      } else if (k === '%') {
        current = String(Number((parseFloat(current) / 100).toFixed(10)));
      } else if (['+', '-', '*', '/'].includes(k)) {
        if (expr.endsWith('=')) expr = current + ' ' + k;
        else expr = (expr && !resetNext ? expr + ' ' + current : current) + ' ' + k;
        activeOp = k;
        resetNext = true;
      } else if (k === '=') {
        if (!expr || expr.endsWith('=')) return;
        const full = expr + ' ' + current;
        try {
          const res = Function('"use strict"; return (' + full + ')')();
          expr = full + ' =';
          current = Number.isFinite(res) ? String(Number(res.toFixed(10))) : 'Error';
          activeOp = null;
          resetNext = true;
          render(true);
          return;
        } catch {
          current = 'Error'; activeOp = null; resetNext = true;
        }
      } else {
        if (expr.endsWith('=')) expr = '';
        if (resetNext || current === '0' || current === 'Error') {
          current = k === '.' ? '0.' : k;
          resetNext = false;
        } else {
          if (k === '.' && current.includes('.')) return;
          current += k;
        }
      }
      render(false);
    }

    win.body.querySelectorAll('.calc-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        spawnRipple(btn, e.clientX, e.clientY);
        press(btn.dataset.k);
      });
    });

    function onCalcKey(e) {
      if (WM.getActiveWindow()?.id !== win.id) return;
      const map = { Enter: '=', Backspace: 'BS', Escape: 'C' };
      const k = map[e.key] || e.key;
      if (/^[0-9.+\-*/%=]$/.test(k) || k === 'BS' || k === 'C') {
        e.preventDefault();
        const btn = win.body.querySelector(`.calc-btn[data-k="${CSS.escape(k)}"]`);
        if (btn) spawnRipple(btn);
        press(k);
      }
    }
    document.addEventListener('keydown', onCalcKey);
    win.onClose = () => document.removeEventListener('keydown', onCalcKey);
    render(false);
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
     7. PHOTOS GALLERY (With Local Image Drag-and-Drop & Multi-File Import)
     ------------------------------------------------------------------------ */
  function mountPhotos(win, params = {}) {
    let previewPath = params.openPath || null;

    function importLocalFiles(fileList) {
      const files = Array.from(fileList || []).filter(f => f.type.startsWith('image/') || /\.(png|jpe?g|webp|gif|svg)$/i.test(f.name));
      if (!files.length) {
        global.AuraOS.toast('Photos', 'No supported image files found.');
        return;
      }
      let imported = 0;
      files.forEach(file => {
        const reader = new FileReader();
        reader.onload = () => {
          let name = file.name || `Photo_${Date.now()}.png`;
          let counter = 1;
          const dot = name.lastIndexOf('.');
          const stem = dot > 0 ? name.slice(0, dot) : name;
          const ext = dot > 0 ? name.slice(dot) : '.png';
          while (VFS.getNode('/Pictures/' + name)) {
            name = `${stem} (${counter++})${ext}`;
          }
          VFS.writeFile('/Pictures', name, '[Imported Local Image]', { imageUrl: reader.result });
          imported++;
          if (imported === files.length) {
            global.AuraOS.toast('Photos Imported', `Added ${imported} image${imported > 1 ? 's' : ''} to /Pictures!`);
          }
        };
        reader.readAsDataURL(file);
      });
    }

    function render() {
      const pics = VFS.listDir('/Pictures').filter(i => i.type === 'file' && i.imageUrl);
      const selected = previewPath ? pics.find(p => p.path === previewPath) : null;

      win.body.innerHTML = `<div class="photos-shell" id="ph-shell"></div>`;
      const shell = win.body.querySelector('#ph-shell');

      if (selected) {
        shell.innerHTML = `
          <div class="exp-toolbar" style="justify-content:space-between;">
            <button class="tool-btn" id="ph-back">← All Photos</button>
            <strong>${escHtml(selected.name)}</strong>
            <div style="display:flex;gap:6px;">
              <button class="tool-btn primary" id="ph-set-wp">Set as Wallpaper</button>
              <button class="tool-btn" id="ph-del">Delete</button>
            </div>
          </div>
          <div style="flex:1;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(10,13,20,0.82);overflow:hidden;">
            <img src="${selected.imageUrl}" alt="${escHtml(selected.name)}" style="max-width:100%;max-height:100%;border-radius:10px;box-shadow:0 16px 40px rgba(0,0,0,0.5);" />
          </div>
          <div id="ph-drop-overlay" class="photos-drop-overlay hidden">
            <span style="font-size:34px;">🖼️</span>
            <strong>Drop images here to import to /Pictures</strong>
            <small>Supports PNG, JPG, WebP, GIF, and SVG</small>
          </div>
        `;
        shell.querySelector('#ph-back').addEventListener('click', () => { previewPath = null; render(); });
        shell.querySelector('#ph-set-wp').addEventListener('click', () => {
          global.AuraOS.setCustomWallpaper(selected.imageUrl);
          global.AuraOS.toast('Wallpaper Updated', `Applied "${selected.name}" to your desktop.`);
        });
        shell.querySelector('#ph-del').addEventListener('click', () => {
          VFS.deleteItem(selected.path);
          previewPath = null;
        });
      } else {
        shell.innerHTML = `
          <div class="exp-toolbar" style="justify-content:space-between;">
            <strong>Pictures Library (${pics.length})</strong>
            <div style="display:flex;gap:6px;">
              <label class="tool-btn primary" style="cursor:pointer;">
                + Import Photos
                <input id="ph-import-input" type="file" accept="image/*" multiple style="display:none;" />
              </label>
              <button class="tool-btn" id="ph-open-studio">Design Studio</button>
            </div>
          </div>
          <div class="photos-grid">
            ${pics.map(p => `
              <div class="photo-card" data-p="${escHtml(p.path)}">
                <img class="photo-thumb" src="${p.imageUrl}" alt="${escHtml(p.name)}" />
                <div class="photo-meta">${escHtml(p.name)}</div>
              </div>
            `).join('')}
          </div>
          <div class="exp-statusbar">
            <span>Tip: Drag &amp; drop local images from your computer anywhere into this window</span>
            <span>/Pictures</span>
          </div>
          <div id="ph-drop-overlay" class="photos-drop-overlay hidden">
            <span style="font-size:34px;">🖼️</span>
            <strong>Drop images here to import to /Pictures</strong>
            <small>Supports PNG, JPG, WebP, GIF, and SVG</small>
          </div>
        `;
        shell.querySelector('#ph-open-studio').addEventListener('click', () => global.AuraOS.launchApp('studio'));
        shell.querySelector('#ph-import-input').addEventListener('change', e => {
          importLocalFiles(e.target.files);
          e.target.value = '';
        });
        shell.querySelectorAll('.photo-card').forEach(c => {
          c.addEventListener('click', () => { previewPath = c.dataset.p; render(); });
        });
      }

      // Bind local file Drag-and-Drop on the entire Photos shell
      const dropOv = shell.querySelector('#ph-drop-overlay');
      let dragDepth = 0;
      shell.addEventListener('dragenter', e => {
        e.preventDefault();
        dragDepth++;
        dropOv.classList.remove('hidden');
      });
      shell.addEventListener('dragover', e => {
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
      });
      shell.addEventListener('dragleave', () => {
        dragDepth = Math.max(0, dragDepth - 1);
        if (dragDepth === 0) dropOv.classList.add('hidden');
      });
      shell.addEventListener('drop', e => {
        e.preventDefault();
        e.stopPropagation();
        dragDepth = 0;
        dropOv.classList.add('hidden');
        if (e.dataTransfer?.files?.length) {
          importLocalFiles(e.dataTransfer.files);
        }
      });
    }

    const unsub = VFS.subscribe(render);
    win.onClose = unsub;
    render();
  }

  /* ------------------------------------------------------------------------
     8. AURA BROWSER (Redesigned per Sketch: Floating URL Pill ↔ Vertical Tab Drawer)
     ------------------------------------------------------------------------ */
  function mountBrowser(win) {
    let tabCounter = 1;
    function makeTab(url = 'aura://home') {
      return {
        id: 'ab-' + (tabCounter++),
        url,
        title: titleForUrl(url),
        icon: iconForUrl(url)
      };
    }

    function titleForUrl(u) {
      if (u === 'aura://home') return 'Aura Surf Home';
      if (u === 'aura://design') return 'AuraOS Design System';
      try { return new URL(u).hostname.replace(/^www\./, ''); }
      catch { return u.slice(0, 26); }
    }

    function iconForUrl(u) {
      if (u === 'aura://home') return '🌐';
      if (u === 'aura://design') return '🎨';
      if (u.includes('wikipedia')) return '📖';
      if (u.includes('openstreetmap')) return '🗺️';
      return '🔗';
    }

    const tabs = [makeTab('aura://home')];
    let activeId = tabs[0].id;
    let expanded = false;

    const currentTab = () => tabs.find(t => t.id === activeId) || tabs[0];

    win.body.innerHTML = `
      <div class="ab-shell">
        <div id="ab-nav" class="ab-floating-nav">
          <div class="ab-url-row">
            <input id="ab-url" class="ab-url-input" type="text" placeholder="URL (e.g. aura://home or https://...)" autocomplete="off" />
            <button id="ab-expand-btn" class="ab-arrow-btn" title="Expand Tabs Drawer">↓</button>
          </div>
          <div id="ab-drawer-body" class="ab-drawer-body hidden">
            <div id="ab-tabs-list" class="ab-tabs-list"></div>
            <div class="ab-drawer-footer">
              <button id="ab-new-tab" class="tool-btn primary">+ New Tab</button>
              <button id="ab-collapse-btn" class="ab-arrow-btn" title="Collapse to URL Bar">↑</button>
            </div>
          </div>
        </div>
        <div id="ab-viewport" class="ab-viewport"></div>
      </div>
    `;

    const navEl = win.body.querySelector('#ab-nav');
    const urlInput = win.body.querySelector('#ab-url');
    const expandBtn = win.body.querySelector('#ab-expand-btn');
    const collapseBtn = win.body.querySelector('#ab-collapse-btn');
    const drawerBody = win.body.querySelector('#ab-drawer-body');
    const tabsList = win.body.querySelector('#ab-tabs-list');
    const newTabBtn = win.body.querySelector('#ab-new-tab');
    const viewport = win.body.querySelector('#ab-viewport');

    function setExpanded(val) {
      expanded = val;
      navEl.classList.toggle('expanded', expanded);
      drawerBody.classList.toggle('hidden', !expanded);
      expandBtn.classList.toggle('hidden', expanded);
    }

    function renderTabs() {
      tabsList.innerHTML = tabs.map(t => `
        <div class="ab-tab-row ${t.id === activeId ? 'active' : ''}" data-ab-tab="${t.id}">
          <span class="ab-tab-icon">${t.icon}</span>
          <span class="ab-tab-title">${escHtml(t.title)}</span>
          <button class="ab-tab-close" data-ab-close="${t.id}" title="Close Tab">✕</button>
        </div>
      `).join('');

      tabsList.querySelectorAll('[data-ab-tab]').forEach(row => {
        row.addEventListener('click', e => {
          if (e.target.closest('.ab-tab-close')) return;
          activeId = row.dataset.abTab;
          renderAll();
        });
      });
      tabsList.querySelectorAll('[data-ab-close]').forEach(btn => {
        btn.addEventListener('click', e => {
          e.stopPropagation();
          const cid = btn.dataset.abClose;
          if (tabs.length === 1) {
            tabs[0].url = 'aura://home';
            tabs[0].title = titleForUrl('aura://home');
            tabs[0].icon = iconForUrl('aura://home');
          } else {
            const idx = tabs.findIndex(t => t.id === cid);
            if (idx >= 0) {
              tabs.splice(idx, 1);
              if (activeId === cid) activeId = tabs[Math.max(0, idx - 1)].id;
            }
          }
          renderAll();
        });
      });
    }

    function navigate(rawUrl) {
      const tab = currentTab();
      let u = (rawUrl || '').trim() || 'aura://home';
      if (!u.startsWith('aura://') && !/^https?:\/\//i.test(u)) {
        u = 'https://' + u;
      }
      tab.url = u;
      tab.title = titleForUrl(u);
      tab.icon = iconForUrl(u);
      renderAll();
    }

    function renderViewport() {
      const tab = currentTab();
      urlInput.value = tab.url;
      win.setTitle(`Aura Browser — ${tab.title}`);

      if (tab.url === 'aura://home') {
        viewport.innerHTML = `
          <div style="max-width:660px;margin:70px auto 32px;padding:0 24px;">
            <h1 style="margin:0 0 6px;font-size:26px;letter-spacing:-0.02em;">Aura Surf</h1>
            <p style="margin:0 0 22px;color:var(--text-secondary);">Click <strong>↓</strong> on the floating URL bar to open your vertical tab drawer.</p>
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px;">
              <button class="setting-card" data-goto="aura://design" style="text-align:left;cursor:pointer;">
                <strong style="display:block;margin-bottom:4px;">🎨 AuraOS Design System</strong>
                <small style="color:var(--text-muted);">Tokens, Mica glass &amp; hybrid UI guidelines</small>
              </button>
              <button class="setting-card" data-goto="https://en.wikipedia.org/wiki/Desktop_environment" style="text-align:left;cursor:pointer;">
                <strong style="display:block;margin-bottom:4px;">📖 Wikipedia</strong>
                <small style="color:var(--text-muted);">Desktop Environments</small>
              </button>
              <button class="setting-card" data-goto="https://www.openstreetmap.org/export/embed.html?bbox=106.62%2C10.74%2C106.74%2C10.82" style="text-align:left;cursor:pointer;">
                <strong style="display:block;margin-bottom:4px;">🗺️ OpenStreetMap</strong>
                <small style="color:var(--text-muted);">Ho Chi Minh City Live Map</small>
              </button>
            </div>
          </div>
        `;
        viewport.querySelectorAll('[data-goto]').forEach(b => {
          b.addEventListener('click', () => navigate(b.dataset.goto));
        });
      } else if (tab.url === 'aura://design') {
        viewport.innerHTML = `
          <div style="max-width:660px;margin:70px auto 32px;padding:0 24px;line-height:1.6;">
            <button class="subtle-pill-btn" id="ab-back-home" style="margin-bottom:14px;">← Back to Home</button>
            <h2 style="margin:0 0 8px;">AuraOS Hybrid Design Philosophy</h2>
            <p style="color:var(--text-secondary);">AuraOS combines the serene spatial clarity of <strong>macOS</strong> with the multitasking ergonomics of <strong>Windows 11</strong>.</p>
            <div class="setting-card">
              <strong>1. Minimalist Floating Chrome</strong>
              <p style="margin:6px 0 0;color:var(--text-secondary);font-size:12.5px;">Aura Browser keeps the viewport clean with a collapsible floating URL pill and vertical glass tab drawer.</p>
            </div>
            <div class="setting-card">
              <strong>2. Adaptive Window Chrome</strong>
              <p style="margin:6px 0 0;color:var(--text-secondary);font-size:12.5px;">Enjoy macOS traffic lights paired with Windows 11 Snap Layouts &amp; Depth-of-Field background window blur.</p>
            </div>
          </div>
        `;
        viewport.querySelector('#ab-back-home').addEventListener('click', () => navigate('aura://home'));
      } else {
        viewport.innerHTML = `<iframe class="browser-iframe" src="${escHtml(tab.url)}" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>`;
      }
    }

    function renderAll() {
      renderTabs();
      renderViewport();
    }

    expandBtn.addEventListener('click', () => setExpanded(true));
    collapseBtn.addEventListener('click', () => setExpanded(false));
    newTabBtn.addEventListener('click', () => {
      const nt = makeTab('aura://home');
      tabs.push(nt);
      activeId = nt.id;
      renderAll();
      urlInput.focus();
      urlInput.select();
    });
    urlInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') navigate(urlInput.value);
    });

    setExpanded(false);
    renderAll();
  }

  /* ------------------------------------------------------------------------
     9. SETTINGS (Expanded v2.0: Appearance, Wallpaper, Desktop/Dock, Windows/GPU, Security, Date/Time, Storage, About)
     ------------------------------------------------------------------------ */
  function mountSettings(win) {
    let section = 'appearance';

    win.body.innerHTML = `
      <div class="app-split">
        <aside class="app-sidebar" style="width:204px;">
          <div class="sidebar-group-title">SYSTEM SETTINGS</div>
          <button class="sidebar-btn active" data-sec="appearance">🎨 Appearance</button>
          <button class="sidebar-btn" data-sec="wallpaper">🖼️ Wallpaper</button>
          <button class="sidebar-btn" data-sec="desktop">🖥️ Desktop &amp; Dock</button>
          <button class="sidebar-btn" data-sec="windows">⚡ Windows &amp; GPU</button>
          <button class="sidebar-btn" data-sec="security">🔐 Security &amp; Boot</button>
          <button class="sidebar-btn" data-sec="datetime">🕒 Date &amp; Time</button>
          <button class="sidebar-btn" data-sec="storage">💾 Storage &amp; Backup</button>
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
      } else if (section === 'desktop') {
        pane.innerHTML = `
          <h2>Desktop &amp; Dock</h2>
          <div class="setting-card">
            <div class="setting-row">
              <div>
                <strong>Desktop Clock Widget</strong>
                <small>Show or hide the floating clock &amp; quick status widget on Desktop</small>
              </div>
              <div class="segmented" id="set-wvis">
                <button data-val="show" class="${cfg.widgetVisible !== false ? 'active' : ''}">Show</button>
                <button data-val="hide" class="${cfg.widgetVisible === false ? 'active' : ''}">Hide</button>
              </div>
            </div>
          </div>
          <div class="setting-card">
            <div class="setting-row">
              <div>
                <strong>Lock Clock Widget Position</strong>
                <small>Prevent accidentally dragging the Desktop widget</small>
              </div>
              <div class="segmented" id="set-wpin">
                <button data-val="pin" class="${cfg.widgetPinned ? 'active' : ''}">Pinned</button>
                <button data-val="free" class="${!cfg.widgetPinned ? 'active' : ''}">Movable</button>
              </div>
            </div>
          </div>
          <div class="setting-card">
            <div class="setting-row">
              <div>
                <strong>Auto-Arrange Desktop Icons</strong>
                <small>Snap all Desktop icons back into clean vertical columns</small>
              </div>
              <button class="tool-btn" id="set-arrange">Auto-Arrange</button>
            </div>
          </div>
          <div class="setting-card">
            <div class="setting-row">
              <div>
                <strong>Reset Dock Layout</strong>
                <small>Restore default pinned apps order and clear custom group separators</small>
              </div>
              <button class="tool-btn" id="set-reset-dock">Reset Dock</button>
            </div>
          </div>
        `;
        pane.querySelectorAll('#set-wvis button').forEach(b => {
          b.addEventListener('click', () => { global.AuraOS.updateSettings({ widgetVisible: b.dataset.val === 'show' }); render(); });
        });
        pane.querySelectorAll('#set-wpin button').forEach(b => {
          b.addEventListener('click', () => { global.AuraOS.updateSettings({ widgetPinned: b.dataset.val === 'pin' }); render(); });
        });
        pane.querySelector('#set-arrange').addEventListener('click', () => global.AuraOS.autoArrangeDesktop());
        pane.querySelector('#set-reset-dock').addEventListener('click', () => global.AuraOS.resetDockDefaults());
      } else if (section === 'windows') {
        pane.innerHTML = `
          <h2>Windows &amp; GPU Performance</h2>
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
            <div class="setting-row">
              <div>
                <strong>GPU Eco Mode</strong>
                <small>Caps blur at 12px and disables backdrop blur on inactive windows to save GPU</small>
              </div>
              <div class="segmented" id="set-gpu-eco">
                <button data-val="on" class="${cfg.gpuEco === 'on' ? 'active' : ''}">On</button>
                <button data-val="off" class="${cfg.gpuEco !== 'on' ? 'active' : ''}">Off</button>
              </div>
            </div>
          </div>
          <div class="setting-card">
            <div class="setting-row">
              <div>
                <strong>Reduce Motion / Animations</strong>
                <small>Minimize spring transitions for instant response on low-power devices</small>
              </div>
              <div class="segmented" id="set-motion">
                <button data-val="on" class="${cfg.reduceMotion === 'on' ? 'active' : ''}">On</button>
                <button data-val="off" class="${cfg.reduceMotion !== 'on' ? 'active' : ''}">Off</button>
              </div>
            </div>
          </div>
        `;
        pane.querySelectorAll('#set-ctrl button').forEach(b => {
          b.addEventListener('click', () => { global.AuraOS.setControls(b.dataset.val); render(); });
        });
        pane.querySelectorAll('#set-depth-blur button').forEach(b => {
          b.addEventListener('click', () => { global.AuraOS.setDepthBlur(b.dataset.val); render(); });
        });
        pane.querySelectorAll('#set-gpu-eco button').forEach(b => {
          b.addEventListener('click', () => { global.AuraOS.setGpuEco(b.dataset.val); render(); });
        });
        pane.querySelectorAll('#set-motion button').forEach(b => {
          b.addEventListener('click', () => { global.AuraOS.setReduceMotion(b.dataset.val); render(); });
        });
      } else if (section === 'security') {
        pane.innerHTML = `
          <h2>Security &amp; Boot</h2>
          <div class="setting-card">
            <div class="setting-row">
              <div>
                <strong>Require Login PIN</strong>
                <small>Ask for your PIN after booting or locking AuraOS</small>
              </div>
              <div class="segmented" id="set-reqpin">
                <button data-val="on" class="${cfg.requirePin !== false ? 'active' : ''}">On</button>
                <button data-val="off" class="${cfg.requirePin === false ? 'active' : ''}">Off</button>
              </div>
            </div>
          </div>
          <div class="setting-card">
            <div class="setting-row">
              <div>
                <strong>Change Login PIN</strong>
                <small>Current PIN length: ${(cfg.pin || '1234').length} chars</small>
              </div>
              <div style="display:flex;gap:6px;align-items:center;">
                <input id="set-pin-input" class="setting-inline-input" type="password" maxlength="12" value="${escHtml(cfg.pin || '1234')}" placeholder="New PIN" />
                <button class="tool-btn primary" id="set-pin-save">Save PIN</button>
              </div>
            </div>
          </div>
          <div class="setting-card">
            <div class="setting-row">
              <div>
                <strong>Fast Boot (Skip Boot Picker)</strong>
                <small>Boot directly into AuraOS without pausing on AuraBoot UEFI Manager</small>
              </div>
              <div class="segmented" id="set-fastboot">
                <button data-val="on" class="${cfg.fastBoot ? 'active' : ''}">On</button>
                <button data-val="off" class="${!cfg.fastBoot ? 'active' : ''}">Off</button>
              </div>
            </div>
          </div>
          <div class="setting-card">
            <div class="setting-row">
              <div>
                <strong>UEFI Firmware Setup</strong>
                <small>Restart into AuraBoot UEFI Manager for low-level options</small>
              </div>
              <button class="tool-btn" id="set-open-uefi">Restart to Boot Menu</button>
            </div>
          </div>
        `;
        pane.querySelectorAll('#set-reqpin button').forEach(b => {
          b.addEventListener('click', () => { global.AuraOS.updateSettings({ requirePin: b.dataset.val === 'on' }); render(); });
        });
        pane.querySelector('#set-pin-save').addEventListener('click', () => {
          const val = (pane.querySelector('#set-pin-input').value || '').trim();
          if (!val) { global.AuraOS.toast('Invalid PIN', 'PIN cannot be empty.'); return; }
          global.AuraOS.updateSettings({ pin: val });
          global.AuraOS.toast('Security Updated', 'Your AuraOS Login PIN has been updated.');
          render();
        });
        pane.querySelectorAll('#set-fastboot button').forEach(b => {
          b.addEventListener('click', () => { global.AuraOS.updateSettings({ fastBoot: b.dataset.val === 'on' }); render(); });
        });
        pane.querySelector('#set-open-uefi').addEventListener('click', () => global.AuraOS.openBootMenu());
      } else if (section === 'datetime') {
        pane.innerHTML = `
          <h2>Date &amp; Time</h2>
          <div class="setting-card">
            <div class="setting-row">
              <div>
                <strong>Clock Format</strong>
                <small>Choose 24-hour or 12-hour AM/PM clock across taskbar, widget, and lock screen</small>
              </div>
              <div class="segmented" id="set-24h">
                <button data-val="24" class="${cfg.clock24h !== false ? 'active' : ''}">24-Hour</button>
                <button data-val="12" class="${cfg.clock24h === false ? 'active' : ''}">12-Hour</button>
              </div>
            </div>
          </div>
          <div class="setting-card">
            <div class="setting-row">
              <div>
                <strong>Show Seconds on Taskbar Clock</strong>
                <small>Display live seconds in the bottom-right system tray clock</small>
              </div>
              <div class="segmented" id="set-sec">
                <button data-val="on" class="${cfg.showSeconds ? 'active' : ''}">On</button>
                <button data-val="off" class="${!cfg.showSeconds ? 'active' : ''}">Off</button>
              </div>
            </div>
          </div>
        `;
        pane.querySelectorAll('#set-24h button').forEach(b => {
          b.addEventListener('click', () => { global.AuraOS.updateSettings({ clock24h: b.dataset.val === '24' }); render(); });
        });
        pane.querySelectorAll('#set-sec button').forEach(b => {
          b.addEventListener('click', () => { global.AuraOS.updateSettings({ showSeconds: b.dataset.val === 'on' }); render(); });
        });
      } else if (section === 'storage') {
        const stats = VFS.getStats();
        const pct = Math.min(100, Math.max(2, (stats.bytes / (5 * 1024 * 1024)) * 100));
        pane.innerHTML = `
          <h2>Storage &amp; Backup</h2>
          <div class="setting-card">
            <div class="setting-row">
              <strong>Virtual File System (localStorage)</strong>
              <span style="font-size:12px;color:var(--text-secondary);">${stats.kb} KB / 5,120 KB</span>
            </div>
            <div class="storage-bar-track"><div class="storage-bar-fill" style="width:${pct.toFixed(1)}%;"></div></div>
            <small style="color:var(--text-muted);">${stats.files} files · ${stats.folders} folders · ${stats.trashCount} items in Trash</small>
          </div>
          <div class="setting-card">
            <div class="setting-row">
              <div>
                <strong>Backup &amp; Restore VFS</strong>
                <small>Export all AuraOS files to a JSON file or restore from an existing backup</small>
              </div>
              <div style="display:flex;gap:6px;">
                <button class="tool-btn primary" id="st-exp-json">Export JSON</button>
                <label class="tool-btn" style="cursor:pointer;">
                  Import JSON
                  <input id="st-imp-json" type="file" accept=".json,application/json" style="display:none;" />
                </label>
              </div>
            </div>
          </div>
          <div class="setting-card">
            <div class="setting-row">
              <div>
                <strong>Factory Reset Virtual File System</strong>
                <small>Restore default Desktop, Documents, and Pictures files</small>
              </div>
              <button class="tool-btn" id="reset-vfs">Reset Files</button>
            </div>
          </div>
        `;
        pane.querySelector('#st-exp-json').addEventListener('click', () => {
          global.AuraOS.exportVfsBackup();
          global.AuraOS.toast('Backup Exported', 'Downloaded AuraOS VFS JSON backup.');
        });
        pane.querySelector('#st-imp-json').addEventListener('change', e => {
          const f = e.target.files?.[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = () => {
            const res = VFS.importJSON(reader.result);
            if (res.ok) { global.AuraOS.toast('Backup Restored', 'Successfully imported VFS backup.'); render(); }
            else global.AuraOS.toast('Import Failed', res.error);
          };
          reader.readAsText(f);
        });
        pane.querySelector('#reset-vfs').addEventListener('click', () => {
          VFS.resetFS();
          global.AuraOS.toast('System Reset', 'Default files and folders have been restored.');
          render();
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
              <strong style="font-size:16px;display:block;">AuraOS 2.0 Hybrid Edition</strong>
              <small style="color:var(--text-secondary);">macOS Clarity × Windows 11 Productivity — 15 Apps · Pure HTML5/CSS/JS</small>
            </div>
          </div>
          <div class="setting-card">
            <strong>Keyboard Shortcuts</strong>
            <ul style="margin:8px 0 0;padding-left:18px;color:var(--text-secondary);line-height:1.7;">
              <li><code>Ctrl + K</code> — Spotlight Search &amp; Quick Math</li>
              <li><code>Alt + S</code> — Windows 11 Start Menu</li>
              <li><code>F2</code> — Rename selected item in Explorer</li>
              <li>Right-click <strong>Start</strong> — Power User menu (<code>Win + X</code>)</li>
            </ul>
          </div>
        `;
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
     15. ARCADE HUB (Game Selector + Animated/Responsive 2048, Snake, Minesweeper, Tetris, Tic-Tac-Toe)
     ------------------------------------------------------------------------ */
  function mountArcade(win) {
    const BEST_KEY = 'auraos_arcade_best_v1';
    let bests = {};
    try { bests = JSON.parse(localStorage.getItem(BEST_KEY) || '{}'); } catch { bests = {}; }
    function saveBest(gameId, score) {
      if (score > (bests[gameId] || 0)) {
        bests[gameId] = score;
        try { localStorage.setItem(BEST_KEY, JSON.stringify(bests)); } catch (_) {}
      }
    }

    let activeGame = null;
    let activeTimer = null;
    let activeKeyHandler = null;

    const GAMES = [
      { id: '2048', name: '2048', desc: 'Slide & merge tiles with smooth 4-way animation. Maximizes cleanly!', icon: '🔢', grad: 'linear-gradient(145deg,#f59e0b,#ea580c)' },
      { id: 'snake', name: 'Neon Snake', desc: 'Classic endless neon snake with wrap-around edges.', icon: '🐍', grad: 'linear-gradient(145deg,#06b6d4,#2563eb)' },
      { id: 'minesweeper', name: 'Minesweeper', desc: '9×9 minefield — left-click reveal, right-click to plant flags.', icon: '💣', grad: 'linear-gradient(145deg,#f43f5e,#be123c)' },
      { id: 'tetris', name: 'Neon Tetris', desc: 'Rotate & stack Tetrominoes with Space hard-drop.', icon: '🧱', grad: 'linear-gradient(145deg,#8b5cf6,#4f46e5)' },
      { id: 'ttt', name: 'Tic-Tac-Toe AI', desc: 'Quick 3×3 neon match against a smart Aura AI opponent.', icon: '⭕', grad: 'linear-gradient(145deg,#10b981,#047857)' }
    ];

    win.body.innerHTML = `
      <div class="arc-topbar" id="arc-topbar">
        <strong style="font-size:13px;">🎮 AuraOS Arcade Library</strong>
        <span id="arc-score" style="font-size:12px;font-weight:600;color:var(--text-secondary);">5 Games Available</span>
      </div>
      <div class="arcade-body" id="arc-body"></div>
    `;

    const topbar = win.body.querySelector('#arc-topbar');
    const body = win.body.querySelector('#arc-body');

    function cleanupGame() {
      if (activeTimer) { clearInterval(activeTimer); activeTimer = null; }
      if (activeKeyHandler) { document.removeEventListener('keydown', activeKeyHandler); activeKeyHandler = null; }
    }

    function setHeader(gameTitle, scoreText, onRestart) {
      topbar.innerHTML = `
        <div style="display:flex;align-items:center;gap:8px;">
          <button class="tool-btn" id="arc-back">← Games</button>
          <strong style="font-size:13px;">${escHtml(gameTitle)}</strong>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          <span id="arc-score" style="font-size:12px;font-weight:600;color:var(--text-secondary);font-variant-numeric:tabular-nums;">${escHtml(scoreText)}</span>
          ${onRestart ? `<button class="tool-btn primary" id="arc-restart">Restart</button>` : ''}
        </div>
      `;
      topbar.querySelector('#arc-back').addEventListener('click', showLauncher);
      if (onRestart) topbar.querySelector('#arc-restart').addEventListener('click', onRestart);
    }

    function setScoreText(txt) {
      const el = topbar.querySelector('#arc-score');
      if (el) el.textContent = txt;
    }

    function showLauncher() {
      cleanupGame();
      activeGame = null;
      win.setTitle('Arcade — Select a Game');
      topbar.innerHTML = `
        <strong style="font-size:13px;">🎮 AuraOS Arcade Library</strong>
        <span style="font-size:12px;color:var(--text-muted);">Choose a game to play</span>
      `;
      body.style.justifyContent = 'flex-start';
      body.innerHTML = `
        <div class="arc-launcher">
          <div class="arc-launcher-grid">
            ${GAMES.map(g => `
              <button class="arc-game-card" data-pick="${g.id}">
                <div class="arc-game-icon" style="background:${g.grad};">${g.icon}</div>
                <div>
                  <strong>${g.name}</strong>
                  <small>${g.desc}</small>
                </div>
                <div class="arc-game-foot">
                  <span>Best: ${bests[g.id] || 0}</span>
                  <span style="color:var(--accent);font-weight:600;">Play →</span>
                </div>
              </button>
            `).join('')}
          </div>
        </div>
      `;
      body.querySelectorAll('[data-pick]').forEach(btn => {
        btn.addEventListener('click', () => launchGame(btn.dataset.pick));
      });
    }

    function launchGame(id) {
      cleanupGame();
      activeGame = id;
      body.style.justifyContent = 'center';
      if (id === '2048') start2048();
      else if (id === 'snake') startSnake();
      else if (id === 'minesweeper') startMinesweeper();
      else if (id === 'tetris') startTetris();
      else if (id === 'ttt') startTicTacToe();
    }

    /* ---- GAME 1: 2048 (4-Way Slide Animation + Full Responsive Scale) ---- */
    function start2048() {
      win.setTitle('Arcade — 2048');
      const tileColors = {
        2: '#334155', 4: '#475569', 8: '#0284c7', 16: '#2563eb', 32: '#4f46e5',
        64: '#7c3aed', 128: '#059669', 256: '#d97706', 512: '#ea580c', 1024: '#e11d48', 2048: '#f59e0b'
      };
      let nextTid = 1;
      let tiles = []; // { id, val, r, c, isNew, isMerged }
      let score = 0;

      setHeader('2048', `Score: 0 · Best: ${bests['2048'] || 0}`, start2048);
      body.innerHTML = `
        <div class="g2048-stage">
          <div class="g2048-board" id="g2048-board">
            <div class="g2048-bg-grid">${Array.from({ length: 16 }, () => '<div class="g2048-slot"></div>').join('')}</div>
            <div class="g2048-tiles-layer" id="g2048-layer"></div>
          </div>
        </div>
        <small style="color:var(--text-muted);flex-shrink:0;">Use Arrow Keys, WASD, or swipe on the board · Maximize window to scale board</small>
      `;

      const boardEl = body.querySelector('#g2048-board');
      const layerEl = body.querySelector('#g2048-layer');

      function spawnTile() {
        const occ = new Set(tiles.map(t => `${t.r},${t.c}`));
        const empty = [];
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (!occ.has(`${r},${c}`)) empty.push({ r, c });
        if (!empty.length) return;
        const cell = empty[Math.floor(Math.random() * empty.length)];
        tiles.push({ id: nextTid++, val: Math.random() < 0.9 ? 2 : 4, r: cell.r, c: cell.c, isNew: true, isMerged: false });
      }

      function syncDOM() {
        saveBest('2048', score);
        setScoreText(`Score: ${score} · Best: ${bests['2048'] || 0}`);
        const liveIds = new Set(tiles.map(t => String(t.id)));
        Array.from(layerEl.children).forEach(el => {
          if (!liveIds.has(el.dataset.tid)) el.remove();
        });
        tiles.forEach(t => {
          let el = layerEl.querySelector(`[data-tid="${t.id}"]`);
          if (!el) {
            el = document.createElement('div');
            el.className = 'g2048-tile';
            el.dataset.tid = String(t.id);
            el.innerHTML = `<div class="g2048-tile-inner"></div>`;
            layerEl.appendChild(el);
          }
          el.style.setProperty('--r', String(t.r));
          el.style.setProperty('--c', String(t.c));
          el.classList.toggle('is-new', Boolean(t.isNew));
          el.classList.toggle('is-merged', Boolean(t.isMerged));
          const inner = el.firstElementChild;
          inner.textContent = String(t.val);
          inner.style.background = tileColors[t.val] || '#f43f5e';
        });
      }

      function move(dir) {
        const dr = dir === 'up' ? -1 : dir === 'down' ? 1 : 0;
        const dc = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
        const grid = Array.from({ length: 4 }, () => Array(4).fill(null));
        tiles.forEach(t => { t.isNew = false; t.isMerged = false; grid[t.r][t.c] = t; });

        const rows = dir === 'down' ? [3, 2, 1, 0] : [0, 1, 2, 3];
        const cols = dir === 'right' ? [3, 2, 1, 0] : [0, 1, 2, 3];
        let moved = false;
        const toRemove = new Set();

        for (const r of rows) {
          for (const c of cols) {
            const tile = grid[r][c];
            if (!tile) continue;
            let nr = r, nc = c;
            while (true) {
              const tr = nr + dr, tc = nc + dc;
              if (tr < 0 || tr > 3 || tc < 0 || tc > 3) break;
              const next = grid[tr][tc];
              if (!next) {
                grid[nr][nc] = null;
                nr = tr; nc = tc;
                grid[nr][nc] = tile;
                moved = true;
              } else if (next.val === tile.val && !next.isMerged && !tile.isMerged) {
                grid[nr][nc] = null;
                tile.r = tr; tile.c = tc;
                next.val *= 2;
                next.isMerged = true;
                score += next.val;
                toRemove.add(tile.id);
                moved = true;
                break;
              } else {
                break;
              }
            }
            if (!toRemove.has(tile.id)) { tile.r = nr; tile.c = nc; }
          }
        }

        if (!moved) return;
        syncDOM(); // First animate sliding tiles to their target cells
        setTimeout(() => {
          tiles = tiles.filter(t => !toRemove.has(t.id));
          spawnTile();
          syncDOM();
        }, 125);
      }

      // Pointer swipe support on the 2048 board
      let sx = 0, sy = 0, swiping = false;
      boardEl.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; swiping = true; });
      boardEl.addEventListener('pointerup', e => {
        if (!swiping) return;
        swiping = false;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
        if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left');
        else move(dy > 0 ? 'down' : 'up');
      });

      activeKeyHandler = e => {
        if (WM.getActiveWindow()?.id !== win.id) return;
        const k = e.key.toLowerCase();
        if (k === 'arrowleft' || k === 'a') { e.preventDefault(); move('left'); }
        else if (k === 'arrowright' || k === 'd') { e.preventDefault(); move('right'); }
        else if (k === 'arrowup' || k === 'w') { e.preventDefault(); move('up'); }
        else if (k === 'arrowdown' || k === 's') { e.preventDefault(); move('down'); }
      };
      document.addEventListener('keydown', activeKeyHandler);

      spawnTile(); spawnTile();
      syncDOM();
    }

    /* ---- GAME 2: NEON SNAKE ---- */
    function startSnake() {
      win.setTitle('Arcade — Neon Snake');
      let snake = [{ x: 8, y: 8 }, { x: 7, y: 8 }, { x: 6, y: 8 }];
      let dir = { x: 1, y: 0 }, nextDir = { x: 1, y: 0 };
      let food = { x: 14, y: 10 }, score = 0;

      setHeader('Neon Snake', `Score: 0 · Best: ${bests.snake || 0}`, startSnake);
      body.innerHTML = `
        <canvas id="snk-cv" class="snake-canvas" width="320" height="320"></canvas>
        <small style="color:var(--text-muted);">Use Arrow Keys or WASD</small>
      `;
      const ctx = body.querySelector('#snk-cv').getContext('2d');

      activeKeyHandler = e => {
        if (WM.getActiveWindow()?.id !== win.id) return;
        const k = e.key.toLowerCase();
        if ((k === 'arrowleft' || k === 'a') && dir.x !== 1) { e.preventDefault(); nextDir = { x: -1, y: 0 }; }
        else if ((k === 'arrowright' || k === 'd') && dir.x !== -1) { e.preventDefault(); nextDir = { x: 1, y: 0 }; }
        else if ((k === 'arrowup' || k === 'w') && dir.y !== 1) { e.preventDefault(); nextDir = { x: 0, y: -1 }; }
        else if ((k === 'arrowdown' || k === 's') && dir.y !== -1) { e.preventDefault(); nextDir = { x: 0, y: 1 }; }
      };
      document.addEventListener('keydown', activeKeyHandler);

      activeTimer = setInterval(() => {
        dir = nextDir;
        const head = { x: (snake[0].x + dir.x + 20) % 20, y: (snake[0].y + dir.y + 20) % 20 };
        if (snake.some(s => s.x === head.x && s.y === head.y)) {
          clearInterval(activeTimer); activeTimer = null;
          global.AuraOS.toast('Neon Snake', `Game Over! Score: ${score}`);
          return;
        }
        snake.unshift(head);
        if (head.x === food.x && head.y === food.y) {
          score += 10;
          saveBest('snake', score);
          setScoreText(`Score: ${score} · Best: ${bests.snake || 0}`);
          food = { x: Math.floor(Math.random() * 20), y: Math.floor(Math.random() * 20) };
        } else {
          snake.pop();
        }
        ctx.fillStyle = '#090d18';
        ctx.fillRect(0, 0, 320, 320);
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath(); ctx.arc(food.x * 16 + 8, food.y * 16 + 8, 6, 0, Math.PI * 2); ctx.fill();
        snake.forEach((s, i) => {
          ctx.fillStyle = i === 0 ? '#38bdf8' : '#2563eb';
          ctx.fillRect(s.x * 16 + 1, s.y * 16 + 1, 14, 14);
        });
      }, 115);
    }

    /* ---- GAME 3: MINESWEEPER (Dò mìn 9×9) ---- */
    function startMinesweeper() {
      win.setTitle('Arcade — Minesweeper');
      const N = 9, MINES = 10;
      const cells = Array.from({ length: N * N }, () => ({ mine: false, open: false, flag: false, count: 0 }));
      let placed = 0, over = false, revealedSafe = 0;
      while (placed < MINES) {
        const i = Math.floor(Math.random() * cells.length);
        if (!cells[i].mine) { cells[i].mine = true; placed++; }
      }
      const neighbors = idx => {
        const r = Math.floor(idx / N), c = idx % N, out = [];
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
          if (!dr && !dc) continue;
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < N && nc >= 0 && nc < N) out.push(nr * N + nc);
        }
        return out;
      };
      cells.forEach((cell, i) => { cell.count = neighbors(i).filter(ni => cells[ni].mine).length; });
      const numColors = ['', '#60a5fa', '#34d399', '#fb7185', '#a78bfa', '#f59e0b', '#2dd4bf', '#e2e8f0', '#94a3b8'];

      function reveal(idx) {
        const cell = cells[idx];
        if (over || cell.open || cell.flag) return;
        cell.open = true;
        if (cell.mine) {
          over = true;
          cells.forEach(c => { if (c.mine) c.open = true; });
          global.AuraOS.toast('Minesweeper', 'Boom! Hit a mine — try again.');
          return;
        }
        revealedSafe++;
        if (cell.count === 0) neighbors(idx).forEach(ni => { if (!cells[ni].open) reveal(ni); });
        if (revealedSafe === N * N - MINES) {
          over = true;
          saveBest('minesweeper', (bests.minesweeper || 0) + 1);
          global.AuraOS.toast('Minesweeper', 'Victory! You cleared the minefield!');
        }
      }

      function render() {
        const flags = cells.filter(c => c.flag).length;
        setScoreText(`Mines: ${MINES - flags} · Wins: ${bests.minesweeper || 0}`);
        body.innerHTML = `
          <div class="ms-grid" id="ms-grid">
            ${cells.map((c, i) => `
              <button class="ms-cell ${c.open ? 'open' : ''} ${c.open && c.mine ? 'mine' : ''}" data-ms="${i}" style="${c.open && c.count ? `color:${numColors[c.count]};` : ''}">
                ${c.open ? (c.mine ? '💣' : (c.count || '')) : (c.flag ? '🚩' : '')}
              </button>
            `).join('')}
          </div>
          <small style="color:var(--text-muted);">Left-click to reveal · Right-click to flag 🚩</small>
        `;
        body.querySelectorAll('[data-ms]').forEach(btn => {
          const i = Number(btn.dataset.ms);
          btn.addEventListener('click', () => { reveal(i); render(); });
          btn.addEventListener('contextmenu', e => {
            e.preventDefault(); e.stopPropagation();
            if (!over && !cells[i].open) { cells[i].flag = !cells[i].flag; render(); }
          });
        });
      }
      setHeader('Minesweeper', `Mines: ${MINES}`, startMinesweeper);
      render();
    }

    /* ---- GAME 4: NEON TETRIS ---- */
    function startTetris() {
      win.setTitle('Arcade — Neon Tetris');
      const COLS = 10, ROWS = 20, BS = 18;
      const grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
      const SHAPES = [
        { m: [[1,1,1,1]], c: '#38bdf8' },
        { m: [[1,1],[1,1]], c: '#fbbf24' },
        { m: [[0,1,0],[1,1,1]], c: '#a78bfa' },
        { m: [[1,0,0],[1,1,1]], c: '#3b82f6' },
        { m: [[0,0,1],[1,1,1]], c: '#f97316' },
        { m: [[0,1,1],[1,1,0]], c: '#34d399' },
        { m: [[1,1,0],[0,1,1]], c: '#f43f5e' }
      ];
      let score = 0;
      const randPiece = () => {
        const s = SHAPES[Math.floor(Math.random() * SHAPES.length)];
        return { m: s.m.map(r => [...r]), c: s.c, x: 3, y: 0 };
      };
      let piece = randPiece();

      setHeader('Neon Tetris', `Score: 0 · Best: ${bests.tetris || 0}`, startTetris);
      body.innerHTML = `
        <canvas id="tet-cv" class="snake-canvas" width="${COLS * BS}" height="${ROWS * BS}"></canvas>
        <small style="color:var(--text-muted);">← / → Move · ↑ Rotate · ↓ Drop · Space Hard Drop</small>
      `;
      const ctx = body.querySelector('#tet-cv').getContext('2d');

      function collides(m, ox, oy) {
        for (let r = 0; r < m.length; r++) for (let c = 0; c < m[r].length; c++) {
          if (!m[r][c]) continue;
          const x = ox + c, y = oy + r;
          if (x < 0 || x >= COLS || y >= ROWS || (y >= 0 && grid[y][x])) return true;
        }
        return false;
      }

      function merge() {
        piece.m.forEach((row, r) => row.forEach((v, c) => {
          if (v && piece.y + r >= 0) grid[piece.y + r][piece.x + c] = piece.c;
        }));
        let cleared = 0;
        for (let r = ROWS - 1; r >= 0; r--) {
          if (grid[r].every(Boolean)) {
            grid.splice(r, 1);
            grid.unshift(Array(COLS).fill(null));
            cleared++; r++;
          }
        }
        if (cleared) {
          score += [0, 100, 300, 500, 800][cleared] || 800;
          saveBest('tetris', score);
          setScoreText(`Score: ${score} · Best: ${bests.tetris || 0}`);
        }
        piece = randPiece();
        if (collides(piece.m, piece.x, piece.y)) {
          clearInterval(activeTimer); activeTimer = null;
          global.AuraOS.toast('Neon Tetris', `Game Over! Score: ${score}`);
        }
      }

      function draw() {
        ctx.fillStyle = '#090d18';
        ctx.fillRect(0, 0, COLS * BS, ROWS * BS);
        grid.forEach((row, r) => row.forEach((col, c) => {
          if (col) { ctx.fillStyle = col; ctx.fillRect(c * BS + 1, r * BS + 1, BS - 2, BS - 2); }
        }));
        piece.m.forEach((row, r) => row.forEach((v, c) => {
          if (v) { ctx.fillStyle = piece.c; ctx.fillRect((piece.x + c) * BS + 1, (piece.y + r) * BS + 1, BS - 2, BS - 2); }
        }));
      }

      activeKeyHandler = e => {
        if (WM.getActiveWindow()?.id !== win.id || !activeTimer) return;
        const k = e.key.toLowerCase();
        if (k === 'arrowleft' || k === 'a') { e.preventDefault(); if (!collides(piece.m, piece.x - 1, piece.y)) piece.x--; }
        else if (k === 'arrowright' || k === 'd') { e.preventDefault(); if (!collides(piece.m, piece.x + 1, piece.y)) piece.x++; }
        else if (k === 'arrowdown' || k === 's') { e.preventDefault(); if (!collides(piece.m, piece.x, piece.y + 1)) piece.y++; }
        else if (k === 'arrowup' || k === 'w') {
          e.preventDefault();
          const rot = piece.m[0].map((_, i) => piece.m.map(row => row[i]).reverse());
          if (!collides(rot, piece.x, piece.y)) piece.m = rot;
        } else if (k === ' ') {
          e.preventDefault();
          while (!collides(piece.m, piece.x, piece.y + 1)) piece.y++;
          merge();
        }
        draw();
      };
      document.addEventListener('keydown', activeKeyHandler);

      activeTimer = setInterval(() => {
        if (!collides(piece.m, piece.x, piece.y + 1)) piece.y++;
        else merge();
        draw();
      }, 420);
      draw();
    }

    /* ---- GAME 5: TIC-TAC-TOE AI ---- */
    function startTicTacToe() {
      win.setTitle('Arcade — Tic-Tac-Toe AI');
      let cells = Array(9).fill('');
      let winLine = [];
      let status = 'Your turn (X)';
      const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];

      function checkWin(b) {
        for (const l of LINES) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]]) return { who: b[l[0]], line: l };
        return b.every(Boolean) ? { who: 'draw', line: [] } : null;
      }

      function aiMove() {
        const empty = cells.map((v, i) => v ? -1 : i).filter(i => i >= 0);
        if (!empty.length) return;
        for (const mark of ['O', 'X']) {
          for (const i of empty) {
            cells[i] = mark;
            const w = checkWin(cells);
            cells[i] = '';
            if (w && w.who === mark) { cells[i] = 'O'; return; }
          }
        }
        if (!cells[4]) { cells[4] = 'O'; return; }
        cells[empty[Math.floor(Math.random() * empty.length)]] = 'O';
      }

      function render() {
        setScoreText(`Wins: ${bests.ttt || 0} · ${status}`);
        body.innerHTML = `
          <div class="ttt-grid">
            ${cells.map((v, i) => `
              <button class="ttt-cell ${winLine.includes(i) ? 'win' : ''}" data-ttt="${i}" ${v || winLine.length ? 'disabled' : ''} style="color:${v === 'X' ? '#38bdf8' : '#fb7185'};">${v}</button>
            `).join('')}
          </div>
          <small style="color:var(--text-muted);">${escHtml(status)}</small>
        `;
        body.querySelectorAll('[data-ttt]').forEach(btn => {
          btn.addEventListener('click', () => {
            const i = Number(btn.dataset.ttt);
            if (cells[i] || winLine.length) return;
            cells[i] = 'X';
            let res = checkWin(cells);
            if (!res) {
              aiMove();
              res = checkWin(cells);
            }
            if (res) {
              winLine = res.line;
              if (res.who === 'X') { status = 'You Win!'; saveBest('ttt', (bests.ttt || 0) + 1); }
              else if (res.who === 'O') status = 'Aura AI Wins!';
              else status = 'Draw!';
            }
            render();
          });
        });
      }
      setHeader('Tic-Tac-Toe AI', `Wins: ${bests.ttt || 0}`, startTicTacToe);
      render();
    }

    win.onClose = cleanupGame;
    showLauncher();
  }

  global.AuraApps = {
    APPS,
    fileIconSvg
  };
})(window);
