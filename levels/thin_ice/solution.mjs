// Thin Ice: one file, no passing. Water's freeze pad and the door off the far shore share one nook,
// wired inverted, so the pool is ice only while the way off it is shut.
import { IN_LEFT, IN_RIGHT, IN_DOWN, TILE, go, jump, until, wait } from '../../kit.mjs';

const LEDGE = 12 * TILE; // feet of somebody standing in a nook (on the one-way tile in the line)
const inNook = (p, x) => p.y + 30 >= LEDGE - 4 && p.y + 30 <= LEDGE + 1 && Math.abs((p.x + 11) / TILE - (x + 0.5)) < 0.6 && p.grounded === 1;
const tileOf = (p) => (p.x + 11) / TILE;

/** climb into the nook above the tile you stand under */
function* climb(c) {
  yield* jump(c, 0, { hold: 14 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= LEDGE + 1, 0, 120, 'landing in the nook');
}
/** drop out of a nook back into the line */
function* down(c) {
  yield* until(c, () => c.bottom > LEDGE + 8, IN_DOWN, 60, 'dropping out of the nook');
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'landing in the line');
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // Fire is at the front, but Water has to be: step aside in the pad nook and let her by
  yield* go(c, 11);
  yield* climb(c);
  yield* until(c, () => tileOf(c.player('water')) > 12.6, 0, 600, 'Water to step out onto her pool');
  yield* down(c);
  yield* go(c, 10);
  c.flag('fire-back');
  // Water freezes the pool (and shuts the far door): walk out to the head of the ice
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 600, 'the pool to freeze');
  yield* go(c, 15);
  c.flag('fire-at-door');
  // Water lets go: the door opens and the ice starts to thaw
  yield* until(c, () => c.ent('shore').s.open >= 30, 0, 900, 'the shore door');
  yield* until(c, () => c.ent('ice').s.gone === 1, IN_RIGHT, 300, 'the ice block to melt');
  yield* go(c, NOOK_D);
  yield* climb(c);
  c.flag('fire-aside');
  // Air holds the gate, Earth goes through to the weighbridge; then out
  yield* until(c, () => c.ent('weigh').s.on === 1 && tileOf(c.player('air')) > 27, 0, 1500, 'Earth on the plate and Air through');
  yield* down(c);
  yield* go(c, 31);
};
const NOOK_D = 19;

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* until(c, () => inNook(c.player('fire'), 11), 0, 600, 'Fire to step aside');
  yield* go(c, 13); // under Fire and out onto the pool: only Water can stand on it
  yield* until(c, () => c.has('fire-back'), 0, 600, 'Fire to step back');
  yield* go(c, 11);
  yield* climb(c); // the pad: the pool freezes and the shore door shuts
  yield* until(c, () => c.has('fire-at-door') && c.has('air-on-ice') && c.has('earth-on-ice'), 0, 900, 'everyone on the ice');
  yield* down(c); // let go: the door opens, the thaw starts
  yield* until(c, () => tileOf(c.player('earth')) > 27, 0, 1500, 'Earth through the gate');
  yield* go(c, 33);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* until(c, () => c.ent('pool').s.on === 1 && c.has('fire-at-door'), 0, 900, 'Fire at the head of the ice');
  yield* go(c, 14);
  c.flag('air-on-ice');
  yield* until(c, () => c.has('fire-aside'), 0, 900, 'Fire to step aside');
  yield* go(c, 21);
  yield* climb(c); // the turbine: the gate opens while Air stands here
  c.flag('air-aside');
  yield* until(c, () => c.ent('weigh').s.on === 1, 0, 1500, 'Earth on the weighbridge');
  yield* down(c);
  yield* go(c, 29);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* until(c, () => c.has('air-on-ice'), 0, 900, 'Air on the ice');
  yield* go(c, 13);
  c.flag('earth-on-ice');
  // off the ice behind Air as soon as the door opens: it is thawing
  yield* until(c, () => tileOf(c.player('air')) > 16.6, 0, 1200, 'Air off the ice');
  yield* go(c, 20);
  yield* until(c, () => c.has('air-aside'), 0, 1200, 'Air on the turbine');
  yield* go(c, 37); // under both nooks, through the gate, onto the heavy plate
  yield* until(c, () => tileOf(c.player('fire')) > 27 && tileOf(c.player('water')) > 27 && tileOf(c.player('air')) > 27, 0, 1500, 'everyone in');
  yield* go(c, 35);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Steps aside to let Water lead, leads across the ice and melts the block before the thaw.',
      water: 'Freezes the pool from the nook, then lets go to open the far door.',
      earth: 'Last onto the ice, through the gate onto the heavy plate that holds it for Air.',
      air: 'Stands aside on the turbine to hold the gate open for Earth.',
    },
  },
};
