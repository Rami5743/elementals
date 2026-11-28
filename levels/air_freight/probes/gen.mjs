import { writeFileSync } from 'node:fs';
const OUT = '/home/user/elementals/.claude/worktrees/agent-aa8a9cfdc4d1c05a4/levels/air_freight/level.json';
const W = 40, H = 22;
const g = Array.from({ length: H }, () => Array(W).fill('#'));
const open = (x0, x1, y0, y1, ch = '.') => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; };
// return crawl along the top, fed by the draught at col 37
open(10, 37, 1, 1);
// fan column
open(36, 37, 1, 19);
// shaft from the crawl down into the corridor
open(10, 10, 2, 12);
// chasm + lower hall (one open space)
open(17, 36, 3, 19);
// sludge
open(17, 28, 20, 20, 'S');
// plateau: alcove (2 high) cols 1-3, nook (1 high) col 4, left room cols 5-8, corridor 9-11 (1 high), right room 12-14, tunnel 15-16 (2 high)
open(1, 3, 11, 12);
open(4, 4, 12, 12);
open(5, 8, 10, 12);
open(9, 11, 12, 12);
open(12, 14, 10, 12);
open(15, 16, 11, 12);
const tiles = g.map((r) => r.join(''));
for (const r of tiles) if (r.length !== W) throw new Error('row');
const ent = [
  { id: 'launch', type: 'door', x: 15, y: 11, h: 2, required: 1 },
  { id: 'alcove', type: 'door', x: 3, y: 11, h: 2, required: 3, latch: true },
  { id: 'draught', type: 'fan', x: 36, y: 1, w: 2, h: 19, strength: 0.9 },
  { id: 'boulder', type: 'boulder', x: 2, y: 12 },
  { id: 'berth', type: 'plate', weight: 'heavy', x: 1, y: 12, targets: ['launch'] },
  { id: 'helm', type: 'plate', weight: 'heavy', x: 4, y: 12, targets: ['launch'] },
  { id: 'call', type: 'plate', x: 7, y: 12, targets: ['draught'] },
  { id: 'key1', type: 'plate', x: 30, y: 19, targets: ['alcove'] },
  { id: 'key2', type: 'plate', x: 32, y: 19, targets: ['alcove'] },
  { id: 'key3', type: 'plate', x: 34, y: 19, targets: ['alcove'] },
  { id: 'exit_fire', type: 'exit', element: 'fire', x: 31, y: 18 },
  { id: 'exit_water', type: 'exit', element: 'water', x: 29, y: 18 },
  { id: 'exit_earth', type: 'exit', element: 'earth', x: 33, y: 18 },
  { id: 'exit_air', type: 'exit', element: 'air', x: 35, y: 18 },
  { id: 'gem_air', type: 'gem', element: 'air', x: 24, y: 1 },
  { id: 'gem_fire', type: 'gem', element: 'fire', x: 12, y: 12 },
  { id: 'gem_water', type: 'gem', element: 'water', x: 14, y: 12 },
  { id: 'gem_earth', type: 'gem', element: 'earth', x: 36, y: 19 },
];
const level = {
  id: 'air_freight',
  name: 'Air Freight',
  order: 357,
  description: 'Air flies anyone down. Only Air ever comes back up.',
  supports: [['fire', 'water', 'earth', 'air']],
  parTicks: 9000,
  tiles,
  spawns: { fire: [6, 12], water: [8, 12], earth: [5, 12], air: [13, 12] },
  entities: ent,
};
writeFileSync(OUT, JSON.stringify(level, null, 2) + '\n');
console.log(tiles.join('\n'));
