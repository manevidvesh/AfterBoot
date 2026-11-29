// ============================================================================
// Computer Startup Transition (2.5D Room Desk -> CRT Glow -> BIOS -> Desktop)
// ============================================================================

import { SoundEngine } from '../engines/SoundEngine.js';

export function mountComputerTransition(rootEl, { commandManager, onComplete }) {
  SoundEngine.init();
  SoundEngine.playStartup();

  if (commandManager) {
    commandManager.render();
  }

  rootEl.innerHTML = `
    <div class="transition-screen" id="transition-screen">
      <div class="crt-zoom-frame" id="crt-zoom-frame">
        <div style="font-family:var(--font-mono); font-size:12px; color:#8fd1a3; margin-bottom:10px;">
          POWER RELAY ENGAGED...
        </div>
        <div id="trans-log" style="font-family:var(--font-mono); font-size:12px; line-height:1.6; color:#cbe3ba;"></div>
      </div>
    </div>
  `;

  const logEl = document.getElementById('trans-log');
  const lines = [
    { text: 'KEEPSAKE BIOS v2.04 — MEMORY CHECK... 512 MB OK', cls: '' },
    { text: `HTTP 404 UNRESOLVED: ${window.location.pathname || '/404'}`, cls: 'boot-line-weird' },
    { text: 'NOTICE: DRIVE WAS ALREADY SPINNING BEFORE POWER ON.', cls: 'boot-line-weird' },
    { text: 'SYSTEM DATE: 2026-11-30 -> REWINDING TO OCT 14, 2004', cls: 'boot-line-weird' },
    { text: 'WARNING: 498 MB OCCUPIED BY UNFINISHED MEMORIES.', cls: 'boot-line-alert' },
    { text: 'LOADING DESKTOP PROFILE: DHRUV...', cls: '' }
  ];

  lines.forEach((line, idx) => {
    window.setTimeout(() => {
      const div = document.createElement('div');
      if (line.cls) div.className = line.cls;
      div.textContent = `> ${line.text}`;
      logEl.appendChild(div);
    }, 900 + idx * 450);
  });

  window.setTimeout(() => {
    if (commandManager) {
      commandManager.completeCommand('cmd_wait_boot');
    }
    onComplete();
  }, 900 + lines.length * 450 + 650);
}
