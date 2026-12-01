// Meltwater Stair: solution scripts. See NOTES.md for the design.
import { IN_LEFT, IN_RIGHT, IN_DOWN, TILE, go, run, drop, interact, until, wait, waitFlag } from '../../kit.mjs';

const ROW = (r) => r * TILE;

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // into the drop at the end of the top-right hall: through Fire's gem, down to the waist corridor
  yield* go(c, 37);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === ROW(13), 0, 300, 'Fire to land in the waist corridor');
  // to the shaft, and lean on the ice: only the block beside him melts, what is above stays up
  yield* go(c, 21);
  yield* until(c, () => c.ent('ice12').s.gone === 1, IN_LEFT, 300, 'the waist of the pillar to melt');
  // onto the lower half of the pillar: it sinks under him a block at a time
  yield* go(c, 20, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom === ROW(19), 0, 600, 'the pillar to sink to the floor');
  // the clock: the gate stays open two and a half seconds
  yield* go(c, 23);
  yield* interact(c);
  yield* run(c, 33);
  yield* go(c, 37);
  yield* interact(c); // the lever: opens the chute hatch and keeps the gate open
  c.flag('hatch');
  // back to the pool, over Water on the pad, and across the ice to the exit
  yield* until(c, () => c.has('waterOnPad') && c.has('earthHome'), 0, 1500, 'Water on the pad and Earth home');
  yield* go(c, 4);
  c.flag('fireHome');
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // push the stone into the notch at the top of the shaft: it holds the gate home open
  yield* until(c, () => c.ent('stone').s.y > ROW(5) + 16, IN_RIGHT, 600, 'the stone to drop into the notch');
  c.flag('corked');
  yield* go(c, 17);
  yield* drop(c); // through the one-way ledge into the chute, onto the hatch
  yield* until(c, () => c.me.grounded === 1 && c.bottom === ROW(9), 0, 120, 'Earth to land on the hatch');
  c.flag('earthOnHatch');
  // the hatch opens: down the chute through Earth's gem
  yield* until(c, () => c.me.grounded === 1 && c.bottom === ROW(19), 0, 3000, 'Earth to fall to the bottom hall');
  // Water lands on Earth's head: let her step off before walking on
  yield* until(c, () => c.has('waterDown'), 0, 300, 'Water to step off');
  yield* go(c, 14);
  c.flag('earthAtLake');
  yield* until(c, () => c.ent('lake').s.on === 1 && c.ent('homegate').s.open >= 120, 0, 600, 'the lake to freeze');
  yield* go(c, 2);
  c.flag('earthHome');
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'earthOnHatch');
  yield* go(c, 17);
  yield* drop(c); // onto Earth's head in the chute
  yield* until(c, () => c.has('hatch') && c.me.grounded === 1 && c.me.vy === 0 && c.bottom <= ROW(19) && c.bottom > ROW(18), 0, 3000, 'Water to fall onto Earth');
  yield* go(c, 18.5, { noHop: true }); // off Earth's head
  yield* until(c, () => c.me.grounded === 1 && c.bottom === ROW(19), 0, 120, 'Water to land');
  c.flag('waterDown');
  yield* waitFlag(c, 'earthAtLake');
  yield* go(c, 16, { noHop: true });
  c.flag('waterOnPad');
  yield* waitFlag(c, 'fireHome');
  // wade home through her own water, through her gem
  yield* go(c, 6);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth': {
      fire: 'Cuts the ice pillar at the waist, rides its lower half down as it sinks, beats the clock to the hatch lever.',
      water: 'Freezes the pool in the bottom hall so Fire and Earth can cross to the exits.',
      earth: 'Corks the shaft with the stone, which holds the gate home open.',
    },
  },
};
