// Generator for Overleap: `node levels/overleap/gen.mjs` rewrites level.json beside it.
import fs from 'node:fs';
const OUT = new URL('./level.json', import.meta.url);
const g = []; for (let y = 0; y < 22; y++) g.push(Array(40).fill('#'));
const open = (x0, x1, y0, y1, c = '.') => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = c; };

// start hall: floor row 10, rows 6..9, roof row 5
open(1, 8, 6, 9);
g[10][1] = 'W'; g[8][1] = '#'; g[7][1] = '#'; g[6][1] = '#';      // Water's near notch, a one-tile alcove
// the breeze: x 9..10 from the roof (row 1) down through a hole in the floor to the return tunnel
open(9, 10, 1, 19);
// passage over the wall (x 11..12, rows 1..2); the wall is rows 3..9; the slit is row 10
open(11, 12, 1, 2);
open(11, 12, 10, 10);
// the chamber beyond the wall, then a low tunnel (rows 8..9) to the lift shaft at x 27
open(13, 20, 1, 9);
open(21, 26, 8, 9);
open(13, 27, 10, 10);                                              // the shuttle's row
open(27, 27, 5, 9);                                                // its shaft up to the far bank
// the pit under the shuttle, floor row 20, and the tunnel back under the wall
open(13, 26, 11, 19);
open(5, 12, 18, 19);
// the grating shaft from the tunnel up to the start hall (x 5..6)
open(5, 6, 11, 17);
for (const y of [10, 12, 14, 16, 18]) { g[y][5] = '='; g[y][6] = '='; }
// far bank: floor row 5, rows 1..4, x 27..38
open(27, 38, 1, 4);
g[5][38] = 'W'; g[3][38] = '#'; g[3][37] = '#';                     // Water's far notch under a low roof
const tiles = g.map((r) => r.join(''));
tiles.forEach((r, i) => { if (r.length !== 40) throw new Error('row ' + i); });

const entities = [
  { id: 'shuttle', type: 'elevator', x: 11, y: 10, w: 1, path: [[11, 10], [27, 10], [27, 5]], speed: 2, required: 2 },
  { id: 'near_heavy', type: 'plate', x: 3, y: 9, weight: 'heavy', targets: ['shuttle'] },
  { id: 'near_water', type: 'plate', x: 1, y: 9, targets: ['shuttle'] },
  { id: 'far_torch', type: 'torch', x: 30, y: 2, targets: ['shuttle'] },
  { id: 'far_water', type: 'plate', x: 38, y: 4, targets: ['shuttle'] },
  { id: "breeze", type: "fan", x: 9, y: 1, w: 2, h: 19, strength: 0.9 },
  { type: 'sign', x: 2, y: 6, text: 'Any two keys run the shuttle.' },
  { type: 'sign', x: 14, y: 4, text: 'Only its deck fits the slit.' },
  { id: 'gem_fire', type: 'gem', element: 'fire', x: 35, y: 1 },
  { id: 'gem_water', type: 'gem', element: 'water', x: 38, y: 2 },
  { id: 'gem_earth', type: 'gem', element: 'earth', x: 2, y: 7 },
  { id: 'gem_air', type: 'gem', element: 'air', x: 16, y: 19 },
  { type: 'exit', element: 'air', x: 32, y: 3 },
  { type: 'exit', element: 'earth', x: 33, y: 3 },
  { type: 'exit', element: 'water', x: 35, y: 3 },
  { type: 'exit', element: 'fire', x: 34, y: 3 },
];
const level = {
  id: 'overleap', name: 'Overleap', order: 446,
  description: 'The shuttle fits through the slit. You do not.',
  supports: [['fire', 'water', 'earth', 'air']], parTicks: 6000,
  hints: [
    'Watch what the wall does to anyone standing on the shuttle. Then look at what is above the wall.',
    'Only the breeze climbs the wall, and only Air rides it, with one partner on her head. Come down onto the shuttle as it slides out of the slit: it runs while any two keys are held, and goes home when they are not.',
    'Fire crosses first and lights the torch. Water holds her notch at home, then crosses second. Earth holds the heavy plate twice and crosses last, hopping on Air\'s head to climb the breeze.',
  ],
  tiles,
  spawns: { water: [2, 9], earth: [4, 9], fire: [7, 9], air: [8, 9] },
  entities,
};
fs.writeFileSync(OUT, JSON.stringify(level, null, 2) + '\n');
console.log(tiles.map((r, i) => String(i).padStart(2) + ' ' + r).join('\n'));
