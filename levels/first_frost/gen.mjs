import fs from 'node:fs';
const OUT = '/home/user/elementals/.claude/worktrees/agent-a5b75990ef4efa659/levels/first_frost/level.json';
const t = [];
for (let y = 0; y < 22; y++) t.push('#'.repeat(40));
const set = (y, x0, str) => { const r = t[y].slice(0, x0) + str + t[y].slice(x0 + str.length); if (r.length !== 40) throw new Error('row ' + y); t[y] = r; };
const open = (y, x0, x1, ch = '.') => set(y, x0, ch.repeat(x1 - x0 + 1));
const col = (x, y0, y1) => { for (let y = y0; y <= y1; y++) open(y, x, x); };
// --- lower storey, floor row 19
open(17, 1, 7); open(18, 1, 7);                 // home strip + mist moat, two-tile roof
for (let y = 16; y <= 18; y++) open(y, 8, 12);  // start hall
open(18, 13, 21);                               // the crawl, one tile high
for (let y = 16; y <= 18; y++) open(y, 22, 38); // east hall
set(19, 4, 'VVVV');                             // mist moat
set(19, 17, 'W');                               // the sump in the crawl
// --- the breeze C (x=10), the frost shelf X, the step-off U (x=9) and its drop shaft (x=8)
col(10, 3, 15);
open(3, 11, 14); open(4, 11, 14);
open(5, 9, 9); col(8, 5, 15);
// --- the long road back: draught Q (x=23) from the east hall's roof up to R (row 8), drop at x=12
col(23, 8, 15); open(8, 12, 23); col(12, 8, 15);
if (t.length !== 22) throw new Error('rows');
const level = {
  id: 'first_frost', name: 'First Frost', order: 455,
  description: 'The breeze lifts only Air, but only her rider can step off at the top.',
  supports: [['water', 'air']],
  parTicks: 3600,
  hints: [
    'Look at the shelf beside the top of the breeze. Who could ever stand on it?',
    'Air hovers too low to step onto the shelf. Whoever rides on her head is a body higher.',
    "Water's own door is a frost pad too, but she can't get home over the mist without Air.",
  ],
  tiles: t,
  spawns: { water: [12, 18], air: [9, 18] },
  entities: [
    { id: 'breeze', type: 'fan', x: 10, y: 6, h: 13, strength: 0.9 },
    { id: 'draught', type: 'fan', x: 23, y: 9, h: 7, strength: 0.9 },
    { id: 'pad', type: 'freezepad', x: 13, y: 4, targets: ['sump'] },
    { id: 'homepad', type: 'freezepad', x: 1, y: 18, targets: ['sump'] },
    { id: 'sump', type: 'pool', x: 17, y: 19, w: 1, duration: 300 },
    { id: 'key', type: 'plate', x: 12, y: 4, targets: ['nook'] },
    { id: 'nook', type: 'door', x: 33, y: 16, h: 3, latch: true },
    { id: 'turbine', type: 'turbine', x: 37, y: 18, targets: ['gate'] },
    { id: 'gate', type: 'door', x: 2, y: 17, h: 2, latch: true },
    { type: 'exit', element: 'water', x: 1, y: 17 },
    { type: 'exit', element: 'air', x: 35, y: 17 },
  ],
};
fs.writeFileSync(OUT, JSON.stringify(level, null, 2) + '\n');
