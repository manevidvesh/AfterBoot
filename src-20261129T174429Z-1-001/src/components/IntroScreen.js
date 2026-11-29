// ============================================================================
// Cinematic Opening Screen: "READY TO BE DHRUV?"
// ============================================================================

import { SoundEngine } from '../engines/SoundEngine.js';

export function mountIntroScreen(rootEl, { state, glitchEngine, onToggleMute, onEnterRoom }) {
  glitchEngine.setIntensity(0.22);
  glitchEngine.startAmbient();

  rootEl.innerHTML = `
    <div class="intro-stage" id="intro-stage">
      <div class="intro-crt-glow"></div>

      <div class="intro-topbar">
        <span>KEEPSAKE_TERMINAL // MEM_SECTOR 00</span>
        <button class="intro-mute-btn" id="intro-mute-btn">${state.muted ? '🔇 AUDIO OFF' : '🔊 AUDIO ON'}</button>
      </div>

      <main class="intro-center">
        <div class="intro-terminal-lines">
          <div class="intro-line" id="intro-l1">
            Some memories are better left untouched.<span class="intro-cursor" id="intro-cur1"></span>
          </div>
          <div class="intro-line" id="intro-l2"></div>
        </div>

        <div class="intro-title-wrap" id="intro-title-wrap">
          <h1 class="intro-main-title" id="intro-main-title">READY TO BE DHRUV?</h1>
          <button class="intro-enter-btn" id="intro-enter-btn" disabled>[ ENTER THE ROOM ]</button>
          <div class="intro-sub-note" id="intro-sub-note">Stand by...</div>
        </div>
      </main>
    </div>
  `;

  const stageEl = document.getElementById('intro-stage');
  const l1 = document.getElementById('intro-l1');
  const cur1 = document.getElementById('intro-cur1');
  const l2 = document.getElementById('intro-l2');
  const titleWrap = document.getElementById('intro-title-wrap');
  const mainTitle = document.getElementById('intro-main-title');
  const enterBtn = document.getElementById('intro-enter-btn');
  const subNote = document.getElementById('intro-sub-note');
  const muteBtn = document.getElementById('intro-mute-btn');

  let unlocked = false;
  let entered = false;
  const timers = [];

  const schedule = (fn, ms) => {
    const id = window.setTimeout(fn, ms);
    timers.push(id);
    return id;
  };

  // Start subtle boot audio if browser permits (or on first hover/click)
  const tryBootAudio = () => {
    try {
      SoundEngine.init();
      SoundEngine.playIntroBoot();
    } catch {
      // AudioContext awaits gesture gracefully
    }
  };
  tryBootAudio();

  muteBtn.addEventListener('click', () => {
    SoundEngine.init();
    onToggleMute();
    muteBtn.textContent = state.muted ? '🔇 AUDIO OFF' : '🔊 AUDIO ON';
  });

  // 1. Display first invitation line
  schedule(() => {
    l1.classList.add('visible');
    glitchEngine.triggerMicroGlitch({ rgb: true, bands: true, duration: 180 });
  }, 850);

  // 2. Display second line
  schedule(() => {
    if (cur1) cur1.remove();
    l1.classList.add('dimmed');
    l2.innerHTML = 'But some refuse to stay forgotten.<span class="intro-cursor"></span>';
    l2.classList.add('visible');
  }, 2750);

  // 3. Brief intentional CRT glitch before main prompt
  schedule(() => {
    glitchEngine.triggerMicroGlitch({ rgb: true, bands: true, staticBurst: true, tear: true, duration: 300 });
    glitchEngine.corruptTextBriefly(l2, 220);
  }, 4450);

  // 4. Reveal "READY TO BE DHRUV?" & unlock [ ENTER THE ROOM ]
  schedule(() => {
    const c2 = l2.querySelector('.intro-cursor');
    if (c2) c2.remove();
    l2.classList.add('dimmed');
    titleWrap.classList.add('visible');
    unlocked = true;
    enterBtn.disabled = false;
    subNote.textContent = 'Connection established. Press to step inside.';
  }, 4950);

  // Subtle hover glitch + glow
  enterBtn.addEventListener('mouseenter', () => {
    if (!unlocked || entered) return;
    SoundEngine.playHoverGlitch();
    glitchEngine.triggerMicroGlitch({ rgb: true, bands: true, duration: 160 });
    glitchEngine.corruptTextBriefly(mainTitle, 180);
  });

  // Guarded enter handler (cannot skip early or trigger twice)
  enterBtn.addEventListener('click', () => {
    if (!unlocked || entered) return;
    entered = true;
    enterBtn.disabled = true;
    timers.forEach((id) => clearTimeout(id));

    SoundEngine.init();
    SoundEngine.playStartup();
    glitchEngine.triggerMicroGlitch({ rgb: true, bands: true, staticBurst: true, duration: 260 });

    stageEl.classList.add('exiting');
    window.setTimeout(() => {
      onEnterRoom();
    }, 780);
  });
}
