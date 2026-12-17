// ============================================================================
// Procedural Canvas Textures for Three.js 3D Bedroom
// ============================================================================

import * as THREE from 'https://esm.sh/three@0.170.0';

export function makeWoodFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#533c2d';
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 42) {
    const shade = (y / 42) % 3;
    ctx.fillStyle = shade === 0 ? '#5c4232' : shade === 1 ? '#513a2c' : '#4a3427';
    ctx.fillRect(0, y, 512, 40);

    ctx.strokeStyle = 'rgba(255, 224, 190, 0.04)';
    ctx.lineWidth = 1;
    for (let g = 0; g < 3; g++) {
      ctx.beginPath();
      ctx.moveTo(0, y + 10 + g * 11);
      ctx.bezierCurveTo(170, y + 7 + g * 11, 340, y + 13 + g * 11, 512, y + 10 + g * 11);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(18, 12, 8, 0.42)';
    ctx.fillRect(0, y + 40, 512, 2);
    const seamX = ((y * 5 + 96) % 440) + 32;
    ctx.fillRect(seamX, y, 2, 40);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.5, 2.5);
  return tex;
}

export function makeRugTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#6c464a';
  ctx.fillRect(0, 0, 512, 384);

  const grad = ctx.createRadialGradient(256, 192, 40, 256, 192, 260);
  grad.addColorStop(0, 'rgba(235, 195, 165, 0.14)');
  grad.addColorStop(1, 'rgba(20, 12, 16, 0.18)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = '#d9b292';
  ctx.lineWidth = 14;
  ctx.strokeRect(20, 20, 472, 344);
  ctx.strokeStyle = '#a37b70';
  ctx.lineWidth = 5;
  ctx.strokeRect(46, 46, 420, 292);

  ctx.fillStyle = '#d8cbb8';
  for (let y = 12; y < 372; y += 10) {
    ctx.fillRect(0, y, 8, 5);
    ctx.fillRect(504, y, 8, 5);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function drawWindowCanvas(canvas, timeSec = 0, clearSky = false) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, clearSky ? '#07122b' : '#0f1a2d');
  g.addColorStop(0.65, clearSky ? '#152b52' : '#1f2e47');
  g.addColorStop(1, clearSky ? '#233b66' : '#2b3c57');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  const moonGlow = ctx.createRadialGradient(w * 0.72, h * 0.24, 4, w * 0.72, h * 0.24, 78);
  moonGlow.addColorStop(0, clearSky ? 'rgba(255, 245, 210, 0.75)' : 'rgba(170, 200, 240, 0.24)');
  moonGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = clearSky ? 'rgba(235, 244, 255, 0.9)' : 'rgba(200, 220, 245, 0.22)';
  for (let i = 0; i < 24; i++) {
    const sx = ((i * 47 + 19) % (w - 16)) + 8;
    const sy = ((i * 29 + 13) % Math.floor(h * 0.62)) + 8;
    const tw = 0.6 + 0.4 * Math.sin(timeSec * 1.8 + i);
    ctx.globalAlpha = clearSky ? tw : tw * 0.25;
    ctx.beginPath();
    ctx.arc(sx, sy, clearSky && i === 7 ? 2.8 : 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.fillStyle = '#090f1a';
  ctx.fillRect(0, 138, 92, 54);
  ctx.fillRect(86, 120, 64, 72);
  ctx.fillRect(146, 144, 110, 48);

  ctx.fillStyle = 'rgba(246, 208, 138, 0.35)';
  ctx.fillRect(102, 134, 6, 8);
  ctx.fillRect(118, 150, 6, 8);
  ctx.fillRect(184, 158, 7, 7);

  if (!clearSky) {
    ctx.strokeStyle = 'rgba(182, 214, 246, 0.42)';
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 32; i++) {
      const speed = 115 + (i % 4) * 24;
      const rx = ((i * 37 + 11) % (w + 30)) - 15;
      const ry = ((i * 29 + timeSec * speed) % (h + 24)) - 12;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 15);
      ctx.stroke();
    }
  }

  ctx.fillStyle = '#29201a';
  ctx.fillRect(w / 2 - 4, 0, 8, h);
  ctx.fillRect(0, h / 2 - 4, w, 8);
}

