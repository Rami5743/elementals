import fs from 'node:fs';
const OUT = new URL('./level.json', import.meta.url);
const W = 40, H = 22;
const g = Array.from({ length: H }, () => Array(W).fill('#'));
const set = (x, y, c) => { g[y][x] = c; };
const fill = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, c); };
// Upper hall: open rows 2..8, floor row 9, x 1..29; the gale column x 30 rows 2..19
fill(1, 2, 29, 8, '.');
fill(30, 2, 31, 19, '.');
// Lower hall: open rows 13..19, floor row 20, x 1..38
fill(1, 13, 38, 19, '.');
// --- Water's rack (upper hall, west end): pocket W (2,9), column (2,8), grating (2,7), cell (2,5..6)
fill(1, 2, 7, 8, '#');
set(2, 9, 'W'); set(2, 8, '.'); set(2, 7, '='); set(2, 6, '.'); set(2, 5, '.');
// water channel to the cell: rows 5..6 open x 3..7, floor row 7 water x 3..6, (7,7) rock ledge
fill(3, 5, 7, 6, '.'); fill(3, 7, 6, 7, 'W');
// crawl out of the pocket: row 8 x 3..7, opens into the hall at x 8
fill(3, 8, 7, 8, '.');
// --- plain rack, upper hall: grating two tiles up at (24,7)
fill(23, 7, 25, 7, '=');
// --- Fire's rack (lower hall): pocket L (8,20), column (8,19), grating (8,18), cell (8,16..17) roof (8,15)
fill(1, 13, 4, 19, '#'); fill(5, 15, 10, 19, '#');
set(8, 20, 'L'); set(8, 19, '.'); set(8, 18, '='); set(8, 17, '.'); set(8, 16, '.');
// cell opens right: corridor rows 16..17 x 9..10, floor row 18 rock, roof row 15
fill(9, 16, 10, 17, '.');
// crawl to the pocket: row 19 x 9..10, opening into the hall at x 11
fill(9, 19, 10, 19, '.');
// --- plain rack, lower hall: grating two tiles up at (18,18)
fill(17, 18, 19, 18, '=');
// --- Water's door: alcove x 34..38 rows 17..19 under a roof at row 16
fill(35, 13, 38, 16, '#'); fill(34, 13, 34, 14, '#');
set(35, 20, 'W'); // the gate's sill is Water's own water: nobody else can stand under it
const tiles = g.map((r) => r.join(''));
for (const r of tiles) if (r.length !== W) throw new Error('row ' + r);
const level = {
  id: 'cloakroom', name: 'Cloakroom', order: 443,
  description: "The crate is Water's key and her only way down the wind.",
  supports: [['fire', 'water', 'earth', 'air']],
  parTicks: 5700,
  hints: [
    'In the wind, the crate sinks Fire and Water and still lets Air fly.',
    'Only Earth falls through the wind, and only Air can carry him back up.',
    "Water's door needs the crate on her rack, so she cannot wear it down.",
  ],
  tiles,
  spawns: { water: [17, 8], air: [18, 8], fire: [19, 8], earth: [21, 8] },
  entities: [
    { id: 'gale', type: 'fan', x: 30, y: 2, w: 2, h: 18, strength: 2, invert: true },
    { id: 'calm', type: 'plate', x: 32, y: 19, weight: 'heavy', targets: ['gale'] },
    { id: 'crate', type: 'box', x: 8, y: 17 },
    { id: 'key', type: 'plate', x: 2, y: 6, targets: ['gate'] },
    { id: 'gate', type: 'door', x: 35, y: 17, w: 1, h: 3 },
    { id: 'gem_fire', type: 'gem', element: 'fire', x: 10, y: 5 },
    { id: 'gem_water', type: 'gem', element: 'water', x: 38, y: 17 },
    { id: 'gem_earth', type: 'gem', element: 'earth', x: 17, y: 6 },
    { id: 'gem_air', type: 'gem', element: 'air', x: 19, y: 15 },
    { id: 'exit_fire', type: 'exit', element: 'fire', x: 11, y: 7 },
    { id: 'exit_air', type: 'exit', element: 'air', x: 13, y: 7 },
    { id: 'exit_earth', type: 'exit', element: 'earth', x: 15, y: 7 },
    { id: 'exit_water', type: 'exit', element: 'water', x: 37, y: 18 },
  ],
};
fs.writeFileSync(OUT, JSON.stringify(level, null, 1) + '\n');
console.log(tiles.map((r, i) => String(i).padStart(2) + ' ' + r).join('\n'));
