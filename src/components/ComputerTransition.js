// ============================================================================
// Computer Startup Cutscene (CRT Warmup -> Progressive BIOS Boot -> Desktop)
// ============================================================================

import { SoundEngine } from '../engines/SoundEngine.js';

export function mountComputerTransition(rootEl, { commandManager, onComplete }) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  SoundEngine.init();
  SoundEngine.playIntroBoot();

  if (commandManager) {
    commandManager.render();
  }

  rootEl.innerHTML = `
    <div class="transition-screen" id="transition-screen">
      <div class="crt-zoom-frame" id="crt-zoom-frame">
        <div style="font-family:var(--font-mono); font-size:12px; color:#8fd1a3; margin-bottom:10px;">
          CRT PHOSPHOR WARMING UP...
        </div>
        <div id="trans-log" style="font-family:var(--font-mono); font-size:12px; line-height:1.65; color:#cbe3ba;"></div>
      </div>
    </div>
  `;

  const logEl = document.getElementById('trans-log');

  const lines = [
    { text: 'AFTERBOOT BIOS v2.04 — MEMORY CHECK... 512 MB OK', cls: '' },
    { text: 'PRIMARY IDE: QUANTUM FIREBALL 40GB READY', cls: '' },
    { text: 'STANDBY SESSION DETECTED: OCT 2004', cls: 'boot-line-weird' },
    { text: 'MOUNTING USER ARCHIVE: DHRUV // TARA_BACKUP', cls: '' },
    { text: 'INITIALIZING AFTERBOOTOS DESKTOP...', cls: '' }
  ];

  const stepMs = reducedMotion ? 160 : 420;
  lines.forEach((line, idx) => {
    window.setTimeout(() => {
      if (!document.body.contains(logEl)) return;
      const div = document.createElement('div');
      if (line.cls) div.className = line.cls;
      div.textContent = `> ${line.text}`;
      logEl.appendChild(div);
      if (idx === lines.length - 1) {
        SoundEngine.playStartup();
      } else {
        SoundEngine.playKey();
      }
    }, (reducedMotion ? 180 : 520) + idx * stepMs);
  });

  const totalMs = (reducedMotion ? 180 : 520) + lines.length * stepMs + (reducedMotion ? 320 : 900);
  window.setTimeout(() => {
    onComplete();
  }, totalMs);
}
