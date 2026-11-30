// ============================================================================
// True 3D Bedroom Scene (Three.js WebGL)
// Polished lighting, smooth articulated character, animated rain & soft shadows
// ============================================================================

import * as THREE from 'https://esm.sh/three@0.170.0';

const SCALE = 1 / 75;
const ORIGIN_X = 480;
const ORIGIN_Z = 395;

function to3D(x, y) {
  return {
    wx: (x - ORIGIN_X) * SCALE,
    wz: (y - ORIGIN_Z) * SCALE
  };
}

function to2D(wx, wz) {
  return {
    x: wx / SCALE + ORIGIN_X,
    y: wz / SCALE + ORIGIN_Z
  };
}

function dampAngle(current, target, lambda, dt) {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * (1 - Math.exp(-lambda * dt));
}

function makeWoodFloorTexture() {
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

    // Subtle wood grain lines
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

function makeRugTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#6c464a';
  ctx.fillRect(0, 0, 512, 384);

  // Soft woven gradient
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

  // Subtle fringe marks on ends
  ctx.fillStyle = '#d8cbb8';
  for (let y = 12; y < 372; y += 10) {
    ctx.fillRect(0, y, 8, 5);
    ctx.fillRect(504, y, 8, 5);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function drawWindowCanvas(canvas, timeSec = 0, clearSky = false) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, clearSky ? '#07122b' : '#0f1a2d');
  g.addColorStop(0.65, clearSky ? '#152b52' : '#1f2e47');
  g.addColorStop(1, clearSky ? '#233b66' : '#2b3c57');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Soft moonlight halo
  const moonGlow = ctx.createRadialGradient(w * 0.72, h * 0.24, 4, w * 0.72, h * 0.24, 78);
  moonGlow.addColorStop(0, clearSky ? 'rgba(255, 245, 210, 0.75)' : 'rgba(170, 200, 240, 0.24)');
  moonGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(0, 0, w, h);

  // Stars (brighter in clear sky)
  ctx.fillStyle = clearSky ? 'rgba(235, 244, 255, 0.9)' : 'rgba(200, 220, 245, 0.22)';
  for (let i = 0; i < 24; i++) {
    const sx = (i * 47 + 19) % (w - 16) + 8;
    const sy = (i * 29 + 13) % Math.floor(h * 0.62) + 8;
    const tw = 0.6 + 0.4 * Math.sin(timeSec * 1.8 + i);
    ctx.globalAlpha = clearSky ? tw : tw * 0.25;
    ctx.beginPath();
    ctx.arc(sx, sy, clearSky && i === 7 ? 2.8 : 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Distant rooftop silhouette with soft lit windows
  ctx.fillStyle = '#090f1a';
  ctx.fillRect(0, 138, 92, 54);
  ctx.fillRect(86, 120, 64, 72);
  ctx.fillRect(146, 144, 110, 48);

  ctx.fillStyle = 'rgba(246, 208, 138, 0.35)';
  ctx.fillRect(102, 134, 6, 8);
  ctx.fillRect(118, 150, 6, 8);
  ctx.fillRect(184, 158, 7, 7);

  // Animated smooth rain streaks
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

  // Mullions
  ctx.fillStyle = '#29201a';
  ctx.fillRect(w / 2 - 4, 0, 8, h);
  ctx.fillRect(0, h / 2 - 4, w, 8);
}

function makePhotoTexture(blinking = false) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 192);
  g.addColorStop(0, blinking ? '#1b202e' : '#2e4159');
  g.addColorStop(1, blinking ? '#252836' : '#5e5668');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 192);

  // Bent yellow umbrella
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

