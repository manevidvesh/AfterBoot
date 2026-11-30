// ============================================================================
// Computer Startup Cutscene (CRT Warmup -> BIOS Boot -> "404 ERROR" Flash -> Desktop)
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

      <div class="ghost-404-overlay" id="ghost-404-overlay" aria-live="assertive">
        <div class="ghost-404-code">404 ERROR</div>
        <div class="ghost-404-sub">MEMORY SECTOR NOT FOUND</div>
      </div>
    </div>
  `;

  const logEl = document.getElementById('trans-log');
  const ghost404El = document.getElementById('ghost-404-overlay');

  const lines = [
    { text: 'AFTERBOOT BIOS v2.04 — MEMORY CHECK... 512 MB OK', cls: '' },
    { text: 'NOTICE: DRIVE WAS ALREADY SPINNING BEFORE POWER ON.', cls: 'boot-line-weird' },
    { text: 'WARNING: SOMEONE IS ALREADY LOGGED IN (TARA — 04:11 AM).', cls: 'boot-line-alert' },
    { text: 'SYSTEM DATE: 2026-11-30 -> REWINDING TO OCT 14, 2004', cls: 'boot-line-weird' },
    { text: 'WARNING: 498 MB OCCUPIED BY UNFINISHED MEMORIES.', cls: 'boot-line-alert' },
    { text: 'INITIALIZING AFTERBOOTOS DESKTOP...', cls: '' }
  ];

  const stepMs = reducedMotion ? 150 : 380;
  const startDelay = reducedMotion ? 160 : 480;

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
    }, startDelay + idx * stepMs);
  });

  // Ghostly "404 ERROR" apparition appears briefly before revealing the desktop
  const ghostStart = startDelay + lines.length * stepMs + (reducedMotion ? 180 : 240);
  const subEl = ghost404El?.querySelector('.ghost-404-sub');

  window.setTimeout(() => {
    if (!document.body.contains(ghost404El)) return;
    SoundEngine.playError();
    ghost404El.classList.add('is-visible');
  }, ghostStart);

  window.setTimeout(() => {
    if (subEl) subEl.textContent = "DON'T TURN IT OFF.";
  }, ghostStart + (reducedMotion ? 260 : 650));

  window.setTimeout(() => {
    if (subEl) subEl.textContent = 'MEMORY SECTOR NOT FOUND';
    ghost404El?.classList.add('is-fading');
  }, ghostStart + (reducedMotion ? 560 : 1350));

  window.setTimeout(() => {
    onComplete();
  }, ghostStart + (reducedMotion ? 850 : 2100));
}
