// ============================================================================
// System Tools: Memory Progress / Hint Log, Settings, & Final Keyword Puzzle
// ============================================================================

import { STAGE_DESCRIPTIONS } from '../engines/StoryEngine.js';
import { PUZZLES } from '../data/puzzleData.js';
import { PuzzleEngine } from '../engines/PuzzleEngine.js';
import { SoundEngine } from '../engines/SoundEngine.js';

export function renderMemoryTimeline(container, winApi, { getState, initialTab = 'checklist' }) {
  let tab = initialTab;

  const renderUI = () => {
    const s = getState();
    const showEndMeta = s.stage >= 6 || s.unlockedFolders.includes('last_memory');

    winApi.setTitle(tab === 'log' ? '📄 SYSTEM.LOG' : '❓ Memory Progress & Clues');
    winApi.setStatus(
      tab === 'log' ? `${(s.systemLog || []).length} entry(s)` : `Current: Stage ${s.stage} / 8`,
      showEndMeta ? 'ARCHIVE STATUS' : 'Notebook'
    );

    const checklist = [
      {
        label: 'Unlock TARA folder',
        hint: 'Check the NOTHING folder or dhruv_notes.txt on the desktop.',
        done: s.completedPuzzles.includes('tara_password')
      },
      {
        label: 'Read letters & notes, explore memories, and open OUR_SONGS',
        hint: 'Open TARA → letters_and_notes and read at least two notes, then check OUR_SONGS.',
        done: s.stage >= 3
      },
      {
        label: 'Identify corrupted song in OUR_SONGS',
        hint: 'Read ticket_stub_back.txt inside TARA → letters_and_notes.',
        done: s.completedPuzzles.includes('song_id')
      },
      {
        label: 'Reconstruct missing Observatory photo in FORGOTTEN',
        hint: PUZZLES.photo_reconstruct.hint,
        done: s.completedPuzzles.includes('photo_reconstruct')
      },
      {
        label: 'Unlock final memory key in FORGOTTEN (unlock_last_memory.key)',
        hint: PUZZLES.final_phrase.hint,
        done: s.completedPuzzles.includes('final_phrase')
      },
      {
        label: 'Open THE_LAST_MEMORY & listen to TARA_LAST_RECORDING.wav',
        hint: 'Double-click THE_LAST_MEMORY on the desktop once unlocked.',
        done: s.stage >= 7
      }
    ];

    const logLines = (s.systemLog && s.systemLog.length)
      ? s.systemLog
      : ['[BOOT] Session started on AfterBootOS v2.04.'];

    container.innerHTML = `
      <div style="display:flex; gap:6px; margin-bottom:8px;">
        <button type="button" class="retro-btn ${tab === 'checklist' ? 'primary' : ''}" id="tl-tab-check">Checklist</button>
        <button type="button" class="retro-btn ${tab === 'log' ? 'primary' : ''}" id="tl-tab-log">SYSTEM.LOG</button>
      </div>
      <div id="tl-body" style="display:flex; flex-direction:column; gap:8px; flex:1; min-height:0;"></div>
    `;

    container.querySelector('#tl-tab-check').addEventListener('click', () => {
      SoundEngine.playClick();
      tab = 'checklist';
      renderUI();
    });
    container.querySelector('#tl-tab-log').addEventListener('click', () => {
      SoundEngine.playClick();
      tab = 'log';
      renderUI();
    });

    const bodyEl = container.querySelector('#tl-body');

    if (tab === 'log') {
      bodyEl.innerHTML = `
        <div class="retro-inset selectable" style="padding:10px; font-family:var(--font-mono); font-size:11.5px; line-height:1.65; flex:1; overflow:auto; white-space:pre-wrap; background:#121722; color:#cdd8eb;">
${logLines.join('\n')}${showEndMeta ? `\n\n-----------------------------\nUSER: DHRUV — ACTIVE\nTARA: ARCHIVED\nLAST SUCCESSFUL SESSION: OCT 23, 2004` : ''}
        </div>
      `;
      return;
    }

    bodyEl.innerHTML = `
      <div class="puzzle-card">
        <strong>${STAGE_DESCRIPTIONS[s.stage] || ''}</strong>
        <div style="font-size:12px; color:var(--ink-muted);">
          This computer saves your progress automatically in this browser.
        </div>
      </div>
      <div class="retro-inset" style="padding:10px; display:flex; flex-direction:column; gap:8px; flex:1; overflow:auto;">
        ${checklist
          .map(
            (item, idx) => `
            <div style="display:flex; flex-direction:column; gap:4px;">
              <div style="display:flex; gap:8px; align-items:center; justify-content:space-between; font-size:12.5px; ${item.done ? 'color:var(--ink-muted); text-decoration:line-through;' : ''}">
                <span>${item.done ? '☑' : '☐'} ${item.label}</span>
                <button type="button" class="retro-btn tl-hint-btn" data-idx="${idx}" style="font-size:11px; padding:2px 6px;">Hint</button>
              </div>
              <div class="hint-reveal-box" id="tl-hint-${idx}" style="display:none;">${item.hint}</div>
            </div>`
          )
          .join('')}
      </div>
    `;

    bodyEl.querySelectorAll('.tl-hint-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        SoundEngine.playClick();
        const box = bodyEl.querySelector(`#tl-hint-${btn.dataset.idx}`);
        if (!box) return;
        const shown = box.style.display !== 'none';
        box.style.display = shown ? 'none' : 'block';
        btn.textContent = shown ? 'Hint' : 'Hide';
      });
    });
  };

  renderUI();
}

