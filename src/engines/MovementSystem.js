// ============================================================================
// Movement System (WASD / Arrow Keys / Touch D-Pad / Click-to-Walk Target)
// ============================================================================

export class MovementSystem {
  constructor(speed = 210) {
    this.speed = speed;
    this.keys = new Set();
    this.pad = { up: false, down: false, left: false, right: false };
    this.clickTarget = null;
    this.enabled = true;
    this.vx = 0;
    this.vy = 0;
  }

  setEnabled(val) {
    this.enabled = Boolean(val);
    if (!this.enabled) {
      this.keys.clear();
      this.clickTarget = null;
      this.pad = { up: false, down: false, left: false, right: false };
      this.vx = 0;
      this.vy = 0;
    }
  }

  onKeyDown(key) {
    const k = String(key).toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
      this.keys.add(k);
      this.clickTarget = null;
    }
  }

  onKeyUp(key) {
    this.keys.delete(String(key).toLowerCase());
  }

  setPadDirection(dir, active) {
    if (dir in this.pad) {
      this.pad[dir] = Boolean(active);
      if (active) this.clickTarget = null;
    }
  }

  setClickTarget(x, y) {
    if (!this.enabled) return;
    this.clickTarget = { x, y };
  }

  clearClickTarget() {
    this.clickTarget = null;
  }

  computeDelta(player, dtSeconds) {
    if (!this.enabled) {
      this.vx = 0;
      this.vy = 0;
      return { dx: 0, dy: 0, moving: false, speedRatio: 0, facing: player.facing };
    }

    let dirX = 0;
    let dirY = 0;

    if (this.keys.has('w') || this.keys.has('arrowup') || this.pad.up) dirY -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown') || this.pad.down) dirY += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft') || this.pad.left) dirX -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright') || this.pad.right) dirX += 1;

    let targetVx = 0;
    let targetVy = 0;
    let hasInput = false;

    if (dirX !== 0 || dirY !== 0) {
      const len = Math.hypot(dirX, dirY);
      targetVx = (dirX / len) * this.speed;
      targetVy = (dirY / len) * this.speed;
      hasInput = true;
    } else if (this.clickTarget) {
      const tx = this.clickTarget.x - player.x;
      const ty = this.clickTarget.y - player.y;
      const dist = Math.hypot(tx, ty);
      if (dist <= 6) {
        this.clickTarget = null;
      } else {
        // Gentle arrival slowdown within 32px of target
        const easeFactor = dist < 32 ? Math.max(0.35, dist / 32) : 1;
        targetVx = (tx / dist) * this.speed * easeFactor;
        targetVy = (ty / dist) * this.speed * easeFactor;
        hasInput = true;
      }
    }

    const blend = 1 - Math.exp(-(hasInput ? 16 : 14) * dtSeconds);
    this.vx += (targetVx - this.vx) * blend;
    this.vy += (targetVy - this.vy) * blend;

    const speedMag = Math.hypot(this.vx, this.vy);
    if (speedMag < 3 && !hasInput) {
      this.vx = 0;
      this.vy = 0;
      return { dx: 0, dy: 0, moving: false, speedRatio: 0, facing: player.facing };
    }

    const speedRatio = Math.min(1, speedMag / this.speed);
    const facing =
      Math.abs(this.vx) > Math.abs(this.vy)
        ? (this.vx > 0 ? 'right' : 'left')
        : (this.vy > 0 ? 'down' : 'up');

    return {
      dx: this.vx * dtSeconds,
      dy: this.vy * dtSeconds,
      moving: speedMag >= 8,
      speedRatio,
      facing
    };
  }
}
