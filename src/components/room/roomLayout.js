// ============================================================================
// Room Shell, Props & Furniture Mesh Builders (Three.js 3D Bedroom)
// ============================================================================

import * as THREE from 'https://esm.sh/three@0.170.0';
import {
  makeWoodFloorTexture,
  makeRugTexture,
  makeSoftBeamTexture,
  makeWallTexture,
  makeKeyboardTexture,
  makeStarChartTexture
} from './roomTextures.js';

export function buildRoomShell(scene, textures) {
  const floorMat = new THREE.MeshStandardMaterial({
    map: makeWoodFloorTexture(),
    roughness: 0.78,
    metalness: 0.04
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 5.8), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({
    color: '#5f544c',
    map: makeWallTexture(),
    roughness: 0.92
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#2d231d', roughness: 0.72 });

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(11.4, 3.6, 0.16), wallMat);
  backWall.position.set(0, 1.8, -2.35);
  backWall.receiveShadow = true;
  scene.add(backWall);

  const backTrim = new THREE.Mesh(new THREE.BoxGeometry(11.3, 0.14, 0.06), trimMat);
  backTrim.position.set(0, 0.07, -2.26);
  scene.add(backTrim);

  [-5.6, 5.6].forEach((wx) => {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.6, 5.8), wallMat);
    sideWall.position.set(wx, 1.8, 0.5);
    sideWall.receiveShadow = true;
    scene.add(sideWall);

    const sideTrim = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 5.75), trimMat);
    sideTrim.position.set(wx < 0 ? -5.5 : 5.5, 0.07, 0.5);
    scene.add(sideTrim);
  });

  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(3.7, 1.82),
    new THREE.MeshStandardMaterial({ map: makeRugTexture(), roughness: 0.94 })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.01, 0.65);
  rug.receiveShadow = true;
  scene.add(rug);

  // Window frame, sill, curtains & animated glass
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.14, 1.48, 0.1), trimMat);
  winFrame.position.set(-3.2, 1.85, -2.26);
  scene.add(winFrame);

  const winSill = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.07, 0.2), trimMat);
  winSill.position.set(-3.2, 1.1, -2.18);
  scene.add(winSill);

  const curtainMat = new THREE.MeshStandardMaterial({ color: '#6b4d52', roughness: 0.88 });
  const curtains = [];
  [-4.18, -2.22].forEach((cx) => {
    const pivot = new THREE.Group();
    pivot.position.set(cx, 2.62, -2.11);
    const cPanel = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.56, 0.08), curtainMat);
    cPanel.position.set(0, -0.78, 0);
    pivot.add(cPanel);
    scene.add(pivot);
    curtains.push(pivot);
  });

  const curtainRod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 2.48, 10),
    new THREE.MeshStandardMaterial({ color: '#c4a468', roughness: 0.42, metalness: 0.35 })
  );
  curtainRod.rotation.z = Math.PI / 2;
  curtainRod.position.set(-3.2, 2.66, -2.11);
  scene.add(curtainRod);

  const windowMat = new THREE.MeshBasicMaterial({ map: textures.winTex });
  const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 1.26), windowMat);
  winGlass.position.set(-3.2, 1.85, -2.19);
  scene.add(winGlass);

  // Framed photo & Observatory Star Chart poster
  const frameBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.58, 0.06),
    new THREE.MeshStandardMaterial({ color: '#5c3f2b', roughness: 0.65 })
  );
  frameBox.position.set(-1.15, 1.85, -2.25);
  scene.add(frameBox);

  const photoMat = new THREE.MeshBasicMaterial({ map: textures.photoNormal });
  const photoFace = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.46), photoMat);
  photoFace.position.set(-1.15, 1.85, -2.21);
  scene.add(photoFace);

  const poster = new THREE.Mesh(
    new THREE.PlaneGeometry(0.54, 0.72),
    new THREE.MeshBasicMaterial({ map: makeStarChartTexture() })
  );
  poster.position.set(-0.22, 1.92, -2.24);
  poster.rotation.z = 0.03;
  scene.add(poster);

  const beamTex = makeSoftBeamTexture();
  const moonShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 1.35, 3.3, 18, 1, true),
    new THREE.MeshBasicMaterial({
      color: '#8cb8f5',
      map: beamTex,
      alphaMap: beamTex,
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
  scene.add(moonShaft);

  return { wallMat, curtains, photoMat, windowMat, beamTex };
}

export function buildFurniture(scene, textures, beamTex) {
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

  [[-1.06, 0.38, -0.43], [1.06, 0.38, -0.43], [-1.06, 0.38, 0.43], [1.06, 0.38, 0.43]].forEach(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.76, 0.09), woodDark);
    leg.position.set(lx, ly, lz);
    leg.castShadow = true;
    deskGroup.add(leg);
  });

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

  const standbyLedMat = new THREE.MeshBasicMaterial({ color: '#ffb84d' });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.019, 10, 10), standbyLedMat);
  led.position.set(-0.78, 1.08, 0.2);
  deskGroup.add(led);

  const monitorLedMat = new THREE.MeshBasicMaterial({ color: '#e5a445' });
  const monLed = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), monitorLedMat);
  monLed.position.set(0.29, 0.91, 0.165);
  deskGroup.add(monLed);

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

  const crtMat = new THREE.MeshBasicMaterial({ map: textures.crtOff });
  const crtFace = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.44), crtMat);
  crtFace.position.set(0.02, 1.19, 0.18);
  deskGroup.add(crtFace);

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

  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.42, 8), darkPlastic);
  cord.rotation.z = Math.PI / 2;
  cord.position.set(-0.34, 0.825, -0.35);
  deskGroup.add(cord);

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
      map: beamTex,
      alphaMap: beamTex,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  lampCone.position.set(0.8, 1.05, -0.13);
  deskGroup.add(lampCone);
  scene.add(deskGroup);

  // Wooden Chair
  const chairGroup = new THREE.Group();
  chairGroup.position.set(0.64, 0, -0.35);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.06, 0.52), woodMed);
  seat.position.y = 0.45;
  seat.castShadow = true;
  chairGroup.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.54, 0.06), woodDark);
  back.position.set(0, 0.74, 0.23);
  back.castShadow = true;
  chairGroup.add(back);
  [[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]].forEach(([cx, cz]) => {
    const cLeg = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.44, 0.055), woodDark);
    cLeg.position.set(cx, 0.22, cz);
    chairGroup.add(cLeg);
  });
  scene.add(chairGroup);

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
  scene.add(bedGroup);

  // Nightstand, Pink Chai Mug & Digital Clock
  const ns = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.62, 0.58), woodDark);
  ns.position.set(-1.62, 0.31, -1.35);
  ns.castShadow = true;
  ns.receiveShadow = true;
  scene.add(ns);

  const mug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.052, 0.13, 18),
    new THREE.MeshStandardMaterial({ color: '#e08f9a', roughness: 0.38 })
  );
  mug.position.set(-1.74, 0.685, -1.31);
  scene.add(mug);

  const mugHandle = new THREE.Mesh(
    new THREE.TorusGeometry(0.036, 0.01, 8, 14, Math.PI),
    new THREE.MeshStandardMaterial({ color: '#e08f9a', roughness: 0.38 })
  );
  mugHandle.position.set(-1.685, 0.685, -1.31);
  mugHandle.rotation.z = -Math.PI / 2;
  scene.add(mugHandle);

  const steamPuffs = [];
  for (let s = 0; s < 3; s++) {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(0.022 + s * 0.008, 8, 8),
      new THREE.MeshBasicMaterial({ color: '#f5efe6', transparent: true, opacity: 0.22 - s * 0.05, depthWrite: false })
    );
    puff.position.set(-1.74, 0.78 + s * 0.07, -1.31);
    scene.add(puff);
    steamPuffs.push(puff);
  }

  const alarmClock = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.085, 0.085), darkPlastic);
  alarmClock.position.set(-1.42, 0.6625, -1.39);
  scene.add(alarmClock);

  const clockLedFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.11, 0.042),
    new THREE.MeshBasicMaterial({ color: '#e65a50' })
  );
  clockLedFace.position.set(-1.42, 0.666, -1.345);
  scene.add(clockLedFace);

  // Open Bookshelf, Books, Plant & Paper Lantern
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
  scene.add(shelfGroup);

  ['#8c4b52', '#4a6b8c', '#c79b52', '#4c735a', '#7c658a'].forEach((col, idx) => {
    const bh = 0.28 + (idx % 2) * 0.05;
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, bh, 0.32),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.78 })
    );
    book.position.set(2.74 + idx * 0.14, 1.31 + bh / 2, -1.36);
    book.castShadow = true;
    scene.add(book);
  });

  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.055, 0.11, 12),
    new THREE.MeshStandardMaterial({ color: '#b8684b', roughness: 0.82 })
  );
  pot.position.set(3.52, 2.015, -1.38);
  scene.add(pot);

  const plant = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.085, 0),
    new THREE.MeshStandardMaterial({ color: '#4c7a56', roughness: 0.78 })
  );
  plant.position.set(3.52, 2.13, -1.38);
  scene.add(plant);

  const lanternCord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.9, 6), darkPlastic);
  lanternCord.position.set(4.02, 2.75, -1.36);
  scene.add(lanternCord);

  const lanternMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 18, 14),
    new THREE.MeshStandardMaterial({ color: '#ffe088', emissive: '#e09d38', emissiveIntensity: 0.95, roughness: 0.45 })
  );
  lanternMesh.position.set(4.02, 2.15, -1.36);
  scene.add(lanternMesh);

  // Wardrobe / Cupboard + Folded Yellow Umbrella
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
  scene.add(cupboardGroup);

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

  const hookHandle = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 8, 12, Math.PI), woodDark);
  hookHandle.position.set(0.035, 0.99, 0);
  umbrellaGroup.add(hookHandle);
  scene.add(umbrellaGroup);

  [-2.58, -2.4].forEach((sx) => {
    const slipper = new THREE.Mesh(
      new THREE.BoxGeometry(0.13, 0.05, 0.24),
      new THREE.MeshStandardMaterial({ color: '#4f5d75', roughness: 0.88 })
    );
    slipper.position.set(sx, 0.025, 0.42);
    slipper.rotation.y = 0.12;
    scene.add(slipper);
  });

  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.42, 0.54),
    new THREE.MeshStandardMaterial({ color: '#9e7a55', roughness: 0.88 })
  );
  box.position.set(-4.0, 0.21, 1.21);
  box.castShadow = true;
  scene.add(box);

  return { crtMat, standbyLedMat, monitorLedMat, chairGroup, steamPuffs, lanternMesh };
}