export function renderFinalPhrasePuzzle(container, winApi, { getState, onSolvedPhrase }) {
  const s = getState();
  const solved = s.completedPuzzles.includes('final_phrase');
  winApi.setTitle('🔑 unlock_last_memory.key');
  winApi.setStatus(solved ? 'Verified' : 'Awaiting Answer', 'FORGOTTEN');

  container.innerHTML = `
    <div class="puzzle-card">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <strong>Encrypted Autumn Memory Lock</strong>
        <button type="button" class="retro-btn" id="final-hint-btn">Show Hint</button>
      </div>
      <div style="font-size:12.5px; line-height:1.5;">
        "What did I always call you whenever you stared up at the night sky instead of answering me?"
      </div>
      <div id="final-hint-box" class="hint-reveal-box" style="display:none;">${PUZZLES.final_phrase.hint}</div>
      <div style="display:flex; gap:8px;">
        <input type="text" class="retro-input retro-inset" id="final-phrase-input" placeholder="Enter nickname..." ${solved ? 'disabled value="Astronomer"' : ''} />
        <button class="retro-btn primary" id="final-phrase-btn" ${solved ? 'disabled' : ''}>${solved ? '✓ Unlocked' : 'Verify'}</button>
      </div>
      <div id="final-phrase-msg" style="font-size:12px; color:#8f2434;"></div>
    </div>
  `;

  const finalHintBtn = container.querySelector('#final-hint-btn');
  const finalHintBox = container.querySelector('#final-hint-box');
  if (finalHintBtn && finalHintBox) {
    finalHintBtn.addEventListener('click', () => {
      SoundEngine.playClick();
      const shown = finalHintBox.style.display !== 'none';
      finalHintBox.style.display = shown ? 'none' : 'block';
      finalHintBtn.textContent = shown ? 'Show Hint' : 'Hide Hint';
    });
  }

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

export function renderSettingsWindow(container, winApi, { getState, onVolumeChange, onToggleMute, onResetGame, onOpenSystemLog }) {
  const s = getState();
  winApi.setTitle('⚙ System & Save Settings');
  winApi.setStatus('AfterBootOS 2.04', 'Local Save Active');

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
      <strong>System Tools &amp; Save Data</strong>
      <div style="font-size:12px; color:var(--ink-muted);">
        Current Stage: ${s.stage} / 8 • Puzzles Solved: ${s.completedPuzzles.length} / 4
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="retro-btn" id="set-syslog-btn">📄 Open SYSTEM.LOG</button>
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
    renderSettingsWindow(container, winApi, { getState, onVolumeChange, onToggleMute, onResetGame, onOpenSystemLog });
  });

  const logBtn = container.querySelector('#set-syslog-btn');
  if (logBtn && onOpenSystemLog) {
    logBtn.addEventListener('click', () => {
      SoundEngine.playClick();
      onOpenSystemLog();
    });
  }

  container.querySelector('#set-reset-btn').addEventListener('click', () => {
    if (window.confirm('Erase saved memory progress and restart from the beginning?')) {
      onResetGame();
    }
  });
}
