import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE } from '../../kit.mjs';
import { go, leap, until, wait } from '../../kit.mjs';

// Ticks Water waits, after Air has spun the turbine, before she sits in her seat.
export const DELAY = +(process.env.DELAY ?? 220);

/** Up a ledge: jump and steer onto the step whose top is row `rowTop`, centred on tile x. */
function* up(c, x, rowTop, hold = 16) {
  const goal = x * TILE;
  yield 0; yield 0;                                  // let go of jump first: it is edge-triggered
  let t = 0;
  for (;;) {
    const d = goal - c.cx;
    const steer = Math.abs(d) < 3 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
    yield (t < hold ? IN_JUMP : 0) | (t > 2 ? steer : 0);
    t++;
    if (t > 6 && c.me.grounded === 1) break;
    if (t > 240) throw new Error(`${c.me.element} never landed going up to ${x}`);
  }
  if (c.bottom !== rowTop * TILE) throw new Error(`${c.me.element} missed the step at ${x} (bottom ${c.bottom})`);
}

/** From the yard floor up the stair to the landing in front of gate B. */
function* climb(c) {
  yield* up(c, 10.5, 16);
  yield* up(c, 12.5, 14);
  yield* up(c, 14.5, 12);
  yield* up(c, 16.5, 11);
}

/** Through a gate: wait in front of it until it is open, then walk on. */
function* through(c, gate, gx) {
  yield* go(c, gx - 1);
  yield* until(c, () => c.ent(gate).s.open >= 40, 0, 2000, `${gate} to open`);
  yield* go(c, gx + 1);
}

const home = (c) => c.ent('stoneT').s.x <= 1 * TILE + 2 && c.ent('stoneL').s.x <= 4 * TILE;

/** Drop through the lid into the water pocket: the seat opens the brake. */
function* sit(c) {
  yield* go(c, 8, { tol: 3 });
  yield* until(c, () => c.ent('seat').s.on === 1, IN_DOWN, 60, 'the seat');
}

/** Climb back out of the pocket onto the landing. */
function* standUp(c) {
  yield* up(c, 8.6, 16);
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 5.7);
  yield* up(c, 7.6, 16);                             // over the seat block
  yield* go(c, 9.6);
  yield* climb(c);
  yield* go(c, 20);
  yield* until(c, () => c.has('home'), 0, 900, 'the stones to come home');
  yield* until(c, () => c.ent('turbine').s.on === 1, IN_JUMP, 40, 'the turbine');   // jump to spin it
  c.flag('spun');
  c.dir.flags.add('spun@' + c.state.tick);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  yield* through(c, 'gateB', 22);
  yield* through(c, 'gateA', 28);
  yield* through(c, 'gateC', 34);
  yield* go(c, 38);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 5);
  yield* until(c, () => c.player('air').x > 11 * TILE, 0, 600, 'air to clear the block');
  yield* go(c, 5.6);
  yield* up(c, 7.4, 16);                             // onto the seat block
  // the stones are pressed against the shut brake from the wrong side: let them come home
  yield* sit(c);
  yield* until(c, () => home(c), 0, 900, 'the stones to come home');
  yield* standUp(c);
  c.flag('home');
  yield* go(c, 7.4);
  yield* until(c, () => c.has('spun'), 0, 600, 'the turbine');
  const spun = +[...c.dir.flags].find((f) => f.startsWith('spun@')).split('@')[1];
  yield* until(c, () => c.state.tick >= spun + DELAY, 0, 1200, 'the moment to sit');
  yield* sit(c);
  yield* until(c, () => c.ent('stoneT').s.x > 2 * TILE + 4, 0, 60, 'the trailing stone to slip under the brake');
  yield* standUp(c);
  yield* go(c, 9.6);
  yield* climb(c);
  yield* through(c, 'gateB', 22);
  yield* through(c, 'gateA', 28);
  yield* through(c, 'gateC', 34);
  yield* go(c, 36);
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
