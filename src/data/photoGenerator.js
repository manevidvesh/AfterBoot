// ============================================================================
// Procedural Retro Photo & Wallpaper Renderer (Zero Broken Image Links)
// ============================================================================

export const PHOTOS = {
  yellow_umbrella: {
    id: 'yellow_umbrella',
    filename: 'yellow_umbrella.pic',
    title: 'August 14 — Bus Stop',
    stamp: "'04 08 14",
    caption: 'Half a broken yellow umbrella in sideways August rain. You held it tilted toward me the entire time.',
    altCaption: '...only rain on the pavement now.'
  },
  rooftop_tea: {
    id: 'rooftop_tea',
    filename: 'rooftop_tea.pic',
    title: 'Rooftop Chai — Golden Hour',
    stamp: "'04 09 04",
    caption: 'Two chipped mugs on the ledge. You argued that ginger tea counts as dinner.',
    altCaption: 'One mug sits cold on the parapet.'
  },
  noodles_2am: {
    id: 'noodles_2am',
    filename: '2am_noodles.pic',
    title: '2:00 AM Desk Check',
    stamp: "'04 10 01",
    caption: 'Desk lamp glow, spicy noodles, and the yellow sticky note she taped to your monitor.',
    altCaption: 'Just the monitor hum in an empty room.'
  },
  blurry_laugh: {
    id: 'blurry_laugh',
    filename: 'blurry_laugh.pic',
    title: 'Out of Focus (Sunflowers)',
    stamp: "'04 09 18",
    caption: 'Motion-blurred because you laughed right as I pressed the shutter. Still my favourite.',
    altCaption: 'Light flare across an empty frame.'
  },
  bench_at_dusk: {
    id: 'bench_at_dusk',
    filename: 'bench_at_dusk.pic',
    title: 'Found Inside OUR_SONGS',
    stamp: "'04 10 14",
    caption: 'Why is this photograph inside the music folder? Bench #4 by the trees, right as the first star came out.',
    altCaption: 'A single star above Bench #4.'
  },
  observatory_night: {
    id: 'observatory_night',
    filename: 'observatory_night.pic',
    title: 'Observatory Hill — Oct 19',
    stamp: "'04 10 19",
    caption: 'Reconstructed photo: Vega shining overhead while she pointed upward and told you not to forget.',
    altCaption: 'The hill under quiet stars.'
  },
  empty_bench: {
    id: 'empty_bench',
    filename: 'bench_final.pic',
    title: 'Bench #4 — Late Autumn',
    stamp: "NOV '04",
    caption: 'Dry leaves on the wooden slats. The folded yellow umbrella resting quietly alone.',
    altCaption: 'Dry leaves on the wooden slats.'
  }
};

