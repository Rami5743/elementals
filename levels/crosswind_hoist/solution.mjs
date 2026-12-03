// Crosswind Hoist: Earth + Air.
// Air's turbine (downstairs, far left) runs the one-tile lift; the only draught up is powered by a
// heavy plate at the lift's top stop. Earth rides up standing on the stone, and leaves it on the
// lift until Air has flown; then pushes it onto the key plate that opens the exit room below.
import { IN_LEFT, IN_RIGHT, IN_DOWN, TILE, go, jump, until, wait } from '../../kit.mjs';

const liftTop = (c) => c.ent('lift').s.d >= 11 * TILE - 1;


/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 36.6); // behind the stone (it is at 35)
  // push it left until it drops into the lift's notch
  yield* until(c, () => c.ent('stone').s.y > 18 * TILE + 4, IN_LEFT, 900, 'the stone to drop onto the lift');
  yield* until(c, () => c.ent('stone').s.y >= 19 * TILE - 1 && Math.abs(c.ent('stone').s.vy ?? 0) < 0.01, 0, 120, 'the stone to settle');
  // walk onto the stone, stand in the middle of it
  yield* go(c, 20, { tol: 2, noHop: true });
  c.flag('loaded');
  yield* until(c, () => liftTop(c), 0, 1200, 'the lift to reach the top');
  // stay on the stone until Air is up: the stone on the top plate is what blows the wind
  yield* until(c, () => c.has('air-up'), 0, 1200, 'Air to fly up');
  yield* go(c, 18.5); // step off to the left
  yield* go(c, 19.2, { noHop: true });
  yield* until(c, () => c.tx >= 36.2, IN_RIGHT, 900, 'pushing the stone to the key');
  yield* until(c, () => c.ent('gate').s.open >= 120, 0, 600, 'the gate below to open');
  // back down the draught's shaft: it is still now, and it never lifts Earth anyway
  yield* go(c, 10, { tol: 6 });
  yield* until(c, () => c.bottom >= 19 * TILE && c.me.grounded === 1, 0, 300, 'landing below');
  yield* go(c, 1.4, { tol: 6 }); // the gem by the turbine
  yield* go(c, 16);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 5); // near the turbine
  yield* until(c, () => c.has('loaded'), 0, 1200, 'Earth on the stone');
  yield* go(c, 2.3, { tol: 4 }); // touch the turbine
  yield* until(c, () => liftTop(c), 0, 900, 'the lift to reach the top');
  yield* go(c, 10, { tol: 4 }); // into the wind
  yield* until(c, () => c.bottom <= 5 * TILE, 0, 600, 'the wind to lift Air');
  yield* until(c, () => c.tx >= 11.6 && c.me.grounded === 1, IN_RIGHT, 300, 'landing upstairs');
  c.flag('air-up');
  yield* go(c, 15);
  yield* jump(c, 0); // the gem in the rafters
  yield* go(c, 13);
  yield* until(c, () => c.ent('gate').s.open >= 120, 0, 900, 'the gate to open');
  // down the draught's shaft, after Earth (it is still once the stone has left the lift)
  yield* until(c, () => c.player('earth').y > 15 * TILE, 0, 1500, 'Earth to be down');
  yield* go(c, 10, { tol: 6 });
  yield* until(c, () => c.bottom >= 19 * TILE && c.me.grounded === 1, 0, 300, 'landing');
  yield* go(c, 14);
};

// Shortcut 1: send the stone up alone. The wind blows, Air flies, but nobody up there can push it,
// and Earth has no way up.
/** @type {import('../../kit.mjs').Script} */
const earthSendsTheStoneAlone = function* (c) {
  yield* go(c, 36.6);
  yield* until(c, () => c.ent('stone').s.y > 18 * TILE + 4, IN_LEFT, 900, 'the stone to drop onto the lift');
  yield* go(c, 22);
  c.flag('loaded');
  yield* until(c, () => c.has('air-up'), 0, 1500, 'Air up');
  yield* go(c, 16); // try for home: the wall
};
// Shortcut 2: Earth rides up without the stone and holds the key in person.
/** @type {import('../../kit.mjs').Script} */
const earthRidesAloneAndHoldsTheKey = function* (c) {
  yield* go(c, 20, { noHop: true }); // into the empty notch, onto the lift
  c.flag('loaded');
  yield* until(c, () => liftTop(c), 0, 1500, 'the lift to reach the top');
  yield* until(c, () => c.has('air-up'), 0, 1200, 'Air up');
  yield* go(c, 37); // stand on the key
};
/** @type {import('../../kit.mjs').Script} */
const airFliesAndGoesHome = function* (c) {
  yield* go(c, 5);
  yield* until(c, () => c.has('loaded'), 0, 1500, 'loaded');
  yield* go(c, 2.3, { tol: 4 });
  yield* until(c, () => liftTop(c), 0, 900, 'the lift to reach the top');
  yield* go(c, 10, { tol: 4 });
  yield* until(c, () => c.bottom <= 5 * TILE, 0, 600, 'the wind to lift Air');
  yield* until(c, () => c.tx >= 11.6 && c.me.grounded === 1, IN_RIGHT, 300, 'landing upstairs');
  c.flag('air-up');
  yield* until(c, () => c.ent('gate').s.open >= 120, 0, 900, 'the gate to open');
  yield* go(c, 10, { tol: 6 });
  yield* until(c, () => c.bottom >= 19 * TILE && c.me.grounded === 1, 0, 600, 'landing');
  yield* go(c, 14);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['earth', 'air'],
      scripts: { earth, air },
      shortcuts: [
        { name: 'the stone goes up alone', scripts: { earth: earthSendsTheStoneAlone, air: airFliesAndGoesHome } },
        { name: 'Earth rides up without the stone and holds the key himself', scripts: { earth: earthRidesAloneAndHoldsTheKey, air: airFliesAndGoesHome } },
      ],
    },
  ],
  roles: {
    'earth,air': {
      earth: 'Pushes the stone onto the lift, rides up standing on it, and pushes it onto the key once Air has flown.',
      air: 'Works the turbine that sends the lift up, then rides the draught the stone on the lift switches on.',
    },
  },
};
