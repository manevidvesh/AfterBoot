// ============================================================================
// 2.5D Bedroom World Data: Boundaries, Colliders, Furniture & Interactables
// Logical Scene Space: 960 x 600
// Playable Floor Zone: x in [125, 835], y in [255, 535]
// ============================================================================

export const ROOM_BOUNDS = {
  minX: 132,
  maxX: 828,
  minY: 262,
  maxY: 530
};

export const PLAYER_START = {
  x: 395,
  y: 465,
  facing: 'up'
};

// Solid 2D footprint colliders on the floor plane (player radius ~ 16)
export const ROOM_COLLIDERS = [
  { id: 'bed', x: 130, y: 262, w: 188, h: 162 },
  { id: 'nightstand', x: 325, y: 262, w: 66, h: 64 },
  { id: 'study_table', x: 432, y: 256, w: 196, h: 88 },
  { id: 'chair', x: 502, y: 356, w: 54, h: 42 },
  { id: 'bookshelf', x: 660, y: 254, w: 112, h: 66 },
  { id: 'cupboard', x: 745, y: 332, w: 92, h: 145 },
  { id: 'memory_box', x: 146, y: 460, w: 68, h: 52 }
];

export const ROOM_INTERACTABLES = [
  {
    id: 'study_table',
    label: 'Study Table & Old Computer',
    zone: { x: 525, y: 365, radius: 115 },
    promptNormal: 'Inspect Study Table',
    promptPower: 'Turn On Old Computer'
  },
  {
    id: 'window',
    label: 'Bedroom Window',
    zone: { x: 245, y: 280, radius: 95 },
    speaker: 'Dhruv',
    textStage1: 'Evening rain streaking the glass. The sky outside looks smudged and grey.',
    textStage4: 'The streetlights outside feel farther away than they did an hour ago.',
    textStage6: 'Clear sky breaking through the clouds. One star is already bright above the roofline.'
  },
  {
    id: 'photographs',
    label: 'Framed Photographs',
    zone: { x: 400, y: 295, radius: 92 },
    speaker: 'Dhruv',
    textStage1: 'A framed snapshot pinned beside the desk: two people laughing under a bent yellow umbrella.',
    textStage4: 'For half a second I swore there was only one person standing under that umbrella.',
    textStage6: 'August 14th. I left it up because taking it down felt like agreeing with an empty room.'
  },
  {
    id: 'bed',
    label: 'Bed & Old Sweater',
    zone: { x: 245, y: 410, radius: 95 },
    speaker: 'Dhruv',
    textStage1: 'An unmade bed and the wool sweater that was sitting on top of the old monitor downstairs.',
    textStage4: 'My backpack is still slumped by the foot of the bed. Neither of us unpacked today.',
    textStage6: 'No more hiding under blankets tonight.'
  },
  {
    id: 'chai_mug',
    label: 'Chipped Pink Chai Mug',
    zone: { x: 358, y: 326, radius: 75 },
    speaker: 'Memory',
    textStage1: 'Tara\'s chipped pink ceramic mug on the nightstand. She insisted ginger tea tasted better in this one.',
    textStage4: 'Still smells faintly of cardamom if I imagine hard enough.',
    textStage6: 'I never threw this mug away. Even the chip on the rim is familiar.'
  },
  {
    id: 'bookshelf',
    label: 'Bookshelf & Paper Lantern',
    zone: { x: 705, y: 335, radius: 92 },
    speaker: 'Dhruv',
    textStage1: 'Crooked paperbacks, cassette tapes, and a small folded yellow paper lantern Tara made during finals week.',
    textStage4: 'The cassette labels are written in blue ballpoint: "OUR_SONGS — DO NOT RECORD OVER".',
    textStage6: 'Every shelf holds proof that she was loud, funny, and completely real.'
  },
  {
    id: 'cupboard',
    label: 'Wooden Cupboard & Yellow Umbrella',
    zone: { x: 748, y: 428, radius: 96 },
    speaker: 'Dhruv',
    textStage1: 'Leaning against the wardrobe door is a slightly bent yellow umbrella. Half the spokes still stick.',
    textStage4: 'The umbrella looks drier than it used to. Almost untouched.',
    textStage6: '"The yellow umbrella lives in your backpack now. Don\'t lose it."'
  },
  {
    id: 'memory_box',
    label: 'Cardboard Box ("2004")',
    zone: { x: 185, y: 472, radius: 85 },
    speaker: 'Memory',
    textStage1: 'Old concert stubs, tangled earphones, and a sticky note reading: "DDMM — you know which August day."',
    textStage4: 'Why did the computer already know what was inside this box?',
    textStage6: 'Everything inside feels lighter now that I finally opened it.'
  }
];
