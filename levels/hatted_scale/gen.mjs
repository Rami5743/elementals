// Generator for Hatted Scale's level.json: `node levels/hatted_scale/gen.mjs`.
import fs from 'node:fs';

const W = 40, H = 22;
const g = Array.from({ length: H }, () => Array(W).fill('#'));
const fill = (x0, x1, y0, y1, ch = '.') => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; };

// ---- the first half (rows 11-19): the ladder corner, the attic, the well, the bay, the gate, the room ----
const old = [
  '#....########..........................#',
  '#....########..........................#',
  '#......................................#',
  '#...##########.........................#',
  '#................................#####.#',
  '#......................................#',
  '##############...#....=#################',
  '##############===#.....#################',
  '##############...#....##################',
];
old.forEach((row, i) => { for (let x = 0; x < W; x++) g[11 + i][x] = row[x]; });
// the shelf (x 33-37) is a staircase now: each column is rock from its step down to row 15, and the
// one-tile passage under it (row 16) is the only way on: it scrapes a worn stone off onto the post
fill(33, 38, 4, 16);
[[33, 7], [34, 9], [35, 11], [36, 13], [37, 15]].forEach(([x, top]) => fill(x, x, top, 15, '#'));

// ---- the loft (rows 4-6, floor row 7) from the top of the stairs west to the second scale ----
fill(14, 32, 4, 6);
fill(14, 23, 7, 7);  // trapdoor2 (a door), its west end against the wall
fill(14, 23, 8, 9);  // pit2 under it
g[8][24] = '.';      // the step out of pit2 on its east side (x 24, row 9 is rock) ...
g[7][24] = '=';      // ... and the grating above it: out of the pit, or Down into it
fill(22, 23, 10, 10); // the hatch in pit2's floor (a door): down into the hall by the gate, east of the first trapdoor

// ---- home: a cell west of the cellar (x 9-11, rows 18-19), through a one-tile tunnel and a door ----
fill(9, 13, 19, 19);
fill(9, 11, 18, 18);

const level = {
  id: 'hatted_scale',
  name: 'Hatted Scale',
  order: 199,
  description: 'A scale hangs over a trapdoor that drops anything heavy. Earth is the obvious weight for it, and the wrong one, until the stone is somewhere else.',
  supports: [['water', 'earth']],
  parTicks: 3600,
  hints: [
    "With Earth on Water's head the gate opens, but then who walks through it?",
    'A stone lying on a grating goes onto the head of whoever jumps up under it.',
    'Stone on Water at the scale, Earth through and onto the plate inside. Then Water carries the stone in and walks it under the low shelf.',
    'The stone cannot follow you past the shelf, and the door home wants it on the post. Who is left to ride Water to the second scale?',
  ],
  tiles: g.map((r) => r.join('')),
  spawns: { water: [7, 16], earth: [5, 16] },
  entities: [
    { id: 'trapdoor', type: 'door', x: 18, y: 17, w: 4, h: 1 },
    { id: 'trap_plate', type: 'plate', x: 18, y: 16, w: 4, weight: 'heavy', targets: ['trapdoor'] },
    { id: 'scale', type: 'plate', x: 19, y: 15, w: 2, weight: 'heavy', targets: ['gate'] },
    { id: 'stone', type: 'boulder', x: 6, y: 13 },
    { id: 'gate', type: 'door', x: 25, y: 11, h: 6 },
    { id: 'post', type: 'plate', x: 32, y: 16, weight: 'heavy', targets: ['gate', 'home_door', 'hatch'] },
    { id: 'trapdoor2', type: 'door', x: 14, y: 7, w: 10, h: 1 },
    { id: 'trap_plate2', type: 'plate', x: 14, y: 6, w: 10, weight: 'heavy', targets: ['trapdoor2'] },
    { id: 'scale2', type: 'plate', x: 14, y: 5, w: 2, weight: 'heavy', targets: ['home_door', 'hatch'] },
    { id: 'home_door', type: 'door', x: 12, y: 19, h: 1, required: 2, latch: true },
    { id: 'hatch', type: 'door', x: 22, y: 10, w: 2, h: 1, required: 2, latch: true },
    { type: 'exit', element: 'earth', x: 9, y: 18 },
    { type: 'exit', element: 'water', x: 11, y: 18 },
    { id: 'gem_water', type: 'gem', element: 'water', x: 18, y: 13 },
    { id: 'gem_earth', type: 'gem', element: 'earth', x: 23, y: 14 },
    { type: 'sign', x: 15, y: 11, text: 'The trapdoor drops anything heavy.' },
  ],
};
fs.writeFileSync(new URL('./level.json', import.meta.url), JSON.stringify(level, null, 2) + '\n');
