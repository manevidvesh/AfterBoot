// ============================================================================
// True 3D Bedroom Scene (Three.js WebGL)
// Maps 960x600 logical floor space into a richly lit 3D bedroom environment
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

function makeWoodFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#533c2d';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = y % 64 === 0 ? '#5c4333' : '#4b3628';
    ctx.fillRect(0, y, 256, 30);
    ctx.fillStyle = 'rgba(18, 12, 8, 0.35)';
    ctx.fillRect(0, y + 30, 256, 2);
    const seamX = (y * 3 + 48) % 256;
    ctx.fillRect(seamX, y, 2, 30);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  return tex;
}

function makeRugTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#6f474a';
  ctx.fillRect(0, 0, 256, 192);
  ctx.strokeStyle = '#d4ab8b';
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 232, 168);
  ctx.strokeStyle = '#9e756a';
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, 200, 136);
  return new THREE.CanvasTexture(c);
}

function makeWindowTexture(clearSky = false) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 192);
  g.addColorStop(0, clearSky ? '#071128' : '#111b2e');
  g.addColorStop(1, clearSky ? '#1a2f57' : '#25334d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 192);

  // Rooftop silhouettes
  ctx.fillStyle = '#090f1b';
  ctx.fillRect(0, 138, 90, 54);
  ctx.fillRect(85, 122, 60, 70);
  ctx.fillRect(145, 144, 111, 48);

  if (clearSky) {
    ctx.fillStyle = '#dce8ff';
    for (let i = 0; i < 24; i++) {
      ctx.fillRect((i * 47) % 240 + 8, (i * 29) % 108 + 10, 2, 2);
    }
    ctx.fillStyle = '#fff5bd';
    ctx.fillRect(172, 40, 6, 6);
  } else {
    ctx.strokeStyle = 'rgba(160, 195, 235, 0.42)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 28; i++) {
      const rx = (i * 37) % 244 + 6;
      const ry = (i * 23) % 165 + 8;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 14);
      ctx.stroke();
    }
  }

  // Mullions
  ctx.fillStyle = '#2b221c';
  ctx.fillRect(124, 0, 8, 192);
  ctx.fillRect(0, 92, 256, 8);
  return new THREE.CanvasTexture(c);
}

function makePhotoTexture(blinking = false) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 96;
  const ctx = c.getContext('2d');
  ctx.fillStyle = blinking ? '#1b202e' : '#28364a';
  ctx.fillRect(0, 0, 128, 96);
  // Bent yellow umbrella
  ctx.fillStyle = blinking ? '#948653' : '#f2c95c';
  ctx.beginPath();
  ctx.arc(64, 46, 26, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#141418';
  ctx.fillRect(52, 48, 10, 28);
  if (!blinking) {
    ctx.fillStyle = '#8f4f58';
    ctx.fillRect(66, 50, 10, 26);
  }
  return new THREE.CanvasTexture(c);
}

function makeCrtTexture(lit = false) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d');
  if (!lit) {
    ctx.fillStyle = '#111614';
    ctx.fillRect(0, 0, 256, 192);
    ctx.fillStyle = 'rgba(180, 210, 200, 0.08)';
    ctx.fillRect(24, 24, 52, 16);
  } else {
    ctx.fillStyle = '#12261f';
    ctx.fillRect(0, 0, 256, 192);
    ctx.fillStyle = '#92e6b5';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('ERROR 404', 24, 54);
    ctx.font = '13px monospace';
    ctx.fillStyle = '#cde8d7';
    ctx.fillText('SECTOR NOT FOUND', 24, 84);
    ctx.fillText('> CLICK TO BOOT', 24, 114);
  }
  return new THREE.CanvasTexture(c);
}

