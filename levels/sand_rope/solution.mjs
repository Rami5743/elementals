// Sand Rope: Earth banks a full glass on the rope, Fire and Water cross the gate and hold the two
// far keys, and Earth spends the glass running the tunnel from the bottom of the pit.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, wait } from '../../kit.mjs';

const boxTop = (c) => c.ent('sand').s.y / TILE;
const gateOpen = (c) => c.ent('gate').s.open >= 96;

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 2.5);
  // Ride the pan to the bottom: the glass is full when the crate stops rising.
  yield* until(c, () => c.has('held_a') && c.has('held_b') && boxTop(c) < 1.2, 0, 3000, 'a full glass and both keys held');
  yield* go(c, 35, { max: 900 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE, 0, 120, 'the drop');
  yield* go(c, 27, { max: 600 });
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 19);
  yield* until(c, () => gateOpen(c), 0, 2000, 'the gate');
  yield* go(c, 37);
  c.flag('held_b');
  yield* until(c, () => c.player('earth').x / TILE > 10.5, 0, 3000, 'Earth past the bar');
  yield* go(c, 32);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 15);
  yield* go(c, 18);
  yield* until(c, () => gateOpen(c) && c.player('water').x / TILE > 21.5, 0, 2000, 'the gate');
  yield* go(c, 24);
  c.flag('held_a');
  yield* until(c, () => c.player('earth').x / TILE > 10.5, 0, 3000, 'Earth past the bar');
  yield* go(c, 30);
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
      earth: 'Banks a full glass on the rope, then runs the tunnel from the bottom of the pit before the sand runs out.',
      fire: 'Crosses while the glass fills and holds the near key of the tunnel bar.',
      water: 'Crosses first and holds the far key of the tunnel bar.',
    },
  },
};
