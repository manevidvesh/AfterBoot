// ============================================================================
// Taskbar, Start Menu, Clock (with Glitch Hook), Audio Controls
// ============================================================================

import { SoundEngine } from '../engines/SoundEngine.js';

export class Taskbar {
  constructor(rootEl, actions) {
    this.rootEl = rootEl;
    this.actions = actions;
    this.menuOpen = false;
    this.glitchText = null;
    this.render();
    this._startClock();
  }

  render() {
    const state = this.actions.getState();
    const windows = this.actions.getWindows();
    const activeId = this.actions.getActiveWindowId();

    this.rootEl.innerHTML = `
      <div class="taskbar" id="taskbar-bar">
        <button class="retro-btn start-btn" id="start-btn">✦ AfterBoot</button>
        <div class="taskbar-divider"></div>
        <div class="taskbar-tasks" id="taskbar-tasks"></div>
        <div class="taskbar-tray retro-inset">
          <button class="tray-btn" id="tray-mute-btn" title="Mute / Unmute" aria-label="Toggle audio mute" aria-pressed="${state.muted ? 'true' : 'false'}">${state.muted ? '🔇' : '🔊'}</button>
          <input type="range" id="tray-vol" min="0" max="1" step="0.05" value="${state.volume}" style="width:54px;" title="Volume" aria-label="Audio volume" />
          <span class="tray-clock ${this.glitchText ? 'glitched' : ''}" id="tray-clock"></span>
        </div>
      </div>
    `;

    const tasksEl = this.rootEl.querySelector('#taskbar-tasks');
    for (const w of windows) {
      const btn = document.createElement('button');
      btn.className = `retro-btn taskbar-task-btn ${!w.minimized && w.id === activeId ? 'active' : ''}`;
      btn.textContent = w.title;
      btn.addEventListener('click', () => {
        SoundEngine.playClick();
        this.actions.onTaskClick(w.id);
      });
      tasksEl.appendChild(btn);
    }

    this.rootEl.querySelector('#start-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      SoundEngine.playClick();
      this.menuOpen = !this.menuOpen;
      this._renderStartMenu();
    });

    this.rootEl.querySelector('#tray-mute-btn').addEventListener('click', () => {
      this.actions.onToggleMute();
    });

    this.rootEl.querySelector('#tray-vol').addEventListener('input', (e) => {
      this.actions.onVolumeChange(parseFloat(e.target.value));
    });

    this._updateClockText();
    this._renderStartMenu();
  }

  _renderStartMenu() {
    const existing = document.getElementById('start-menu-popup');
    if (existing) existing.remove();
    if (!this.menuOpen) return;

    const menu = document.createElement('div');
    menu.id = 'start-menu-popup';
    menu.className = 'start-menu retro-panel';
    menu.innerHTML = `
      <div class="start-menu-sidebar">AFTERBOOT OS 2.04</div>
      <div class="start-menu-items">
        <button class="start-menu-item" data-act="chat">💬 AfterBoot Chat Archive</button>
        <button class="start-menu-item" data-act="music">🎵 OUR_SONGS Tape Player</button>
        <button class="start-menu-item" data-act="photos">🖼 Photo Album</button>
        <button class="start-menu-item" data-act="games">🕹 Classic Games</button>
        <button class="start-menu-item" data-act="explorer">📁 Browse Desktop Folders</button>
        <button class="start-menu-item" data-act="timeline">❓ Memory Progress & Hints</button>
        <button class="start-menu-item" data-act="room">🚪 Step Back Into Room</button>
        <div class="start-menu-sep"></div>
        <button class="start-menu-item" data-act="settings">⚙ System & Save Settings</button>
        <button class="start-menu-item" data-act="main_menu">🏠 Return to Main Menu</button>
      </div>
    `;

    menu.querySelectorAll('.start-menu-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        SoundEngine.playClick();
        this.menuOpen = false;
        menu.remove();
        this.actions.onMenuAction(btn.dataset.act);
      });
    });

    document.body.appendChild(menu);

    const closeOnOutside = (ev) => {
      if (!menu.contains(ev.target) && ev.target.id !== 'start-btn') {
        this.menuOpen = false;
        menu.remove();
        document.removeEventListener('click', closeOnOutside);
      }
    };
    window.setTimeout(() => document.addEventListener('click', closeOnOutside), 10);
  }

  flashClock(text, ms = 1600) {
    this.glitchText = text;
    this._updateClockText();
    window.setTimeout(() => {
      this.glitchText = null;
      this._updateClockText();
    }, ms);
  }

  _updateClockText() {
    const el = this.rootEl.querySelector('#tray-clock');
    if (!el) return;
    if (this.glitchText) {
      el.textContent = this.glitchText;
      el.classList.add('glitched');
      return;
    }
    el.classList.remove('glitched');
    const state = this.actions.getState();
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const datePart = state.stage <= 3 ? "OCT 14 '04" : state.stage <= 5 ? "OCT 23 '04" : 'OCT 2004';
    el.textContent = `${datePart} ${hh}:${mm}`;
  }

  _startClock() {
    window.setInterval(() => this._updateClockText(), 5000);
  }
}
