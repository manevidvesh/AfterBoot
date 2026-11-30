// ============================================================================
// OUR_SONGS Retro Tape & Music Player (+ Song ID & Broken Audio Fragment Puzzles)
// ============================================================================

import { TRACKS } from '../data/memoryDatabase.js';
import { PUZZLES } from '../data/puzzleData.js';
import { PuzzleEngine } from '../engines/PuzzleEngine.js';
import { SoundEngine, AUDIO_ASSET_PATHS } from '../engines/SoundEngine.js';

function formatTime(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function renderMusicPlayer(container, winApi, {
  initialTrackId,
  getState,
  onSolvedSongId,
  onWeirdBackwardsRef,
  onPlayedTrack,
  onPlayingChange
}) {
  const state = getState();
  const visibleTracks = TRACKS.filter(
    (t) => !t.unlockedBy || state.completedPuzzles.includes(t.unlockedBy)
  );

  let currentTrack = visibleTracks.find((t) => t.id === initialTrackId) || visibleTracks[0];
  let playing = false;
  let elapsed = 0;
  let backwardsGlitch = false;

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
    if (onPlayingChange) onPlayingChange(false);
    if (tickTimer) {
      clearInterval(tickTimer);
      tickTimer = null;
    }
    SoundEngine.stopTrackLoop();
  };

  const renderUI = () => {
    const curState = getState();
    const songIdSolved = curState.completedPuzzles.includes('song_id');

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
        <div id="music-tab-body" style="display:flex; flex-direction:column; gap:8px; flex:1; min-height:0;"></div>
      </div>
    `;

    const body = container.querySelector('#music-tab-body');

    const curDuration = () => {
      const prog = playing ? SoundEngine.getTrackProgress() : null;
      return prog?.duration || currentTrack.duration;
    };

    const durSec = curDuration();

    // Main Tape Deck View
    body.innerHTML = `
      <div class="player-deck">
        <div class="player-screen-row">
          <span id="deck-title">${displayTitle}</span>
          <span id="deck-time">${formatTime(elapsed)} / ${formatTime(durSec)}</span>
        </div>
        <canvas class="player-waveform" id="wave-canvas" width="440" height="54"></canvas>
        <div class="player-caption-box" id="deck-caption">Press Play to listen to this memory.</div>
        <div class="player-progress-wrap">
          <span id="deck-elapsed">${formatTime(elapsed)}</span>
          <input type="range" class="player-progress" id="deck-seek" min="0" max="${Math.ceil(durSec)}" value="${Math.floor(elapsed)}" />
          <span id="deck-total">${formatTime(durSec)}</span>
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
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <div><strong>Untitled Track Detected:</strong> What is the real name of this song?</div>
            <button type="button" class="retro-btn" id="song-hint-btn">Show Hint</button>
          </div>
          <div id="song-hint-box" class="hint-reveal-box" style="display:none;">${PUZZLES.song_id.hint}</div>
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
      const badge = AUDIO_ASSET_PATHS[tr.id] ? '♫' : formatTime(tr.duration);
      btn.innerHTML = `<span>${tr.filename} — ${trTitle}</span><span>${badge}</span>`;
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
      const totSpan = body.querySelector('#deck-total');
      const timeSpan = body.querySelector('#deck-time');
      const capEl = body.querySelector('#deck-caption');
      const modeEl = body.querySelector('#deck-mode');
      if (!seek) return;

      const dur = curDuration();
      seek.max = String(Math.ceil(dur));
      const sec = Math.max(0, Math.min(dur, Math.floor(elapsed)));
      seek.value = String(sec);
      const fmt = formatTime(sec);
      const totFmt = formatTime(dur);
      elSpan.textContent = fmt;
      if (totSpan) totSpan.textContent = totFmt;
      timeSpan.textContent = `${fmt} / ${totFmt}`;
      modeEl.textContent = backwardsGlitch ? '◄◄ REWINDING?' : playing ? '● PLAYING' : 'IDLE';

      const activeCap = [...currentTrack.captions].reverse().find((c) => sec >= c.at);
      if (activeCap) {
        capEl.textContent = activeCap.text;
      }
    };

    const startPlayback = () => {
      if (playing) return;
      playing = true;
      if (onPlayingChange) onPlayingChange(true);
      if (onPlayedTrack) onPlayedTrack(currentTrack.id);
      SoundEngine.startTrackLoop(currentTrack.id, () => backwardsGlitch);
      if (elapsed > 0) {
        SoundEngine.seekTrack(elapsed);
      }
      if (tickTimer) clearInterval(tickTimer);
      tickTimer = window.setInterval(() => {
        if (!playing) return;
        // Stage 3+ corrupted track briefly runs backwards / slows around 9s
        if (currentTrack.id === 'corrupted_track' && elapsed >= 9 && elapsed < 12 && !backwardsGlitch) {
          backwardsGlitch = true;
          SoundEngine.setTrackWarp(true);
          window.setTimeout(() => {
            backwardsGlitch = false;
            SoundEngine.setTrackWarp(false);
          }, 2200);
        }

        const prog = SoundEngine.getTrackProgress();
        if (prog) {
          if (prog.ended) {
            elapsed = 0;
            stopPlayback();
            renderUI();
            return;
          }
          elapsed = prog.currentTime;
        } else {
          elapsed += backwardsGlitch ? -0.5 : 0.5;
          if (elapsed < 0) elapsed = 0;
          if (elapsed >= currentTrack.duration) {
            elapsed = 0;
            stopPlayback();
            renderUI();
            return;
          }
        }
        updateProgressUI();
      }, 450);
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
      SoundEngine.seekTrack(elapsed);
      updateProgressUI();
    });

    // Song ID puzzle bindings
    const songHintBtn = body.querySelector('#song-hint-btn');
    const songHintBox = body.querySelector('#song-hint-box');
    if (songHintBtn && songHintBox) {
      songHintBtn.addEventListener('click', () => {
        SoundEngine.playClick();
        const shown = songHintBox.style.display !== 'none';
        songHintBox.style.display = shown ? 'none' : 'block';
        songHintBtn.textContent = shown ? 'Show Hint' : 'Hide Hint';
      });
    }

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
