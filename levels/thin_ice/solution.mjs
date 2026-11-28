// Thin Ice: one file, no passing. Each pool's freeze pad and the door off its far shore share one
// nook, wired inverted, so a pool is ice only while the way off it is shut.
import { IN_RIGHT, IN_DOWN, TILE, go, jump, until } from '../../kit.mjs';

const X = { b1: 9, shore1: 16, ice: 19, d: 20, e: 22, b2: 24, shore2: 31, c: 33, gate: 35, shaft: 37 };
const LEDGE = 12 * TILE; // feet of somebody standing in a nook (on the one-way tile in the line)
const tileOf = (p) => (p.x + (p.element === 'earth' ? 13 : p.element === 'air' ? 10 : 11)) / TILE;
const inNook = (p, x) => p.grounded === 1 && p.y + (p.element === 'air' ? 28 : 30) <= LEDGE + 1 && Math.abs(tileOf(p) - (x + 0.5)) < 0.6;
const inVault = (p) => p.y > 15 * TILE;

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

// naive = the plan that ignores the door: Water freezes the pool and lets go at once, and everyone
// walks across from the bank inside the thaw. It is the shortcut that must fail.
/** @returns {import('../../kit.mjs').Script} */
const makeFire = (mode) => function* (c) {
  const naive = mode === 'naive';
  // Fire is at the front, but Water has to be: step aside in the first pad nook and let her by
  yield* go(c, X.b1);
  yield* climb(c);
  yield* until(c, () => tileOf(c.player('water')) > 10.6, 0, 600, 'Water to step out onto her pool');
  yield* down(c);
  yield* go(c, 8);
  c.flag('fire-back');
  // Water freezes the pool (and shuts the far door): lead out to the head of the ice
  yield* until(c, () => c.ent('pool1').s.on === 1 && (!naive || c.ent('shore1').s.open >= 60), 0, 600, 'the first pool to freeze');
  yield* go(c, 15);
  c.flag('fire-at-door');
  // Water lets go: the door opens and the ice starts to thaw; melt the block, quick
  yield* until(c, () => c.ent('shore1').s.open >= 60, 0, 900, 'the first shore door');
  yield* until(c, () => c.ent('ice').s.gone === 1, IN_RIGHT, 300, 'the ice block to melt');
  // stand aside in the second plain nook, so Air can get ahead and Water past
  yield* go(c, X.e);
  yield* climb(c);
  // once Air leads on the second ice, follow
  yield* until(c, () => c.ent('pool2').s.on === 1 && c.has('air-at-door'), 0, 1500, 'Air at the head of the second ice');
  yield* down(c);
  yield* go(c, 29);
  c.flag('fire-on-ice');
  yield* until(c, () => c.has('air-aside') || tileOf(c.player('air')) > 31.6, 0, 900, 'Air off the ice');
  yield* go(c, 36.6); // under Air, through the gate, into the shaft
  yield* until(c, () => inVault(c.me) && c.me.grounded === 1, IN_RIGHT, 200, 'the vault');
  yield* go(c, 38);
};

/** @returns {import('../../kit.mjs').Script} */
const makeWater = (mode) => function* (c) {
  const naive = mode === 'naive';
  yield* until(c, () => inNook(c.player('fire'), X.b1), 0, 600, 'Fire to step aside');
  yield* go(c, 11); // under Fire and out onto the pool: only Water can stand on it
  yield* until(c, () => c.has('fire-back'), 0, 600, 'Fire to step back');
  yield* go(c, X.b1);
  yield* climb(c); // the pad: the pool freezes and the shore door shuts
  if (!naive) yield* until(c, () => c.has('fire-at-door') && c.has('air-on-ice') && c.has('earth-on-ice'), 0, 900, 'everyone on the ice');
  yield* down(c); // let go: the door opens, the thaw starts
  if (naive) yield* go(c, 17); // she dropped into the line ahead of the bank: lead the rest across
  // now from the back of the queue to the front: under all three nooks and out onto the second pool
  yield* until(c, () => inNook(c.player('fire'), X.e) && inNook(c.player('air'), X.b2) && inNook(c.player('earth'), X.d), 0, 1500, 'all three to stand aside');
  yield* go(c, 26);
  c.flag('water-past');
  yield* until(c, () => c.has('air-back'), 0, 600, 'Air to step back');
  yield* go(c, X.b2);
  yield* climb(c);
  yield* until(c, () => c.has('air-at-door') && c.has('fire-on-ice') && c.has('earth-on-ice2'), 0, 1200, 'everyone on the second ice');
  yield* down(c);
  yield* until(c, () => c.ent('weigh').s.on === 1 && inVault(c.player('air')), 0, 1800, 'Earth on the plate and Air down');
  yield* go(c, 36.6);
  yield* until(c, () => inVault(c.me) && c.me.grounded === 1, IN_RIGHT, 200, 'the vault');
  yield* go(c, 33);
};

