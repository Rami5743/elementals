import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE } from '../../kit.mjs';
import { go, leap, until, wait } from '../../kit.mjs';

// Ticks Water waits, after Air has spun the turbine, before she sits in her seat.
export const DELAY = 250;

/** Up a ledge: stand under it a little to the side and jump onto the step at tile x. */
function* up(c, x, rowTop) {
  yield* leap(c, x, 16);
  if (c.bottom !== rowTop * TILE) throw new Error(`${c.me.element} missed the step at ${x} (bottom ${c.bottom})`);
}

/** From the yard floor up the stair to the landing in front of gate B. */
function* climb(c) {
  yield* up(c, 10.5, 16);
  yield* up(c, 12.5, 14);
  yield* up(c, 14.5, 12);
  yield* up(c, 16.5, 11);
}

/** Through a gate standing over a strip of sludge: wait for it, then jump the strip. */
function* through(c, gate, gx) {
  yield* go(c, gx - 1);
  yield* until(c, () => c.ent(gate).s.open >= 40, 0, 2000, `${gate} to open`);
  yield* leap(c, gx + 1.5, 12);
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 4);                                   // the turbine: the belt runs forward
  c.flag('spun');
  c.dir.flags.add('spun@' + c.state.tick);
  yield* up(c, 7.5, 16);                             // over the seat block
  yield* go(c, 9.6);
  yield* climb(c);
  yield* through(c, 'gateB', 24);
  yield* through(c, 'gateA', 31);
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* up(c, 7.3, 16);                             // onto the seat block, beside the lid
  yield* until(c, () => c.has('spun'), 0, 600, 'the turbine');
  const t0 = [...c.dir.flags].find((f) => f.startsWith('spun@'));
  const spun = +t0.split('@')[1];
  yield* go(c, 8);
  yield* until(c, () => c.state.tick >= spun + DELAY, 0, 1200, 'the moment to sit');
  // drop through the lid into the pocket: the seat opens the brake
  yield* until(c, () => c.ent('seat').s.on === 1, IN_DOWN, 60, 'the seat');
  yield* until(c, () => c.ent('stoneT').s.x > 2 * TILE + 4, 0, 60, 'the trailing stone to slip under the brake');
  yield* up(c, 8.5, 16);
  yield* go(c, 9.6);
  yield* climb(c);
  yield* through(c, 'gateB', 24);
  yield* through(c, 'gateA', 31);
  yield* go(c, 35);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['water', 'air'],
      scripts: { water, air },
    },
  ],
  roles: {
    'water,air': {
      air: 'Spins the turbine that drives the belt, then runs for the gates.',
      water: 'Lets the second stone go from her seat in the water, at the right moment, then runs.',
    },
  },
};
