// ============================================================================
// Retro OS Toast Notification Manager
// ============================================================================

import { SoundEngine } from '../engines/SoundEngine.js';

export class Notifications {
  constructor(container) {
    this.container = container;
  }

  push({ title = 'System Notice', message = '', weird = false, duration = 5200 }) {
    if (!this.container) return;
    SoundEngine.playNotify(weird);

    const toast = document.createElement('div');
    toast.className = `os-toast retro-panel ${weird ? 'weird' : ''}`;
    toast.innerHTML = `
      <div class="os-toast-head">
        <span>${weird ? '⚠ ' : '● '}${this._escape(title)}</span>
        <button class="os-toast-close" aria-label="Close">×</button>
      </div>
      <div class="os-toast-body">${this._escape(message)}</div>
    `;

    const closeBtn = toast.querySelector('.os-toast-close');
    const remove = () => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    };
    closeBtn.addEventListener('click', remove);
    this.container.appendChild(toast);

    window.setTimeout(remove, duration);
  }

  _escape(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }
}
