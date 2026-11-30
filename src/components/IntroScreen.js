// ============================================================================
// Opening Screen: "READY TO BE DHRUV?" (Matches AfterBootOS Desktop Aesthetic)
// ============================================================================

import { SoundEngine } from '../engines/SoundEngine.js';

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}

export function mountIntroScreen(rootEl, { state, hasSave = false, glitchEngine, onToggleMute, onEnterRoom, onContinue }) {
  glitchEngine.setIntensity(0.14);
  glitchEngine.startAmbient();
  const missingPath = escapeHtml(window.location.pathname || '/missing');

  rootEl.innerHTML = `
    <div class="intro-stage" id="intro-stage">
      <div class="intro-crt-glow"></div>
      <div class="intro-motes" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>

      <div class="intro-topbar">
        <span style="display:inline-flex; align-items:center; gap:6px;"><span class="intro-live-dot is-404" aria-hidden="true"></span>AFTERBOOT_TERMINAL // HTTP 404</span>
        <div style="display:flex; gap:8px; align-items:center;">
          <button class="retro-btn intro-topbar-btn" id="intro-mute-btn" aria-label="Toggle audio mute" aria-pressed="${state.muted ? 'true' : 'false'}">${state.muted ? '🔇 AUDIO OFF' : '🔊 AUDIO ON'}</button>
          <a href="/" class="retro-btn intro-topbar-btn" style="text-decoration:none;">HOME (/)</a>
        </div>
      </div>

      <main class="intro-center">
        <section class="intro-window retro-panel" aria-labelledby="intro-main-title">
          <div class="window-titlebar">
            <div class="window-title-left">
              <span>🖥️</span>
              <span class="window-title-text">AfterBootOS — 404 Memory Recovery</span>
            </div>
            <div class="window-controls" aria-hidden="true">
              <span class="retro-btn win-ctrl-btn">_</span>
              <span class="retro-btn win-ctrl-btn">×</span>
            </div>
          </div>

          <div class="intro-window-body">
            <div class="intro-eyebrow">HTTP 404 // PAGE NOT FOUND (${missingPath})</div>
            <h1 class="intro-window-title" id="intro-main-title">READY TO BE DHRUV?</h1>

            <div class="intro-story-box retro-inset">
              <p>
                Rain streaks against the bedroom window. Across the floor, the old computer on the study table is already humming softly in the dark.
              </p>
              <p class="intro-missing-note">
                Nothing exists at <code>${missingPath}</code> — only an unplugged 2004 memory remains here. You can return Home anytime or step inside the room.
              </p>
            </div>

            <div class="intro-btn-row">
              <button class="retro-btn primary intro-action-btn" id="intro-enter-btn">[ ENTER THE ROOM ]</button>
              ${hasSave && onContinue ? '<button class="retro-btn intro-action-btn" id="intro-continue-btn">[ CONTINUE ]</button>' : ''}
              <a href="/" class="retro-btn intro-action-btn">← Return Home (/)</a>
            </div>
          </div>

          <div class="window-statusbar">
            <span class="win-status-left"><span class="intro-standby-dot" aria-hidden="true"></span>404 Not Found — bedroom memory active</span>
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
    muteBtn.setAttribute('aria-pressed', state.muted ? 'true' : 'false');
  });

  enterBtn.addEventListener('click', () => {
    if (entered) return;
    entered = true;
    enterBtn.disabled = true;

    SoundEngine.init();
    SoundEngine.playStartup();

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
