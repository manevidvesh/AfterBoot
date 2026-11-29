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
  }

  setEnabled(val) {
    this.enabled = Boolean(val);
    if (!this.enabled) {
      this.keys.clear();
      this.clickTarget = null;
      this.pad = { up: false, down: false, left: false, right: false };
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
    if (!this.enabled) return { dx: 0, dy: 0, moving: false, facing: player.facing };

    let vx = 0;
    let vy = 0;

    if (this.keys.has('w') || this.keys.has('arrowup') || this.pad.up) vy -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown') || this.pad.down) vy += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft') || this.pad.left) vx -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright') || this.pad.right) vx += 1;

    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      vx /= len;
      vy /= len;
      const facing =
        Math.abs(vx) > Math.abs(vy)
          ? (vx > 0 ? 'right' : 'left')
          : (vy > 0 ? 'down' : 'up');
      return {
        dx: vx * this.speed * dtSeconds,
        dy: vy * this.speed * dtSeconds,
        moving: true,
        facing
      };
    }

    if (this.clickTarget) {
      const tx = this.clickTarget.x - player.x;
      const ty = this.clickTarget.y - player.y;
      const dist = Math.hypot(tx, ty);
      if (dist <= 6) {
        this.clickTarget = null;
        return { dx: 0, dy: 0, moving: false, facing: player.facing };
      }
      const step = Math.min(dist, this.speed * dtSeconds);
      const nx = (tx / dist) * step;
      const ny = (ty / dist) * step;
      const facing =
        Math.abs(tx) > Math.abs(ty)
          ? (tx > 0 ? 'right' : 'left')
          : (ty > 0 ? 'down' : 'up');
      return { dx: nx, dy: ny, moving: true, facing };
    }

    return { dx: 0, dy: 0, moving: false, facing: player.facing };
  }
}
