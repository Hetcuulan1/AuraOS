/* ==========================================================================
   AuraOS Virtual File System (VFS) — Persisted in localStorage
   ========================================================================== */

(function (global) {
  const STORAGE_KEY = 'auraos_vfs_v1';

  function nowISO() {
    return new Date().toISOString();
  }

  function makeInitialTree() {
    return {
      name: '/',
      type: 'folder',
      modified: nowISO(),
      children: {
        Desktop: {
          name: 'Desktop',
          type: 'folder',
          modified: nowISO(),
          children: {
            'Welcome to AuraOS.md': {
              name: 'Welcome to AuraOS.md',
              type: 'file',
              ext: 'md',
              modified: nowISO(),
              content:
`# Welcome to AuraOS 1.0
A hybrid Design OS blending **macOS** clarity with **Windows 11** productivity.

## Signature Hybrid Features
- **Top Menu Bar + Floating Dock**: macOS precision bar paired with a centered Windows 11 Start Menu & active pill taskbar.
- **Window Snap Layouts**: Hover the snap button or drag any window to the left, right, or top screen edge.
- **Control Mode Switch**: Switch between Hybrid, macOS Traffic Lights, and Windows 11 controls in Settings.
- **Spotlight Search**: Press \`Ctrl + K\` to launch apps, find files, or run quick math (e.g. \`128 * 64\`).
- **Real Virtual File System**: Files you create in Explorer, Notes, Terminal, or Canvas Studio persist locally!

Try opening **Terminal** and typing \`neofetch\` or \`help\`.`
            },
            'Design Spec.txt': {
              name: 'Design Spec.txt',
              type: 'file',
              ext: 'txt',
              modified: nowISO(),
              content:
`AuraOS Design Tokens
--------------------
Surface: Mica + Acrylic Frosted Glass (28px blur)
Typography: Inter + JetBrains Mono
Window Chrome: 14px radius, hairline inner highlight
Modes: Dark & Light with 6 system accent colors`
            }
          }
        },
        Documents: {
          name: 'Documents',
          type: 'folder',
          modified: nowISO(),
          children: {
            'Roadmap 2026.md': {
              name: 'Roadmap 2026.md',
              type: 'file',
              ext: 'md',
              modified: nowISO(),
              content:
`# AuraOS 2026 Product Roadmap
- [x] Hybrid Window Manager + Aero Snap
- [x] Explorer / Finder Dual-Paradigm File Manager
- [x] Spotlight Command Palette & Calculator
- [x] Canvas Design Studio with Export to Pictures
- [x] Zsh × PowerShell Interactive Terminal
- [ ] Cloud Sync Drive Integration`
            },
            'Meeting Notes.txt': {
              name: 'Meeting Notes.txt',
              type: 'file',
              ext: 'txt',
              modified: nowISO(),
              content:
`Design Review — Hybrid OS Concept
- Keep navigation effortless: macOS sidebar Favorites + Windows Breadcrumb bar.
- Dock should feel tactile with subtle lift and active underline pills.
- Support both Light and Dark themes cleanly.`
            },
            Projects: {
              name: 'Projects',
              type: 'folder',
              modified: nowISO(),
              children: {
                'hello.js': {
                  name: 'hello.js',
                  type: 'file',
                  ext: 'js',
                  modified: nowISO(),
                  content:
`// AuraOS Sample Script
function greet(osName) {
  return \`Hello from \${osName} — macOS × Windows Hybrid!\`;
}

console.log(greet('AuraOS'));`
                }
              }
            }
          }
        },
        Downloads: {
          name: 'Downloads',
          type: 'folder',
          modified: nowISO(),
          children: {
            'AuraOS_Release_Notes.txt': {
              name: 'AuraOS_Release_Notes.txt',
              type: 'file',
              ext: 'txt',
              modified: nowISO(),
              content:
`AuraOS Build 26.11
- Added Windows 11 Snap Layouts flyout
- Added macOS Spotlight math evaluator
- Added Canvas Studio export directly to /Pictures`
            }
          }
        },
        Pictures: {
          name: 'Pictures',
          type: 'folder',
          modified: nowISO(),
          children: {
            'Aura Signature.jpg': {
              name: 'Aura Signature.jpg',
              type: 'file',
              ext: 'jpg',
              modified: nowISO(),
              imageUrl: 'assets/wallpaper-aura.jpg',
              content: '[Image Asset]'
            },
            'Cobalt Bloom.svg': {
              name: 'Cobalt Bloom.svg',
              type: 'file',
              ext: 'svg',
              modified: nowISO(),
              imageUrl: 'data:image/svg+xml;utf8,' + encodeURIComponent(
                `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
                  <defs>
                    <radialGradient id="g1" cx="50%" cy="48%" r="55%">
                      <stop offset="0%" stop-color="#60a5fa"/>
                      <stop offset="50%" stop-color="#2563eb" stop-opacity="0.7"/>
                      <stop offset="100%" stop-color="#061025"/>
                    </radialGradient>
                    <radialGradient id="g2" cx="68%" cy="35%" r="40%">
                      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.8"/>
                      <stop offset="100%" stop-color="#061025" stop-opacity="0"/>
                    </radialGradient>
                  </defs>
                  <rect width="800" height="500" fill="#061025"/>
                  <rect width="800" height="500" fill="url(#g1)"/>
                  <circle cx="520" cy="190" r="210" fill="url(#g2)"/>
                  <path d="M120,380 C260,180 510,200 680,120 C560,290 420,350 120,380Z" fill="#93c5fd" opacity="0.28"/>
                </svg>`
              ),
              content: '[Vector Artwork]'
            },
            'Sequoia Dusk.svg': {
              name: 'Sequoia Dusk.svg',
              type: 'file',
              ext: 'svg',
              modified: nowISO(),
              imageUrl: 'data:image/svg+xml;utf8,' + encodeURIComponent(
                `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
                  <defs>
                    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stop-color="#0d1b24"/>
                      <stop offset="50%" stop-color="#173b47"/>
                      <stop offset="100%" stop-color="#3b2630"/>
                    </linearGradient>
                  </defs>
                  <rect width="800" height="500" fill="url(#bg)"/>
                  <circle cx="240" cy="340" r="190" fill="#f59e0b" opacity="0.32"/>
                  <circle cx="600" cy="140" r="180" fill="#14b8a6" opacity="0.34"/>
                  <path d="M0,410 Q220,310 420,370 T800,320 L800,500 L0,500 Z" fill="#09131a" opacity="0.72"/>
                </svg>`
              ),
              content: '[Vector Artwork]'
            },
            'Warm Sand Dune.svg': {
              name: 'Warm Sand Dune.svg',
              type: 'file',
              ext: 'svg',
              modified: nowISO(),
              imageUrl: 'data:image/svg+xml;utf8,' + encodeURIComponent(
                `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
                  <defs>
                    <linearGradient id="sb" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stop-color="#efe3d4"/>
                      <stop offset="55%" stop-color="#d7e6f5"/>
                      <stop offset="100%" stop-color="#f2dfd0"/>
                    </linearGradient>
                  </defs>
                  <rect width="800" height="500" fill="url(#sb)"/>
                  <path d="M0,340 C240,240 460,420 800,280 L800,500 L0,500 Z" fill="#e6c3a5" opacity="0.65"/>
                  <path d="M0,410 C280,320 520,450 800,360 L800,500 L0,500 Z" fill="#cfa27e" opacity="0.45"/>
                </svg>`
              ),
              content: '[Vector Artwork]'
            }
          }
        },
        Trash: {
          name: 'Trash',
          type: 'folder',
          modified: nowISO(),
          children: {}
        }
      }
    };
  }

  let root = null;
  const listeners = new Set();

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        root = JSON.parse(raw);
        return;
      }
    } catch (e) {
      console.warn('VFS load fallback:', e);
    }
    root = makeInitialTree();
    save();
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(root));
    } catch (e) {
      console.warn('VFS save failed (quota?):', e);
    }
    listeners.forEach(fn => {
      try { fn(); } catch (_) {}
    });
  }

  function normalizePath(path) {
    if (!path || path === '/') return '/';
    const parts = path.replace(/\\/g, '/').split('/').filter(Boolean);
    const resolved = [];
    for (const part of parts) {
      if (part === '.') continue;
      if (part === '..') resolved.pop();
      else resolved.push(part);
    }
    return '/' + resolved.join('/');
  }

  function splitParent(path) {
    const norm = normalizePath(path);
    if (norm === '/') return { parentPath: null, name: '/' };
    const idx = norm.lastIndexOf('/');
    const parentPath = idx === 0 ? '/' : norm.slice(0, idx);
    const name = norm.slice(idx + 1);
    return { parentPath, name };
  }

  function getNode(path) {
    const norm = normalizePath(path);
    if (norm === '/') return root;
    const parts = norm.slice(1).split('/');
    let cur = root;
    for (const p of parts) {
      if (!cur || cur.type !== 'folder' || !cur.children || !cur.children[p]) return null;
      cur = cur.children[p];
    }
    return cur;
  }

  function listDir(path) {
    const node = getNode(path);
    if (!node || node.type !== 'folder') return [];
    const norm = normalizePath(path);
    return Object.values(node.children || {}).map(child => ({
      ...child,
      path: norm === '/' ? '/' + child.name : norm + '/' + child.name
    })).sort((a, b) => {
      if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  }

  function createFolder(parentPath, name) {
    const clean = name.trim().replace(/[\\/]/g, '');
    if (!clean) return { ok: false, error: 'Invalid folder name' };
    const parent = getNode(parentPath);
    if (!parent || parent.type !== 'folder') return { ok: false, error: 'Parent folder not found' };
    if (parent.children[clean]) return { ok: false, error: 'Item already exists' };
    parent.children[clean] = {
      name: clean,
      type: 'folder',
      modified: nowISO(),
      children: {}
    };
    parent.modified = nowISO();
    save();
    return { ok: true, path: normalizePath(parentPath + '/' + clean) };
  }

  function writeFile(parentPath, name, content = '', extra = {}) {
    const clean = name.trim().replace(/[\\/]/g, '');
    if (!clean) return { ok: false, error: 'Invalid file name' };
    const parent = getNode(parentPath);
    if (!parent || parent.type !== 'folder') return { ok: false, error: 'Parent folder not found' };
    const dotIdx = clean.lastIndexOf('.');
    const ext = dotIdx > 0 ? clean.slice(dotIdx + 1).toLowerCase() : 'txt';
    parent.children[clean] = {
      name: clean,
      type: 'file',
      ext,
      content,
      modified: nowISO(),
      ...extra
    };
    parent.modified = nowISO();
    save();
    return { ok: true, path: normalizePath(parentPath + '/' + clean) };
  }

  function updateFileContent(path, content) {
    const node = getNode(path);
    if (!node || node.type !== 'file') return false;
    node.content = content;
    node.modified = nowISO();
    save();
    return true;
  }

  function renameItem(path, newName) {
    const clean = newName.trim().replace(/[\\/]/g, '');
    if (!clean) return { ok: false, error: 'Invalid name' };
    const { parentPath, name } = splitParent(path);
    if (!parentPath) return { ok: false, error: 'Cannot rename root' };
    const parent = getNode(parentPath);
    if (!parent || !parent.children[name]) return { ok: false, error: 'Item not found' };
    if (parent.children[clean] && clean !== name) return { ok: false, error: 'Name already taken' };
    const item = parent.children[name];
    delete parent.children[name];
    item.name = clean;
    if (item.type === 'file') {
      const dotIdx = clean.lastIndexOf('.');
      item.ext = dotIdx > 0 ? clean.slice(dotIdx + 1).toLowerCase() : 'txt';
    }
    item.modified = nowISO();
    parent.children[clean] = item;
    save();
    return { ok: true, path: normalizePath(parentPath + '/' + clean) };
  }

  function deleteItem(path, permanent = false) {
    const norm = normalizePath(path);
    const { parentPath, name } = splitParent(norm);
    if (!parentPath) return { ok: false, error: 'Cannot delete root' };
    const parent = getNode(parentPath);
    if (!parent || !parent.children[name]) return { ok: false, error: 'Not found' };
    const item = parent.children[name];
    delete parent.children[name];
    if (!permanent && parentPath !== '/Trash') {
      const trash = getNode('/Trash');
      let targetName = name;
      let i = 1;
      while (trash.children[targetName]) {
        targetName = `${name} (${i++})`;
      }
      item.name = targetName;
      item.originalParent = parentPath;
      trash.children[targetName] = item;
    }
    save();
    return { ok: true };
  }

  function emptyTrash() {
    const trash = getNode('/Trash');
    if (trash && trash.type === 'folder') {
      trash.children = {};
      save();
    }
  }

  function moveItem(srcPath, destFolderPath) {
    const srcNorm = normalizePath(srcPath);
    const destNorm = normalizePath(destFolderPath);
    if (srcNorm === '/' || srcNorm === destNorm) return { ok: false, error: 'Invalid destination' };
    if (destNorm.startsWith(srcNorm + '/')) return { ok: false, error: 'Cannot move a folder inside itself' };

    const { parentPath, name } = splitParent(srcNorm);
    if (parentPath === destNorm) return { ok: true, path: srcNorm };

    const srcParent = getNode(parentPath);
    const destFolder = getNode(destNorm);
    if (!srcParent || !srcParent.children[name]) return { ok: false, error: 'Source item not found' };
    if (!destFolder || destFolder.type !== 'folder') return { ok: false, error: 'Destination is not a folder' };

    const item = srcParent.children[name];
    let targetName = name;
    let i = 1;
    while (destFolder.children[targetName]) {
      const dot = name.lastIndexOf('.');
      if (item.type === 'file' && dot > 0) {
        targetName = `${name.slice(0, dot)} (${i++})${name.slice(dot)}`;
      } else {
        targetName = `${name} (${i++})`;
      }
    }

    delete srcParent.children[name];
    item.name = targetName;
    item.modified = nowISO();
    destFolder.children[targetName] = item;
    destFolder.modified = nowISO();
    save();
    return { ok: true, path: normalizePath(destNorm + '/' + targetName), name: targetName };
  }

  function getStats() {
    const all = walkAll('/');
    const files = all.filter(i => i.type === 'file').length;
    const folders = all.filter(i => i.type === 'folder').length;
    const trashCount = listDir('/Trash').length;
    const raw = localStorage.getItem(STORAGE_KEY) || '';
    const bytes = new Blob([raw]).size;
    return { files, folders, trashCount, bytes, kb: (bytes / 1024).toFixed(1) };
  }

  function exportJSON() {
    return JSON.stringify(root, null, 2);
  }

  function importJSON(jsonStr) {
    try {
      const parsed = JSON.parse(jsonStr);
      if (!parsed || parsed.type !== 'folder' || typeof parsed.children !== 'object') {
        return { ok: false, error: 'Invalid AuraOS VFS backup format' };
      }
      root = parsed;
      if (!root.children.Trash) {
        root.children.Trash = { name: 'Trash', type: 'folder', modified: nowISO(), children: {} };
      }
      save();
      return { ok: true };
    } catch (e) {
      return { ok: false, error: 'Could not parse JSON file' };
    }
  }

  function walkAll(dirPath = '/', acc = []) {
    const items = listDir(dirPath);
    for (const item of items) {
      acc.push(item);
      if (item.type === 'folder' && item.path !== '/Trash') {
        walkAll(item.path, acc);
      }
    }
    return acc;
  }

  function resetFS() {
    root = makeInitialTree();
    save();
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  load();

  global.VFS = {
    normalizePath,
    splitParent,
    getNode,
    listDir,
    createFolder,
    writeFile,
    updateFileContent,
    renameItem,
    moveItem,
    deleteItem,
    emptyTrash,
    getStats,
    exportJSON,
    importJSON,
    walkAll,
    resetFS,
    subscribe
  };
})(window);
