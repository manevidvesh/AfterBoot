// ============================================================================
// Retro Notepad / Document Viewer
// ============================================================================

import { DOCUMENTS } from '../data/memoryDatabase.js';

export function renderTextViewer(container, winApi, { docId, fileNameOverride }) {
  const doc = DOCUMENTS[docId];
  if (!doc) {
    container.innerHTML = `<div class="text-viewer-doc retro-inset">Document could not be loaded.</div>`;
    return;
  }

  const displayName = fileNameOverride || doc.title;
  winApi.setTitle(`📝 ${displayName}`);
  winApi.setStatus(`Author: ${doc.author}`, doc.date);

  container.innerHTML = `
    <div class="text-viewer-meta">
      <span>File: ${displayName}</span>
      <span>Modified: ${doc.date}</span>
    </div>
    <div class="text-viewer-doc retro-inset selectable" id="doc-body"></div>
  `;

  container.querySelector('#doc-body').textContent = doc.content;
}