export class RoomScene3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#090d16');
    this.scene.fog = new THREE.FogExp2('#0e131e', 0.045);

    this.camera = new THREE.PerspectiveCamera(48, 16 / 10, 0.1, 45);
    this.camera.position.set(0, 3.2, 4.4);
    this.camTarget = new THREE.Vector3(0, 0.85, -0.4);
    this.orbitYaw = 0;
    this.orbitPitch = 0;
    this.zoomAnim = null;

    this.raycaster = new THREE.Raycaster();
    this.floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    this.textures = {
      winRain: makeWindowTexture(false),
      winClear: makeWindowTexture(true),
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
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  setCameraOrbit(dx, dy) {
    this.orbitYaw = Math.max(-0.65, Math.min(0.65, this.orbitYaw + dx));
    this.orbitPitch = Math.max(-0.25, Math.min(0.35, this.orbitPitch + dy));
  }

  triggerZoomToComputer(onDone) {
    this.zoomAnim = {
      start: performance.now(),
      duration: 680,
      fromPos: this.camera.position.clone(),
      fromTarget: this.camTarget.clone(),
      toPos: new THREE.Vector3(0.65, 1.25, -0.35),
      toTarget: new THREE.Vector3(0.65, 1.08, -1.25),
      done: false,
      onDone
    };
  }

  triggerZoomToWindow(onDone) {
    this.zoomAnim = {
      start: performance.now(),
      duration: 900,
      fromPos: this.camera.position.clone(),
      fromTarget: this.camTarget.clone(),
      toPos: new THREE.Vector3(-2.55, 1.68, -0.85),
      toTarget: new THREE.Vector3(-3.2, 1.92, -2.2),
      done: false,
      onDone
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
    this.ambient = new THREE.AmbientLight('#8e9ab5', 0.65);
    this.scene.add(this.ambient);

    this.hemi = new THREE.HemisphereLight('#a9c0e8', '#3d2d22', 0.45);
    this.scene.add(this.hemi);

    // Warm desk lamp light
    this.deskLamp = new THREE.PointLight('#ffbe73', 2.4, 6.5, 1.5);
    this.deskLamp.position.set(1.3, 1.65, -1.15);
    this.deskLamp.castShadow = true;
    this.scene.add(this.deskLamp);

    // Paper lantern warm accent
    this.lanternLight = new THREE.PointLight('#ffd27d', 1.4, 4.5, 1.6);
    this.lanternLight.position.set(3.15, 2.35, -1.4);
    this.scene.add(this.lanternLight);

    // Cool moonlight from window
    this.moonLight = new THREE.SpotLight('#8fb7f0', 2.0, 9.5, Math.PI / 4, 0.45);
    this.moonLight.position.set(-3.2, 2.35, -1.9);
    this.moonLight.target.position.set(-1.5, 0, 0.8);
    this.scene.add(this.moonLight);
    this.scene.add(this.moonLight.target);

    // CRT screen glow light
    this.crtGlow = new THREE.PointLight('#7ce8ab', 0, 3.2);
    this.crtGlow.position.set(0.65, 1.15, -0.95);
    this.scene.add(this.crtGlow);
  }

  _buildRoomShell() {
    const floorMat = new THREE.MeshStandardMaterial({
      map: makeWoodFloorTexture(),
      roughness: 0.82
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 5.8), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    this.wallMat = new THREE.MeshStandardMaterial({ color: '#453c37', roughness: 0.92 });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(11.4, 3.6, 0.16), this.wallMat);
    backWall.position.set(0, 1.8, -2.35);
    backWall.receiveShadow = true;
    this.scene.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.6, 5.8), this.wallMat);
    leftWall.position.set(-5.6, 1.8, 0.5);
    leftWall.receiveShadow = true;
    this.scene.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.6, 5.8), this.wallMat);
    rightWall.position.set(5.6, 1.8, 0.5);
    rightWall.receiveShadow = true;
    this.scene.add(rightWall);

    // Rug in center
    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 1.75),
      new THREE.MeshStandardMaterial({ map: makeRugTexture(), roughness: 0.95 })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0, 0.01, 0.65);
    rug.receiveShadow = true;
    this.scene.add(rug);

    // Window frame & glass on back-left wall
    const winFrame = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 1.45, 0.1),
      new THREE.MeshStandardMaterial({ color: '#2b221c', roughness: 0.8 })
    );
    winFrame.position.set(-3.2, 1.85, -2.26);
    this.scene.add(winFrame);

    this.windowMat = new THREE.MeshBasicMaterial({ map: this.textures.winRain });
    const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.25), this.windowMat);
    winGlass.position.set(-3.2, 1.85, -2.2);
    this.scene.add(winGlass);

    // Framed photographs on wall
    const frameBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.56, 0.06),
      new THREE.MeshStandardMaterial({ color: '#5c3f2b', roughness: 0.7 })
    );
    frameBox.position.set(-1.15, 1.85, -2.26);
    this.scene.add(frameBox);

    this.photoMat = new THREE.MeshBasicMaterial({ map: this.textures.photoNormal });
    const photoFace = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.44), this.photoMat);
    photoFace.position.set(-1.15, 1.85, -2.22);
    this.scene.add(photoFace);
  }

  _buildFurniture() {
    const woodDark = new THREE.MeshStandardMaterial({ color: '#5b3c28', roughness: 0.78 });
    const woodMed = new THREE.MeshStandardMaterial({ color: '#785035', roughness: 0.75 });
    const beigeMat = new THREE.MeshStandardMaterial({ color: '#cfc5b0', roughness: 0.55 });

    // Study Table & Computer (x=528, y=296 -> wx=0.64, wz=-1.32)
    const deskGroup = new THREE.Group();
    deskGroup.position.set(0.64, 0, -1.32);

    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.1, 1.05), woodMed);
    deskTop.position.set(0, 0.76, 0);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    deskGroup.add(deskTop);

    [
      [-1.05, 0.38, -0.42],
      [1.05, 0.38, -0.42],
      [-1.05, 0.38, 0.42],
      [1.05, 0.38, 0.42]
    ].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.76, 0.1), woodDark);
      leg.position.set(lx, ly, lz);
      leg.castShadow = true;
      deskGroup.add(leg);
    });

    // PC Tower
    const tower = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.56, 0.54), beigeMat);
    tower.position.set(-0.78, 1.09, -0.08);
    tower.castShadow = true;
    deskGroup.add(tower);

    // CRT Monitor
    const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.62, 0.58), beigeMat);
    monitor.position.set(0.02, 1.12, -0.1);
    monitor.castShadow = true;
    deskGroup.add(monitor);

    this.crtMat = new THREE.MeshBasicMaterial({ map: this.textures.crtOff });
    const crtFace = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.44), this.crtMat);
    crtFace.position.set(0.02, 1.13, 0.2);
    deskGroup.add(crtFace);

    // Keyboard & Desk Lamp
    const kb = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.04, 0.22), beigeMat);
    kb.position.set(0.02, 0.83, 0.3);
    deskGroup.add(kb);

    const lampShade = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.18, 12),
      new THREE.MeshStandardMaterial({ color: '#d89b4b', emissive: '#59330a' })
    );
    lampShade.position.set(0.75, 1.24, -0.12);
    deskGroup.add(lampShade);
    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.42), woodDark);
    lampStem.position.set(0.78, 1.02, -0.15);
    deskGroup.add(lampStem);

    this.scene.add(deskGroup);

    // Wooden Chair (x=528, y=370 -> wx=0.64, wz=-0.33)
    this.chairGroup = new THREE.Group();
    this.chairGroup.position.set(0.64, 0, -0.35);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.06, 0.52), woodMed);
    seat.position.y = 0.45;
    seat.castShadow = true;
    this.chairGroup.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.55, 0.06), woodDark);
    back.position.set(0, 0.74, 0.23);
    this.chairGroup.add(back);
    this.scene.add(this.chairGroup);

    // Bed & Wool Sweater (x=224, y=342 -> wx=-3.41, wz=-0.7)
    const bedGroup = new THREE.Group();
    bedGroup.position.set(-3.45, 0, -0.72);
    const mattress = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 0.38, 1.7),
      new THREE.MeshStandardMaterial({ color: '#3b4f45', roughness: 0.9 })
    );
    mattress.position.y = 0.3;
    mattress.castShadow = true;
    mattress.receiveShadow = true;
    bedGroup.add(mattress);
    const headboard = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.9, 1.76), woodDark);
    headboard.position.set(-1.05, 0.45, 0);
    bedGroup.add(headboard);
    const pillow = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.14, 0.85),
      new THREE.MeshStandardMaterial({ color: '#dcd2be', roughness: 0.95 })
    );
    pillow.position.set(-0.72, 0.55, 0);
    bedGroup.add(pillow);
    this.scene.add(bedGroup);

    // Nightstand & Chipped Pink Chai Mug (x=358, y=294 -> wx=-1.62, wz=-1.35)
    const ns = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.62, 0.58), woodDark);
    ns.position.set(-1.62, 0.31, -1.35);
    ns.castShadow = true;
    this.scene.add(ns);
    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.055, 0.13, 12),
      new THREE.MeshStandardMaterial({ color: '#de8e98', roughness: 0.4 })
    );
    mug.position.set(-1.62, 0.68, -1.32);
    this.scene.add(mug);

    // Bookshelf & Paper Lantern (x=716, y=286 -> wx=3.15, wz=-1.45)
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.95, 0.56), woodDark);
    shelf.position.set(3.15, 0.975, -1.45);
    shelf.castShadow = true;
    this.scene.add(shelf);
    const lantern = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 12, 10),
      new THREE.MeshStandardMaterial({ color: '#ffdf85', emissive: '#d69738', emissiveIntensity: 0.8 })
    );
    lantern.position.set(3.15, 2.15, -1.38);
    this.scene.add(lantern);

    // Cupboard & Bent Yellow Umbrella (x=790, y=404 -> wx=4.13, wz=0.12)
    const cupboard = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.25, 1.4), woodDark);
    cupboard.position.set(4.15, 1.125, 0.12);
    cupboard.castShadow = true;
    this.scene.add(cupboard);
    const umbrella = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.95, 8),
      new THREE.MeshStandardMaterial({ color: '#ebc24b', roughness: 0.6 })
    );
    umbrella.position.set(3.55, 0.48, 0.65);
    umbrella.rotation.z = 0.18;
    this.scene.add(umbrella);

    // Memory Box "2004" (x=180, y=486 -> wx=-4.0, wz=1.21)
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.42, 0.54),
      new THREE.MeshStandardMaterial({ color: '#9c7853', roughness: 0.9 })
    );
    box.position.set(-4.0, 0.21, 1.21);
    box.castShadow = true;
    this.scene.add(box);
  }

  _buildDhruv() {
    this.dhruvGroup = new THREE.Group();
    const sweaterMat = new THREE.MeshStandardMaterial({ color: '#4c6b5a', roughness: 0.85 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: '#222836', roughness: 0.85 });
    const skinMat = new THREE.MeshStandardMaterial({ color: '#ddb089', roughness: 0.7 });
    const hairMat = new THREE.MeshStandardMaterial({ color: '#1b1615', roughness: 0.9 });

    this.leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.48, 0.14), pantsMat);
    this.leftLeg.position.set(-0.1, 0.24, 0);
    this.leftLeg.castShadow = true;
    this.dhruvGroup.add(this.leftLeg);

    this.rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.48, 0.14), pantsMat);
    this.rightLeg.position.set(0.1, 0.24, 0);
    this.rightLeg.castShadow = true;
    this.dhruvGroup.add(this.rightLeg);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.54, 0.24), sweaterMat);
    torso.position.y = 0.75;
    torso.castShadow = true;
    this.dhruvGroup.add(torso);

    this.leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.44, 0.12), sweaterMat);
    this.leftArm.position.set(-0.28, 0.75, 0);
    this.dhruvGroup.add(this.leftArm);

    this.rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.44, 0.12), sweaterMat);
    this.rightArm.position.set(0.28, 0.75, 0);
    this.dhruvGroup.add(this.rightArm);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.28), skinMat);
    head.position.y = 1.18;
    head.castShadow = true;
    this.dhruvGroup.add(head);

    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.3), hairMat);
    hair.position.set(0, 1.31, -0.01);
    this.dhruvGroup.add(hair);

    this.scene.add(this.dhruvGroup);
  }

  _buildDustAndRing() {
    const count = 60;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = -4.2 + Math.random() * 5.0;
      positions[i * 3 + 1] = 0.4 + Math.random() * 2.2;
      positions[i * 3 + 2] = -1.8 + Math.random() * 3.0;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({ color: '#ffebc2', size: 0.035, transparent: true, opacity: 0.55 });
    this.dust = new THREE.Points(geo, mat);
    this.scene.add(this.dust);

    this.ringMesh = new THREE.Mesh(
      new THREE.RingGeometry(0.28, 0.36, 24),
      new THREE.MeshBasicMaterial({ color: '#f6e296', side: THREE.DoubleSide, transparent: true, opacity: 0.8 })
    );
    this.ringMesh.rotation.x = -Math.PI / 2;
    this.ringMesh.position.y = 0.025;
    this.ringMesh.visible = false;
    this.scene.add(this.ringMesh);
  }

  render({ player, nearestObj, stage, highlightComputer, computerOn, photoBlink, chairDisplaced, timeSec }) {
    const isCool = stage >= 4 && stage <= 6;
    this.wallMat.color.set(isCool ? '#262d3d' : '#453c37');
    this.windowMat.map = stage >= 6 ? this.textures.winClear : this.textures.winRain;
    this.photoMat.map = photoBlink ? this.textures.photoBlink : this.textures.photoNormal;

    const crtLit = Boolean(computerOn || highlightComputer);
    this.crtMat.map = crtLit ? this.textures.crtOn : this.textures.crtOff;
    this.crtGlow.intensity = crtLit ? 1.35 : 0;

    // Chair displacement weirdness
    const targetChairX = chairDisplaced ? 0.32 : 0.64;
    const targetChairZ = chairDisplaced ? -0.18 : -0.35;
    this.chairGroup.position.x += (targetChairX - this.chairGroup.position.x) * 0.12;
    this.chairGroup.position.z += (targetChairZ - this.chairGroup.position.z) * 0.12;

    // Dhruv 3D position & walk animation
    const { wx, wz } = to3D(player.x, player.y);
    this.dhruvGroup.position.set(wx, 0, wz);

    const yawMap = { down: 0, right: Math.PI / 2, up: Math.PI, left: -Math.PI / 2 };
    const targetYaw = yawMap[player.facing] ?? Math.PI;
    this.dhruvGroup.rotation.y = targetYaw;

    const swing = player.moving ? Math.sin(player.stepPhase * 1.15) * 0.42 : 0;
    this.leftLeg.rotation.x = swing;
    this.rightLeg.rotation.x = -swing;
    this.leftArm.rotation.x = -swing * 0.7;
    this.rightArm.rotation.x = swing * 0.7;

    // Dust subtle float
    this.dust.rotation.y = Math.sin(timeSec * 0.15) * 0.08;

    // Interaction highlight ring
    if (nearestObj) {
      const rp = to3D(nearestObj.zone.x, nearestObj.zone.y);
      this.ringMesh.visible = true;
      this.ringMesh.position.set(rp.wx, 0.03, rp.wz);
      this.ringMesh.material.opacity = 0.55 + 0.35 * Math.sin(timeSec * 4.5);
    } else {
      this.ringMesh.visible = false;
    }

    // 3D Camera (either dolly zoom to CRT or smooth follow + orbit)
    if (this.zoomAnim) {
      const t = Math.min(1, (performance.now() - this.zoomAnim.start) / this.zoomAnim.duration);
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      this.camera.position.lerpVectors(this.zoomAnim.fromPos, this.zoomAnim.toPos, ease);
      this.camTarget.lerpVectors(this.zoomAnim.fromTarget, this.zoomAnim.toTarget, ease);
      this.camera.lookAt(this.camTarget);
      if (t >= 1 && !this.zoomAnim.done) {
        this.zoomAnim.done = true;
        this.zoomAnim.onDone?.();
      }
    } else {
      const desiredX = wx * 0.48 + Math.sin(this.orbitYaw) * 1.4;
      const desiredY = 3.15 + this.orbitPitch * 1.6;
      const desiredZ = wz * 0.35 + 4.35;
      this.camera.position.x += (desiredX - this.camera.position.x) * 0.08;
      this.camera.position.y += (desiredY - this.camera.position.y) * 0.08;
      this.camera.position.z += (desiredZ - this.camera.position.z) * 0.08;

      this.camTarget.x += (wx * 0.65 - this.camTarget.x) * 0.1;
      this.camTarget.y = 0.9;
      this.camTarget.z += ((wz * 0.6 - 0.5) - this.camTarget.z) * 0.1;
      this.camera.lookAt(this.camTarget);
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    window.removeEventListener('resize', this._onResize);
    this.renderer.dispose();
  }
}
