// Generator for Cloakroom: `node levels/cloakroom/gen.mjs` writes level.json beside it.
import fs from 'node:fs';
const OUT = new URL('./level.json', import.meta.url);
const W = 40, H = 22;
const g = Array.from({ length: H }, () => Array(W).fill('#'));
const set = (x, y, c) => { g[y][x] = c; };
const fill = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, c); };

// Upper hall: open rows 2..8, floor row 9, x 8..29. The gale: columns 30..31, rows 2..17.
fill(8, 2, 29, 8, '.');
fill(30, 2, 31, 17, '.');
// Lower hall: open rows 12..17, floor row 18, x 9..38.
fill(9, 12, 38, 17, '.');

// --- Water's rack (upper hall, west end): pocket W (2,9), column (2,8), grating (2,7), cell (2,5..6)
set(2, 9, 'W'); set(2, 8, '.'); set(2, 7, '='); set(2, 6, '.'); set(2, 5, '.');
// her channel to the cell: rows 5..6 open x 3..7, floor row 7 water x 3..6, (7,7) rock ledge
fill(3, 5, 7, 6, '.'); fill(3, 7, 6, 7, 'W');
// crawl out of the pocket: row 8 x 3..7, opens into the hall at x 8
fill(3, 8, 7, 8, '.');

// --- the hand rack upstairs: a trapdoor of two gratings in the floor over a one-tile pocket
fill(24, 9, 26, 9, '='); fill(24, 10, 26, 10, '.');

// --- the cloakroom (lower hall, west end): alcove x 3..7, rows 16..17, roof row 15
fill(3, 16, 7, 17, '.');
// Fire's rack: gratings (3,18),(4,18) over a lava pocket; the crate starts at (3,17) against the wall
fill(3, 18, 4, 18, '='); fill(3, 19, 4, 19, '.'); fill(3, 20, 4, 20, 'L');
// Air's rack: gratings (6,18),(7,18) over a mist pocket (x 5 stays rock between the pockets)
fill(6, 18, 7, 18, '='); fill(6, 19, 7, 19, '.'); fill(6, 20, 7, 20, 'V');
// the beam: (8,16) rock, a one-tile passage at (8,17) out into the hall; it scrapes a hat off
set(8, 17, '.');
// a hole in the alcove roof at x 5..6 up to the loft (rows 12..14 over the roof), open to the hall
fill(5, 15, 6, 15, '='); fill(3, 12, 8, 14, '.');

// --- Water's door: alcove x 36..38, rows 15..17 under a roof; the gate's sill is her own water
fill(36, 12, 38, 14, '#');
set(36, 18, 'W');

const tiles = g.map((r) => r.join(''));
for (const r of tiles) if (r.length !== W) throw new Error('row ' + r);
if (tiles.length !== H) throw new Error('rows');
const level = {
  id: 'cloakroom', name: 'Cloakroom', order: 443,
  description: "The crate is Water's key and her only way down the wind.",
  supports: [['fire', 'water', 'earth', 'air']],
  parTicks: 6000,
  hints: [
    "Water's door is downstairs, but it opens only while the crate lies on her rack upstairs. How does she get down without it?",
    'Worn, the crate sinks Fire and Water through the wind and still lets Air fly. Without it, only a calm from Earth on the plate at the foot lets anyone light come down.',
    'Earth jumps down first and calms the wind. The crate goes from Fire to Air under the beam, up on Air, and onto Water\'s rack; then a second calm for Water, and Air comes down again for Earth.',
  ],
  tiles,
  spawns: { water: [17, 8], air: [18, 8], fire: [19, 8], earth: [21, 8] },
  entities: [
    { id: 'gale', type: 'fan', x: 30, y: 2, w: 2, h: 16, strength: 2, invert: true },
    { id: 'calm', type: 'plate', x: 33, y: 17, weight: 'heavy', targets: ['gale'] },
    { id: 'crate', type: 'box', x: 3, y: 17 },
    { id: 'key', type: 'plate', x: 2, y: 6, targets: ['gate'] },
    { id: 'gate', type: 'door', x: 36, y: 15, w: 1, h: 3 },
    { id: 'gem_fire', type: 'gem', element: 'fire', x: 10, y: 5 },
    { id: 'gem_water', type: 'gem', element: 'water', x: 37, y: 15 },
    { id: 'gem_earth', type: 'gem', element: 'earth', x: 17, y: 6 },
    { id: 'gem_air', type: 'gem', element: 'air', x: 4, y: 14 },
    { id: 'sign_hat', type: 'sign', x: 9, y: 3, text: 'In the crate, Fire and Water sink in the wind. Air still flies.' },
    { id: 'sign_calm', type: 'sign', x: 12, y: 13, text: 'Something heavy on the plate at the foot stills the wind.' },
    { id: 'exit_fire', type: 'exit', element: 'fire', x: 11, y: 7 },
    { id: 'exit_air', type: 'exit', element: 'air', x: 13, y: 7 },
    { id: 'exit_earth', type: 'exit', element: 'earth', x: 15, y: 7 },
    { id: 'exit_water', type: 'exit', element: 'water', x: 38, y: 16 },
  ],
};
fs.writeFileSync(OUT, JSON.stringify(level, null, 1) + '\n');
if (process.argv[2] === '--print') console.log(tiles.map((r, i) => String(i).padStart(2) + ' ' + r).join('\n'));
