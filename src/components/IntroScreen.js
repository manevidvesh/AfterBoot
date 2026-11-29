// ============================================================================
// 404-First Opening Screen: "ERROR 404 — SECTOR NOT FOUND"
// ============================================================================

import { SoundEngine } from '../engines/SoundEngine.js';

export function mountIntroScreen(rootEl, { state, hasSave = false, glitchEngine, onToggleMute, onEnterRoom, onContinue }) {
  glitchEngine.setIntensity(0.18);
  glitchEngine.startAmbient();

  const missingPath = window.location.pathname || '/404';

  rootEl.innerHTML = `
    <div class="intro-stage" id="intro-stage">
      <div class="intro-crt-glow"></div>

      <div class="intro-topbar">
        <span>HTTP 404 // MEM_SECTOR_04</span>
        <div style="display:flex; gap:8px; align-items:center;">
          <button class="intro-mute-btn" id="intro-mute-btn">${state.muted ? '🔇 AUDIO OFF' : '🔊 AUDIO ON'}</button>
          <a href="/" class="intro-mute-btn" style="text-decoration:none;">HOME (/)</a>
        </div>
      </div>

      <main class="intro-center">
        <div class="intro-terminal-lines" style="min-height:auto; gap:8px;">
          <div class="intro-line visible" id="intro-l1">
            HTTP 404 — ROUTE NOT FOUND: <code id="intro-missing-path"></code>
          </div>
          <div class="intro-line visible dimmed" id="intro-l2" style="font-size:12.5px;">
            The page you requested does not exist. Only an old computer still humming in Dhruv&apos;s room remains.
          </div>
        </div>

        <div class="intro-title-wrap visible" id="intro-title-wrap" style="margin-top:8px;">
          <h1 class="intro-main-title" id="intro-main-title">404 // MEMORY NOT FOUND</h1>
          <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:10px;">
            <button class="intro-enter-btn" id="intro-enter-btn">[ INVESTIGATE SECTOR ]</button>
            ${hasSave && onContinue ? '<button class="intro-enter-btn" id="intro-continue-btn">[ CONTINUE RECOVERY ]</button>' : ''}
            <a href="/" class="intro-enter-btn" style="text-decoration:none;">[ RETURN HOME ]</a>
          </div>
          <div class="intro-sub-note" id="intro-sub-note">
            Enter the 3D bedroom and switch on the computer to trace what was lost.
          </div>
        </div>
      </main>
    </div>
  `;

  const pathCode = document.getElementById('intro-missing-path');
  if (pathCode) pathCode.textContent = missingPath;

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
