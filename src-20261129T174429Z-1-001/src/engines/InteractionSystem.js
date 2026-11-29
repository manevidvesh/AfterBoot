// ============================================================================
// Interaction System (Proximity Zones, Nearest Object, Contextual Responses)
// ============================================================================

import { ROOM_INTERACTABLES } from '../data/roomData.js';

export class InteractionSystem {
  constructor() {
    this.nearest = null;
  }

  update(player) {
    let best = null;
    let bestDist = Infinity;

    for (const obj of ROOM_INTERACTABLES) {
      const d = Math.hypot(player.x - obj.zone.x, player.y - obj.zone.y);
      if (d <= obj.zone.radius && d < bestDist) {
        best = obj;
        bestDist = d;
      }
    }

    this.nearest = best;
    return best;
  }

  findClickedObject(worldX, worldY) {
    let best = null;
    let bestDist = Infinity;
    for (const obj of ROOM_INTERACTABLES) {
      const d = Math.hypot(worldX - obj.zone.x, worldY - obj.zone.y);
      if (d <= obj.zone.radius * 0.9 && d < bestDist) {
        best = obj;
        bestDist = d;
      }
    }
    return best;
  }

  getObjectDialogue(obj, stage, photoBlinked = false) {
    if (!obj) return null;
    if (obj.id === 'photographs' && photoBlinked) {
      return {
        speaker: obj.speaker,
        text: 'Wait... why did the second figure disappear for a second?'
      };
    }
    let text = obj.textStage1;
    if (stage >= 6 && obj.textStage6) text = obj.textStage6;
    else if (stage >= 4 && obj.textStage4) text = obj.textStage4;
    return {
      speaker: obj.speaker || 'Dhruv',
      text
    };
  }
}