export function makePhotoTexture(blinking = false) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 192);
  g.addColorStop(0, blinking ? '#1b202e' : '#2e4159');
  g.addColorStop(1, blinking ? '#252836' : '#5e5668');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 192);

  ctx.fillStyle = blinking ? '#948653' : '#f2c95c';
  ctx.beginPath();
  ctx.arc(128, 92, 52, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#181920';
  ctx.fillRect(102, 94, 22, 58);
  if (!blinking) {
    ctx.fillStyle = '#a45662';
    ctx.fillRect(132, 98, 22, 54);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeSoftBeamTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.22, 'rgba(255,255,255,0.65)');
  g.addColorStop(0.75, 'rgba(255,255,255,0.22)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 128);
  return new THREE.CanvasTexture(c);
}

export function makeWallTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#c8c2ba');
  g.addColorStop(0.7, '#b5ada3');
  g.addColorStop(1, '#8c8379');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 900; i++) {
    const x = (i * 197) % 512;
    const y = (i * 313) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(18,14,12,0.04)';
    ctx.fillRect(x, y, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeKeyboardTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 96;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#c8bea9';
  ctx.fillRect(0, 0, 256, 96);
  ctx.fillStyle = '#ebe3d0';
  for (let r = 0; r < 5; r++) {
    for (let col = 0; col < 15; col++) {
      if (r === 4 && col >= 4 && col <= 10) {
        if (col === 4) ctx.fillRect(10 + col * 16, 10 + r * 16, 106, 12);
        continue;
      }
      ctx.fillRect(10 + col * 16, 10 + r * 16, 12, 12);
      ctx.strokeStyle = 'rgba(72, 62, 50, 0.35)';
      ctx.strokeRect(10 + col * 16, 10 + r * 16, 12, 12);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeStarChartTexture() {
  const c = document.createElement('canvas');
  c.width = 192;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#141e33';
  ctx.fillRect(0, 0, 192, 256);
  ctx.strokeStyle = '#6f87b0';
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, 176, 240);

  const pts = [[46, 78], [88, 62], [116, 96], [142, 64], [96, 134], [64, 170]];
  ctx.strokeStyle = 'rgba(170, 202, 245, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();

  pts.forEach(([x, y], i) => {
    ctx.fillStyle = i === 1 ? '#ffe9a8' : '#dbe8ff';
    ctx.beginPath();
    ctx.arc(x, y, i === 1 ? 4.2 : 2.2, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = '#d4e2f8';
  ctx.font = 'bold 12px monospace';
  ctx.fillText('LYRA // VEGA', 24, 224);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeCrtTexture(lit = false) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d');
  if (!lit) {
    const g = ctx.createLinearGradient(0, 0, 256, 192);
    g.addColorStop(0, '#141918');
    g.addColorStop(1, '#0b0e0e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 192);
    ctx.fillStyle = 'rgba(210, 225, 220, 0.08)';
    ctx.beginPath();
    ctx.ellipse(76, 52, 44, 16, -0.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, 192);
    g.addColorStop(0, '#18382f');
    g.addColorStop(1, '#0d1f1a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 192);
    ctx.fillStyle = '#97ebb9';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('AFTERBOOT // 2004', 22, 54);
    ctx.font = '13px monospace';
    ctx.fillStyle = '#d4eee0';
    ctx.fillText('STANDBY LIGHT ACTIVE', 22, 86);
    ctx.fillStyle = '#f6df97';
    ctx.fillText('> PRESS [E] TO BOOT', 22, 122);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    for (let y = 0; y < 192; y += 4) ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