/** @returns {import('../../kit.mjs').Script} */
const makeAir = (mode) => function* (c) {
  const naive = mode === 'naive';
  if (naive) yield* until(c, () => c.ent('pool1').s.on === 1 && c.ent('shore1').s.open >= 60 && tileOf(c.player('water')) > 10.5, 0, 900, 'Water away across the ice');
  else yield* until(c, () => c.ent('pool1').s.on === 1 && c.has('fire-at-door'), 0, 900, 'Fire at the head of the ice');
  yield* go(c, 14);
  c.flag('air-on-ice');
  yield* until(c, () => c.ent('ice').s.gone === 1, 0, 900, 'the ice block to go');
  yield* go(c, 19); // off the thawing ice
  yield* until(c, () => inNook(c.player('fire'), X.e), 0, 900, 'Fire to step aside');
  yield* go(c, X.b2); // under Fire to the second pad nook, and aside there
  yield* climb(c);
  yield* until(c, () => c.has('water-past'), 0, 1200, 'Water out onto the second pool');
  yield* down(c);
  yield* go(c, 23);
  c.flag('air-back');
  yield* until(c, () => c.ent('pool2').s.on === 1, 0, 600, 'the second pool to freeze');
  yield* go(c, 30);
  c.flag('air-at-door');
  yield* until(c, () => c.ent('shore2').s.open >= 60, 0, 900, 'the second shore door');
  yield* go(c, X.c);
  yield* climb(c); // the turbine: the gate opens while Air stands here
  c.flag('air-aside');
  if (mode === 'jam') yield* until(c, () => Math.abs(tileOf(c.player('earth')) - 36) < 0.7, 0, 1500, 'Earth in the doorway');
  else yield* until(c, () => c.ent('weigh').s.on === 1, 0, 1500, 'Earth on the weighbridge');
  yield* down(c);
  yield* go(c, 36.6);
  yield* until(c, () => inVault(c.me) && c.me.grounded === 1, IN_RIGHT, 200, 'the vault');
  yield* go(c, 27);
};

/** @returns {import('../../kit.mjs').Script} */
const makeEarth = (mode) => function* (c) {
  const naive = mode === 'naive';
  if (naive) yield* until(c, () => c.ent('pool1').s.on === 1 && c.ent('shore1').s.open >= 60 && tileOf(c.player('air')) > 8.5, 0, 900, 'Air away across the ice');
  else yield* until(c, () => c.has('air-on-ice'), 0, 900, 'Air on the ice');
  yield* go(c, 13);
  c.flag('earth-on-ice');
  // off the ice behind Air as soon as the door opens: it is thawing
  yield* until(c, () => tileOf(c.player('air')) > 16.6, 0, 1200, 'Air off the ice');
  yield* go(c, 17);
  yield* until(c, () => tileOf(c.player('air')) > 21, 0, 1200, 'Air past the first nook');
  yield* go(c, X.d);
  yield* climb(c); // aside, so Water can pass
  yield* until(c, () => c.has('fire-on-ice'), 0, 1800, 'Fire on the second ice');
  yield* down(c);
  yield* go(c, 28);
  c.flag('earth-on-ice2');
  yield* until(c, () => c.has('air-aside') && tileOf(c.player('fire')) > 33, 0, 1200, 'Air on the turbine and Fire ahead');
  if (mode === 'jam') {
    // instead of the weighbridge, stand in the gate's doorway so it cannot shut when Air leaves the turbine
    yield* go(c, 36);
    yield* until(c, () => !inNook(c.player('air'), X.c) && tileOf(c.player('air')) > 34.3, 0, 900, 'Air to come up behind');
  }
  yield* go(c, 36.6);
  yield* until(c, () => inVault(c.me) && c.me.grounded === 1, IN_RIGHT, 200, 'the vault');
  if (mode === 'jam') { yield* go(c, 21); return; }
  yield* go(c, 19); // the weighbridge holds the gate for Air and Water
  yield* until(c, () => [c.player('fire'), c.player('water'), c.player('air')].every(inVault), 0, 1800, 'everyone down');
  yield* go(c, 21);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire: makeFire('ok'), water: makeWater('ok'), earth: makeEarth('ok'), air: makeAir('ok') },
      shortcuts: [
        {
          name: 'Water lets go at once and everyone crosses the first pool from the bank',
          scripts: { fire: makeFire('naive'), water: makeWater('naive'), earth: makeEarth('naive'), air: makeAir('naive') },
        },
        {
          name: 'Earth stands in the gate instead of on the weighbridge, so Air can leave the turbine',
          scripts: { fire: makeFire('jam'), water: makeWater('jam'), earth: makeEarth('jam'), air: makeAir('jam') },
        },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Steps aside to let Water lead, leads across the first ice and melts the block before the thaw.',
      water: 'Freezes each pool from its nook and lets go to open the door off it; has to lead twice and ends last both times.',
      earth: 'Stands aside for Water, then goes down to the heavy plate that holds the gate for Air.',
      air: 'Swaps Water through the second nook, leads across the second ice and holds the gate on the turbine.',
    },
  },
};
