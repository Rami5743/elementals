import fs from 'node:fs';
const OUT = '/home/user/elementals/.claude/worktrees/agent-a5b75990ef4efa659/levels/first_frost/level.json';
const t = [];
for (let y = 0; y < 22; y++) t.push('#'.repeat(40));
const set = (y, x0, str) => { const r = t[y].slice(0, x0) + str + t[y].slice(x0 + str.length); if (r.length !== 40) throw new Error('row ' + y); t[y] = r; };
const open = (y, x0, x1, ch = '.') => set(y, x0, ch.repeat(x1 - x0 + 1));
const col = (x, y0, y1) => { for (let y = y0; y <= y1; y++) open(y, x, x); };
// --- west: home strip + mist moat (two-tile roof), start hall (floor row 15)
open(13, 1, 7); open(14, 1, 7);
for (let y = 12; y <= 14; y++) open(y, 8, 12);
set(15, 4, 'VVVV');
// --- the crawl (one tile high) over the sump, ending in a five-tile drop into the east hall
open(14, 13, 22); set(15, 17, 'W');
for (let y = 15; y <= 19; y++) open(y, 22, 38);  // east hall, floor row 20
// --- the breeze C (x=10, top row 5), frost shelf X (rows 2-3), step-off U (x=9 row 4), drop shaft x=8
col(10, 2, 11); open(2, 11, 14); open(3, 11, 14);
open(4, 9, 9); col(8, 4, 11);
// --- the long road: draught Q (x=24) out of the east hall's roof, roof road R (rows 6-7), drop at x=12
col(24, 6, 14); open(6, 12, 26); open(7, 12, 26); col(12, 8, 11);
open(8, 26, 26); open(9, 26, 26); open(10, 26, 26); // Air's bay under the hatch
open(1, 12, 12); open(4, 18, 18); open(5, 18, 18); // gem notches
if (t.length !== 22) throw new Error('rows');
const level = {
  id: 'first_frost', name: 'First Frost', order: 455,
  description: 'The breeze lifts only Air, but only her rider can step off at the top.',
  supports: [['water', 'air']],
  parTicks: 3300,
  hints: [
    'Look at the shelf beside the top of the breeze. Who could ever stand on it?',
    'Air hovers too low to step onto the shelf. Whoever rides on her head is a body higher.',
    "The pad and the key are both on the shelf, and Water can only stand on one. Water's own door is a frost pad too.",
  ],
  tiles: t,
  spawns: { water: [12, 14], air: [9, 14] },
  entities: [
    { id: 'breeze', type: 'fan', x: 10, y: 5, h: 10, strength: 0.9 },
    { id: 'draught', type: 'fan', x: 24, y: 6, h: 11, strength: 0.9 },
    { id: 'key', type: 'plate', x: 11, y: 3, targets: ['nook'] },
    { id: 'pad', type: 'freezepad', x: 14, y: 3, targets: ['sump'] },
    { id: 'homepad', type: 'freezepad', x: 1, y: 14, targets: ['sump'] },
    { id: 'sump', type: 'pool', x: 17, y: 15, w: 1, duration: 300 },
    { id: 'nook', type: 'door', x: 30, y: 15, h: 5 },
    { id: 'inside', type: 'plate', x: 32, y: 19, targets: ['nook'] },
    { id: 'turbine', type: 'turbine', x: 36, y: 19, targets: ['gate', 'hatch'] },
    { id: 'gate', type: 'door', x: 2, y: 13, h: 2, latch: true },
    { id: 'hatch', type: 'door', x: 26, y: 8, latch: true },
    { type: 'gem', element: 'water', x: 12, y: 1 },
    { type: 'gem', element: 'air', x: 18, y: 4 },
    { type: 'exit', element: 'water', x: 1, y: 13 },
    { type: 'exit', element: 'air', x: 26, y: 9 },
  ],
};
fs.writeFileSync(OUT, JSON.stringify(level, null, 2) + '\n');
