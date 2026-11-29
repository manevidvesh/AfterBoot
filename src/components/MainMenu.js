// ============================================================================
// Main Menu (Redirects cleanly to the 404-First Opening on 404 Routes)
// ============================================================================

import { mountIntroScreen } from './IntroScreen.js';

export function mountMainMenu(rootEl, { state, hasSave, glitchEngine, onToggleMute, onContinue, onNewGame }) {
  mountIntroScreen(rootEl, {
    state,
    hasSave,
    glitchEngine,
    onToggleMute,
    onEnterRoom: onNewGame,
    onContinue
  });
}
