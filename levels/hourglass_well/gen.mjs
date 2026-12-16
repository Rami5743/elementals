import fs from 'node:fs';
const OUT = '/home/user/elementals/.claude/worktrees/agent-ada1a0da775cbde3f/levels/hourglass_well/level.json';
const g = Array.from({ length: 22 }, () => Array(40).fill('#'));
const open = (x0, x1, y0, y1, ch = '.') => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; };
// upper hall (start)
open(1, 20, 1, 3);
// the well: one wide, from the hole in the hall floor down to its floor at row 11
open(6, 6, 4, 10);
// return: thermal (x1, rows 5-19), chamber at its top, one-high tunnel into the well at row 6
open(1, 1, 5, 19); open(2, 3, 5, 6); open(4, 5, 6, 6);
// foot crawl (row 10) to the fall shaft (x9, rows 10-19)
open(7, 8, 10, 10); open(9, 9, 10, 19);
// junction under the shaft: row 19 x8 and x10
open(8, 8, 19, 19); open(10, 10, 19, 19);
// left room (torch, flames): x3-7 rows 13-19; firewall cell x2 rows 18-19
open(3, 7, 13, 19); open(2, 2, 18, 19);
// right room x11-22 rows 13-19, with two steps
open(11, 22, 13, 19);
open(19, 20, 18, 19, '#');      // step 1, top at row 18
open(21, 22, 16, 19, '#');      // step 2, top at row 16
// passages
open(19, 35, 19, 19);           // row 19 tunnel under the steps to Fire's lift
open(21, 25, 17, 17);           // row 17 from step 1 to Water's door
open(26, 31, 17, 17); open(31, 31, 16, 16);   // Water's corridor and exit
open(23, 27, 15, 15); open(27, 27, 14, 14);   // Air's corridor and exit
// Fire's lift shaft x36 rows 9-19, notch at row 20, gallery x37-38 rows 8-9
open(36, 36, 9, 20); open(37, 38, 8, 9);
const tiles = g.map((r) => r.join(''));
for (const r of tiles) if (r.length !== 40) throw new Error('row');
const level = {
  id: 'hourglass_well', name: 'Hourglass Well', order: 434,
  description: 'You can only get into the well at the top and out at the bottom, and whoever leaves lets everyone above sink one storey.',
  supports: [['fire', 'water', 'earth', 'air']],
  parTicks: 6000,
  hints: [
    'The plates in the well read who stands at which height. When the bottom one walks out, everyone above sinks one storey.',
    'Fire can reach the torch only from a partner\'s head, and nobody can bring that partner back up except Air, through the warm draught.',
    'Earth goes in last.',
  ],
  tiles,
  spawns: { fire: [10, 3], water: [11, 3], earth: [12, 3], air: [13, 3] },
  entities: [
    { id: 'key3', type: 'plate', x: 6, y: 8, weight: 'heavy', targets: ['fireLift'] },
    { id: 'floorWind', type: 'turbine', x: 6, y: 10, targets: ['waterDoor'] },
    { id: 'torch', type: 'torch', x: 5, y: 15, targets: ['airDoor'] },
    { id: 'flames', type: 'firewall', x: 2, y: 18, h: 2 },
    { id: 'thermal', type: 'fan', x: 1, y: 5, w: 1, h: 15, strength: 1.54 },
    { id: 'fireLift', type: 'elevator', x: 36, y: 20, w: 1, path: [[36, 20], [36, 10]] },
    { id: 'waterDoor', type: 'door', x: 25, y: 17, h: 1 },
    { id: 'airDoor', type: 'door', x: 25, y: 15, h: 1 },
    { type: 'exit', element: 'fire', x: 38, y: 8 },
    { type: 'exit', element: 'water', x: 31, y: 16 },
    { type: 'exit', element: 'air', x: 27, y: 14 },
    { type: 'exit', element: 'earth', x: 12, y: 18 },
  ],
};
fs.writeFileSync(OUT, JSON.stringify(level, null, 1) + '\n');
console.log(tiles.map((r, i) => String(i).padStart(2) + ' ' + r).join('\n'));