function drawFilmGrain(ctx, w, h, amount = 14) {
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const v = Math.random() > 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${v},${v},${v},${amount / 255})`;
    ctx.fillRect(x, y, 1.5, 1.5);
  }
}

function drawDateStamp(ctx, w, h, stamp) {
  ctx.font = 'bold 12px "Courier New", monospace';
  ctx.fillStyle = 'rgba(255, 142, 66, 0.9)';
  ctx.fillText(stamp, w - 82, h - 12);
}

export function renderPhotoToCanvas(canvas, photoId, alternate = false) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  if (photoId === 'yellow_umbrella') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#36465d');
    grad.addColorStop(0.65, '#596b82');
    grad.addColorStop(1, '#262b36');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Streetlight glow
    const lamp = ctx.createRadialGradient(64, 52, 4, 64, 52, 75);
    lamp.addColorStop(0, 'rgba(255, 224, 150, 0.9)');
    lamp.addColorStop(1, 'rgba(255, 224, 150, 0)');
    ctx.fillStyle = lamp;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1f232c';
    ctx.fillRect(62, 54, 4, 150);

    // Wet pavement reflections
    ctx.fillStyle = 'rgba(246, 210, 120, 0.2)';
    ctx.fillRect(30, 178, 80, 18);

    // Silhouettes
    if (!alternate) {
      ctx.fillStyle = '#181a22';
      ctx.fillRect(142, 118, 22, 66);
      ctx.beginPath();
      ctx.arc(153, 108, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillRect(166, 124, 20, 60);
      ctx.beginPath();
      ctx.arc(176, 114, 9, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#181a22';
      ctx.fillRect(156, 118, 22, 66);
      ctx.beginPath();
      ctx.arc(167, 108, 10, 0, Math.PI * 2);
      ctx.fill();
    }

    // Yellow umbrella
    ctx.fillStyle = '#f2c84b';
    ctx.beginPath();
    ctx.arc(165, 96, 42, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#c49622';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Rain streaks
    if (!alternate) {
      ctx.strokeStyle = 'rgba(210, 228, 250, 0.38)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 45; i++) {
        const rx = (i * 23) % w;
        const ry = (i * 41) % h;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 5, ry + 14);
        ctx.stroke();
      }
    }
  } else if (photoId === 'rooftop_tea') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, alternate ? '#2c3652' : '#d67e72');
    grad.addColorStop(0.55, alternate ? '#4e5975' : '#f2b880');
    grad.addColorStop(1, '#393238');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Sun / horizon
    if (!alternate) {
      ctx.fillStyle = '#ffe5a3';
      ctx.beginPath();
      ctx.arc(230, 104, 28, 0, Math.PI * 2);
      ctx.fill();
    }

    // Parapet wall
    ctx.fillStyle = '#473e3c';
    ctx.fillRect(0, 150, w, 70);
    ctx.fillStyle = '#5e524e';
    ctx.fillRect(0, 145, w, 8);

    // Mug 1 (Dhruv's)
    ctx.fillStyle = '#d9e0ea';
    ctx.fillRect(92, 121, 24, 24);
    ctx.strokeStyle = '#d9e0ea';
    ctx.lineWidth = 3;
    ctx.strokeRect(114, 126, 7, 13);

    // Mug 2 (Tara's - missing in alternate)
    if (!alternate) {
      ctx.fillStyle = '#eab2b8';
      ctx.fillRect(142, 123, 22, 22);
      ctx.strokeStyle = '#eab2b8';
      ctx.strokeRect(136, 128, 6, 11);

      // Steam
      ctx.strokeStyle = 'rgba(255,250,240,0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(104, 115);
      ctx.quadraticCurveTo(99, 102, 108, 92);
      ctx.moveTo(152, 116);
      ctx.quadraticCurveTo(157, 103, 148, 92);
      ctx.stroke();
    }
  } else if (photoId === 'noodles_2am') {
    ctx.fillStyle = '#181a24';
    ctx.fillRect(0, 0, w, h);

    // Warm desk lamp cone
    const cone = ctx.createRadialGradient(110, 45, 10, 150, 150, 150);
    cone.addColorStop(0, alternate ? 'rgba(130, 155, 200, 0.25)' : 'rgba(255, 214, 140, 0.65)');
    cone.addColorStop(1, 'rgba(24, 26, 36, 0)');
    ctx.fillStyle = cone;
    ctx.fillRect(0, 0, w, h);

    // Desk
    ctx.fillStyle = '#4a382c';
    ctx.fillRect(0, 154, w, 66);

    // CRT monitor silhouette
    ctx.fillStyle = '#2d303c';
    ctx.fillRect(185, 76, 92, 74);
    ctx.fillStyle = alternate ? '#1c2436' : '#8cb3c9';
    ctx.fillRect(195, 84, 72, 52);

    // Sticky note
    ctx.fillStyle = '#f8e48e';
    ctx.fillRect(172, 116, 22, 22);

    if (!alternate) {
      // Bowl of noodles
      ctx.fillStyle = '#f0ebe1';
      ctx.beginPath();
      ctx.arc(108, 148, 32, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = '#d96f43';
      ctx.fillRect(82, 142, 52, 6);
    }
  } else if (photoId === 'blurry_laugh') {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#f4c686');
    grad.addColorStop(0.5, '#df8f8d');
    grad.addColorStop(1, '#587094');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    if (!alternate) {
      // Soft sunflower shapes + scarf glow
      ctx.fillStyle = 'rgba(252, 212, 76, 0.85)';
      for (const [cx, cy] of [[88, 110], [116, 134], [218, 122]]) {
        ctx.beginPath();
        ctx.arc(cx, cy, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#5e3b24';
        ctx.beginPath();
        ctx.arc(cx, cy, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(252, 212, 76, 0.85)';
      }

      // Warm silhouette smiling (abstracted softly)
      ctx.fillStyle = 'rgba(42, 30, 34, 0.72)';
      ctx.beginPath();
      ctx.arc(162, 92, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(130, 120, 64, 90);
      ctx.fillStyle = '#f2c55c';
      ctx.fillRect(132, 116, 60, 18);
    }

    // Sun flare circles
    ctx.fillStyle = 'rgba(255, 250, 230, 0.35)';
    ctx.beginPath();
    ctx.arc(230, 56, 36, 0, Math.PI * 2);
    ctx.fill();
  } else if (photoId === 'bench_at_dusk' || photoId === 'empty_bench') {
    const isEmpty = photoId === 'empty_bench' || alternate;
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, photoId === 'empty_bench' ? '#1e273b' : '#2c3d5e');
    grad.addColorStop(0.65, photoId === 'empty_bench' ? '#495266' : '#736f85');
    grad.addColorStop(1, '#2d2624');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // First bright star
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(236, 44, 3, 0, Math.PI * 2);
    ctx.fill();

    // Ground
    ctx.fillStyle = '#2b2a26';
    ctx.fillRect(0, 154, w, 66);

    // Bench #4
    ctx.fillStyle = '#5c4132';
    ctx.fillRect(78, 124, 160, 8);
    ctx.fillRect(78, 136, 160, 8);
    ctx.fillRect(74, 148, 168, 8);
    ctx.fillStyle = '#382a24';
    ctx.fillRect(86, 148, 8, 28);
    ctx.fillRect(222, 148, 8, 28);

    if (photoId === 'empty_bench') {
      // Folded yellow umbrella left alone on bench + fallen leaves
      ctx.fillStyle = '#e8bd46';
      ctx.fillRect(120, 141, 66, 6);
      ctx.fillStyle = '#b56c3a';
      for (const [lx, ly] of [[42, 178], [94, 186], [190, 175], [244, 189], [150, 195]]) {
        ctx.fillRect(lx, ly, 7, 4);
      }
    } else if (!isEmpty) {
      // Small figure silhouette seated
      ctx.fillStyle = '#1b1d28';
      ctx.fillRect(148, 108, 22, 42);
      ctx.beginPath();
      ctx.arc(159, 98, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (photoId === 'observatory_night') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#091124');
    grad.addColorStop(0.68, '#1b2b4a');
    grad.addColorStop(1, '#1a202c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Stars
    ctx.fillStyle = '#dfe9ff';
    for (let i = 0; i < 45; i++) {
      const sx = (i * 53 + 17) % w;
      const sy = (i * 37 + 11) % 125;
      ctx.fillRect(sx, sy, (i % 3 === 0) ? 2 : 1, (i % 3 === 0) ? 2 : 1);
    }

    // Tile 0 (Top-Left): Crescent Moon
    ctx.fillStyle = '#f5e8ba';
    ctx.beginPath();
    ctx.arc(48, 36, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0e172f';
    ctx.beginPath();
    ctx.arc(54, 32, 11, 0, Math.PI * 2);
    ctx.fill();

    // Tile 1 (Top-Center): Bright Vega star with cross-rays
    const vegaGlow = ctx.createRadialGradient(160, 36, 1, 160, 36, 20);
    vegaGlow.addColorStop(0, 'rgba(255, 246, 204, 1)');
    vegaGlow.addColorStop(1, 'rgba(255, 244, 200, 0)');
    ctx.fillStyle = vegaGlow;
    ctx.fillRect(138, 14, 44, 44);
    ctx.fillStyle = '#fff9de';
    ctx.fillRect(150, 35, 20, 2);
    ctx.fillRect(159, 26, 2, 20);

    // Tile 2 & 5 & 8 (Right): Glowing Park Streetlamp
    const lampGlow = ctx.createRadialGradient(268, 56, 2, 268, 56, 30);
    lampGlow.addColorStop(0, 'rgba(255, 214, 132, 0.9)');
    lampGlow.addColorStop(1, 'rgba(255, 214, 132, 0)');
    ctx.fillStyle = lampGlow;
    ctx.fillRect(236, 24, 64, 64);
    ctx.fillStyle = '#ffe6a3';
    ctx.fillRect(262, 48, 12, 14);
    ctx.fillStyle = '#262b38';
    ctx.fillRect(266, 62, 4, 124); // pole down to tile 8
    ctx.fillRect(259, 184, 18, 6);

    // Hill ground & Left tree silhouette (Tile 3 & 6)
    ctx.fillStyle = '#101521';
    ctx.beginPath();
    ctx.moveTo(0, 152);
    ctx.quadraticCurveTo(160, 124, w, 156);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Tree on left (Tile 3)
    ctx.fillStyle = '#0a0f18';
    ctx.fillRect(36, 102, 10, 48);
    ctx.beginPath();
    ctx.arc(41, 92, 24, 0, Math.PI * 2);
    ctx.fill();

    // Wooden Park Bench spanning across bottom-left / center / bottom-right (Tiles 3-8)
    ctx.fillStyle = '#734f38';
    ctx.fillRect(72, 134, 172, 9); // backrest upper slat
    ctx.fillRect(72, 147, 172, 7); // backrest lower slat
    ctx.fillStyle = '#8c6246';
    ctx.fillRect(66, 158, 184, 9); // seat plank across tiles 6, 7, 8
    ctx.fillStyle = '#402c22';
    ctx.fillRect(80, 132, 8, 56); // left leg & armrest
    ctx.fillRect(228, 132, 8, 56); // right leg & armrest

    // Yellow umbrella leaning on bench (Tile 7)
    ctx.fillStyle = '#ebc24b';
    ctx.fillRect(184, 162, 42, 6);

    if (!alternate) {
      // Two figures seated together on the bench looking up (Tile 4)
      ctx.fillStyle = '#090c14';
      ctx.fillRect(128, 114, 16, 44);
      ctx.beginPath();
      ctx.arc(136, 106, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillRect(152, 117, 15, 41);
      ctx.beginPath();
      ctx.arc(159, 109, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawFilmGrain(ctx, w, h, 14);
  const meta = PHOTOS[photoId];
  if (meta) drawDateStamp(ctx, w, h, meta.stamp);
}

export function renderDesktopWallpaper(canvas, stage, songSolved = false) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Sky gradient evolves across story milestones
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  if (stage <= 1) {
    // Stage 1: Initial warm sunset
    grad.addColorStop(0, '#c87e74');
    grad.addColorStop(0.55, '#e8ae87');
    grad.addColorStop(1, '#f5d6a6');
  } else if (stage === 2) {
    // Stage 2 (TARA unlocked): Slightly warmer golden tones
    grad.addColorStop(0, '#d88f68');
    grad.addColorStop(0.52, '#f2c388');
    grad.addColorStop(1, '#fbe4b2');
  } else if (stage === 3 && !songSolved) {
    // Stage 3 (before Paper Lanterns): Sunset gradually fading
    grad.addColorStop(0, '#6e86a6');
    grad.addColorStop(0.62, '#b0b4c2');
    grad.addColorStop(1, '#dec5b4');
  } else if (stage <= 5) {
    // Stage 4-5 (Paper Lanterns restored / FORGOTTEN discovered): Cold blue twilight
    grad.addColorStop(0, '#19253b');
    grad.addColorStop(0.62, '#2d3d59');
    grad.addColorStop(1, '#445069');
  } else {
    // Stage 6+ (THE_LAST_MEMORY): Calm night sky
    grad.addColorStop(0, '#091122');
    grad.addColorStop(0.6, '#13213c');
    grad.addColorStop(1, '#1e3052');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle low sun glow during early warm sunset stages
  if (stage <= 2) {
    const sunGlow = ctx.createRadialGradient(w * 0.35, h - 118, 6, w * 0.35, h - 118, 120);
    sunGlow.addColorStop(0, stage === 2 ? 'rgba(255, 240, 188, 0.72)' : 'rgba(255, 224, 175, 0.52)');
    sunGlow.addColorStop(1, 'rgba(255, 224, 175, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, w, h);
  }

  // Stars emerge in cold twilight & calm night sky
  if (stage >= 4 || songSolved) {
    const starAlpha = stage >= 6 ? 0.78 : 0.45;
    ctx.fillStyle = `rgba(235, 242, 255, ${starAlpha})`;
    for (let i = 0; i < 46; i++) {
      const sz = stage >= 6 && i % 7 === 0 ? 2.2 : 1.5;
      ctx.fillRect((i * 71) % w, (i * 43) % (h * 0.58), sz, sz);
    }
    if (stage >= 6) {
      const vega = ctx.createRadialGradient(w * 0.5, h * 0.24, 1, w * 0.5, h * 0.24, 22);
      vega.addColorStop(0, 'rgba(255, 248, 220, 0.95)');
      vega.addColorStop(1, 'rgba(255, 248, 220, 0)');
      ctx.fillStyle = vega;
      ctx.fillRect(w * 0.5 - 24, h * 0.24 - 24, 48, 48);
      ctx.fillStyle = '#fff9df';
      ctx.fillRect(w * 0.5 - 1.5, h * 0.24 - 1.5, 3, 3);
    }
  }

  // Soft pixel clouds
  ctx.fillStyle = stage <= 3 && !songSolved ? 'rgba(255, 248, 238, 0.44)' : 'rgba(130, 145, 175, 0.18)';
  for (const [cx, cy, cw] of [[90, 95, 130], [340, 68, 170], [560, 120, 110]]) {
    ctx.fillRect(cx, cy, cw, 18);
    ctx.fillRect(cx + 22, cy - 12, cw - 44, 14);
  }

  // Distant hill crest
  ctx.fillStyle = stage <= 3 && !songSolved ? '#7b8c7d' : stage <= 5 ? '#24303e' : '#121b2c';
  ctx.beginPath();
  ctx.moveTo(0, h - 90);
  ctx.quadraticCurveTo(w * 0.35, h - 140, w, h - 76);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Two small silhouettes sitting on the distant hill; only one remains after Paper Lanterns
  const hillX = w * 0.35;
  const hillY = h - 114;
  ctx.fillStyle = stage <= 3 && !songSolved ? '#3c3a40' : '#0b101b';
  // Left silhouette (Dhruv)
  ctx.fillRect(hillX - 11, hillY - 12, 6, 12);
  ctx.beginPath();
  ctx.arc(hillX - 8, hillY - 15, 3.2, 0, Math.PI * 2);
  ctx.fill();
  // Right silhouette (Tara — subtly gone after Paper Lanterns)
  if (!songSolved && stage < 4) {
    ctx.fillRect(hillX + 1, hillY - 11, 6, 11);
    ctx.beginPath();
    ctx.arc(hillX + 4, hillY - 14, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Foreground hill
  ctx.fillStyle = stage <= 3 && !songSolved ? '#5f7667' : stage <= 5 ? '#1a232e' : '#0b1220';
  ctx.beginPath();
  ctx.moveTo(0, h - 42);
  ctx.quadraticCurveTo(w * 0.65, h - 108, w, h - 55);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
}
