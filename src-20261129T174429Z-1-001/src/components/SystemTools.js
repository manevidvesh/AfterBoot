// ============================================================================
// System Tools: Memory Progress / Hint Log, Settings, & Final Keyword Puzzle
// ============================================================================

import { STAGE_DESCRIPTIONS } from '../engines/StoryEngine.js';
import { PUZZLES } from '../data/puzzleData.js';
import { PuzzleEngine } from '../engines/PuzzleEngine.js';
import { SoundEngine } from '../engines/SoundEngine.js';

export function renderMemoryTimeline(container, winApi, { getState }) {
  const s = getState();
  winApi.setTitle('❓ Memory Progress & Clues');
  winApi.setStatus(`Current: Stage ${s.stage} / 8`, 'Notebook');

  const checklist = [
    { label: 'Unlock TARA folder (Hint: NOTHING folder)', done: s.completedPuzzles.includes('tara_password') },
    { label: 'Explore memories & open OUR_SONGS', done: s.stage >= 3 },
    { label: 'Identify corrupted song in OUR_SONGS (Hint: ticket stub)', done: s.completedPuzzles.includes('song_id') },
    { label: 'Reconstruct missing Observatory photo in FORGOTTEN', done: s.completedPuzzles.includes('photo_reconstruct') },
    { label: 'Repair fragmented autumn voice note in FORGOTTEN', done: s.completedPuzzles.includes('audio_order') },
    { label: 'Answer encrypted journal phrase in FORGOTTEN', done: s.completedPuzzles.includes('final_phrase') },
    { label: 'Open THE_LAST_MEMORY & listen to TARA_LAST_RECORDING.wav', done: s.stage >= 7 }
  ];

  container.innerHTML = `
    <div class="puzzle-card">
      <strong>${STAGE_DESCRIPTIONS[s.stage] || ''}</strong>
      <div style="font-size:12px; color:var(--ink-muted);">
        This computer saves your progress automatically in this browser.
      </div>
    </div>
    <div class="retro-inset" style="padding:10px; display:flex; flex-direction:column; gap:7px; flex:1; overflow:auto;">
      ${checklist
        .map(
          (item) => `
          <div style="display:flex; gap:8px; align-items:center; font-size:12.5px; ${item.done ? 'color:var(--ink-muted); text-decoration:line-through;' : ''}">
            <span>${item.done ? '☑' : '☐'}</span>
            <span>${item.label}</span>
          </div>`
        )
        .join('')}
    </div>
  `;
}

export function renderFinalPhrasePuzzle(container, winApi, { getState, onSolvedPhrase }) {
  const s = getState();
  const solved = s.completedPuzzles.includes('final_phrase');
  winApi.setTitle('🔑 unlock_last_memory.key');
  winApi.setStatus(solved ? 'Verified' : 'Awaiting Answer', 'FORGOTTEN');

  container.innerHTML = `
    <div class="puzzle-card">
      <div><strong>Encrypted Autumn Memory Lock</strong></div>
      <div style="font-size:12.5px; line-height:1.5;">
        "What did I always call you whenever you stared up at the night sky instead of answering me?"
      </div>
      <div style="font-size:11.5px; color:var(--ink-muted);">Hint: ${PUZZLES.final_phrase.hint}</div>
      <div style="display:flex; gap:8px;">
        <input type="text" class="retro-input retro-inset" id="final-phrase-input" placeholder="Enter nickname..." ${solved ? 'disabled value="Astronomer"' : ''} />
        <button class="retro-btn primary" id="final-phrase-btn" ${solved ? 'disabled' : ''}>${solved ? '✓ Unlocked' : 'Verify'}</button>
      </div>
      <div id="final-phrase-msg" style="font-size:12px; color:#8f2434;"></div>
    </div>
  `;

  if (!solved) {
    const input = container.querySelector('#final-phrase-input');
    const btn = container.querySelector('#final-phrase-btn');
    const msg = container.querySelector('#final-phrase-msg');

    const submit = () => {
      if (PuzzleEngine.checkFinalPhrase(input.value)) {
        SoundEngine.playPuzzleSolved();
        onSolvedPhrase();
        renderFinalPhrasePuzzle(container, winApi, { getState, onSolvedPhrase });
      } else {
        SoundEngine.playError();
        msg.textContent = 'Not quite. Read rules_for_dhruv.txt or search Chat for "stars".';
      }
    };

    btn.addEventListener('click', submit);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') submit();
    });
  }
}

export function renderSettingsWindow(container, winApi, { getState, onVolumeChange, onToggleMute, onResetGame }) {
  const s = getState();
  winApi.setTitle('⚙ System & Save Settings');
  winApi.setStatus('KeepsakeOS 2.04', 'Local Save Active');

  container.innerHTML = `
    <div class="puzzle-card">
      <strong>Audio Preferences</strong>
      <label style="display:flex; align-items:center; gap:10px; font-size:12.5px;">
        Volume:
        <input type="range" id="set-vol" min="0" max="1" step="0.05" value="${s.volume}" />
        <span id="set-vol-pct">${Math.round(s.volume * 100)}%</span>
      </label>
      <div>
        <button class="retro-btn" id="set-mute-btn">${s.muted ? 'Unmute All Sound' : 'Mute All Sound'}</button>
      </div>
    </div>
    <div class="puzzle-card">
      <strong>Save Data & Replay</strong>
      <div style="font-size:12px; color:var(--ink-muted);">
        Current Stage: ${s.stage} / 8 • Puzzles Solved: ${s.completedPuzzles.length} / 5
      </div>
      <div>
        <button class="retro-btn" id="set-reset-btn" style="color:#8f2434;">Reset Game Progress (Start Over)</button>
      </div>
    </div>
    <div class="puzzle-card">
      <strong>About &amp; Disclosures</strong>
      <div style="font-size:11.5px; color:var(--ink-muted); line-height:1.45;">
        All conversations, memories, and puzzles run 100% locally with deterministic matching (no live AI API calls). All visuals and audio are procedurally generated via HTML5 Canvas, inline SVG, and Web Audio API.
      </div>
    </div>
  `;

  container.querySelector('#set-vol').addEventListener('input', (e) => {
    const v = parseFloat(e.target.value);
    container.querySelector('#set-vol-pct').textContent = `${Math.round(v * 100)}%`;
    onVolumeChange(v);
  });

  container.querySelector('#set-mute-btn').addEventListener('click', () => {
    onToggleMute();
    renderSettingsWindow(container, winApi, { getState, onVolumeChange, onToggleMute, onResetGame });
  });

  container.querySelector('#set-reset-btn').addEventListener('click', () => {
    if (window.confirm('Erase saved memory progress and restart from the beginning?')) {
      onResetGame();
    }
  });
}
