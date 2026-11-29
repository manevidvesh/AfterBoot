// ============================================================================
// Window Manager (Open, Focus, Drag, Minimize, Close, Rerender)
// ============================================================================

import { SoundEngine } from '../engines/SoundEngine.js';

export class WindowManager {
  constructor(layerEl, onWindowsChanged) {
    this.layerEl = layerEl;
    this.onWindowsChanged = onWindowsChanged;
    this.windows = new Map();
    this.zCounter = 120;
    this.activeId = null;
  }

  openWindow({ id, title, width = 520, height = 390, x = null, y = null, render }) {
    if (this.windows.has(id)) {
      const existing = this.windows.get(id);
      existing.minimized = false;
      existing.el.classList.remove('minimized');
      if (render) {
        existing.render = render;
        this._renderBody(existing);
      }
      this.focusWindow(id);
      this.onWindowsChanged();
      return existing;
    }

    const offset = (this.windows.size % 6) * 24;
    const posX = x !== null ? x : Math.max(24, Math.min(window.innerWidth - width - 20, 120 + offset));
    const posY = y !== null ? y : Math.max(16, Math.min(window.innerHeight - height - 60, 42 + offset));

    const el = document.createElement('section');
    el.className = 'os-window retro-panel';
    el.style.width = `${width}px`;
    el.style.height = `${height}px`;
    el.style.left = `${posX}px`;
    el.style.top = `${posY}px`;
    el.dataset.winId = id;

    el.innerHTML = `
      <div class="window-titlebar">
        <div class="window-title-left">
          <span class="window-title-text"></span>
        </div>
        <div class="window-controls">
          <button class="retro-btn win-ctrl-btn win-min" title="Minimize" aria-label="Minimize">_</button>
          <button class="retro-btn win-ctrl-btn win-close" title="Close" aria-label="Close">×</button>
        </div>
      </div>
      <div class="window-body"></div>
      <div class="window-statusbar">
        <span class="win-status-left">Ready</span>
        <span class="win-status-right">AfterBoothOS</span>
      </div>
    `;

    el.querySelector('.window-title-text').textContent = title;
    const winObj = {
      id,
      title,
      el,
      bodyEl: el.querySelector('.window-body'),
      statusLeftEl: el.querySelector('.win-status-left'),
      statusRightEl: el.querySelector('.win-status-right'),
      titleEl: el.querySelector('.window-title-text'),
      minimized: false,
      render,
      cleanup: null
    };

    el.addEventListener('mousedown', () => this.focusWindow(id));
    el.querySelector('.win-min').addEventListener('click', (e) => {
      e.stopPropagation();
      SoundEngine.playClick();
      this.toggleMinimize(id);
    });
    el.querySelector('.win-close').addEventListener('click', (e) => {
      e.stopPropagation();
      SoundEngine.playClick();
      this.closeWindow(id);
    });

    this._attachDrag(el.querySelector('.window-titlebar'), el);

    this.windows.set(id, winObj);
    this.layerEl.appendChild(el);
    this._renderBody(winObj);
    this.focusWindow(id);
    this.onWindowsChanged();
    return winObj;
  }

  _renderBody(winObj) {
    if (winObj.cleanup) {
      try {
        winObj.cleanup();
      } catch {
        // Ignore cleanup errors
      }
      winObj.cleanup = null;
    }
    winObj.bodyEl.innerHTML = '';
    if (winObj.render) {
      const cleanup = winObj.render(winObj.bodyEl, {
        setStatus: (left, right) => {
          if (left !== undefined) winObj.statusLeftEl.textContent = left;
          if (right !== undefined) winObj.statusRightEl.textContent = right;
        },
        setTitle: (t) => {
          winObj.title = t;
          winObj.titleEl.textContent = t;
          this.onWindowsChanged();
        }
      });
      if (typeof cleanup === 'function') {
        winObj.cleanup = cleanup;
      }
    }
  }

  rerenderWindow(id) {
    const w = this.windows.get(id);
    if (w) this._renderBody(w);
  }

  rerenderAll() {
    for (const w of this.windows.values()) {
      this._renderBody(w);
    }
  }

  focusWindow(id) {
    const winObj = this.windows.get(id);
    if (!winObj) return;
    this.zCounter += 1;
    winObj.el.style.zIndex = String(this.zCounter);
    for (const [wid, w] of this.windows.entries()) {
      w.el.classList.toggle('active', wid === id);
    }
    this.activeId = id;
    this.onWindowsChanged();
  }

  toggleMinimize(id) {
    const w = this.windows.get(id);
    if (!w) return;
    w.minimized = !w.minimized;
    w.el.classList.toggle('minimized', w.minimized);
    if (!w.minimized) this.focusWindow(id);
    this.onWindowsChanged();
  }

  closeWindow(id) {
    const w = this.windows.get(id);
    if (!w) return;
    if (w.cleanup) {
      try {
        w.cleanup();
      } catch {
        // Ignore
      }
    }
    if (w.el.parentNode) w.el.parentNode.removeChild(w.el);
    this.windows.delete(id);
    if (this.activeId === id) {
      this.activeId = null;
    }
    this.onWindowsChanged();
  }

  flickerActiveWindow() {
    if (!this.activeId) return;
    const w = this.windows.get(this.activeId);
    if (!w) return;
    w.el.classList.remove('flicker');
    void w.el.offsetWidth;
    w.el.classList.add('flicker');
  }

  getList() {
    return Array.from(this.windows.values());
  }

  _attachDrag(handle, target) {
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let origLeft = 0;
    let origTop = 0;

    handle.addEventListener('mousedown', (e) => {
      if (e.target.closest('button')) return;
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      origLeft = parseInt(target.style.left || '40', 10);
      origTop = parseInt(target.style.top || '40', 10);
      e.preventDefault();
    });

    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      const nx = Math.max(0, Math.min(window.innerWidth - 120, origLeft + (e.clientX - startX)));
      const ny = Math.max(0, Math.min(window.innerHeight - 70, origTop + (e.clientY - startY)));
      target.style.left = `${nx}px`;
      target.style.top = `${ny}px`;
    });

    window.addEventListener('mouseup', () => {
      dragging = false;
    });
  }
}
