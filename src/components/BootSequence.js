// ============================================================================
// Stage 1: Intro Narrative & Self-Powering CRT Boot Sequence
// ============================================================================

import { SoundEngine } from '../engines/SoundEngine.js';

export function mountBootSequence(root, onComplete) {
  root.innerHTML = `
    <div class="sequence-screen" id="boot-screen">
      <div class="intro-card">
        <div class="intro-prose" id="intro-prose">
          <p>Tuesday evening. Nothing went right today.</p>
          <p>Clearing out the bottom shelf, under an old wool sweater, your fingers hit cold beige plastic.</p>
          <p>Your 2003 computer. You haven't plugged it in for years.</p>
        </div>
        <div class="power-bezel" id="power-bezel">
          <div class="power-led-row">
            <span class="power-led" id="power-led"></span>
            <span id="power-status">STANDBY — WAIT... DID YOU JUST HEAR THAT?</span>
          </div>
          <button class="power-btn" id="power-btn">[ PRESS POWER ]</button>
        </div>
        <div class="boot-terminal" id="boot-terminal" style="display:none;"></div>
      </div>
    </div>
  `;

  const btn = document.getElementById('power-btn');
  const led = document.getElementById('power-led');
  const status = document.getElementById('power-status');
  const bezel = document.getElementById('power-bezel');
  const terminal = document.getElementById('boot-terminal');

  let started = false;

  const startBoot = (autoTriggered = false) => {
    if (started) return;
    started = true;
    led.classList.add('on');
    status.textContent = autoTriggered
      ? 'POWERING ON BY ITSELF...'
      : 'CRT WARMING UP...';

    try {
      SoundEngine.playStartup();
    } catch {
      // AudioContext may await gesture if auto-triggered; handled gracefully
    }

    window.setTimeout(() => {
      bezel.style.display = 'none';
      document.getElementById('intro-prose').style.display = 'none';
      terminal.style.display = 'block';

      const lines = [
        { text: 'AFTERBOOTH BIOS v2.04 — MEMORY CHECK... 512 MB OK', cls: '' },
        {
          text: autoTriggered
            ? 'NOTICE: POWER SWITCH WAS NOT PRESSED BY USER.'
            : 'NOTICE: SYSTEM WAS ALREADY WARM.',
          cls: 'boot-line-weird'
        },
        { text: 'MOUNTING DRIVE C:\\DHRUV_ARCHIVE...', cls: '' },
        { text: 'SYSTEM DATE: 2026-11-29  ->  CORRECTING TO: OCT 14, 2004', cls: 'boot-line-weird' },
        { text: 'WARNING: 498 MB OCCUPIED BY UNFINISHED MEMORIES.', cls: 'boot-line-alert' },
        { text: 'LOADING DESKTOP PROFILE: DHRUV...', cls: '' }
      ];

      lines.forEach((line, idx) => {
        window.setTimeout(() => {
          const div = document.createElement('div');
          if (line.cls) div.className = line.cls;
          div.textContent = `> ${line.text}`;
          terminal.appendChild(div);
        }, idx * 440);
      });

      window.setTimeout(() => {
        onComplete();
      }, lines.length * 440 + 700);
    }, 650);
  };

  // Weirdness #1 right at the start: the computer turns on by itself if Dhruv hesitates!
  const selfBootTimer = window.setTimeout(() => {
    startBoot(true);
  }, 4200);

  btn.addEventListener('click', () => {
    clearTimeout(selfBootTimer);
    SoundEngine.init();
    startBoot(false);
  });
}
