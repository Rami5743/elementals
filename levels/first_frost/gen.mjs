import fs from 'node:fs';
const OUT = '/home/user/elementals/.claude/worktrees/agent-a5b75990ef4efa659/levels/first_frost/level.json';
const t = [];
for (let y = 0; y < 22; y++) t.push('#'.repeat(40));
const set = (y, x0, str) => { const r = t[y].slice(0, x0) + str + t[y].slice(x0 + str.length); if (r.length !== 40) throw new Error('row ' + y); t[y] = r; };
const open = (y, x0, x1, ch = '.') => set(y, x0, ch.repeat(x1 - x0 + 1));
// --- lower storey: floor row 19
open(17, 1, 7); open(18, 1, 7);            // home strip + mist moat under a 2-tile roof
open(16, 8, 12); open(17, 8, 12); open(18, 8, 12); // start hall, 3 high
open(18, 13, 21);                           // the crawl over the lake, 1 high
for (let y = 16; y <= 18; y++) open(y, 22, 38); // east hall
set(19, 4, 'VVVV');                         // the mist moat
set(19, 16, 'WWW');                         // the lake
// --- the breeze column C at x=10, the frost shelf X, the step-off U and the drop shaft
for (let y = 3; y <= 15; y++) open(y, 10, 10);
open(3, 11, 14); open(4, 11, 14);           // shelf X, floor row 5
open(5, 9, 9);                              // U: Air steps off the breeze here (floor row 6)
for (let y = 1; y <= 15; y++) open(y, 8, 8);// drop shaft into the start hall
// --- the return road: draught Q at x=37 up to the roof corridor R (row 1) and west to the shaft
for (let y = 1; y <= 15; y++) open(y, 37, 37);
open(1, 8, 37);
if (t.length !== 22) throw new Error('rows');
const level = {
  id: 'first_frost', name: 'First Frost', order: 455,
  description: 'The breeze lifts only Air, but only her rider can step off at the top.',
  supports: [['water', 'air']],
  parTicks: 3600,
  hints: [
    'Look at the shelf beside the top of the breeze. Who could ever stand on it?',
    'Air hovers too low to step onto the shelf. Whoever rides on her head is a body higher.',
    'Freeze the lake before Water goes home over the mist: once she is home, nobody can freeze it again.',
  ],
  tiles: t,
  spawns: { water: [12, 18], air: [9, 18] },
  entities: [
    { id: 'breeze', type: 'fan', x: 10, y: 6, h: 13, strength: 0.9 },
    { id: 'draught', type: 'fan', x: 37, y: 2, h: 17, strength: 0.9 },
    { id: 'pad', type: 'freezepad', x: 13, y: 4, targets: ['lake'] },
    { id: 'lake', type: 'pool', x: 16, y: 19, w: 3, duration: 1800 },
    { id: 'turbine', type: 'turbine', x: 28, y: 18, targets: ['gate'] },
    { id: 'gate', type: 'door', x: 2, y: 17, h: 2, latch: true },
    { type: 'exit', element: 'water', x: 1, y: 17 },
    { type: 'exit', element: 'air', x: 33, y: 17 },
  ],
};
fs.writeFileSync(OUT, JSON.stringify(level, null, 2) + '\n');
console.log(t.join('\n'));
