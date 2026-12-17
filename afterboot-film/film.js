// AfterBoot — The Old Computer Wakes (directed 3D short using the director skill)
film({
  title: 'AfterBoot — The Old Computer',
  seconds: 10,
  stage: '3d',
  size: [1920, 1080],
  look: {
    light: 'window',
    key: '#8db4ec',
    fill: '#5c4b42',
    rim: '#ffe1a6',
    backdrop: '#0b101b',
    floor: '#2b1e16',
    accent: '#ffd085',
    edge: 0.3,
    haze: 0.032,
    keyP: 1.05,
    fillP: 0.45,
    rimP: 0.85,
    from: [-1.8, 1.4, 1.2]
  },
  lens: { blur: 0.45, bloom: 0.42, exposure: 1.12, grain: 0.025, vignette: 0.46, saturation: 1.08 },

  moves: {
    'switch.in': [
      { t: 0, v: 0 },
      { t: 1.75, v: 0 },
      { t: 2.12, v: 1, ease: 'snap', pull: 0.14, wind: 0.35, sound: 'click', db: 2 }
    ],
    'cord.y': [
      { t: 0, v: 0 },
      { t: 1.55, v: 0 },
      { t: 1.98, v: 0.08, ease: 'soft', sound: 'creak', db: -10, len: 0.45 },
      { t: 2.18, v: -0.02, ease: 'snap', quiet: 'driven by switch' },
      { t: 2.75, v: 0, ease: 'settle', quiet: 'cord relaxes' }
    ],
    'bulb': [
      { t: 0, v: 0 },
      { t: 2.08, v: 0 },
      { t: 2.18, v: 1.35, ease: 'out', sound: 'tap', db: -3, pitch: 1.25 },
      { t: 2.9, v: 1.0, ease: 'soft', quiet: 'lamp settles' }
    ],
    'crt.power': [
      { t: 0, v: 0 },
      { t: 2.25, v: 0 },
      { t: 2.75, v: 0.35, ease: 'out', sound: 'power-up', db: -3, len: 1.2 },
      { t: 4.9, v: 0.65, ease: 'soft', quiet: 'phosphor builds' },
      { t: 5.35, v: 1.15, ease: 'out', sound: 'chime', db: -2, pitch: 0.95 },
      { t: 6.4, v: 1.0, ease: 'soft', quiet: 'screen steady' }
    ],
    'lantern.lift': [
      { t: 0, v: 0 },
      { t: 4.6, v: 0 },
      { t: 5.8, v: 0.05, ease: 'soft', sound: 'paper', db: -9, len: 0.6 }
    ]
  },

  follows: {
    cordSwing: { of: 'cord.y', swing: 1.6, damp: 0.14, gain: 2.4 },
    lanternSway: { of: 'lantern.lift', swing: 0.9, damp: 0.12, gain: 1.8 }
  },

  light: {
    key: [{ t: 0, v: 1.0 }, { t: 2.1, v: 0.95 }, { t: 5.2, v: 0.55 }],
    backdrop: [{ t: 0, v: 0.9 }, { t: 5.2, v: 0.45 }],
    lamp: [{ t: 0, v: 0 }, { t: 2.08, v: 0 }, { t: 2.2, v: 1.35, ease: 'out' }, { t: 3.1, v: 1.0, ease: 'soft' }]
  },

  focus: [
    { t: 0, on: 'crt' },
    { t: 5.0, on: 'crt', over: 0.8 }
  ],

  camera: [
    { t: 0, look: [0.05, 0.92, -0.05], from: [-0.38, 0.34, 1], wide: 4.1 },
    { t: 1.6, look: [-0.08, 0.84, 0.02], from: [-0.32, 0.28, 1], wide: 3.5 },
    { t: 2.55, look: [0.08, 0.92, 0.0], from: [-0.14, 0.24, 1], wide: 2.95 },
    { t: 5.6, look: [0.06, 1.04, 0.02], from: [0.1, 0.2, 1], wide: 2.55 },
    { t: 10.0, look: [0.06, 1.04, 0.02], from: [0.18, 0.18, 1], wide: 2.42, ease: 'soft' }
  ],

  sound: {
    bed: { s: 'warm', db: -5 },
    hush: [[1.6, 2.1]],
    cues: [
      { t: 3.4, s: 'tick', db: -8, pitch: 1.1, for: 'hard drive spins up' },
      { t: 4.1, s: 'tick', db: -8, pitch: 1.25, for: 'memory check relay' },
      { t: 6.7, s: 'shimmer', db: -7, len: 1.1, for: 'the screen holds steady' }
    ]
  },

  words: [
    { t: 6.8, text: 'Unplugged since 2004.\n*Still waiting to wake.*', y: 0.085, size: 60 }
  ],

  setup(D) {
    const T = D.THREE;
    D.floor('#2f2118', { rough: 0.72 });

    // Dark bedroom backdrop wall & desk oak slab
    const wood = D.mat('#5c3c28', { rough: 0.62 });
    const woodDark = D.mat('#3d271a', { rough: 0.72 });
    D.add(D.box(10, 5, 0.2, 0.02), D.mat('#232836', { rough: 0.92 }), [0, 2.5, -1.8]);

    D.desk = D.group([0, 0, 0]);
    D.add(D.box(3.3, 0.11, 1.4, 0.025), wood, [0, 0.44, 0], D.desk);
    [[-1.45, -0.55], [1.45, -0.55], [-1.45, 0.55], [1.45, 0.55]].forEach(([lx, lz]) => {
      D.add(D.box(0.11, 0.44, 0.11, 0.015), woodDark, [lx, 0.22, lz], D.desk);
    });

    // HERO: Detailed 2004 CRT Monitor (bezel, curved glass housing, neck, vent slats, sticky note, switch)
    const beige = D.mat('#d6ccb8', { rough: 0.48, clearcoat: 0.08 });
    const beigeShade = D.mat('#b8ae99', { rough: 0.58 });
    const darkTrim = D.mat('#22262e', { rough: 0.5 });

    D.crt = D.group([0.08, 0.495, -0.1]);
    D.mark('crt', D.crt);

    // Pedestal base & swivel neck
    D.add(D.box(0.56, 0.05, 0.48, 0.015), beigeShade, [0, 0.025, 0], D.crt);
    D.add(D.box(0.28, 0.07, 0.26, 0.02), beigeShade, [0, 0.075, -0.02], D.crt);

    // Main CRT monitor shell & rear cathode hump
    D.add(D.box(1.04, 0.82, 0.56, 0.045), beige, [0, 0.5, 0], D.crt);
    D.add(D.box(0.72, 0.58, 0.36, 0.04), beigeShade, [0, 0.48, -0.34], D.crt);

    // Side cooling vent grooves
    for (let v = 0; v < 5; v++) {
      D.add(D.box(0.02, 0.025, 0.28, 0.004), darkTrim, [0.518, 0.38 + v * 0.065, -0.06], D.crt);
    }

    // Recessed inner dark screen frame + deep teal CRT phosphor glass
    D.add(D.box(0.88, 0.66, 0.05, 0.02), darkTrim, [0, 0.51, 0.27], D.crt);
    D.crtGlowMat = D.glow('#1b5240', 0);
    D.add(D.box(0.79, 0.57, 0.025, 0.012), D.crtGlowMat, [0, 0.51, 0.288], D.crt);

    // Subtle crisp green terminal lines & blinking cursor on CRT glass
    D.bootLineMats = [0, 1, 2, 3].map((i) => D.glow(i === 3 ? '#ffd085' : '#96f2c0', 0));
    [[-0.14, 0.67, 0.44], [-0.07, 0.59, 0.58], [-0.12, 0.51, 0.48], [-0.21, 0.42, 0.3]].forEach(([bx, by, bw], i) => {
      D.add(D.box(bw, 0.022, 0.01, 0.004), D.bootLineMats[i], [bx, by, 0.305], D.crt);
    });
    D.cursorMat = D.glow('#96f2c0', 0);
    D.add(D.box(0.028, 0.028, 0.01, 0.003), D.cursorMat, [-0.02, 0.42, 0.306], D.crt);

    // Monitor front control buttons & physical power button that presses in
    D.switchBtn = D.group([0.36, 0.16, 0.28], D.crt);
    D.add(D.box(0.06, 0.045, 0.05, 0.008), beigeShade, [0, 0, 0], D.switchBtn);
    D.monLed = D.glow('#ffb84d', 1.4);
    D.add(new T.SphereGeometry(0.014, 14, 12), D.monLed, [-0.06, 0.002, 0.012], D.switchBtn);

    // Yellow sticky note tucked cleanly on outer top-right bezel corner (no screen overlap)
    const sticky = D.add(D.box(0.12, 0.12, 0.008, 0.003), D.mat('#f4dc84', { rough: 0.85 }), [0.46, 0.85, 0.286], D.crt);
    sticky.rotation.z = -0.1;

    D.crtLight = new T.PointLight('#7cebb4', 0, 4.2, 1.4);
    D.crtLight.position.set(0, 0.52, 0.68);
    D.crt.add(D.crtLight);
    D.contact(D.crt, 0.85, 0.08, 0.496);

    // Vintage Beige PC Tower (left of CRT) with drives, grill, and coiled cable
    D.tower = D.group([-0.82, 0.495, -0.08]);
    D.add(D.box(0.42, 0.78, 0.66, 0.03), beige, [0, 0.39, 0], D.tower);
    D.add(D.box(0.32, 0.075, 0.025, 0.005), darkTrim, [0, 0.66, 0.325], D.tower);
    D.add(D.box(0.24, 0.032, 0.025, 0.004), darkTrim, [0, 0.54, 0.325], D.tower);
    D.towerLed = D.glow('#ffb84d', 1.5);
    D.add(new T.SphereGeometry(0.02, 16, 14), D.towerLed, [0, 0.34, 0.335], D.tower);
    D.contact(D.tower, 0.55, -0.82, 0.496);

    // Coiled cable connecting tower & monitor
    D.add(
      D.tube([[-0.62, 0.56, -0.34], [-0.4, 0.51, -0.45], [-0.15, 0.52, -0.42], [0.05, 0.64, -0.38]], 0.016),
      darkTrim, [0, 0, 0]
    );

    // Mechanical Keyboard with distinct sculpted key rows + Mouse + Pad
    D.add(D.box(0.86, 0.045, 0.28, 0.012), beige, [0.08, 0.518, 0.42]);
    for (let r = 0; r < 4; r++) {
      D.add(D.box(0.76, 0.014, 0.036, 0.005), beigeShade, [0.08, 0.544, 0.35 + r * 0.046]);
    }
    D.add(D.box(0.32, 0.012, 0.28, 0.008), D.mat('#344e69', { rough: 0.85 }), [0.74, 0.502, 0.44]);
    D.add(D.box(0.11, 0.042, 0.16, 0.02), beige, [0.74, 0.525, 0.44]);

    // Chipped Pink Chai Mug (lathe curve + handle) on left front corner
    const pinkMug = D.mat('#df8c98', { rough: 0.32, clearcoat: 0.4 });
    D.add(
      D.lathe([[0, 0], [0.075, 0], [0.082, 0.02], [0.086, 0.16], [0.076, 0.16], [0.072, 0.02], [0, 0.02]]),
      pinkMug, [-0.52, 0.496, 0.36]
    );
    D.add(D.tube([[-0.44, 0.62, 0.36], [-0.39, 0.6, 0.36], [-0.39, 0.54, 0.36], [-0.44, 0.53, 0.36]], 0.011), pinkMug, [0, 0, 0]);

    // Desk Lamp (right side) with lathe shade, pull-cord & warm glow
    const brass = D.mat('#b98c48', { rough: 0.3, metal: 0.85 });
    D.lamp = D.group([1.14, 0.495, -0.14]);
    D.add(
      D.turned([[0, 0], [0.16, 0], [0.15, 0.03], [0.03, 0.05], [0.024, 0.55], [0, 0.55]]),
      brass, [0, 0, 0], D.lamp
    );
    D.add(
      D.turned([[0.07, 0.24], [0.24, 0], [0.23, 0], [0.06, 0.23]]),
      D.mat('#d9994a', { rough: 0.42, clearcoat: 0.3, side: T.DoubleSide }),
      [0, 0.46, 0], D.lamp
    );
    D.bulbMat = D.glow('#ffd48c', 0);
    D.add(new T.SphereGeometry(0.065, 20, 16), D.bulbMat, [0, 0.53, 0], D.lamp);

    D.cord = D.group([0.1, 0.48, 0.08], D.lamp);
    D.add(new T.CylinderGeometry(0.005, 0.005, 0.19, 8), brass, [0, -0.095, 0], D.cord);
    D.add(new T.SphereGeometry(0.018, 12, 10), brass, [0, -0.195, 0], D.cord);

    D.warmLamp = new T.PointLight('#ffb868', 0, 5.2, 1.3);
    D.warmLamp.position.set(0, 0.44, 0.08);
    D.lamp.add(D.warmLamp);
    D.lampBeam = D.beam([1.14, 0.96, -0.14], [1.05, 0.5, -0.08], 0.1, 0.52, '#ffd085', 0);

    // Paper Lantern framed cleanly inside top-right for atmospheric depth
    D.lantern = D.group([1.32, 1.56, -0.78]);
    D.add(new T.CylinderGeometry(0.006, 0.006, 0.85, 6), darkTrim, [0, 0.42, 0], D.lantern);
    D.lanternGlow = D.glow('#ffe088', 1.3);
    D.add(new T.SphereGeometry(0.15, 20, 16), D.lanternGlow, [0, 0, 0], D.lantern);

    // Ambient floating dust & soft moonlight shaft
    D.beam([-2.2, 2.2, -1.2], [-0.4, 0.5, 0.2], 0.35, 0.95, '#96bdf2', 0.22);
    D.dust(85, [3.6, 1.9, 2.2], [0.1, 1.15, -0.1], '#ffe9bd', 0.36);
  },

  draw(t, m, D) {
    // Power switch physically depresses and LEDs shift amber -> mint-green
    D.switchBtn.position.z = 0.28 - m['switch.in'] * 0.025;
    D.cord.position.y = 0.48 - m['cord.y'];
    D.cord.rotation.z = m.cordSwing;

    const bulbP = Math.max(0, m.bulb);
    D.bulbMat.power(4.2 * bulbP);
    D.warmLamp.intensity = 3.8 * Math.max(0, m['light.lamp']);
    D.lampBeam.power(0.35 * Math.max(0, m['light.lamp']));

    const crtP = Math.max(0, m['crt.power']);
    D.crtGlowMat.power(0.78 * crtP);
    D.bootLineMats.forEach((bm, i) => {
      const vis = D.part(t, 2.8 + i * 0.65, 3.3 + i * 0.65, 'out');
      bm.power(crtP > 0.15 ? 2.2 * vis : 0);
    });
    const blink = crtP > 0.4 && Math.sin(t * 5.2) > 0 ? 2.4 : 0;
    D.cursorMat.power(blink);
    D.crtLight.intensity = 1.65 * crtP;

    if (crtP > 0.15) {
      D.towerLed.color.set('#78eb9c');
      D.monLed.color.set('#78eb9c');
      D.towerLed.power(2.2);
      D.monLed.power(2.0);
    } else {
      const amberPulse = 1.1 + 0.35 * Math.sin(t * 2.4);
      D.towerLed.color.set('#ffb84d');
      D.monLed.color.set('#ffb84d');
      D.towerLed.power(amberPulse);
      D.monLed.power(amberPulse);
    }

    // Gentle living lantern drift
    D.lantern.position.y = 1.56 + m['lantern.lift'] + 0.015 * Math.sin(t * 1.5);
    D.lantern.rotation.z = m.lanternSway;
    D.lanternGlow.power(1.25 + 0.35 * crtP);
  }
});
