// ============================================================================
// True 3D Bedroom Scene (Three.js WebGL)
// Polished lighting, smooth articulated character, animated rain & soft shadows
// ============================================================================

import * as THREE from 'https://esm.sh/three@0.170.0';
import { drawWindowCanvas, makePhotoTexture, makeCrtTexture } from './room/roomTextures.js';
import { buildRoomShell, buildFurniture } from './room/roomLayout.js';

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
    this.powerPhase = 'idle';
    this.powerArmBlend = 0;
    this.powerWindBlend = 0;
    this.crtWarmBlend = 0;
    this.chairVelX = 0;
    this.chairVelZ = 0;
    this.lanternAngle = 0;
    this.lanternVel = 0;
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
    const shell = buildRoomShell(this.scene, this.textures);
    Object.assign(this, shell);
    const furniture = buildFurniture(this.scene, this.textures, this.beamTex);
    Object.assign(this, furniture);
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
    if (this.reducedMotion) {
      onDone?.();
      return;
    }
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
    if (this.reducedMotion) return;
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

    this.deskLamp = new THREE.PointLight('#ffbf78', 3.1, 8.2, 1.35);
    this.deskLamp.position.set(1.32, 1.65, -1.12);
    this.deskLamp.castShadow = true;
    const shadowSize = window.innerWidth < 780 ? 512 : 1024;
    this.deskLamp.shadow.mapSize.set(shadowSize, shadowSize);
    this.deskLamp.shadow.bias = -0.0008;
    this.deskLamp.shadow.normalBias = 0.015;
    this.deskLamp.shadow.radius = 4;
    this.scene.add(this.deskLamp);

    this.rimLight = new THREE.DirectionalLight('#7ea8e8', 0.42);
    this.rimLight.position.set(-4.2, 3.2, -3.5);
    this.scene.add(this.rimLight);

    this.lanternLight = new THREE.PointLight('#ffd480', 1.75, 5.6, 1.45);
    this.lanternLight.position.set(4.02, 2.32, -1.36);
    this.scene.add(this.lanternLight);

    this.moonLight = new THREE.SpotLight('#96bef5', 2.4, 10.5, Math.PI / 4, 0.52);
    this.moonLight.position.set(-3.2, 2.35, -1.9);
    this.moonLight.target.position.set(-1.3, 0, 0.8);
    this.scene.add(this.moonLight);
    this.scene.add(this.moonLight.target);

    this.crtGlow = new THREE.PointLight('#84ebb1', 0.14, 3.8);
    this.crtGlow.position.set(0.65, 1.19, -0.92);
    this.scene.add(this.crtGlow);
  }

  _buildDhruv() {
    this.dhruvGroup = new THREE.Group();
    const sweaterMat = new THREE.MeshStandardMaterial({ color: '#4c6d5c', roughness: 0.82 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: '#222836', roughness: 0.82 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: '#17191f', roughness: 0.7 });
    const skinMat = new THREE.MeshStandardMaterial({ color: '#deb28c', roughness: 0.66 });
    const hairMat = new THREE.MeshStandardMaterial({ color: '#1b1615', roughness: 0.88 });

    const makeLeg = (px) => {
      const hip = new THREE.Group();
      hip.position.set(px, 0.5, 0);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.14), pantsMat);
      leg.position.y = -0.22;
      leg.castShadow = true;
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.08, 0.2), shoeMat);
      shoe.position.set(0, -0.46, 0.03);
      hip.add(leg, shoe);
      this.dhruvGroup.add(hip);
      return hip;
    };
    this.leftHip = makeLeg(-0.1);
    this.rightHip = makeLeg(0.1);

    this.upperBody = new THREE.Group();
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.54, 0.24), sweaterMat);
    torso.position.y = 0.77;
    torso.castShadow = true;
    this.upperBody.add(torso);

    const makeArm = (px) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(px, 0.98, 0);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.38, 0.12), sweaterMat);
      arm.position.y = -0.19;
      arm.castShadow = true;
      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.1), skinMat);
      hand.position.y = -0.41;
      shoulder.add(arm, hand);
      this.upperBody.add(shoulder);
      return shoulder;
    };
    this.leftShoulder = makeArm(-0.27);
    this.rightShoulder = makeArm(0.27);

    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 1.06, 0);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.28), skinMat);
    head.position.y = 0.15;
    head.castShadow = true;
    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.3), hairMat);
    hair.position.set(0, 0.28, -0.01);
    this.headGroup.add(head, hair);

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
    const makeDust = (count, xMin, xSpan, yMin, ySpan, zMin, zSpan, color, size, opacity) => {
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = xMin + Math.random() * xSpan;
        pos[i * 3 + 1] = yMin + Math.random() * ySpan;
        pos[i * 3 + 2] = zMin + Math.random() * zSpan;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, transparent: true, opacity }));
      this.scene.add(pts);
      return pts;
    };

    this.dust = makeDust(64, -4.2, 5.6, 0.4, 2.2, -1.8, 3.0, '#ffebc2', 0.032, 0.48);
    this.lampDust = makeDust(26, 1.08, 0.68, 0.88, 0.64, -1.68, 0.62, '#ffe3a8', 0.026, 0.52);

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

    const animSec = this.reducedMotion ? 0 : timeSec;
    drawWindowCanvas(this.winCanvas, animSec, stage >= 6);
    this.textures.winTex.needsUpdate = true;

    if (this.curtains && !this.reducedMotion) {
      this.curtains.forEach((c, idx) => {
        c.rotation.z = Math.sin(timeSec * 0.65 + idx * 1.3) * 0.014;
      });
    }

    this.photoMat.map = photoBlink ? this.textures.photoBlink : this.textures.photoNormal;

    const warmingTarget = this.powerPhase === 'warming' ? 1 : 0;
    this.crtWarmBlend += (warmingTarget - this.crtWarmBlend) * (1 - Math.exp(-8 * dt));
    this.ambient.intensity = 0.86 - 0.24 * this.crtWarmBlend;
    this.hemi.intensity = 0.65 - 0.17 * this.crtWarmBlend;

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

    const targetChairX = chairDisplaced ? 0.32 : 0.64;
    const targetChairZ = chairDisplaced ? -0.18 : -0.35;
    if (this.reducedMotion) {
      this.chairGroup.position.x = targetChairX;
      this.chairGroup.position.z = targetChairZ;
    } else {
      const k = 76;
      const damp = 10.5;
      this.chairVelX += ((targetChairX - this.chairGroup.position.x) * k - this.chairVelX * damp) * dt;
      this.chairVelZ += ((targetChairZ - this.chairGroup.position.z) * k - this.chairVelZ * damp) * dt;
      this.chairGroup.position.x += this.chairVelX * dt;
      this.chairGroup.position.z += this.chairVelZ * dt;
    }

    if (this.steamPuffs && !this.reducedMotion) {
      this.steamPuffs.forEach((puff, idx) => {
        const phase = (timeSec * 0.45 + idx * 0.33) % 1;
        puff.position.y = 0.77 + phase * 0.24;
        puff.position.x = -1.74 + Math.sin(timeSec * 1.6 + idx) * 0.015;
        puff.material.opacity = (1 - phase) * 0.22;
      });
    }
    this.lanternMesh.position.y = 2.15 + Math.sin(animSec * 1.4) * 0.014;
    if (!this.reducedMotion) {
      const swayDrive = Math.sin(animSec * 1.1) * 0.018 + (this.powerPhase === 'warming' ? 0.025 : 0);
      this.lanternVel += ((swayDrive - this.lanternAngle) * 18 - this.lanternVel * 4.2) * dt;
      this.lanternAngle += this.lanternVel * dt;
      this.lanternMesh.rotation.z = this.lanternAngle;
    }
    const subtleFlicker = !this.reducedMotion && Math.sin(timeSec * 0.29) > 0.992 ? 0.89 : 1;
    this.deskLamp.intensity = (3.08 + Math.sin(animSec * 1.9) * 0.05) * subtleFlicker;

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

    this.powerWindBlend += ((this.powerPhase === 'windup' ? 1 : 0) - this.powerWindBlend) * (1 - Math.exp(-16 * dt));
    this.powerArmBlend += ((this.powerPhase === 'reach' ? 1 : 0) - this.powerArmBlend) * (1 - Math.exp(-14 * dt));

    this.leftHip.rotation.x = swing;
    this.rightHip.rotation.x = -swing;
    this.leftShoulder.rotation.x =
      (-swing * 0.72 + Math.sin(animSec * 1.3) * 0.025 * idleFactor) - 0.1 * this.powerWindBlend;
    this.rightShoulder.rotation.x =
      (swing * 0.72 - Math.sin(animSec * 1.3) * 0.025 * idleFactor) * Math.max(0, 1 - this.powerArmBlend - this.powerWindBlend) +
      0.28 * this.powerWindBlend -
      0.92 * this.powerArmBlend;
    this.upperBody.position.y = strideBob + idleBreath + 0.012 * this.powerWindBlend;
    this.upperBody.rotation.x =
      0.045 * this.walkBlend - 0.04 * this.powerWindBlend + 0.04 * this.powerArmBlend;
    this.upperBody.rotation.y =
      Math.cos(player.stepPhase * 1.15) * 0.045 * this.walkBlend -
      0.06 * this.powerWindBlend +
      0.04 * this.powerArmBlend;

    if (this.headGroup) {
      const lookPC = nearestObj?.id === 'study_table' || this.powerPhase !== 'idle' ? 0.06 : 0;
      this.headGroup.rotation.y = Math.sin(animSec * 0.62) * 0.08 * idleFactor;
      this.headGroup.rotation.x =
        Math.sin(animSec * 0.95) * 0.028 * idleFactor + lookPC - 0.04 * this.powerWindBlend;
    }

    this.dust.position.y = Math.sin(animSec * 0.6) * 0.04;
    if (this.lampDust) {
      this.lampDust.position.y = Math.sin(animSec * 0.85) * 0.045;
      this.lampDust.position.x = Math.cos(animSec * 0.55) * 0.03;
    }

    if (nearestObj) {
      const rp = to3D(nearestObj.zone.x, nearestObj.zone.y);
      this.ringMesh.visible = true;
      this.ringMesh.position.set(rp.wx, 0.03, rp.wz);
      this.ringMesh.material.opacity = 0.52 + 0.28 * Math.sin(animSec * 3.8);
    } else {
      this.ringMesh.visible = false;
    }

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
      const camLerp = 1 - Math.exp(-5.4 * dt);
      const desiredX = this.smoothX * 0.4 + 0.04 + pcFocus * 0.22 + Math.sin(this.smoothOrbitYaw) * 1.35;
      const desiredY = 3.24 - pcFocus * 0.12 + this.smoothOrbitPitch * 1.5;
      const desiredZ = this.smoothZ * 0.3 + 4.62 - pcFocus * 0.28;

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
