// ============================================================================
// Main Menu ("NEW GAME" / "CONTINUE") with Checkpoint Summary & Audio Toggle
// ============================================================================

import { STAGE_DESCRIPTIONS } from '../engines/StoryEngine.js';
import { COMMAND_SEQUENCE } from '../engines/CommandManager.js';
import { SoundEngine } from '../engines/SoundEngine.js';

export function mountMainMenu(rootEl, { state, hasSave, glitchEngine, onToggleMute, onContinue, onNewGame }) {
  glitchEngine.setIntensity(0.18);
  glitchEngine.startAmbient();

  const savedLabel = hasSave
    ? `${STAGE_DESCRIPTIONS[state.stage] || `Stage ${state.stage}`} • Objectives: ${state.completedCommands.length}/${COMMAND_SEQUENCE.length}`
    : 'No saved memory found yet. Start a New Game to begin.';

  rootEl.innerHTML = `
    <div class="intro-stage" id="main-menu-screen">
      <div class="intro-crt-glow"></div>

      <div class="intro-topbar">
        <span>KEEPSAKE_OS // MAIN_MENU</span>
        <button class="intro-mute-btn" id="menu-mute-btn">${state.muted ? '🔇 AUDIO OFF' : '🔊 AUDIO ON'}</button>
      </div>

      <main class="intro-center">
        <div class="intro-terminal-lines" style="min-height:auto; gap:6px;">
          <div class="intro-line visible dimmed" style="font-size:12px; letter-spacing:1.4px;">
            THE TARA &amp; DHRUV PROJECT
          </div>
        </div>

        <div class="intro-title-wrap visible" style="margin-top:0; gap:18px;">
          <h1 class="intro-main-title" id="menu-title">KEEPSAKE // 2004</h1>

          <div style="display:flex; flex-direction:column; gap:12px; width:min(300px, 84vw);">
            <button class="intro-enter-btn" id="menu-continue-btn" ${hasSave ? '' : 'disabled'}>
              [ CONTINUE ]
            </button>
            <button class="intro-enter-btn" id="menu-newgame-btn">
              [ NEW GAME ]
            </button>
          </div>

          <div class="intro-sub-note" id="menu-save-status" style="max-width:460px; line-height:1.5;">
            ${savedLabel}
          </div>
        </div>
      </main>
    </div>
  `;

  const menuTitle = document.getElementById('menu-title');
  const continueBtn = document.getElementById('menu-continue-btn');
  const newGameBtn = document.getElementById('menu-newgame-btn');
  const muteBtn = document.getElementById('menu-mute-btn');

  muteBtn.addEventListener('click', () => {
    SoundEngine.init();
    onToggleMute();
    muteBtn.textContent = state.muted ? '🔇 AUDIO OFF' : '🔊 AUDIO ON';
  });

  [continueBtn, newGameBtn].forEach((btn) => {
    if (!btn) return;
    btn.addEventListener('mouseenter', () => {
      if (btn.disabled) return;
      SoundEngine.playHoverGlitch();
      glitchEngine.triggerMicroGlitch({ rgb: true, bands: true, duration: 140 });
      glitchEngine.corruptTextBriefly(menuTitle, 160);
    });
  });

  continueBtn.addEventListener('click', () => {
    if (!hasSave) return;
    SoundEngine.init();
    SoundEngine.playClick();
    onContinue();
  });

  newGameBtn.addEventListener('click', () => {
    SoundEngine.init();
    SoundEngine.playClick();
    onNewGame();
  });
}
