// ============================================================================
// Desktop Shell (Wallpaper, Icons, Sticky Note, Ghost Cursor, Shuffling)
// ============================================================================

import { renderIconSvg } from './Icons.js';
import { renderDesktopWallpaper } from '../data/photoGenerator.js';
import { SoundEngine } from '../engines/SoundEngine.js';

export class Desktop {
  constructor(workspaceEl, { getTree, getState, onIconActivate }) {
    this.workspaceEl = workspaceEl;
    this.getTree = getTree;
    this.getState = getState;
    this.onIconActivate = onIconActivate;
    this.selectedId = null;

    this.workspaceEl.innerHTML = `
      <div class="desktop-wallpaper">
        <canvas class="wallpaper-canvas" id="wallpaper-canvas" width="640" height="400"></canvas>
        <div class="wallpaper-blink-flash" id="wallpaper-blink"></div>
      </div>
      <div class="desktop-icons-layer" id="desktop-icons"></div>
      <div class="desktop-sticky" id="desktop-sticky">
        <div class="desktop-sticky-header">
          <span>STICKY_NOTE</span>
          <span id="sticky-tag">OCT '04</span>
        </div>
        <div id="sticky-body"></div>
      </div>
      <svg class="ghost-cursor" id="ghost-cursor" viewBox="0 0 24 24">
        <polygon points="3,2 3,19 8,14 12,21 15,19 11,12 18,12" fill="#fffaf0" stroke="#221d1a" stroke-width="1.8"/>
      </svg>
    `;

    this.iconsLayer = this.workspaceEl.querySelector('#desktop-icons');
    this.wallpaperCanvas = this.workspaceEl.querySelector('#wallpaper-canvas');
    this.wallpaperFlash = this.workspaceEl.querySelector('#wallpaper-blink');
    this.stickyBody = this.workspaceEl.querySelector('#sticky-body');
    this.stickyTag = this.workspaceEl.querySelector('#sticky-tag');
    this.ghostCursor = this.workspaceEl.querySelector('#ghost-cursor');

    this.workspaceEl.addEventListener('click', (e) => {
      if (e.target === this.workspaceEl || e.target === this.iconsLayer) {
        this.selectedId = null;
        this.render();
      }
    });

    this.render();
  }

  render() {
    const tree = this.getTree();
    const state = this.getState();

    const songSolved = Boolean(state.completedPuzzles?.includes('song_id'));
    renderDesktopWallpaper(this.wallpaperCanvas, state.stage, songSolved);

    // Contextual Sticky Note text evolves quietly with stage
    const stickyNotes = {
      1: 'Forgot Tara\'s folder PIN again. Check the NOTHING folder or dhruv_notes.txt.',
      2: 'Her notes and photos are still right where she left them. Try AfterBoot Chat too.',
      3: 'There is an untitled track inside OUR_SONGS. Sounds familiar.',
      4: 'A folder called FORGOTTEN wasn\'t there five minutes ago.',
      5: 'Two broken locks inside FORGOTTEN. Repair them to open the last folder.',
      6: 'THE_LAST_MEMORY is open. Take your time.',
      7: 'Everything is quiet now.'
    };
    this.stickyBody.textContent = stickyNotes[state.stage] || stickyNotes[6];
    this.stickyTag.textContent = state.stage >= 4 ? 'DO NOT BLINK' : "OCT '04";

    this.iconsLayer.innerHTML = '';
    const desktopNode = tree.desktop;
    for (const cid of desktopNode.children) {
      const node = tree[cid];
      if (!node) continue;

      const btn = document.createElement('button');
      btn.className = `desktop-icon ${this.selectedId === node.id ? 'selected' : ''} ${node.phantom ? 'phantom' : ''} ${state.iconsShuffled ? 'shuffled' : ''}`;
      btn.dataset.nodeId = node.id;
      btn.innerHTML = `
        <div class="desktop-icon-art">${renderIconSvg(node.icon, 38)}</div>
        <div class="desktop-icon-label"></div>
      `;
      btn.querySelector('.desktop-icon-label').textContent = node.name;

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        SoundEngine.playClick();
        this.selectedId = node.id;
        this.render();
      });

      btn.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        this.onIconActivate(node);
      });

      this.iconsLayer.appendChild(btn);
    }
  }

  flashWallpaper(ms = 220) {
    this.wallpaperFlash.classList.add('active');
    window.setTimeout(() => {
      this.wallpaperFlash.classList.remove('active');
    }, ms);
  }

  nudgeGhostCursor() {
    const startX = 220 + Math.random() * 240;
    const startY = 160 + Math.random() * 180;
    this.ghostCursor.style.left = `${startX}px`;
    this.ghostCursor.style.top = `${startY}px`;
    this.ghostCursor.classList.add('visible');
    window.setTimeout(() => {
      this.ghostCursor.style.transition = 'left 1.6s ease, top 1.6s ease, opacity 0.25s ease';
      this.ghostCursor.style.left = `72px`;
      this.ghostCursor.style.top = `56px`;
    }, 60);
    window.setTimeout(() => {
      this.ghostCursor.classList.remove('visible');
      this.ghostCursor.style.transition = 'opacity 0.25s ease';
    }, 2100);
  }
}
