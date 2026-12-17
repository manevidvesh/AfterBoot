// ============================================================================
// Lightweight 404 Landing Entry (Zero heavy module imports until Room entry)
// Keeps DOMContentLoaded fast while preserving full interactive experience
// ============================================================================

const SAVE_KEY = 'afterboot_os_tara_dhruv_v1';

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}

function loadSaveSummary() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return { muted: true, hasSave: false };
    const p = JSON.parse(raw);
    const hasSave = Boolean(
      p &&
      typeof p === 'object' &&
      (p.introCompleted || p.booted || (Number.isInteger(p.stage) && p.stage > 1) ||
        p.roomExplored || (Array.isArray(p.completedCommands) && p.completedCommands.length > 0))
    );
    return {
      muted: typeof p?.muted === 'boolean' ? p.muted : true,
      hasSave
    };
  } catch {
    return { muted: true, hasSave: false };
  }
}

function persistMutePref(muted) {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    const data = raw ? JSON.parse(raw) : {};
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      data.muted = Boolean(muted);
      data.savedAt = Date.now();
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    }
  } catch {
    // Ignore storage errors
  }
}

function playEntryChime(muted) {
  if (muted) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const g = ctx.createGain();
    g.gain.value = 0.08;
    g.connect(ctx.destination);
    [261.63, 329.63, 392.0, 523.25].forEach((hz, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = hz;
      osc.connect(g);
      const t = ctx.currentTime + i * 0.11;
      osc.start(t);
      osc.stop(t + 0.28);
    });
  } catch {
    // Ignore audio errors
  }
}

function loadDeferredStyles(hrefs) {
  return Promise.all(
    hrefs.map((href) => {
      if (document.querySelector(`link[href="${href}"]`)) return Promise.resolve();
      return new Promise((resolve) => {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = href;
        link.onload = resolve;
        link.onerror = resolve;
        document.head.appendChild(link);
      });
    })
  );
}

function mount404Landing() {
  const rootEl = document.getElementById('app-root');
  if (!rootEl) return;

  const missingPath = escapeHtml(window.location.pathname || '/missing');
  const save = loadSaveSummary();
  let muted = save.muted;
  let launching = false;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  rootEl.innerHTML = `
    <div class="intro-stage" id="intro-stage">
      <div class="intro-crt-glow"></div>
      <div class="intro-motes" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>

      <div class="intro-topbar">
        <span style="display:inline-flex; align-items:center; gap:6px;"><span class="intro-live-dot is-404" aria-hidden="true"></span>AFTERBOOT_TERMINAL // HTTP 404</span>
        <div style="display:flex; gap:8px; align-items:center;">
          <button type="button" class="retro-btn intro-topbar-btn" id="intro-mute-btn" aria-label="Toggle audio mute" aria-pressed="${muted ? 'true' : 'false'}">${muted ? '🔇 AUDIO OFF' : '🔊 AUDIO ON'}</button>
          <a href="/" class="retro-btn intro-topbar-btn" style="text-decoration:none;">HOME (/)</a>
        </div>
      </div>

      <main class="intro-center">
        <section class="intro-window retro-panel" aria-labelledby="intro-main-title">
          <div class="window-titlebar">
            <div class="window-title-left">
              <span>🖥️</span>
              <span class="window-title-text">AfterBootOS — 404 Page Not Found</span>
            </div>
            <div class="window-controls" aria-hidden="true">
              <span class="retro-btn win-ctrl-btn">_</span>
              <span class="retro-btn win-ctrl-btn">×</span>
            </div>
          </div>

          <div class="intro-window-body">
            <div class="intro-eyebrow">HTTP 404 // PAGE NOT FOUND (${missingPath})</div>
            <h1 class="intro-window-title" id="intro-main-title">404 — Page Not Found</h1>
            <div class="intro-subtitle">Ready to be Dhruv?</div>

            <div class="intro-story-box retro-inset">
              <p>
                There is no page at <code>${missingPath}</code> — only an unplugged 2004 bedroom PC still humming in the dark.
              </p>
              <p class="intro-missing-note" id="intro-live-trace" aria-live="polite">
                &gt; Sector probe: ${missingPath} returned 0 web pages...
              </p>
            </div>

            <div class="intro-btn-row">
              <button type="button" class="retro-btn primary intro-action-btn" id="intro-enter-btn">[ ENTER THE ROOM ]</button>
              ${save.hasSave ? '<button type="button" class="retro-btn intro-action-btn" id="intro-continue-btn">[ CONTINUE ]</button>' : ''}
              <a href="/" class="retro-btn intro-action-btn">← Return Home (/)</a>
            </div>
          </div>

          <div class="window-statusbar">
            <span class="win-status-left" id="intro-status-text"><span class="intro-standby-dot" aria-hidden="true"></span>404 Not Found — amber standby LED warm</span>
            <span class="win-status-right">AfterBootOS</span>
          </div>
        </section>
      </main>
    </div>
  `;

  const stageEl = document.getElementById('intro-stage');
  const enterBtn = document.getElementById('intro-enter-btn');
  const continueBtn = document.getElementById('intro-continue-btn');
  const muteBtn = document.getElementById('intro-mute-btn');
  const traceEl = document.getElementById('intro-live-trace');
  const statusEl = document.getElementById('intro-status-text');

  // Subtle live sector diagnostic updates (triggers real DOM progression cleanly)
  const traceSteps = [
    `> Sector probe: ${missingPath} (HTTP 404 — missing route)`,
    '> Amber standby light warm... unopened OCT 14, 2004 session found.',
    '> Rain streaks against the window. Return Home (/) or step inside.'
  ];
  let stepIdx = 0;
  let traceTimer = null;
  if (reducedMotion) {
    traceEl.textContent = traceSteps[2];
  } else {
    traceTimer = window.setInterval(() => {
      if (!document.body.contains(traceEl) || launching) {
        clearInterval(traceTimer);
        return;
      }
      stepIdx = (stepIdx + 1) % traceSteps.length;
      traceEl.textContent = traceSteps[stepIdx];
    }, 1800);
  }

  muteBtn.addEventListener('click', () => {
    muted = !muted;
    persistMutePref(muted);
    muteBtn.textContent = muted ? '🔇 AUDIO OFF' : '🔊 AUDIO ON';
    muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
  });

  const launchApp = async (mode) => {
    if (launching) return;
    launching = true;
    if (traceTimer) clearInterval(traceTimer);
    enterBtn.disabled = true;
    if (continueBtn) continueBtn.disabled = true;
    if (statusEl) {
      statusEl.innerHTML = '<span class="intro-standby-dot" aria-hidden="true"></span>Loading Dhruv\'s room...';
    }
    if (mode === 'new') playEntryChime(muted);

    window.__AFTERBOOT_LAZY_BOOT__ = true;
    stageEl.classList.add('exiting');

    const [, mainMod] = await Promise.all([
      loadDeferredStyles([
        '/src/styles/desktop.css',
        '/src/styles/sequences.css',
        '/src/styles/room.css'
      ]),
      import('./main.js')
    ]);

    window.setTimeout(() => {
      mainMod.bootFrom404Entry({ mode, muted });
    }, reducedMotion ? 80 : 320);
  };

  enterBtn.addEventListener('click', () => launchApp('new'));
  if (continueBtn) {
    continueBtn.addEventListener('click', () => launchApp('continue'));
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mount404Landing, { once: true });
} else {
  mount404Landing();
}
