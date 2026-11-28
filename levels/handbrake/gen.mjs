// Generator for levels/handbrake/level.json
import fs from 'node:fs';
const OUT = new URL('./level.json', import.meta.url);
const g = [];
for (let y = 0; y < 22; y++) g.push('#'.repeat(40).split(''));
const open = (x0, x1, y0, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = '.'; };

const LOFT = 5, HALL = 12, CELLAR = 20, BHOME = HALL + 1;
const A = 12, LIFT = 18, B = 26, HOLE = 22;
open(18, 38, LOFT - 3, LOFT - 1);          // the loft
open(1, 31, HALL - 3, HALL - 1);           // the hall
open(9, 19, CELLAR - 3, CELLAR - 1);       // the cellar (its east wall parks the stone squarely on the goods lift)
// A chute in the hall floor just east of the goods lift, onto a slope that rolls a stone pushed the
// wrong way off the lift back west, over the cellar's east wall, into the cellar.
open(HOLE, HOLE, HALL, HALL + 2);
for (const [x, y] of [[HOLE, HALL + 3], [HOLE - 1, HALL + 4], [HOLE - 2, HALL + 5]]) { g[y][x] = '/'; g[y - 1][x] = '.'; g[y - 2][x] = x === HOLE ? '.' : g[y - 2][x] === '#' && y - 2 > HALL ? '.' : g[y - 2][x]; }
open(LIFT, LIFT, LOFT, HALL - 4);          // a drop from the loft's west end down the goods shaft: the way back, never the way up
open(B, B + 1, LOFT, BHOME);               // B's shaft, from its alcove below the hall to the loft
open(A, A + 1, HALL, CELLAR);              // A's pit, hall to cellar
open(LIFT, LIFT + 1, HALL, CELLAR);        // the goods lift's shaft

// the bottom stops are floored with doors that never open: platforms pass through doors, bodies do not
const tiles = g.map(r => r.join(''));
for (const r of tiles) if (r.length !== 40) throw new Error('row');
if (tiles.length !== 22) throw new Error('rows');

const level = {
  id: 'handbrake',
  name: 'Handbrake',
  order: 261,
  description: 'Only the stone outweighs Earth, and only Earth can load it. The rope has a brake.',
  supports: [['fire', 'earth', 'air']],
  parTicks: 7200,
  hints: [
    'On the rope Air weighs half, Fire one, Earth two and the stone three. The pan below the loft weighs a half of its own, so an empty rope comes home.',
    'The goods lift only runs once the cellar torch is lit. The chute beside it is a way down.',
    'The stone is the only thing heavier than Earth on the rope, and only Earth can push it.',
    'The lever by the goods lift is a brake on the rope. With it on you can load the rope and nothing moves until somebody lets go: the turbine upstairs lets go too.',
    'Whoever lets the brake go for Earth has to be upstairs already.',
  ],
  tiles,
  spawns: { earth: [5, HALL - 1], fire: [24, HALL - 1], air: [23, HALL - 1] },
  entities: [
    { id: 'rope', type: 'pulley', x: A, y: HALL, w: 2, to: [B, BHOME], range: BHOME - LOFT, weights: [0, 0.5] },
    { id: 'brake', type: 'door', x: A, y: HALL, w: 2, h: 1 },
    { id: 'brake_hall', type: 'lever', x: 17, y: HALL - 1, on: true, targets: ['brake'] },
    { id: 'brake_loft', type: 'turbine', x: 29, y: LOFT - 1, duration: 240, targets: ['brake'] },
    { id: 'torch', type: 'torch', x: 15, y: CELLAR - 1, targets: ['goods'] },
    { id: 'sill_a', type: 'door', x: A, y: CELLAR, w: 2, h: 1 },
    { id: 'sill_goods', type: 'door', x: LIFT, y: CELLAR, w: 2, h: 1 },
    { id: 'stone', type: 'boulder', x: 9, y: HALL - 1, rolls: true },
    { id: 'goods', type: 'elevator', x: LIFT, y: HALL, w: 2, path: [[LIFT, HALL], [LIFT, CELLAR]], mode: 'loop', pause: 180 },
    { type: 'gem', element: 'fire', x: 25, y: HALL - 1 },
    { type: 'gem', element: 'earth', x: 10, y: CELLAR - 1 },
    { type: 'gem', element: 'air', x: 21, y: LOFT - 1 },
    { type: 'exit', element: 'fire', x: 33, y: LOFT - 2 },
    { type: 'exit', element: 'earth', x: 35, y: LOFT - 2 },
    { type: 'exit', element: 'air', x: 37, y: LOFT - 2 },
    { type: 'sign', x: 16, y: HALL - 3, text: 'brake' },
  ],
};
fs.writeFileSync(OUT, JSON.stringify(level, null, 2) + '\n');
console.log('wrote', OUT);
