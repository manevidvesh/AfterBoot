// ============================================================================
// 2.5D Bedroom Renderer (Perspective Walls, Depth-Sorted Extruded Objects, Lighting)
// Logical Coordinate Space: 960 x 600
// ============================================================================

export class RoomScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.canvas.width = 960;
    this.canvas.height = 600;
    this.ctx = canvas.getContext('2d');

    this.dustMotes = Array.from({ length: 28 }, () => ({
      x: 170 + Math.random() * 260,
      y: 130 + Math.random() * 340,
      r: 1 + Math.random() * 1.6,
      vx: 4 + Math.random() * 7,
      vy: -3 + Math.random() * 6,
      alpha: 0.2 + Math.random() * 0.45
    }));
  }

  screenToWorld(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / 960, rect.height / 600);
    const drawW = 960 * scale;
    const drawH = 600 * scale;
    const offsetX = rect.left + (rect.width - drawW) / 2;
    const offsetY = rect.top + (rect.height - drawH) / 2;
    return {
      x: ((clientX - offsetX) / drawW) * 960,
      y: ((clientY - offsetY) / drawH) * 600
    };
  }

  render({ player, nearestObj, stage, highlightComputer, computerOn, photoBlink, chairDisplaced, timeSec }) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, 960, 600);

    const isCool = stage >= 4 && stage <= 6;
    const wallColor = isCool ? '#262d3d' : '#3d3632';
    const sideWallColor = isCool ? '#1e2432' : '#312b28';
    const floorTop = isCool ? '#383230' : '#5e4635';
    const floorBot = isCool ? '#272322' : '#433124';

    // 1. Back Wall & Angled Side Walls (2.5D perspective room shell)
    ctx.fillStyle = wallColor;
    ctx.fillRect(110, 45, 740, 215);

    // Left perspective wall
    ctx.fillStyle = sideWallColor;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(110, 45);
    ctx.lineTo(110, 260);
    ctx.lineTo(0, 560);
    ctx.closePath();
    ctx.fill();

    // Right perspective wall
    ctx.beginPath();
    ctx.moveTo(960, 0);
    ctx.lineTo(850, 45);
    ctx.lineTo(850, 260);
    ctx.lineTo(960, 560);
    ctx.closePath();
    ctx.fill();

    // Ceiling bevel
    ctx.fillStyle = isCool ? '#161a24' : '#241f1c';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(960, 0);
    ctx.lineTo(850, 45);
    ctx.lineTo(110, 45);
    ctx.closePath();
    ctx.fill();

    // 2. Perspective Wooden Floor
    const floorGrad = ctx.createLinearGradient(0, 260, 0, 560);
    floorGrad.addColorStop(0, floorTop);
    floorGrad.addColorStop(1, floorBot);
    ctx.fillStyle = floorGrad;
    ctx.beginPath();
    ctx.moveTo(110, 260);
    ctx.lineTo(850, 260);
    ctx.lineTo(960, 560);
    ctx.lineTo(0, 560);
    ctx.closePath();
    ctx.fill();

    // Perspective floorboard lines
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.lineWidth = 1.5;
    for (let i = 1; i < 10; i++) {
      const t = i / 10;
      const topX = 110 + 740 * t;
      const botX = 960 * t;
      ctx.beginPath();
      ctx.moveTo(topX, 260);
      ctx.lineTo(botX, 560);
      ctx.stroke();
    }
    for (const ry of [305, 355, 415, 485]) {
      ctx.beginPath();
      ctx.moveTo(50, ry);
      ctx.lineTo(910, ry);
      ctx.stroke();
    }

    // Baseboard trim
    ctx.fillStyle = isCool ? '#151923' : '#261e1a';
    ctx.fillRect(110, 252, 740, 10);

    // 3. Rug in center of room
    ctx.fillStyle = isCool ? '#333b4d' : '#734b4e';
    ctx.beginPath();
    ctx.moveTo(355, 392);
    ctx.lineTo(595, 392);
    ctx.lineTo(625, 505);
    ctx.lineTo(325, 505);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = isCool ? '#54617a' : '#c99c80';
    ctx.lineWidth = 3;
    ctx.stroke();

    // 4. Wall Fixtures: Window + Framed Photographs + Posters
    this._drawWindow(ctx, stage, timeSec);
    this._drawFramedPhotos(ctx, photoBlink, nearestObj?.id === 'photographs');

    // 5. Diagonal Window Lightbeam on Floor
    const beamGrad = ctx.createLinearGradient(195, 110, 410, 490);
    beamGrad.addColorStop(0, isCool ? 'rgba(130, 165, 230, 0.16)' : 'rgba(246, 212, 150, 0.2)');
    beamGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(190, 215);
    ctx.lineTo(300, 215);
    ctx.lineTo(445, 500);
    ctx.lineTo(240, 500);
    ctx.closePath();
    ctx.fill();

    // 6. Y-Sorted 2.5D Furniture + Dhruv
    const drawables = [
      { y: 318, draw: () => this._drawNightstandAndMug(ctx, nearestObj?.id === 'chai_mug') },
      { y: 326, draw: () => this._drawStudyTableAndPC(ctx, nearestObj?.id === 'study_table', highlightComputer, computerOn, timeSec) },
      { y: 312, draw: () => this._drawBookshelf(ctx, nearestObj?.id === 'bookshelf') },
      { y: 392 + (chairDisplaced ? 12 : 0), draw: () => this._drawChair(ctx, chairDisplaced ? -24 : 0, chairDisplaced ? 12 : 0) },
      { y: 416, draw: () => this._drawBed(ctx, nearestObj?.id === 'bed') },
      { y: 468, draw: () => this._drawCupboardAndUmbrella(ctx, nearestObj?.id === 'cupboard') },
      { y: 504, draw: () => this._drawMemoryBox(ctx, nearestObj?.id === 'memory_box') },
      { y: player.y, draw: () => this._drawDhruv(ctx, player) }
    ];

    drawables.sort((a, b) => a.y - b.y);
    for (const d of drawables) {
      d.draw();
    }

    // 7. Floating Dust Motes in Window Light
    for (const m of this.dustMotes) {
      const mx = ((m.x + timeSec * m.vx) % 280) + 175;
      const my = ((m.y + timeSec * m.vy + 340) % 320) + 135;
      ctx.fillStyle = `rgba(255, 240, 210, ${m.alpha})`;
      ctx.fillRect(mx, my, m.r, m.r);
    }

    // 8. Interaction Highlight Ring on Active Zone
    if (nearestObj) {
      const pulse = 0.55 + 0.35 * Math.sin(timeSec * 4.5);
      ctx.strokeStyle = `rgba(246, 226, 150, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.ellipse(nearestObj.zone.x, nearestObj.zone.y, 26, 13, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 9. Front Vignette Darkness at Room Threshold
    const frontShadow = ctx.createLinearGradient(0, 520, 0, 600);
    frontShadow.addColorStop(0, 'rgba(0,0,0,0)');
    frontShadow.addColorStop(1, 'rgba(5,7,12,0.58)');
    ctx.fillStyle = frontShadow;
    ctx.fillRect(0, 520, 960, 80);
  }

  _drawWindow(ctx, stage, timeSec) {
    // Window Frame on back wall (185..305, y 82..215)
    ctx.fillStyle = '#231d19';
    ctx.fillRect(184, 80, 122, 136);
    const sky = ctx.createLinearGradient(0, 86, 0, 210);
    if (stage >= 6) {
      sky.addColorStop(0, '#0a1428');
      sky.addColorStop(1, '#1d3257');
    } else if (stage >= 4) {
      sky.addColorStop(0, '#182236');
      sky.addColorStop(1, '#36435e');
    } else {
      sky.addColorStop(0, '#2a3754');
      sky.addColorStop(1, '#6e6578');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(190, 86, 110, 124);

    if (stage >= 6) {
      ctx.fillStyle = '#fff5cf';
      ctx.beginPath();
      ctx.arc(246, 118, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Soft animated evening rain lines
      ctx.strokeStyle = 'rgba(200, 222, 248, 0.35)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 14; i++) {
        const rx = 196 + ((i * 19) % 98);
        const ry = 90 + ((i * 29 + timeSec * 70) % 106);
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 4, ry + 11);
        ctx.stroke();
      }
    }

    // Window mullions
    ctx.fillStyle = '#2c241f';
    ctx.fillRect(243, 86, 4, 124);
    ctx.fillRect(190, 146, 110, 4);
  }

  _drawFramedPhotos(ctx, photoBlink, highlighted) {
    // Wall photo frame beside study table
    ctx.fillStyle = highlighted ? '#f7df94' : '#634832';
    ctx.fillRect(364, 116, 62, 52);
    ctx.fillStyle = '#e8dfd1';
    ctx.fillRect(369, 121, 52, 42);
    ctx.fillStyle = '#384b66';
    ctx.fillRect(373, 125, 44, 34);

    // Yellow umbrella inside mini photo
    ctx.fillStyle = '#f2c84b';
    ctx.beginPath();
    ctx.arc(395, 139, 11, Math.PI, 0);
    ctx.fill();

    // Two silhouettes (or 1 during weird blink!)
    ctx.fillStyle = '#181a24';
    ctx.fillRect(389, 141, 5, 16);
    if (!photoBlink) {
      ctx.fillRect(396, 143, 5, 14);
    }

    // Second small polaroid tilted on wall
    ctx.fillStyle = '#f5efe2';
    ctx.fillRect(438, 126, 26, 30);
    ctx.fillStyle = '#d48d94';
    ctx.fillRect(441, 129, 20, 18);
  }

  _drawBed(ctx, highlighted) {
    // Floor shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fillRect(136, 412, 186, 18);

    // Headboard (2.5D top + front)
    ctx.fillStyle = '#5c3c29';
    ctx.fillRect(132, 220, 184, 48);
    ctx.fillStyle = '#754e37';
    ctx.fillRect(132, 212, 184, 10);

    // Mattress side + top
    ctx.fillStyle = '#b9b4aa';
    ctx.fillRect(134, 372, 180, 44);
    ctx.fillStyle = '#e3ded4';
    ctx.fillRect(134, 262, 180, 112);

    // Pillow
    ctx.fillStyle = '#f2eee6';
    ctx.fillRect(150, 268, 72, 34);
    ctx.fillRect(232, 268, 68, 34);

    // Rumpled Blanket
    ctx.fillStyle = '#4f6880';
    ctx.fillRect(134, 308, 180, 74);
    ctx.fillStyle = '#3f5368';
    ctx.fillRect(134, 374, 180, 22);

    // Wool sweater tossed on bed
    ctx.fillStyle = '#a8675c';
    ctx.fillRect(225, 325, 56, 32);

    if (highlighted) {
      ctx.strokeStyle = '#f6e292';
      ctx.lineWidth = 2;
      ctx.strokeRect(132, 260, 184, 160);
    }
  }

  _drawNightstandAndMug(ctx, highlighted) {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(327, 314, 62, 14);
    ctx.fillStyle = '#6b4731';
    ctx.fillRect(327, 256, 62, 62);
    ctx.fillStyle = '#875c41';
    ctx.fillRect(325, 246, 66, 14);

    // Tara's chipped pink chai mug
    ctx.fillStyle = '#e89ca6';
    ctx.fillRect(350, 238, 16, 16);
    ctx.strokeStyle = '#e89ca6';
    ctx.lineWidth = 2;
    ctx.strokeRect(365, 241, 4, 8);

    if (highlighted) {
      ctx.strokeStyle = '#f6e292';
      ctx.lineWidth = 2;
      ctx.strokeRect(324, 244, 68, 76);
    }
  }

  _drawStudyTableAndPC(ctx, highlighted, highlightComputer, computerOn, timeSec) {
    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.fillRect(438, 330, 192, 18);

    // Desk legs & back panel
    ctx.fillStyle = '#473021';
    ctx.fillRect(438, 258, 188, 76);
    ctx.fillStyle = '#2d1e15';
    ctx.fillRect(460, 276, 144, 58);

    // Desk 2.5D Top surface
    ctx.fillStyle = '#8a5d40';
    ctx.fillRect(432, 234, 200, 34);
    ctx.fillStyle = '#a37150';
    ctx.fillRect(432, 232, 200, 6);

    // Desk Lamp
    ctx.fillStyle = '#d4a84f';
    ctx.fillRect(452, 224, 18, 6);
    ctx.fillRect(459, 194, 4, 30);
    ctx.beginPath();
    ctx.moveTo(450, 194);
    ctx.lineTo(476, 194);
    ctx.lineTo(470, 180);
    ctx.lineTo(456, 180);
    ctx.closePath();
    ctx.fill();

    // Dusty 2003 CRT Monitor + PC Tower
    if (highlightComputer) {
      const glow = 0.35 + 0.25 * Math.sin(timeSec * 4);
      ctx.fillStyle = `rgba(246, 222, 142, ${glow.toFixed(2)})`;
      ctx.fillRect(496, 166, 94, 82);
    }

    // Monitor casing
    ctx.fillStyle = '#cfc6b4';
    ctx.fillRect(504, 174, 78, 62);
    ctx.fillStyle = '#b3aa98';
    ctx.fillRect(516, 236, 54, 8);

    // CRT Screen
    ctx.fillStyle = computerOn ? '#6ea68b' : '#1b2024';
    ctx.fillRect(512, 182, 62, 46);
    if (computerOn) {
      ctx.fillStyle = 'rgba(180, 240, 205, 0.35)';
      ctx.fillRect(512, 182, 62, 12);
    }

    // Power LED (blinks amber/green)
    const blink = Math.sin(timeSec * 3.2) > 0;
    ctx.fillStyle = computerOn ? '#77d483' : (blink ? '#d98c3f' : '#5e3c1b');
    ctx.fillRect(568, 230, 5, 4);

    // Keyboard & mouse on desk
    ctx.fillStyle = '#dfd8c8';
    ctx.fillRect(504, 248, 72, 12);
    ctx.fillRect(584, 250, 12, 10);

    // PC Tower beside monitor
    ctx.fillStyle = '#c4bba8';
    ctx.fillRect(592, 196, 28, 48);
    ctx.fillStyle = '#99907e';
    ctx.fillRect(597, 204, 18, 5);
    ctx.fillRect(597, 213, 18, 5);

    if (highlighted) {
      ctx.strokeStyle = '#f6e292';
      ctx.lineWidth = 2;
      ctx.strokeRect(430, 172, 204, 166);
    }
  }

  _drawChair(ctx, offX, offY) {
    const cx = 504 + offX;
    const cy = 350 + offY;
    ctx.fillStyle = 'rgba(0,0,0,0.26)';
    ctx.fillRect(cx + 4, cy + 32, 44, 12);

    // Seat & Legs
    ctx.fillStyle = '#333b4a';
    ctx.fillRect(cx + 8, cy + 20, 5, 18);
    ctx.fillRect(cx + 39, cy + 20, 5, 18);
    ctx.fillStyle = '#53627a';
    ctx.fillRect(cx + 4, cy + 12, 44, 14);
    // Backrest
    ctx.fillStyle = '#3f4b5e';
    ctx.fillRect(cx + 8, cy - 16, 36, 30);
  }

  _drawBookshelf(ctx, highlighted) {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(660, 304, 112, 16);

    ctx.fillStyle = '#5e3e29';
    ctx.fillRect(660, 142, 112, 168);
    ctx.fillStyle = '#3b2618';
    ctx.fillRect(668, 152, 96, 38);
    ctx.fillRect(668, 198, 96, 38);
    ctx.fillRect(668, 244, 96, 40);

    // Colorful paperbacks & tapes
    const colors = ['#c96e7a', '#6b82a8', '#e3bd68', '#789e7c', '#d19066'];
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(674 + i * 11, 160 + (i % 2) * 3, 9, 28 - (i % 2) * 3);
      ctx.fillRect(682 + i * 12, 206, 10, 28);
    }

    // Yellow Origami Paper Lantern on bottom shelf
    ctx.fillStyle = '#f6d66b';
    ctx.fillRect(678, 258, 18, 22);
    ctx.fillStyle = '#b88c28';
    ctx.fillRect(681, 255, 12, 3);

    if (highlighted) {
      ctx.strokeStyle = '#f6e292';
      ctx.lineWidth = 2;
      ctx.strokeRect(658, 140, 116, 172);
    }
  }

  _drawCupboardAndUmbrella(ctx, highlighted) {
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.fillRect(745, 456, 94, 22);

    // Tall cupboard body
    ctx.fillStyle = '#4f3524';
    ctx.fillRect(752, 190, 86, 272);
    ctx.fillStyle = '#694731';
    ctx.fillRect(744, 204, 42, 258);
    ctx.fillRect(790, 204, 44, 258);

    // Handles
    ctx.fillStyle = '#d4b270';
    ctx.fillRect(781, 325, 3, 18);
    ctx.fillRect(794, 325, 3, 18);

    // Tara's Yellow Umbrella leaning against cupboard
    ctx.strokeStyle = '#e8bd46';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(738, 452);
    ctx.lineTo(754, 344);
    ctx.stroke();
    ctx.strokeStyle = '#5c4128';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(754, 344);
    ctx.lineTo(758, 322);
    ctx.arc(763, 322, 5, Math.PI, 0);
    ctx.stroke();

    if (highlighted) {
      ctx.strokeStyle = '#f6e292';
      ctx.lineWidth = 2;
      ctx.strokeRect(732, 188, 108, 278);
    }
  }

  _drawMemoryBox(ctx, highlighted) {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(148, 498, 66, 14);
    ctx.fillStyle = '#9e7e56';
    ctx.fillRect(148, 464, 66, 38);
    ctx.fillStyle = '#bd9b6e';
    ctx.fillRect(146, 456, 70, 12);
    ctx.fillStyle = '#f5f0e1';
    ctx.fillRect(166, 476, 30, 12);

    if (highlighted) {
      ctx.strokeStyle = '#f6e292';
      ctx.lineWidth = 2;
      ctx.strokeRect(144, 454, 74, 52);
    }
  }

  _drawDhruv(ctx, player) {
    const { x, y, facing, moving, stepPhase } = player;
    const bob = moving ? Math.abs(Math.sin(stepPhase)) * 3 : 0;
    const stride = moving ? Math.sin(stepPhase) * 6 : 0;

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.beginPath();
    ctx.ellipse(x, y + 6, 15, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.fillStyle = '#252c3b';
    ctx.fillRect(x - 8, y - 16 + stride * 0.5, 6, 18);
    ctx.fillRect(x + 2, y - 16 - stride * 0.5, 6, 18);

    // Hoodie torso
    ctx.fillStyle = '#536c8a';
    ctx.fillRect(x - 11, y - 38 - bob, 22, 24);
    ctx.fillStyle = '#405670';
    ctx.fillRect(x - 11, y - 22 - bob, 22, 8);

    // Arms
    ctx.fillStyle = '#49617d';
    ctx.fillRect(x - 15, y - 36 - bob - stride * 0.4, 5, 16);
    ctx.fillRect(x + 10, y - 36 - bob + stride * 0.4, 5, 16);

    // Head
    ctx.fillStyle = '#d9ae8e';
    ctx.beginPath();
    ctx.arc(x, y - 47 - bob, 10, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = '#1d1a1c';
    ctx.beginPath();
    ctx.arc(x, y - 50 - bob, 10.5, Math.PI, 0);
    ctx.fill();

    // Subtle directional eyes when not facing straight up
    if (facing !== 'up') {
      ctx.fillStyle = '#1b1817';
      const ex = facing === 'left' ? -4 : facing === 'right' ? 4 : 0;
      ctx.fillRect(x - 3 + ex, y - 47 - bob, 2, 2.5);
      ctx.fillRect(x + 2 + ex, y - 47 - bob, 2, 2.5);
    }
  }
}
