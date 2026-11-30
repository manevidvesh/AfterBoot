// ============================================================================
// AfterBoot Chat Archive Application (Arbitrary Input -> Archived Conversations)
// ============================================================================

import { SoundEngine } from '../engines/SoundEngine.js';

const SUGGESTION_CHIPS = [
  'Did you eat?',
  'I had a terrible day',
  'I miss you',
  'Remember that day?',
  'Tell me a joke',
  'Look at the stars'
];

export function renderChatApp(container, winApi, { chatEngine, getState, onChatUpdated, onTriggerAnomaly, anomalyBannerText }) {
  const state = getState();
  const taraUnlocked = state.unlockedFolders.includes('tara') || state.stage >= 2;

  winApi.setTitle('💬 AfterBoot Chat (Archived Memory Log)');
  winApi.setStatus(
    taraUnlocked ? 'Archive: FULL INDEX (2004)' : 'Archive: PARTIAL INDEX (Unlock TARA for full logs)',
    `Stage ${state.stage}`
  );

  container.innerHTML = `
    <div class="chat-shell">
      <div class="chat-banner ${anomalyBannerText ? 'anomaly' : ''}" id="chat-banner">
        <span>${anomalyBannerText || (state.stage >= 5
          ? 'READ-ONLY ARCHIVE — You are searching old saved messages. Tara is offline.'
          : 'ARCHIVE MODE — Type anything to search old conversations between Dhruv & Tara.')}</span>
      </div>
      <div class="chat-feed retro-inset selectable" id="chat-feed"></div>
      <div class="chat-suggestions" id="chat-suggestions"></div>
      <div class="chat-input-row">
        <input
          type="text"
          class="retro-input retro-inset"
          id="chat-input"
          placeholder="Type anything as Dhruv (e.g. Did you eat?, I miss you, random thoughts)..."
        />
        <button class="retro-btn primary" id="chat-send-btn">Search Log</button>
      </div>
    </div>
  `;

  const feedEl = container.querySelector('#chat-feed');
  const inputEl = container.querySelector('#chat-input');
  const sendBtn = container.querySelector('#chat-send-btn');
  const chipsEl = container.querySelector('#chat-suggestions');

  const escapeHtml = (s) =>
    String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const renderFeed = () => {
    const curState = getState();
    feedEl.innerHTML = '';

    for (const item of curState.chatHistory) {
      if (item.kind === 'system') {
        const sys = document.createElement('div');
        sys.style.cssText = 'font-family:var(--font-mono); font-size:11px; color:var(--ink-muted); padding:4px 6px; border-left:3px solid var(--border-dark);';
        sys.textContent = item.text;
        feedEl.appendChild(sys);
      } else if (item.kind === 'query') {
        const q = document.createElement('div');
        q.className = 'chat-query-divider';
        q.innerHTML = `<span class="chat-query-tag">DHRUV TYPED (NOW):</span>${escapeHtml(item.text)}`;
        feedEl.appendChild(q);
      } else if (item.kind === 'archive') {
        const block = document.createElement('div');
        block.className = `archive-block ${item.distorted ? 'distorted' : ''}`;
        const linesHtml = item.lines
          .map((line) => {
            if (line.missing || line.who === 'SYSTEM') {
              return `<div class="archive-line missing">${escapeHtml(line.text)}</div>`;
            }
            const cls = line.who === 'Tara' ? 'speaker-tara' : 'speaker-dhruv';
            return `<div class="archive-line"><span class="${cls}">${escapeHtml(line.who)}:</span> ${escapeHtml(line.text)}</div>`;
          })
          .join('');
        block.innerHTML = `
          <div class="archive-meta">
            <span>SAVED CONVERSATION</span>
            <span>${escapeHtml(item.dateLabel)}</span>
          </div>
          ${linesHtml}
        `;
        feedEl.appendChild(block);
      }
    }
    feedEl.scrollTop = feedEl.scrollHeight;
  };

  const submitQuery = (rawText) => {
    const trimmed = String(rawText || '').trim();
    if (!trimmed) return;
    SoundEngine.playClick();
    const curState = getState();
    const unlocked = curState.unlockedFolders.includes('tara') || curState.stage >= 2;
    const match = chatEngine.queryArchive(trimmed, curState.stage, unlocked);

    curState.chatHistory.push({ kind: 'query', text: trimmed });
    curState.chatHistory.push({
      kind: 'archive',
      dateLabel: match.dateLabel,
      distorted: match.distorted,
      lines: match.lines
    });

    if (curState.chatHistory.length > 42) {
      curState.chatHistory = curState.chatHistory.slice(-42);
    }

    inputEl.value = '';
    onChatUpdated();
    renderFeed();
  };

  SUGGESTION_CHIPS.forEach((chipText) => {
    const b = document.createElement('button');
    b.className = 'retro-btn chat-chip';
    b.textContent = chipText;
    b.addEventListener('click', () => submitQuery(chipText));
    chipsEl.appendChild(b);
  });

  sendBtn.addEventListener('click', () => submitQuery(inputEl.value));
  inputEl.addEventListener('keydown', (e) => {
    SoundEngine.playKey();
    if (e.key === 'Enter') submitQuery(inputEl.value);
  });

  renderFeed();

  // Deterministic anomaly: first visit after TARA unlocks briefly reveals "Hey Tara" draft before clearing
  if (taraUnlocked && (!state.anomaliesTriggered || !state.anomaliesTriggered.includes('chat_hey_tara'))) {
    if (onTriggerAnomaly) onTriggerAnomaly('chat_hey_tara');
    inputEl.value = 'Hey Tara';
    winApi.setStatus('Recovered unsent input...', `Stage ${state.stage}`);
    let userEdited = false;
    const onType = () => {
      userEdited = true;
      inputEl.removeEventListener('input', onType);
    };
    inputEl.addEventListener('input', onType);
    window.setTimeout(() => {
      if (!document.body.contains(inputEl)) return;
      inputEl.removeEventListener('input', onType);
      if (!userEdited && inputEl.value === 'Hey Tara') {
        inputEl.value = '';
      }
      winApi.setStatus(
        taraUnlocked ? 'Archive: FULL INDEX (2004)' : 'Archive: PARTIAL INDEX (Unlock TARA for full logs)',
        `Stage ${getState().stage}`
      );
    }, 1600);
  }
}
