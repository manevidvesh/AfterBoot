// ============================================================================
// Story Progression Engine (8 Stages)
// ============================================================================

export const STAGE_DESCRIPTIONS = {
  1: 'Stage 1: The Discovery — Unlock the TARA folder.',
  2: 'Stage 2: The Memories — Explore her notes, photos, and chat archive.',
  3: 'Stage 3: Our Songs — Listen to OUR_SONGS and identify the untitled track.',
  4: 'Stage 4: Static & Echoes — Something hidden has surfaced on the desktop.',
  5: 'Stage 5: Forgotten Fragments — Repair the three memory locks in FORGOTTEN.',
  6: 'Stage 6: The Last Memory — Open THE_LAST_MEMORY.',
  7: 'Stage 7: The Last Recording — Listen quietly.',
  8: 'Stage 8: Look Up.'
};

export class StoryEngine {
  constructor(state, onStateChange, onToast) {
    this.state = state;
    this.onStateChange = onStateChange;
    this.onToast = onToast;
  }

  setStage(newStage, toastMsg = null) {
    if (newStage <= this.state.stage && newStage !== 8) return;
    this.state.stage = newStage;
    document.body.setAttribute('data-stage', String(newStage));
    if (toastMsg) {
      this.onToast({ title: 'Memory Progress', message: toastMsg, weird: newStage >= 4 && newStage <= 5 });
    }
    this.onStateChange();
  }

  markViewedMemory(memoryId) {
    if (!this.state.viewedMemories.includes(memoryId)) {
      this.state.viewedMemories.push(memoryId);
      if (this.state.stage === 2 && this.state.viewedMemories.length >= 3) {
        this.setStage(3, 'OUR_SONGS seems louder than before.');
      } else {
        this.onStateChange();
      }
    }
  }

  onOpenedFolder(folderId) {
    if (folderId === 'our_songs' && this.state.stage === 2) {
      this.setStage(3, 'Folder OUR_SONGS opened.');
    }
    if (folderId === 'forgotten' && this.state.stage === 4) {
      this.setStage(5, 'Three broken memory fragments detected inside FORGOTTEN.');
    }
    if (folderId === 'last_memory' && this.state.stage < 6) {
      this.setStage(6);
    }
  }

  onPuzzleSolved(puzzleId) {
    if (!this.state.completedPuzzles.includes(puzzleId)) {
      this.state.completedPuzzles.push(puzzleId);
    }

    if (puzzleId === 'tara_password') {
      if (!this.state.unlockedFolders.includes('tara')) {
        this.state.unlockedFolders.push('tara');
      }
      if (this.state.stage < 2) {
        this.setStage(2, 'TARA unlocked. Full chat archive & memories restored.');
      }
    }

    if (puzzleId === 'song_id' && this.state.stage < 4) {
      if (!this.state.unlockedFolders.includes('forgotten')) {
        this.state.unlockedFolders.push('forgotten');
      }
      this.setStage(4, 'A hidden folder named FORGOTTEN just appeared on the Desktop.');
    }

    if (['photo_reconstruct', 'audio_order', 'final_phrase'].includes(puzzleId)) {
      if (this.state.stage === 4) {
        this.setStage(5);
      }
      const allThreeDone = ['photo_reconstruct', 'audio_order', 'final_phrase'].every((id) =>
        this.state.completedPuzzles.includes(id)
      );
      if (allThreeDone) {
        if (!this.state.unlockedFolders.includes('last_memory')) {
          this.state.unlockedFolders.push('last_memory');
        }
        this.setStage(6, 'All fragments repaired. Folder THE_LAST_MEMORY is now open.');
      } else {
        this.onStateChange();
      }
    }
  }

  enterFinalRecording() {
    this.setStage(7);
  }

  completeEnding() {
    this.state.endingReached = true;
    this.setStage(8);
  }
}
