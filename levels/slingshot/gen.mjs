// Generator for Slingshot: `node levels/slingshot/gen.mjs` writes level.json beside it.
// Edit this file, not level.json.
import fs from 'node:fs';
const OUT = new URL('./level.json', import.meta.url);
const g = Array.from({ length: 22 }, () => Array(40).fill('#'));
const open = (x0, x1, y0, y1, ch = '.') => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; };

// The hall (start): floor row 19, three tiles of headroom, ending in a wall at x18, so whoever walks
// right as far as they can stands flush under the lip of the gallery.
open(4, 17, 16, 18);
// One-tile crawl from the hall's left end into the foot of the gale shaft: nobody rides a head through it.
open(3, 3, 18, 18);
// The gale shaft, one tile wide, from its foot up through a hole in the gallery floor.
open(2, 2, 9, 18);
// The throw shaft: two wide, from the hatch in the hall roof (row 15) to a hole in the gallery floor.
open(16, 17, 9, 15);
// The gallery: floor row 9, ten tiles above the hall floor.
open(1, 38, 2, 8);
// The throw shaft's mouth is capped with one-way ledges: a throw that clears the lip lands on them,
// and anyone on the gallery can drop back down through them.
open(16, 17, 9, 9, '=');

const tiles = g.map((r) => r.join(''));
for (const r of tiles) if (r.length !== 40) throw new Error('row ' + r);
if (tiles.length !== 22) throw new Error('rows');

const level = {
  id: 'slingshot',
  name: 'Slingshot',
  order: 436,
  description: 'Ten tiles up and no ladder: three of you can throw the fourth that high, but only with Air in the stack.',
  supports: [['fire', 'water', 'earth', 'air']],
  parTicks: 3000,
  hints: [
    'Jump off a partner just after they jump and you go much higher; a stack of three, each jumping off the one below, goes higher still. Try it with and without Air in the stack: the gallery is ten tiles up.',
    "The gale lifts Fire, Water and Air but never Earth, and only Air can start it, from the turbine up on the gallery. So Earth has to be thrown, and only a stack with Air in it throws anyone ten tiles.",
    'Fire on the hall plate; Water at the wall, Air on her, Earth on top: throw Earth, and he stands on the gallery plate. Then Water, Fire and Air throw Air, and she keeps the turbine turning while the other two ride the gale.',
  ],
  tiles,
  spawns: { fire: [6, 18], earth: [10, 18], air: [12, 18], water: [14, 18] },
  entities: [
    // The hatch over the throw shaft: open while either key is held.
    { id: 'hatch', type: 'door', x: 16, y: 15, w: 2, h: 1 },
    { id: 'hallKey', type: 'plate', x: 8, y: 18, targets: ['hatch'] },
    { id: 'galleryKey', type: 'plate', x: 22, y: 8, targets: ['hatch'] },
    // The gale (lifts Fire, Water and Air, never Earth), run by Air's turbine on the gallery.
    { id: 'turbine', type: 'turbine', x: 20, y: 8, duration: 120, targets: ['gale'] },
    { id: 'gale', type: 'fan', x: 2, y: 3, w: 1, h: 16, strength: 2.7 },
    { type: 'sign', x: 4, y: 16, text: 'Jump off a partner just after they jump.' },
    { type: 'gem', element: 'fire', x: 5, y: 16 },
    { type: 'gem', element: 'water', x: 10, y: 5 },
    { type: 'gem', element: 'air', x: 19, y: 5 },
    { type: 'gem', element: 'earth', x: 29, y: 6 },
    { type: 'exit', element: 'fire', x: 5, y: 7 },
    { type: 'exit', element: 'water', x: 7, y: 7 },
    { type: 'exit', element: 'air', x: 23, y: 7 },
    { type: 'exit', element: 'earth', x: 25, y: 7 },
  ],
};
fs.writeFileSync(OUT, JSON.stringify(level, null, 2) + '\n');
console.log('wrote', OUT.pathname);
