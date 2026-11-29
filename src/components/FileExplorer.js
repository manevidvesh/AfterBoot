// ============================================================================
// File Explorer Component (Folders, Navigation, Password Lock, Hidden Files)
// ============================================================================

import { renderIconSvg } from './Icons.js';
import { PuzzleEngine } from '../engines/PuzzleEngine.js';
import { PUZZLES } from '../data/puzzleData.js';
import { SoundEngine } from '../engines/SoundEngine.js';

export function renderFileExplorer(container, winApi, { initialFolderId, getTree, onOpenNode, onSolvedPassword, getState }) {
  let currentId = initialFolderId || 'desktop';
  const history = [currentId];

  const renderView = () => {
    const tree = getTree();
    const state = getState();
    const folder = tree[currentId] || tree.desktop;

    // Build path string
    const crumbs = [];
    let cursor = folder;
    while (cursor) {
      crumbs.unshift(cursor.name);
      cursor = cursor.parent ? tree[cursor.parent] : null;
    }

    container.innerHTML = `
      <div class="explorer-toolbar">
        <button class="retro-btn" id="exp-up" ${!folder.parent ? 'disabled' : ''}>↑ Up</button>
        <div class="explorer-path retro-inset">C:\\${crumbs.join('\\')}</div>
      </div>
      <div class="explorer-grid retro-inset" id="exp-grid"></div>
    `;

    container.querySelector('#exp-up').addEventListener('click', () => {
      if (folder.parent) {
        SoundEngine.playClick();
        currentId = folder.parent;
        history.push(currentId);
        renderView();
      }
    });

    const grid = container.querySelector('#exp-grid');

    // Locked Folder (TARA)
    if (folder.locked) {
      winApi.setTitle(`🔒 ${folder.name} (Locked)`);
      winApi.setStatus('Password required', 'Protected Folder');
      grid.style.display = 'block';
      grid.innerHTML = `
        <div class="lock-prompt-box">
          <div><strong>Folder "${folder.name}" is password-protected.</strong></div>
          <div style="display:flex; gap:8px; width:100%; max-width:300px;">
            <input type="text" class="retro-input retro-inset" id="tara-pw-input" placeholder="Enter 4-digit PIN..." maxlength="12" />
            <button class="retro-btn primary" id="tara-pw-submit">Unlock</button>
          </div>
          <div>
            <button type="button" class="retro-btn" id="tara-pw-hint-btn">Show Hint</button>
          </div>
          <div id="tara-pw-hint-box" class="hint-reveal-box" style="display:none;">${PUZZLES.tara_password.hint}</div>
          <div id="tara-pw-msg" style="font-size:12px; color:#8f2434;"></div>
        </div>
      `;

      const input = grid.querySelector('#tara-pw-input');
      const submitBtn = grid.querySelector('#tara-pw-submit');
      const hintBtn = grid.querySelector('#tara-pw-hint-btn');
      const hintBox = grid.querySelector('#tara-pw-hint-box');
      const msgEl = grid.querySelector('#tara-pw-msg');

      hintBtn.addEventListener('click', () => {
        SoundEngine.playClick();
        const shown = hintBox.style.display !== 'none';
        hintBox.style.display = shown ? 'none' : 'block';
        hintBtn.textContent = shown ? 'Show Hint' : 'Hide Hint';
      });

      const tryUnlock = () => {
        if (PuzzleEngine.checkTaraPassword(input.value)) {
          SoundEngine.playPuzzleSolved();
          onSolvedPassword();
          renderView();
        } else {
          SoundEngine.playError();
          msgEl.textContent = 'Incorrect PIN. Check the folder named NOTHING on your desktop.';
        }
      };

      submitBtn.addEventListener('click', tryUnlock);
      input.addEventListener('keydown', (e) => {
        SoundEngine.playKey();
        if (e.key === 'Enter') tryUnlock();
      });
      return;
    }

    winApi.setTitle(`📁 ${folder.name}`);
    const children = (folder.children || []).map((cid) => tree[cid]).filter(Boolean);

    if (folder.id === 'do_not_open') {
      winApi.setStatus('0 files (1 hidden feeling)', 'I told you not to open it.');
    } else {
      winApi.setStatus(`${children.length} item(s)`, `Stage ${state.stage}`);
    }

    if (!children.length) {
      grid.innerHTML = `<div class="explorer-empty">${folder.emptyMessage || 'This folder is empty.'}</div>`;
      return;
    }

    for (const item of children) {
      const btn = document.createElement('button');
      btn.className = 'explorer-item';
      btn.innerHTML = `
        <div>${renderIconSvg(item.icon || 'note', 34)}</div>
        <div class="explorer-item-name"></div>
      `;
      btn.querySelector('.explorer-item-name').textContent = item.name;

      btn.addEventListener('click', () => {
        grid.querySelectorAll('.explorer-item').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
      });

      btn.addEventListener('dblclick', () => {
        SoundEngine.playFolderOpen();
        if (item.kind === 'folder') {
          currentId = item.id;
          history.push(currentId);
          onOpenNode(item, false);
          renderView();
        } else {
          onOpenNode(item, true);
        }
      });

      // Also support Enter or single-click open helper via button action on touch/mobile
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') btn.dispatchEvent(new MouseEvent('dblclick'));
      });

      grid.appendChild(btn);
    }

    // Small helper bar for single-click users
    const tip = document.createElement('div');
    tip.style.cssText = 'font-size:11px; color:var(--ink-muted); padding:2px 4px;';
    tip.textContent = 'Tip: Double-click any item to open it.';
    container.appendChild(tip);
  };

  // Keep current subfolder intact when file system mutates dynamically
  const onFsChanged = () => renderView();
  window.addEventListener('afterbooth:fs-changed', onFsChanged);

  renderView();

  return () => {
    window.removeEventListener('afterbooth:fs-changed', onFsChanged);
  };
}
