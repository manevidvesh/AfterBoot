// ============================================================================
// Opening Screen: "READY TO BE DHRUV?" (Matches AfterBootOS Desktop Aesthetic)
// ============================================================================

import { SoundEngine } from '../engines/SoundEngine.js';

export function mountIntroScreen(rootEl, { state, hasSave = false, glitchEngine, onToggleMute, onEnterRoom, onContinue }) {
  glitchEngine.setIntensity(0.14);
  glitchEngine.startAmbient();

  rootEl.innerHTML = `
    <div class="intro-stage" id="intro-stage">
      <div class="intro-crt-glow"></div>

      <div class="intro-topbar">
        <span>AFTERBOOT_TERMINAL // MEM_SECTOR 00</span>
        <div style="display:flex; gap:8px; align-items:center;">
          <button class="retro-btn intro-topbar-btn" id="intro-mute-btn">${state.muted ? '🔇 AUDIO OFF' : '🔊 AUDIO ON'}</button>
          <a href="/" class="retro-btn intro-topbar-btn" style="text-decoration:none;">HOME (/)</a>
        </div>
      </div>

      <main class="intro-center">
        <section class="intro-window retro-panel" aria-labelledby="intro-main-title">
          <div class="window-titlebar">
            <div class="window-title-left">
              <span>🖥️</span>
              <span class="window-title-text">AfterBootOS — Memory Recovery</span>
            </div>
            <div class="window-controls" aria-hidden="true">
              <span class="retro-btn win-ctrl-btn">_</span>
              <span class="retro-btn win-ctrl-btn">×</span>
            </div>
          </div>

          <div class="intro-window-body">
            <div class="intro-eyebrow">OCT 14, 2004 // UNOPENED SESSION DETECTED</div>
            <h1 class="intro-window-title" id="intro-main-title">READY TO BE DHRUV?</h1>

            <div class="intro-story-box retro-inset">
              <p>
                Rain streaks against the bedroom window. Across the floor, the old computer on the study table is already humming softly in the dark.
              </p>
            </div>

            <div class="intro-btn-row">
              <button class="retro-btn primary intro-action-btn" id="intro-enter-btn">[ ENTER THE ROOM ]</button>
              ${hasSave && onContinue ? '<button class="retro-btn intro-action-btn" id="intro-continue-btn">[ CONTINUE ]</button>' : ''}
            </div>
          </div>

          <div class="window-statusbar">
            <span class="win-status-left">Route missing — bedroom memory active</span>
            <span class="win-status-right">AfterBootOS</span>
          </div>
        </section>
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
    }, 650);
  });

  if (continueBtn && onContinue) {
    continueBtn.addEventListener('click', () => {
      if (entered) return;
      entered = true;
      continueBtn.disabled = true;
      SoundEngine.init();
      SoundEngine.playClick();
      stageEl.classList.add('exiting');
      window.setTimeout(() => {
        onContinue();
      }, 450);
    });
  }
}
