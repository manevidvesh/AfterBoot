// ============================================================================
// Retro Notepad / Document Viewer (with Reading Position Memory & Anomalies)
// ============================================================================

import { DOCUMENTS } from '../data/memoryDatabase.js';

export function renderTextViewer(container, winApi, {
  docId,
  fileNameOverride,
  getState,
  onSaveScrollPos,
  onTriggerAnomaly,
  onCloseRecycleEcho
}) {
  const doc = DOCUMENTS[docId];
  if (!doc) {
    container.innerHTML = `<div class="text-viewer-doc retro-inset">Document could not be loaded.</div>`;
    return;
  }

  const state = getState ? getState() : null;
  const displayName = fileNameOverride || doc.title;
  const showImpossibleDate =
    Boolean(state) &&
    state.stage >= 4 &&
    ['dhruv_notes', 'calendar_entries', 'unfinished_chat_export'].includes(docId) &&
    !(state.anomaliesTriggered || []).includes('file_impossible_date');

  const initialDateText = showImpossibleDate ? 'OCT 23, 2004 • 25:61' : doc.date;

  winApi.setTitle(`📝 ${displayName}`);
  winApi.setStatus(`Author: ${doc.author}`, initialDateText);

  container.innerHTML = `
    <div class="text-viewer-meta">
      <span>File: ${displayName}</span>
      <span id="doc-modified-date">Modified: ${initialDateText}</span>
    </div>
    <div class="text-viewer-doc retro-inset selectable" id="doc-body"></div>
  `;

  const bodyEl = container.querySelector('#doc-body');
  const modEl = container.querySelector('#doc-modified-date');
  bodyEl.textContent = doc.content;

  // Deterministic anomaly 1: brief impossible modification date on first late-stage inspection
  if (showImpossibleDate) {
    if (onTriggerAnomaly) onTriggerAnomaly('file_impossible_date');
    window.setTimeout(() => {
      if (!document.body.contains(modEl)) return;
      modEl.textContent = `Modified: ${doc.date}`;
      winApi.setStatus(`Author: ${doc.author}`, doc.date);
    }, 2200);
  }

  // Deterministic anomaly 2: remember player's last reading scroll position in opened files
  const savedScroll = state?.fileScrollPositions?.[docId];
  if (typeof savedScroll === 'number' && savedScroll > 6) {
    window.requestAnimationFrame(() => {
      bodyEl.scrollTop = savedScroll;
      winApi.setStatus(`Resumed reading position • Author: ${doc.author}`, doc.date);
    });
  }

  let scrollTimer = null;
  const onScroll = () => {
    if (!onSaveScrollPos) return;
    if (scrollTimer) clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(() => {
      onSaveScrollPos(docId, bodyEl.scrollTop);
    }, 150);
  };
  bodyEl.addEventListener('scroll', onScroll);

  return () => {
    bodyEl.removeEventListener('scroll', onScroll);
    if (scrollTimer) clearTimeout(scrollTimer);
    if (onSaveScrollPos) {
      onSaveScrollPos(docId, bodyEl.scrollTop);
    }
    if (docId === 'recycle_echo_doc' && onCloseRecycleEcho) {
      onCloseRecycleEcho();
    }
  };
}
