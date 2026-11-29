// ============================================================================
// OUR_SONGS Retro Tape & Music Player (+ Song ID & Broken Audio Fragment Puzzles)
// ============================================================================

import { TRACKS, AUDIO_FRAGMENTS_PUZZLE } from '../data/memoryDatabase.js';
import { renderPhotoToCanvas } from '../data/photoGenerator.js';
import { PUZZLES } from '../data/puzzleData.js';
import { PuzzleEngine } from '../engines/PuzzleEngine.js';
import { SoundEngine } from '../engines/SoundEngine.js';

export function renderMusicPlayer(container, winApi, {
  initialTrackId,
  openAudioPuzzle = false,
  getState,
  onSolvedSongId,
  onSolvedAudioOrder,
  onWeirdBackwardsRef
}) {
  const state = getState();
  const visibleTracks = TRACKS.filter(
    (t) => !t.unlockedBy || state.completedPuzzles.includes(t.unlockedBy)
  );

  let currentTrack = visibleTracks.find((t) => t.id === initialTrackId) || visibleTracks[0];
  let playing = false;
  let elapsed = 0;
  let backwardsGlitch = false;
  let tab = openAudioPuzzle ? 'fragments' : 'player';
  let fragmentOrder = ['frag_3', 'frag_1', 'frag_4', 'frag_2'];

  if (onWeirdBackwardsRef) {
    onWeirdBackwardsRef(() => {
      if (!playing || getState().stage >= 7) return;
      backwardsGlitch = true;
      window.setTimeout(() => {
        backwardsGlitch = false;
      }, 3200);
    });
  }

  let tickTimer = null;
  let animId = null;

  const stopPlayback = () => {
    playing = false;
    if (tickTimer) {
      clearInterval(tickTimer);
      tickTimer = null;
    }
    SoundEngine.stopTrackLoop();
  };

  const renderUI = () => {
    const curState = getState();
    const songIdSolved = curState.completedPuzzles.includes('song_id');
    const audioOrderSolved = curState.completedPuzzles.includes('audio_order');

    winApi.setTitle('🎵 OUR_SONGS — Tape Deck');
    winApi.setStatus(
      playing ? `Playing: ${currentTrack.filename}` : 'Stopped',
      `${visibleTracks.length} track(s)`
    );

    const displayTitle =
      currentTrack.id === 'corrupted_track' && songIdSolved
        ? currentTrack.solvedTitle
        : currentTrack.title;

    container.innerHTML = `
      <div class="player-layout">
        <div style="display:flex; gap:6px;">
          <button class="retro-btn ${tab === 'player' ? 'primary' : ''}" id="tab-player">Tape Deck</button>
          ${curState.stage >= 4 ? `<button class="retro-btn ${tab === 'fragments' ? 'primary' : ''}" id="tab-frag">Repair Tape (${audioOrderSolved ? 'Repaired' : 'Puzzle'})</button>` : ''}
        </div>
        <div id="music-tab-body" style="display:flex; flex-direction:column; gap:8px; flex:1; min-height:0;"></div>
      </div>
    `;

    container.querySelector('#tab-player').addEventListener('click', () => {
      SoundEngine.playClick();
      tab = 'player';
      renderUI();
    });

    const fragBtn = container.querySelector('#tab-frag');
    if (fragBtn) {
      fragBtn.addEventListener('click', () => {
        SoundEngine.playClick();
        stopPlayback();
        tab = 'fragments';
        renderUI();
      });
    }

    const body = container.querySelector('#music-tab-body');

    if (tab === 'fragments') {
      body.innerHTML = `
        <div class="puzzle-card">
          <div style="display:flex; gap:10px; align-items:center;">
            <canvas id="frag-photo-preview" width="128" height="88" class="retro-inset" style="flex-shrink:0; filter:${audioOrderSolved ? 'none' : 'grayscale(0.75) contrast(1.12)'};"></canvas>
            <div style="display:flex; flex-direction:column; gap:4px;">
              <strong>Observatory Hill Memory — Recover Voice Tape</strong>
              <div style="font-size:12px; color:var(--ink-muted);">${PUZZLES.audio_order.hint}</div>
            </div>
          </div>
          <div class="fragment-list" id="frag-list"></div>
          <div style="display:flex; gap:8px; align-items:center;">
            <button class="retro-btn primary" id="frag-verify-btn" ${audioOrderSolved ? 'disabled' : ''}>
              ${audioOrderSolved ? '✓ Memory Restored' : 'Restore Recording'}
            </button>
            <span id="frag-msg" style="font-size:12px; color:var(--accent);"></span>
          </div>
        </div>
      `;

      const prevCanvas = body.querySelector('#frag-photo-preview');
      if (prevCanvas) {
        renderPhotoToCanvas(prevCanvas, 'observatory_night', !audioOrderSolved);
      }

      const list = body.querySelector('#frag-list');
      fragmentOrder.forEach((fid, idx) => {
        const frag = AUDIO_FRAGMENTS_PUZZLE.find((f) => f.id === fid);
        const row = document.createElement('div');
        row.className = 'fragment-row';
        row.innerHTML = `
          <button class="retro-btn" data-play="${fid}" title="Listen">▶</button>
          <div style="flex:1;">
            <div style="font-family:var(--font-mono); font-size:11px; color:var(--ink-muted);">${frag.label}</div>
            <div>${frag.line}</div>
          </div>
          <button class="retro-btn" data-up="${idx}" ${idx === 0 || audioOrderSolved ? 'disabled' : ''}>↑</button>
          <button class="retro-btn" data-dn="${idx}" ${idx === fragmentOrder.length - 1 || audioOrderSolved ? 'disabled' : ''}>↓</button>
        `;
        row.querySelector(`[data-play="${fid}"]`).addEventListener('click', () => {
          SoundEngine.playFragmentTone(frag.toneHz);
        });
        row.querySelector(`[data-up="${idx}"]`).addEventListener('click', () => {
          SoundEngine.playClick();
          [fragmentOrder[idx - 1], fragmentOrder[idx]] = [fragmentOrder[idx], fragmentOrder[idx - 1]];
          renderUI();
        });
        row.querySelector(`[data-dn="${idx}"]`).addEventListener('click', () => {
          SoundEngine.playClick();
          [fragmentOrder[idx + 1], fragmentOrder[idx]] = [fragmentOrder[idx], fragmentOrder[idx + 1]];
          renderUI();
        });
        list.appendChild(row);
      });

      body.querySelector('#frag-verify-btn').addEventListener('click', () => {
        const msg = body.querySelector('#frag-msg');
        if (PuzzleEngine.isAudioOrderSolved(fragmentOrder)) {
          SoundEngine.playPuzzleSolved();
          onSolvedAudioOrder();
          renderUI();
        } else {
          SoundEngine.playError();
          msg.textContent = 'Not quite — listen from "little light is on" to "Look up... Astronomer".';
        }
      });
      return;
    }

    // Main Tape Deck View
    body.innerHTML = `
      <div class="player-deck">
        <div class="player-screen-row">
          <span id="deck-title">${displayTitle}</span>
          <span id="deck-time">0:00 / 0:${String(currentTrack.duration).padStart(2, '0')}</span>
        </div>
        <canvas class="player-waveform" id="wave-canvas" width="440" height="54"></canvas>
        <div class="player-caption-box" id="deck-caption">Press Play to listen to this memory.</div>
        <div class="player-progress-wrap">
          <span id="deck-elapsed">0:00</span>
          <input type="range" class="player-progress" id="deck-seek" min="0" max="${currentTrack.duration}" value="${elapsed}" />
          <span>0:${String(currentTrack.duration).padStart(2, '0')}</span>
        </div>
        <div class="player-controls">
          <div style="display:flex; gap:6px;">
            <button class="retro-btn primary" id="deck-play-btn">${playing ? '❚❚ Pause' : '▶ Play'}</button>
            <button class="retro-btn" id="deck-stop-btn">■ Stop</button>
          </div>
          <span style="font-family:var(--font-mono); font-size:11px; color:#9eb4db;" id="deck-mode">
            ${backwardsGlitch ? '◄◄ REWINDING?' : playing ? '● PLAYING' : 'IDLE'}
          </span>
        </div>
      </div>

      ${currentTrack.id === 'corrupted_track' && !songIdSolved ? `
        <div class="puzzle-card">
          <div><strong>Untitled Track Detected:</strong> What is the real name of this song?</div>
          <div style="font-size:11.5px; color:var(--ink-muted);">${PUZZLES.song_id.hint}</div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${PUZZLES.song_id.options
              .map((opt) => `<button class="retro-btn song-opt-btn" data-opt="${opt}">${opt}</button>`)
              .join('')}
          </div>
          <div style="display:flex; gap:6px;">
            <input type="text" class="retro-input retro-inset" id="song-id-input" placeholder="Or type song title..." />
            <button class="retro-btn primary" id="song-id-submit">Identify</button>
          </div>
          <div id="song-id-msg" style="font-size:12px; color:#8f2434;"></div>
        </div>
      ` : ''}

      <div class="playlist-box retro-inset" id="playlist-box"></div>
    `;

    const playlistBox = body.querySelector('#playlist-box');
    const available = TRACKS.filter(
      (t) => !t.unlockedBy || getState().completedPuzzles.includes(t.unlockedBy)
    );
    for (const tr of available) {
      const btn = document.createElement('button');
      const trTitle = tr.id === 'corrupted_track' && songIdSolved ? tr.solvedTitle : tr.title;
      btn.className = `track-row ${tr.id === currentTrack.id ? 'active' : ''} ${tr.mood === 'weird' && !songIdSolved ? 'weird' : ''}`;
      btn.innerHTML = `<span>${tr.filename} — ${trTitle}</span><span>0:${String(tr.duration).padStart(2, '0')}</span>`;
      btn.addEventListener('click', () => {
        SoundEngine.playClick();
        stopPlayback();
        currentTrack = tr;
        elapsed = 0;
        renderUI();
        startPlayback();
      });
      playlistBox.appendChild(btn);
    }

    const updateProgressUI = () => {
      const seek = body.querySelector('#deck-seek');
      const elSpan = body.querySelector('#deck-elapsed');
      const timeSpan = body.querySelector('#deck-time');
      const capEl = body.querySelector('#deck-caption');
      const modeEl = body.querySelector('#deck-mode');
      if (!seek) return;

      const sec = Math.max(0, Math.min(currentTrack.duration, Math.floor(elapsed)));
      seek.value = String(sec);
      const fmt = `0:${String(sec).padStart(2, '0')}`;
      elSpan.textContent = fmt;
      timeSpan.textContent = `${fmt} / 0:${String(currentTrack.duration).padStart(2, '0')}`;
      modeEl.textContent = backwardsGlitch ? '◄◄ REWINDING?' : playing ? '● PLAYING' : 'IDLE';

      const activeCap = [...currentTrack.captions].reverse().find((c) => sec >= c.at);
      if (activeCap) {
        capEl.textContent = activeCap.text;
      }
    };

    const startPlayback = () => {
      if (playing) return;
      playing = true;
      SoundEngine.startTrackLoop(currentTrack.id, () => backwardsGlitch);
      if (tickTimer) clearInterval(tickTimer);
      tickTimer = window.setInterval(() => {
        if (!playing) return;
        // Stage 3+ corrupted track briefly runs backwards automatically around 9s
        if (currentTrack.id === 'corrupted_track' && elapsed >= 9 && elapsed < 12 && !backwardsGlitch) {
          backwardsGlitch = true;
          window.setTimeout(() => { backwardsGlitch = false; }, 2200);
        }
        elapsed += backwardsGlitch ? -0.5 : 0.5;
        if (elapsed < 0) elapsed = 0;
        if (elapsed >= currentTrack.duration) {
          elapsed = 0;
          stopPlayback();
          renderUI();
          return;
        }
        updateProgressUI();
      }, 500);
      renderUI();
    };

    body.querySelector('#deck-play-btn').addEventListener('click', () => {
      SoundEngine.playClick();
      if (playing) {
        stopPlayback();
        renderUI();
      } else {
        startPlayback();
      }
    });

    body.querySelector('#deck-stop-btn').addEventListener('click', () => {
      SoundEngine.playClick();
      stopPlayback();
      elapsed = 0;
      renderUI();
    });

    body.querySelector('#deck-seek').addEventListener('input', (e) => {
      elapsed = parseFloat(e.target.value);
      updateProgressUI();
    });

    // Song ID puzzle bindings
    body.querySelectorAll('.song-opt-btn').forEach((b) => {
      b.addEventListener('click', () => {
        if (PuzzleEngine.checkSongId(b.dataset.opt)) {
          SoundEngine.playPuzzleSolved();
          onSolvedSongId();
          renderUI();
        } else {
          SoundEngine.playError();
          body.querySelector('#song-id-msg').textContent = `"${b.dataset.opt}" doesn't match the ticket stub note.`;
        }
      });
    });

    const songInput = body.querySelector('#song-id-input');
    const songSubmit = body.querySelector('#song-id-submit');
    if (songSubmit) {
      const checkInput = () => {
        if (PuzzleEngine.checkSongId(songInput.value)) {
          SoundEngine.playPuzzleSolved();
          onSolvedSongId();
          renderUI();
        } else {
          SoundEngine.playError();
          body.querySelector('#song-id-msg').textContent = 'Check ticket_stub_back.txt in TARA/letters_and_notes.';
        }
      };
      songSubmit.addEventListener('click', checkInput);
      songInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') checkInput();
      });
    }

    // Waveform visualizer
    const waveCanvas = body.querySelector('#wave-canvas');
    if (animId) cancelAnimationFrame(animId);
    const drawWave = () => {
      if (!document.body.contains(waveCanvas)) return;
      const ctx = waveCanvas.getContext('2d');
      const w = waveCanvas.width;
      const h = waveCanvas.height;
      ctx.fillStyle = '#101622';
      ctx.fillRect(0, 0, w, h);

      const bars = 36;
      const bw = w / bars;
      for (let i = 0; i < bars; i++) {
        const amp = playing
          ? (0.25 + 0.65 * Math.abs(Math.sin(Date.now() * 0.006 + i * 0.45)))
          : 0.12;
        const bh = amp * (h - 10);
        ctx.fillStyle = backwardsGlitch ? '#e06c75' : '#9cc2e8';
        ctx.fillRect(i * bw + 2, (h - bh) / 2, bw - 4, bh);
      }
      animId = requestAnimationFrame(drawWave);
    };
    drawWave();
    updateProgressUI();
  };

  renderUI();

  return () => {
    stopPlayback();
    if (animId) cancelAnimationFrame(animId);
  };
}
