// ============================================================================
// Collision System (Room Boundaries & Furniture AABBs with Smooth Sliding)
// ============================================================================

import { ROOM_BOUNDS, ROOM_COLLIDERS } from '../data/roomData.js';

export class CollisionSystem {
  constructor(playerRadius = 15) {
    this.radius = playerRadius;
    this.chairOffset = { x: 0, y: 0 };
  }

  setChairDisplaced(displaced) {
    this.chairOffset = displaced ? { x: -24, y: 12 } : { x: 0, y: 0 };
  }

  _collidesAt(x, y) {
    const r = this.radius;
    if (
      x - r < ROOM_BOUNDS.minX ||
      x + r > ROOM_BOUNDS.maxX ||
      y - r < ROOM_BOUNDS.minY ||
      y + r > ROOM_BOUNDS.maxY
    ) {
      return true;
    }

    for (const box of ROOM_COLLIDERS) {
      const bx = box.id === 'chair' ? box.x + this.chairOffset.x : box.x;
      const by = box.id === 'chair' ? box.y + this.chairOffset.y : box.y;
      if (
        x + r > bx &&
        x - r < bx + box.w &&
        y + r > by &&
        y - r < by + box.h
      ) {
        return true;
      }
    }
    return false;
  }

  resolveMove(curX, curY, dx, dy) {
    let nextX = curX;
    let nextY = curY;

    if (!this._collidesAt(curX + dx, curY)) {
      nextX = curX + dx;
    }
    if (!this._collidesAt(nextX, curY + dy)) {
      nextY = curY + dy;
    }

    return { x: nextX, y: nextY, moved: nextX !== curX || nextY !== curY };
  }
}