function makeSoftBeamTexture() {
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
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

function makeWallTexture() {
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

  // Subtle plaster speckle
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

function makeKeyboardTexture() {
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

function makeStarChartTexture() {
  const c = document.createElement('canvas');
  c.width = 192;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#141e33';
  ctx.fillRect(0, 0, 192, 256);
  ctx.strokeStyle = '#6f87b0';
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, 176, 240);

  // Constellation lines + Vega bright star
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

function makeCrtTexture(lit = false) {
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

export class RoomScene3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    const lowTier = window.innerWidth < 780;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowTier ? 1.5 : 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#0b101b');
    this.scene.fog = new THREE.FogExp2('#0e1422', 0.036);

    this.camera = new THREE.PerspectiveCamera(46, 16 / 10, 0.1, 45);
    this.camera.position.set(0, 3.15, 4.35);
    this.camTarget = new THREE.Vector3(0, 0.88, -0.45);
    this.orbitYaw = 0;
    this.orbitPitch = 0;
    this.smoothOrbitYaw = 0;
    this.smoothOrbitPitch = 0;
    this.smoothX = null;
    this.smoothZ = null;
    this.zoomAnim = null;
    this.lastRenderMs = performance.now();
    this.currentYaw = Math.PI;
    this.walkBlend = 0;
    this.powerPhase = 'idle'; // 'idle' | 'reach' | 'warming'
    this.powerArmBlend = 0;
    this.crtWarmBlend = 0;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.raycaster = new THREE.Raycaster();
    this.floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    this.winCanvas = document.createElement('canvas');
    this.winCanvas.width = 256;
    this.winCanvas.height = 192;
    drawWindowCanvas(this.winCanvas, 0, false);
    const winTex = new THREE.CanvasTexture(this.winCanvas);
    winTex.colorSpace = THREE.SRGBColorSpace;

    this.textures = {
      winTex,
      photoNormal: makePhotoTexture(false),
      photoBlink: makePhotoTexture(true),
      crtOff: makeCrtTexture(false),
      crtOn: makeCrtTexture(true)
    };

    this._buildLights();
    this._buildRoomShell();
    this._buildFurniture();
    this._buildDhruv();
    this._buildDustAndRing();

    this.resize();
    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);
  }

  resize() {
    const rect = this.canvas.parentElement?.getBoundingClientRect() || this.canvas.getBoundingClientRect();
    const w = Math.max(320, Math.floor(rect.width || window.innerWidth));
    const h = Math.max(220, Math.floor(rect.height || window.innerHeight));
    const aspect = w / h;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = aspect;
    this.camera.fov = aspect < 0.9 ? Math.min(64, 46 + (0.9 - aspect) * 42) : 46;
    this.camera.updateProjectionMatrix();
  }

  setCameraOrbit(dx, dy) {
    this.orbitYaw = Math.max(-0.62, Math.min(0.62, this.orbitYaw + dx));
    this.orbitPitch = Math.max(-0.22, Math.min(0.32, this.orbitPitch + dy));
  }

  setPowerPhase(phase) {
    this.powerPhase = phase || 'idle';
  }

  triggerZoomToComputer(onDone) {
    if (this.reducedMotion) {
      onDone?.();
      return;
    }
    this.zoomAnim = {
      start: performance.now(),
      duration: 950,
      fromPos: this.camera.position.clone(),
      fromTarget: this.camTarget.clone(),
      toPos: new THREE.Vector3(0.58, 1.32, -0.22),
      toTarget: new THREE.Vector3(0.62, 1.15, -1.25),
      done: false,
      onDone
    };
  }

  triggerZoomToWindow(onDone) {
    this.zoomAnim = {
      start: performance.now(),
      duration: 950,
      fromPos: this.camera.position.clone(),
      fromTarget: this.camTarget.clone(),
      toPos: new THREE.Vector3(-2.55, 1.68, -0.85),
      toTarget: new THREE.Vector3(-3.2, 1.92, -2.2),
      done: false,
      onDone
    };
  }

  triggerOpeningSweep() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const fromPos = new THREE.Vector3(-2.35, 2.35, 1.55);
    const fromTarget = new THREE.Vector3(-2.95, 1.62, -2.05);
    this.camera.position.copy(fromPos);
    this.camTarget.copy(fromTarget);
    this.zoomAnim = {
      start: performance.now(),
      duration: 1750,
      fromPos,
      fromTarget,
      toPos: new THREE.Vector3(0, 3.12, 4.35),
      toTarget: new THREE.Vector3(0, 0.88, -0.5),
      done: false,
      onDone: () => {
        this.zoomAnim = null;
      }
    };
  }

  screenToWorld(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    this.raycaster.setFromCamera(ndc, this.camera);
    const hit = new THREE.Vector3();
    if (this.raycaster.ray.intersectPlane(this.floorPlane, hit)) {
      return to2D(hit.x, hit.z);
    }
    return { x: ORIGIN_X, y: ORIGIN_Z };
  }

  _buildLights() {
    this.ambient = new THREE.AmbientLight('#a9b5cf', 0.86);
    this.scene.add(this.ambient);

    this.hemi = new THREE.HemisphereLight('#c2d4f2', '#523c2d', 0.65);
    this.scene.add(this.hemi);

    // Warm desk lamp light with crisp soft shadows (adaptive resolution for mobile performance)
    this.deskLamp = new THREE.PointLight('#ffbf78', 3.1, 8.2, 1.35);
    this.deskLamp.position.set(1.32, 1.65, -1.12);
    this.deskLamp.castShadow = true;
    const shadowSize = window.innerWidth < 780 ? 512 : 1024;
    this.deskLamp.shadow.mapSize.set(shadowSize, shadowSize);
    this.deskLamp.shadow.bias = -0.0008;
    this.deskLamp.shadow.normalBias = 0.015;
    this.deskLamp.shadow.radius = 4;
    this.scene.add(this.deskLamp);

    // Subtle cool moonlight rim directional light for 3D depth separation
    this.rimLight = new THREE.DirectionalLight('#7ea8e8', 0.42);
    this.rimLight.position.set(-4.2, 3.2, -3.5);
    this.scene.add(this.rimLight);

    // Paper lantern warm accent
    this.lanternLight = new THREE.PointLight('#ffd480', 1.75, 5.6, 1.45);
    this.lanternLight.position.set(4.02, 2.32, -1.36);
    this.scene.add(this.lanternLight);

    // Cool moonlight from window
    this.moonLight = new THREE.SpotLight('#96bef5', 2.4, 10.5, Math.PI / 4, 0.52);
    this.moonLight.position.set(-3.2, 2.35, -1.9);
    this.moonLight.target.position.set(-1.3, 0, 0.8);
    this.scene.add(this.moonLight);
    this.scene.add(this.moonLight.target);

    // CRT screen glow light (starts with subtle standby aura, warms on boot)
    this.crtGlow = new THREE.PointLight('#84ebb1', 0.14, 3.8);
    this.crtGlow.position.set(0.65, 1.19, -0.92);
    this.scene.add(this.crtGlow);
  }

  _buildRoomShell() {
    const floorMat = new THREE.MeshStandardMaterial({
      map: makeWoodFloorTexture(),
      roughness: 0.78,
      metalness: 0.04
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 5.8), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    this.wallMat = new THREE.MeshStandardMaterial({
      color: '#5f544c',
      map: makeWallTexture(),
      roughness: 0.92
    });
    const trimMat = new THREE.MeshStandardMaterial({ color: '#2d231d', roughness: 0.72 });

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(11.4, 3.6, 0.16), this.wallMat);
    backWall.position.set(0, 1.8, -2.35);
    backWall.receiveShadow = true;
    this.scene.add(backWall);

    const backTrim = new THREE.Mesh(new THREE.BoxGeometry(11.3, 0.14, 0.06), trimMat);
    backTrim.position.set(0, 0.07, -2.26);
    this.scene.add(backTrim);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.6, 5.8), this.wallMat);
    leftWall.position.set(-5.6, 1.8, 0.5);
    leftWall.receiveShadow = true;
    this.scene.add(leftWall);

    const leftTrim = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 5.75), trimMat);
    leftTrim.position.set(-5.5, 0.07, 0.5);
    this.scene.add(leftTrim);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.6, 5.8), this.wallMat);
    rightWall.position.set(5.6, 1.8, 0.5);
    rightWall.receiveShadow = true;
    this.scene.add(rightWall);

    const rightTrim = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 5.75), trimMat);
    rightTrim.position.set(5.5, 0.07, 0.5);
    this.scene.add(rightTrim);

    // Cozy woven rug in center
    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(3.7, 1.82),
      new THREE.MeshStandardMaterial({ map: makeRugTexture(), roughness: 0.94 })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0, 0.01, 0.65);
    rug.receiveShadow = true;
    this.scene.add(rug);

    // Window frame, sill, curtains & animated glass on back-left wall
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.14, 1.48, 0.1), trimMat);
    winFrame.position.set(-3.2, 1.85, -2.26);
    this.scene.add(winFrame);

    const winSill = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.07, 0.2), trimMat);
    winSill.position.set(-3.2, 1.1, -2.18);
    this.scene.add(winSill);

    const curtainMat = new THREE.MeshStandardMaterial({ color: '#6b4d52', roughness: 0.88 });
    this.curtains = [];
    [-4.18, -2.22].forEach((cx) => {
      const pivot = new THREE.Group();
      pivot.position.set(cx, 2.62, -2.11);
      const cPanel = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.56, 0.08), curtainMat);
      cPanel.position.set(0, -0.78, 0);
      pivot.add(cPanel);
      this.scene.add(pivot);
      this.curtains.push(pivot);
    });

    // Curtain rod + brass finials cleanly in front of window trim
    const curtainRod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 2.48, 10),
      new THREE.MeshStandardMaterial({ color: '#c4a468', roughness: 0.42, metalness: 0.35 })
    );
    curtainRod.rotation.z = Math.PI / 2;
    curtainRod.position.set(-3.2, 2.66, -2.11);
    this.scene.add(curtainRod);

    this.windowMat = new THREE.MeshBasicMaterial({ map: this.textures.winTex });
    const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 1.26), this.windowMat);
    winGlass.position.set(-3.2, 1.85, -2.19);
    this.scene.add(winGlass);

    // Framed photographs on wall
    const frameBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.58, 0.06),
      new THREE.MeshStandardMaterial({ color: '#5c3f2b', roughness: 0.65 })
    );
    frameBox.position.set(-1.15, 1.85, -2.25);
    this.scene.add(frameBox);

    this.photoMat = new THREE.MeshBasicMaterial({ map: this.textures.photoNormal });
    const photoFace = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.46), this.photoMat);
    photoFace.position.set(-1.15, 1.85, -2.21);
    this.scene.add(photoFace);

    // Pinned Observatory Star Chart poster & diagonal window moonlight shaft
    const poster = new THREE.Mesh(
      new THREE.PlaneGeometry(0.54, 0.72),
      new THREE.MeshBasicMaterial({ map: makeStarChartTexture() })
    );
    poster.position.set(-0.22, 1.92, -2.24);
    poster.rotation.z = 0.03;
    this.scene.add(poster);

    this.beamTex = makeSoftBeamTexture();
    const moonShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 1.35, 3.3, 18, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#8cb8f5',
        map: this.beamTex,
        alphaMap: this.beamTex,
        transparent: true,
        opacity: 0.08,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    moonShaft.position.set(-2.5, 1.05, -0.75);
    moonShaft.rotation.x = 0.55;
    moonShaft.rotation.z = -0.32;
    this.scene.add(moonShaft);
  }

  _buildFurniture() {
    const woodDark = new THREE.MeshStandardMaterial({ color: '#593b27', roughness: 0.72 });
    const woodMed = new THREE.MeshStandardMaterial({ color: '#7a5236', roughness: 0.68 });
    const beigeMat = new THREE.MeshStandardMaterial({ color: '#d4cab5', roughness: 0.5 });
    const darkPlastic = new THREE.MeshStandardMaterial({ color: '#2b2d33', roughness: 0.6 });

    // Study Table & Computer
    const deskGroup = new THREE.Group();
    deskGroup.position.set(0.64, 0, -1.32);

    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.1, 1.06), woodMed);
    deskTop.position.set(0, 0.76, 0);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    deskGroup.add(deskTop);

    [
      [-1.06, 0.38, -0.43],
      [1.06, 0.38, -0.43],
      [-1.06, 0.38, 0.43],
      [1.06, 0.38, 0.43]
    ].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.76, 0.09), woodDark);
      leg.position.set(lx, ly, lz);
      leg.castShadow = true;
      deskGroup.add(leg);
    });

    // PC Tower + optical/floppy drive bays + amber standby LED
    const tower = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.56, 0.54), beigeMat);
    tower.position.set(-0.78, 1.09, -0.08);
    tower.castShadow = true;
    deskGroup.add(tower);

    const cdBay = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.02), darkPlastic);
    cdBay.position.set(-0.78, 1.29, 0.19);
    deskGroup.add(cdBay);

    const floppySlot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.024, 0.02), darkPlastic);
    floppySlot.position.set(-0.78, 1.19, 0.19);
    deskGroup.add(floppySlot);

    this.standbyLedMat = new THREE.MeshBasicMaterial({ color: '#ffb84d' });
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.019, 10, 10), this.standbyLedMat);
    led.position.set(-0.78, 1.08, 0.2);
    deskGroup.add(led);

    this.monitorLedMat = new THREE.MeshBasicMaterial({ color: '#e5a445' });
    const monLed = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), this.monitorLedMat);
    monLed.position.set(0.29, 0.91, 0.165);
    deskGroup.add(monLed);

    // CRT Monitor + dark recessed inner bezel + sticky note + screen (stacked flush on stand)
    const monitorStand = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.34), beigeMat);
    monitorStand.position.set(0.02, 0.85, -0.1);
    deskGroup.add(monitorStand);

    const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.6, 0.52), beigeMat);
    monitor.position.set(0.02, 1.19, -0.1);
    monitor.castShadow = true;
    deskGroup.add(monitor);

    const crtRecess = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.49, 0.03), darkPlastic);
    crtRecess.position.set(0.02, 1.19, 0.16);
    deskGroup.add(crtRecess);

    const stickyBezel = new THREE.Mesh(
      new THREE.PlaneGeometry(0.11, 0.11),
      new THREE.MeshBasicMaterial({ color: '#f4dc8c' })
    );
    stickyBezel.position.set(0.32, 1.41, 0.168);
    stickyBezel.rotation.z = -0.08;
    deskGroup.add(stickyBezel);

    const monitorBack = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.44, 0.2), beigeMat);
    monitorBack.position.set(0.02, 1.18, -0.36);
    deskGroup.add(monitorBack);

    this.crtMat = new THREE.MeshBasicMaterial({ map: this.textures.crtOff });
    const crtFace = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.44), this.crtMat);
    crtFace.position.set(0.02, 1.19, 0.18);
    deskGroup.add(crtFace);

    // Keyboard with individual keycap texture & Mouse
    const kb = new THREE.Mesh(
      new THREE.BoxGeometry(0.64, 0.035, 0.22),
      [beigeMat, beigeMat, new THREE.MeshStandardMaterial({ map: makeKeyboardTexture(), roughness: 0.65 }), beigeMat, beigeMat, beigeMat]
    );
    kb.position.set(0.02, 0.828, 0.29);
    deskGroup.add(kb);

    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.01, 0.22),
      new THREE.MeshStandardMaterial({ color: '#39526b', roughness: 0.85 })
    );
    pad.position.set(0.54, 0.815, 0.3);
    deskGroup.add(pad);

    const mouse = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.12), beigeMat);
    mouse.position.set(0.54, 0.835, 0.3);
    deskGroup.add(mouse);

    // Separate open notebook & pen resting cleanly beside each other on desk top (y = 0.81)
    const notebook = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.022, 0.22),
      new THREE.MeshStandardMaterial({ color: '#f3ebd8', roughness: 0.9 })
    );
    notebook.position.set(-0.58, 0.821, 0.26);
    notebook.rotation.y = 0.12;
    deskGroup.add(notebook);

    const pen = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.17, 8),
      new THREE.MeshStandardMaterial({ color: '#3b5b88', roughness: 0.4 })
    );
    pen.rotation.z = Math.PI / 2;
    pen.rotation.y = -0.28;
    pen.position.set(-0.37, 0.818, 0.28);
    deskGroup.add(pen);

    // Coiled CRT cable behind monitor
    const cord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.42, 8),
      darkPlastic
    );
    cord.rotation.z = Math.PI / 2;
    cord.position.set(-0.34, 0.825, -0.35);
    deskGroup.add(cord);

    // Desk Lamp (cone stops cleanly above desk surface)
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.04, 16), darkPlastic);
    lampBase.position.set(0.84, 0.83, -0.16);
    deskGroup.add(lampBase);

    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, 0.44, 10), woodDark);
    lampStem.position.set(0.84, 1.05, -0.16);
    deskGroup.add(lampStem);

    const lampShade = new THREE.Mesh(
      new THREE.ConeGeometry(0.17, 0.19, 18),
      new THREE.MeshStandardMaterial({ color: '#e2a354', emissive: '#6e3d0c', emissiveIntensity: 0.65, roughness: 0.5 })
    );
    lampShade.position.set(0.8, 1.28, -0.13);
    deskGroup.add(lampShade);

    const lampCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.46, 0.44, 20, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#ffd085',
        map: this.beamTex,
        alphaMap: this.beamTex,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    lampCone.position.set(0.8, 1.05, -0.13);
    deskGroup.add(lampCone);

    this.scene.add(deskGroup);

    // Wooden Chair with legs
    this.chairGroup = new THREE.Group();
    this.chairGroup.position.set(0.64, 0, -0.35);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.06, 0.52), woodMed);
    seat.position.y = 0.45;
    seat.castShadow = true;
    this.chairGroup.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.54, 0.06), woodDark);
    back.position.set(0, 0.74, 0.23);
    back.castShadow = true;
    this.chairGroup.add(back);
    [[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]].forEach(([cx, cz]) => {
      const cLeg = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.44, 0.055), woodDark);
      cLeg.position.set(cx, 0.22, cz);
      this.chairGroup.add(cLeg);
    });
    this.scene.add(this.chairGroup);

    // Bed, Blanket & Pillow
    const bedGroup = new THREE.Group();
    bedGroup.position.set(-3.45, 0, -0.72);
    const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.22, 1.76), woodDark);
    bedFrame.position.y = 0.14;
    bedFrame.castShadow = true;
    bedGroup.add(bedFrame);

    const mattress = new THREE.Mesh(
      new THREE.BoxGeometry(2.14, 0.34, 1.68),
      new THREE.MeshStandardMaterial({ color: '#394f46', roughness: 0.88 })
    );
    mattress.position.y = 0.34;
    mattress.castShadow = true;
    mattress.receiveShadow = true;
    bedGroup.add(mattress);

    const throwBlanket = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.06, 1.72),
      new THREE.MeshStandardMaterial({ color: '#614a4c', roughness: 0.92 })
    );
    throwBlanket.position.set(0.46, 0.54, 0);
    bedGroup.add(throwBlanket);

    const headboard = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.92, 1.78), woodDark);
    headboard.position.set(-1.05, 0.46, 0);
    bedGroup.add(headboard);

    const pillow = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.14, 0.88),
      new THREE.MeshStandardMaterial({ color: '#e3d9c5', roughness: 0.92 })
    );
    pillow.position.set(-0.72, 0.58, 0);
    pillow.rotation.z = -0.08;
    bedGroup.add(pillow);
    this.scene.add(bedGroup);

    // Nightstand, Separated Pink Chai Mug & Digital Clock (top y = 0.62)
    const ns = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.62, 0.58), woodDark);
    ns.position.set(-1.62, 0.31, -1.35);
    ns.castShadow = true;
    ns.receiveShadow = true;
    this.scene.add(ns);

    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.052, 0.13, 18),
      new THREE.MeshStandardMaterial({ color: '#e08f9a', roughness: 0.38 })
    );
    mug.position.set(-1.74, 0.685, -1.31);
    this.scene.add(mug);

    const mugHandle = new THREE.Mesh(
      new THREE.TorusGeometry(0.036, 0.01, 8, 14, Math.PI),
      new THREE.MeshStandardMaterial({ color: '#e08f9a', roughness: 0.38 })
    );
    mugHandle.position.set(-1.685, 0.685, -1.31);
    mugHandle.rotation.z = -Math.PI / 2;
    this.scene.add(mugHandle);

    this.steamPuffs = [];
    for (let s = 0; s < 3; s++) {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(0.022 + s * 0.008, 8, 8),
        new THREE.MeshBasicMaterial({ color: '#f5efe6', transparent: true, opacity: 0.22 - s * 0.05, depthWrite: false })
      );
      puff.position.set(-1.74, 0.78 + s * 0.07, -1.31);
      this.scene.add(puff);
      this.steamPuffs.push(puff);
    }

    const alarmClock = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.085, 0.085), darkPlastic);
    alarmClock.position.set(-1.42, 0.6625, -1.39);
    this.scene.add(alarmClock);

    const clockLedFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.11, 0.042),
      new THREE.MeshBasicMaterial({ color: '#e65a50' })
    );
    clockLedFace.position.set(-1.42, 0.666, -1.345);
    this.scene.add(clockLedFace);

    // Open-Fronted Bookshelf, Separate Books, Potted Plant & Dedicated Hanging Paper Lantern
    const shelfGroup = new THREE.Group();
    shelfGroup.position.set(3.15, 0, -1.45);
    const shelfBack = new THREE.Mesh(new THREE.BoxGeometry(1.26, 1.96, 0.06), woodDark);
    shelfBack.position.set(0, 0.98, -0.25);
    shelfBack.castShadow = true;
    shelfGroup.add(shelfBack);
    [-0.6, 0.6].forEach((sx) => {
      const sidePanel = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.96, 0.56), woodDark);
      sidePanel.position.set(sx, 0.98, 0);
      sidePanel.castShadow = true;
      shelfGroup.add(sidePanel);
    });
    [0.04, 0.66, 1.28, 1.93].forEach((sy) => {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.06, 0.54), woodMed);
      plank.position.set(0, sy, 0);
      plank.receiveShadow = true;
      shelfGroup.add(plank);
    });
    this.scene.add(shelfGroup);

    const bookColors = ['#8c4b52', '#4a6b8c', '#c79b52', '#4c735a', '#7c658a'];
    bookColors.forEach((col, idx) => {
      const bh = 0.28 + (idx % 2) * 0.05;
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, bh, 0.32),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.78 })
      );
      book.position.set(2.74 + idx * 0.14, 1.31 + bh / 2, -1.36);
      book.castShadow = true;
      this.scene.add(book);
    });

    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.055, 0.11, 12),
      new THREE.MeshStandardMaterial({ color: '#b8684b', roughness: 0.82 })
    );
    pot.position.set(3.52, 2.015, -1.38);
    this.scene.add(pot);

    const plant = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.085, 0),
      new THREE.MeshStandardMaterial({ color: '#4c7a56', roughness: 0.78 })
    );
    plant.position.set(3.52, 2.13, -1.38);
    this.scene.add(plant);

    // Paper lantern suspended cleanly in open space right of bookshelf
    this.lanternCord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.9, 6),
      darkPlastic
    );
    this.lanternCord.position.set(4.02, 2.75, -1.36);
    this.scene.add(this.lanternCord);

    this.lanternMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.17, 18, 14),
      new THREE.MeshStandardMaterial({ color: '#ffe088', emissive: '#e09d38', emissiveIntensity: 0.95, roughness: 0.45 })
    );
    this.lanternMesh.position.set(4.02, 2.15, -1.36);
    this.scene.add(this.lanternMesh);

    // Wardrobe / Cupboard with Flush-Mounted Double Doors + Cleanly Separated Umbrella
    const cupboardGroup = new THREE.Group();
    cupboardGroup.position.set(4.15, 0, 0.12);

    const cupboardBody = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.22, 1.4), woodDark);
    cupboardBody.position.y = 1.11;
    cupboardBody.castShadow = true;
    cupboardBody.receiveShadow = true;
    cupboardGroup.add(cupboardBody);

    const cupboardCrown = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.07, 1.48), woodDark);
    cupboardCrown.position.y = 2.255;
    cupboardGroup.add(cupboardCrown);

    const brassMat = new THREE.MeshStandardMaterial({ color: '#d8b468', roughness: 0.35, metalness: 0.5 });
    [-0.35, 0.35].forEach((dz) => {
      const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.03, 2.02, 0.64), woodMed);
      doorPanel.position.set(-0.491, 1.11, dz);
      cupboardGroup.add(doorPanel);

      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.14, 0.025), brassMat);
      handle.position.set(-0.518, 1.12, dz > 0 ? 0.08 : -0.08);
      cupboardGroup.add(handle);
    });
    this.scene.add(cupboardGroup);

    // Slim closed yellow umbrella resting cleanly upright beside front corner (zero clipping)
    const umbrellaGroup = new THREE.Group();
    umbrellaGroup.position.set(3.48, 0, 0.98);
    umbrellaGroup.rotation.z = -0.04;
    umbrellaGroup.rotation.x = -0.04;

    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.006, 0.12, 10), darkPlastic);
    tip.position.y = 0.06;
    umbrellaGroup.add(tip);

    const canopy = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.056, 0.68, 16),
      new THREE.MeshStandardMaterial({ color: '#efc446', roughness: 0.5 })
    );
    canopy.position.y = 0.45;
    canopy.castShadow = true;
    umbrellaGroup.add(canopy);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 10), woodDark);
    shaft.position.y = 0.88;
    umbrellaGroup.add(shaft);

    const hookHandle = new THREE.Mesh(
      new THREE.TorusGeometry(0.035, 0.012, 8, 12, Math.PI),
      woodDark
    );
    hookHandle.position.set(0.035, 0.99, 0);
    umbrellaGroup.add(hookHandle);

    this.scene.add(umbrellaGroup);

    // Cozy slippers neatly beside bed
    [-2.58, -2.4].forEach((sx) => {
      const slipper = new THREE.Mesh(
        new THREE.BoxGeometry(0.13, 0.05, 0.24),
        new THREE.MeshStandardMaterial({ color: '#4f5d75', roughness: 0.88 })
      );
      slipper.position.set(sx, 0.025, 0.42);
      slipper.rotation.y = 0.12;
      this.scene.add(slipper);
    });

    // Memory Box "2004"
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.42, 0.54),
      new THREE.MeshStandardMaterial({ color: '#9e7a55', roughness: 0.88 })
    );
    box.position.set(-4.0, 0.21, 1.21);
    box.castShadow = true;
    this.scene.add(box);
  }

  _buildDhruv() {
    this.dhruvGroup = new THREE.Group();
    const sweaterMat = new THREE.MeshStandardMaterial({ color: '#4c6d5c', roughness: 0.82 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: '#222836', roughness: 0.82 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: '#17191f', roughness: 0.7 });
    const skinMat = new THREE.MeshStandardMaterial({ color: '#deb28c', roughness: 0.66 });
    const hairMat = new THREE.MeshStandardMaterial({ color: '#1b1615', roughness: 0.88 });

    // Hip pivots so legs swing smoothly from hip rather than center
    this.leftHip = new THREE.Group();
    this.leftHip.position.set(-0.1, 0.5, 0);
    const lLeg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.14), pantsMat);
    lLeg.position.y = -0.22;
    lLeg.castShadow = true;
    const lShoe = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.08, 0.2), shoeMat);
    lShoe.position.set(0, -0.46, 0.03);
    this.leftHip.add(lLeg, lShoe);
    this.dhruvGroup.add(this.leftHip);

    this.rightHip = new THREE.Group();
    this.rightHip.position.set(0.1, 0.5, 0);
    const rLeg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.14), pantsMat);
    rLeg.position.y = -0.22;
    rLeg.castShadow = true;
    const rShoe = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.08, 0.2), shoeMat);
    rShoe.position.set(0, -0.46, 0.03);
    this.rightHip.add(rLeg, rShoe);
    this.dhruvGroup.add(this.rightHip);

    // Upper body group for smooth stride bob & subtle breathing
    this.upperBody = new THREE.Group();

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.54, 0.24), sweaterMat);
    torso.position.y = 0.77;
    torso.castShadow = true;
    this.upperBody.add(torso);

    // Shoulder pivots for natural arm swing
    this.leftShoulder = new THREE.Group();
    this.leftShoulder.position.set(-0.27, 0.98, 0);
    const lArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.38, 0.12), sweaterMat);
    lArm.position.y = -0.19;
    lArm.castShadow = true;
    const lHand = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.1), skinMat);
    lHand.position.y = -0.41;
    this.leftShoulder.add(lArm, lHand);
    this.upperBody.add(this.leftShoulder);

    this.rightShoulder = new THREE.Group();
    this.rightShoulder.position.set(0.27, 0.98, 0);
    const rArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.38, 0.12), sweaterMat);
    rArm.position.y = -0.19;
    rArm.castShadow = true;
    const rHand = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.1), skinMat);
    rHand.position.y = -0.41;
    this.rightShoulder.add(rArm, rHand);
    this.upperBody.add(this.rightShoulder);

    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 1.06, 0);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.28), skinMat);
    head.position.y = 0.15;
    head.castShadow = true;
    this.headGroup.add(head);

    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.3), hairMat);
    hair.position.set(0, 0.28, -0.01);
    this.headGroup.add(hair);

    const eyeMat = new THREE.MeshBasicMaterial({ color: '#1a1b22' });
    [-0.06, 0.06].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.036, 0.02), eyeMat);
      eye.position.set(ex, 0.16, 0.145);
      this.headGroup.add(eye);
    });

    this.upperBody.add(this.headGroup);

    const collar = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.05, 0.22),
      new THREE.MeshStandardMaterial({ color: '#d8cfb8', roughness: 0.85 })
    );
    collar.position.set(0, 1.05, 0.02);
    this.upperBody.add(collar);

    this.dhruvGroup.add(this.upperBody);
    this.scene.add(this.dhruvGroup);
  }

  _buildDustAndRing() {
    const count = 64;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = -4.2 + Math.random() * 5.6;
      positions[i * 3 + 1] = 0.4 + Math.random() * 2.2;
      positions[i * 3 + 2] = -1.8 + Math.random() * 3.0;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({ color: '#ffebc2', size: 0.032, transparent: true, opacity: 0.48 });
    this.dust = new THREE.Points(geo, mat);
    this.scene.add(this.dust);

    // Focused floating dust particles drifting through the desk lamp beam
    const lampCount = 26;
    const lampPos = new Float32Array(lampCount * 3);
    for (let i = 0; i < lampCount; i++) {
      lampPos[i * 3] = 1.08 + Math.random() * 0.68;
      lampPos[i * 3 + 1] = 0.88 + Math.random() * 0.64;
      lampPos[i * 3 + 2] = -1.68 + Math.random() * 0.62;
    }
    const lampGeo = new THREE.BufferGeometry();
    lampGeo.setAttribute('position', new THREE.BufferAttribute(lampPos, 3));
    const lampMat = new THREE.PointsMaterial({ color: '#ffe3a8', size: 0.026, transparent: true, opacity: 0.52 });
    this.lampDust = new THREE.Points(lampGeo, lampMat);
    this.scene.add(this.lampDust);

    this.ringMesh = new THREE.Mesh(
      new THREE.RingGeometry(0.28, 0.35, 32),
      new THREE.MeshBasicMaterial({ color: '#f6e296', side: THREE.DoubleSide, transparent: true, opacity: 0.8 })
    );
    this.ringMesh.rotation.x = -Math.PI / 2;
    this.ringMesh.position.y = 0.025;
    this.ringMesh.visible = false;
    this.scene.add(this.ringMesh);
  }

  render({ player, nearestObj, stage, highlightComputer, computerOn, photoBlink, chairDisplaced, timeSec }) {
    const nowMs = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - this.lastRenderMs) / 1000));
    this.lastRenderMs = nowMs;

    const isCool = stage >= 4 && stage <= 6;
    this.wallMat.color.set(isCool ? '#354056' : '#5f544c');

    // Smoothly animate rain on window glass (static when reduced motion)
    const animSec = this.reducedMotion ? 0 : timeSec;
    drawWindowCanvas(this.winCanvas, animSec, stage >= 6);
    this.textures.winTex.needsUpdate = true;

    // Gentle peaceful draft sway on curtains
    if (this.curtains && !this.reducedMotion) {
      this.curtains.forEach((c, idx) => {
        c.rotation.z = Math.sin(timeSec * 0.65 + idx * 1.3) * 0.014;
      });
    }

    this.photoMat.map = photoBlink ? this.textures.photoBlink : this.textures.photoNormal;

    // Standby LED & CRT warmup flicker / glow
    const warmingTarget = this.powerPhase === 'warming' ? 1 : 0;
    this.crtWarmBlend += (warmingTarget - this.crtWarmBlend) * (1 - Math.exp(-8 * dt));

    if (this.standbyLedMat && this.monitorLedMat) {
      if (computerOn || this.powerPhase === 'warming') {
        this.standbyLedMat.color.set('#78eb9c');
        this.monitorLedMat.color.set('#78eb9c');
      } else {
        const pulse = 0.72 + 0.28 * Math.sin(animSec * 2.1);
        this.standbyLedMat.color.setRGB(1.0 * pulse, 0.72 * pulse, 0.3 * pulse);
        this.monitorLedMat.color.setRGB(0.9 * pulse, 0.64 * pulse, 0.27 * pulse);
      }
    }

    const crtLit = Boolean(computerOn || highlightComputer || this.powerPhase === 'warming');
    this.crtMat.map = crtLit ? this.textures.crtOn : this.textures.crtOff;
    if (this.powerPhase === 'warming') {
      const flicker = this.reducedMotion ? 1 : 0.85 + 0.3 * Math.sin(timeSec * 28);
      this.crtGlow.intensity = (1.1 + 0.9 * this.crtWarmBlend) * flicker;
    } else if (crtLit) {
      this.crtGlow.intensity = 1.45;
    } else {
      this.crtGlow.intensity = 0.14 + 0.05 * Math.sin(animSec * 1.8);
    }

    // Smooth chair displacement
    const targetChairX = chairDisplaced ? 0.32 : 0.64;
    const targetChairZ = chairDisplaced ? -0.18 : -0.35;
    const chairLerp = 1 - Math.exp(-5 * dt);
    this.chairGroup.position.x += (targetChairX - this.chairGroup.position.x) * chairLerp;
    this.chairGroup.position.z += (targetChairZ - this.chairGroup.position.z) * chairLerp;

    // Subtle chai mug steam, lantern sway & very occasional restrained lamp flicker
    if (this.steamPuffs && !this.reducedMotion) {
      this.steamPuffs.forEach((puff, idx) => {
        const phase = (timeSec * 0.45 + idx * 0.33) % 1;
        puff.position.y = 0.77 + phase * 0.24;
        puff.position.x = -1.74 + Math.sin(timeSec * 1.6 + idx) * 0.015;
        puff.material.opacity = (1 - phase) * 0.22;
      });
    }
    this.lanternMesh.position.y = 2.15 + Math.sin(animSec * 1.4) * 0.014;
    const subtleFlicker = !this.reducedMotion && Math.sin(timeSec * 0.29) > 0.992 ? 0.89 : 1;
    this.deskLamp.intensity = (3.08 + Math.sin(animSec * 1.9) * 0.05) * subtleFlicker;

    // Smoothly damped 3D Dhruv position, shortest-angle yaw turn & articulated walk animation
    const { wx, wz } = to3D(player.x, player.y);
    if (this.smoothX == null || this.smoothZ == null) {
      this.smoothX = wx;
      this.smoothZ = wz;
    } else {
      const posLerp = 1 - Math.exp(-16 * dt);
      this.smoothX += (wx - this.smoothX) * posLerp;
      this.smoothZ += (wz - this.smoothZ) * posLerp;
    }
    this.dhruvGroup.position.set(this.smoothX, 0, this.smoothZ);

    const yawMap = { down: 0, right: Math.PI / 2, up: Math.PI, left: -Math.PI / 2 };
    let targetYaw = yawMap[player.facing] ?? Math.PI;
    // Naturally turn toward the computer when interacting with / beside it
    if (!player.moving && (nearestObj?.id === 'study_table' || this.powerPhase !== 'idle')) {
      targetYaw = Math.atan2(0.64 - this.smoothX, -1.32 - this.smoothZ);
    }
    this.currentYaw = dampAngle(this.currentYaw, targetYaw, 11, dt);
    this.dhruvGroup.rotation.y = this.currentYaw;

    const targetBlend = player.moving ? (player.speedRatio ?? 1) : 0;
    this.walkBlend += (targetBlend - this.walkBlend) * (1 - Math.exp(-10 * dt));

    const swing = Math.sin(player.stepPhase * 1.15) * 0.52 * this.walkBlend;
    const strideBob = Math.abs(Math.sin(player.stepPhase * 1.15)) * 0.03 * this.walkBlend;
    const idleFactor = 1 - this.walkBlend;
    const idleBreath = Math.sin(animSec * 1.9) * 0.011 * idleFactor;

    const reachTarget = this.powerPhase === 'reach' ? 1 : 0;
    this.powerArmBlend += (reachTarget - this.powerArmBlend) * (1 - Math.exp(-12 * dt));

    this.leftHip.rotation.x = swing;
    this.rightHip.rotation.x = -swing;
    this.leftShoulder.rotation.x = -swing * 0.72 + Math.sin(animSec * 1.3) * 0.025 * idleFactor;
    this.rightShoulder.rotation.x =
      (swing * 0.72 - Math.sin(animSec * 1.3) * 0.025 * idleFactor) * (1 - this.powerArmBlend) -
      0.88 * this.powerArmBlend;
    this.upperBody.position.y = strideBob + idleBreath;
    this.upperBody.rotation.x = 0.045 * this.walkBlend + 0.03 * this.powerArmBlend;
    this.upperBody.rotation.y = Math.cos(player.stepPhase * 1.15) * 0.045 * this.walkBlend;

    // Subtle natural head micro-motion while idle (restrained & organic)
    if (this.headGroup) {
      const lookPC = nearestObj?.id === 'study_table' || this.powerPhase !== 'idle' ? 0.06 : 0;
      this.headGroup.rotation.y = Math.sin(animSec * 0.62) * 0.08 * idleFactor;
      this.headGroup.rotation.x = Math.sin(animSec * 0.95) * 0.028 * idleFactor + lookPC;
    }

    // Room dust & focused lamp-beam dust motes
    this.dust.position.y = Math.sin(animSec * 0.6) * 0.04;
    if (this.lampDust) {
      this.lampDust.position.y = Math.sin(animSec * 0.85) * 0.045;
      this.lampDust.position.x = Math.cos(animSec * 0.55) * 0.03;
    }

    // Interaction highlight ring
    if (nearestObj) {
      const rp = to3D(nearestObj.zone.x, nearestObj.zone.y);
      this.ringMesh.visible = true;
      this.ringMesh.position.set(rp.wx, 0.03, rp.wz);
      this.ringMesh.material.opacity = 0.52 + 0.28 * Math.sin(animSec * 3.8);
    } else {
      this.ringMesh.visible = false;
    }

    // Frame-rate independent smooth 3D camera with clear computer composition
    if (this.zoomAnim) {
      const t = Math.min(1, (nowMs - this.zoomAnim.start) / this.zoomAnim.duration);
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      this.camera.position.lerpVectors(this.zoomAnim.fromPos, this.zoomAnim.toPos, ease);
      this.camTarget.lerpVectors(this.zoomAnim.fromTarget, this.zoomAnim.toTarget, ease);
      this.camera.lookAt(this.camTarget);
      if (t >= 1 && !this.zoomAnim.done) {
        this.zoomAnim.done = true;
        this.zoomAnim.onDone?.();
      }
    } else {
      const orbitLerp = 1 - Math.exp(-10 * dt);
      this.smoothOrbitYaw += (this.orbitYaw - this.smoothOrbitYaw) * orbitLerp;
      this.smoothOrbitPitch += (this.orbitPitch - this.smoothOrbitPitch) * orbitLerp;

      const pcFocus = highlightComputer ? 1 : 0;
      const desiredX = this.smoothX * 0.4 + 0.04 + pcFocus * 0.22 + Math.sin(this.smoothOrbitYaw) * 1.35;
      const desiredY = 3.24 - pcFocus * 0.12 + this.smoothOrbitPitch * 1.5;
      const desiredZ = this.smoothZ * 0.3 + 4.62 - pcFocus * 0.28;
      const camLerp = 1 - Math.exp(-5.4 * dt);

      this.camera.position.x += (desiredX - this.camera.position.x) * camLerp;
      this.camera.position.y += (desiredY - this.camera.position.y) * camLerp;
      this.camera.position.z += (desiredZ - this.camera.position.z) * camLerp;

      this.camTarget.x += (this.smoothX * 0.46 + 0.24 + pcFocus * 0.14 - this.camTarget.x) * camLerp;
      this.camTarget.y += (0.94 + pcFocus * 0.06 - this.camTarget.y) * camLerp;
      this.camTarget.z += ((this.smoothZ * 0.46 - 0.62 - pcFocus * 0.12) - this.camTarget.z) * camLerp;
      this.camera.lookAt(this.camTarget);
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    window.removeEventListener('resize', this._onResize);
    this.renderer.dispose();
  }
}
