// ============================================================================
// Opening Screen: "READY TO BE DHRUV?"
// ============================================================================

import { SoundEngine } from '../engines/SoundEngine.js';

export function mountIntroScreen(rootEl, { state, hasSave = false, glitchEngine, onToggleMute, onEnterRoom, onContinue }) {
  glitchEngine.setIntensity(0.18);
  glitchEngine.startAmbient();

  rootEl.innerHTML = `
    <div class="intro-stage" id="intro-stage">
      <div class="intro-crt-glow"></div>

      <div class="intro-topbar">
        <span>AFTERBOOTH_TERMINAL // MEM_SECTOR 00</span>
        <div style="display:flex; gap:8px; align-items:center;">
          <button class="intro-mute-btn" id="intro-mute-btn">${state.muted ? '🔇 AUDIO OFF' : '🔊 AUDIO ON'}</button>
          <a href="/" class="intro-mute-btn" style="text-decoration:none;">HOME (/)</a>
        </div>
      </div>

      <main class="intro-center">
        <div class="intro-title-wrap visible" id="intro-title-wrap" style="margin-top:0; gap:18px;">
          <h1 class="intro-main-title" id="intro-main-title">READY TO BE DHRUV?</h1>
          <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:10px;">
            <button class="intro-enter-btn" id="intro-enter-btn">[ ENTER THE ROOM ]</button>
            ${hasSave && onContinue ? '<button class="intro-enter-btn" id="intro-continue-btn">[ CONTINUE ]</button>' : ''}
          </div>
        </div>
      </main>
    </div>
  `;

  const stageEl = document.getElementById('intro-stage');
  const mainTitle = document.getElementById('intro-main-title');
  const enterBtn = document.getElementById('intro-enter-btn');
  const continueBtn = document.getElementById('intro-continue-btn');
  const muteBtn = document.getElementById('intro-mute-btn');

  let entered = false;

  muteBtn.addEventListener('click', () => {
    SoundEngine.init();
    onToggleMute();
    muteBtn.textContent = state.muted ? '🔇 AUDIO OFF' : '🔊 AUDIO ON';
  });

  enterBtn.addEventListener('mouseenter', () => {
    if (entered) return;
    SoundEngine.playHoverGlitch();
    glitchEngine.triggerMicroGlitch({ rgb: true, bands: true, duration: 140 });
    glitchEngine.corruptTextBriefly(mainTitle, 160);
  });

  enterBtn.addEventListener('click', () => {
    if (entered) return;
    entered = true;
    enterBtn.disabled = true;

    SoundEngine.init();
    SoundEngine.playStartup();
    glitchEngine.triggerMicroGlitch({ rgb: true, bands: true, staticBurst: true, duration: 240 });

    stageEl.classList.add('exiting');
    window.setTimeout(() => {
      onEnterRoom();
    }, 450);
  });

  if (continueBtn && onContinue) {
    continueBtn.addEventListener('click', () => {
      if (entered) return;
      entered = true;
      SoundEngine.init();
      SoundEngine.playClick();
      onContinue();
    });
  }
}
