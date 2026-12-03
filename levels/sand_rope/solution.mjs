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
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE, 0, 120, 'the drop');
  yield* go(c, 27, { max: 600 });
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 19);
  yield* until(c, () => gateOpen(c), 0, 2000, 'the gate');
  // Her gem is in the return corridor: up the step at the end of the far hall and back.
  yield* go(c, 36);
  yield* jump(c, 1, { steerUntil: 37.5 });
  yield* go(c, 38);
  yield* jump(c, -1, { steerUntil: 35.5 });
  yield* until(c, () => c.bottom <= 8 * TILE && c.me.grounded === 1, 0, 120, 'the corridor');
  yield* go(c, 30);
  yield* go(c, 37.5);
  yield* until(c, () => c.bottom >= 10 * TILE && c.me.grounded === 1, 0, 120, 'back on the step');
  yield* go(c, 36);
  c.flag('held_b');
  yield* until(c, () => c.player('earth').x / TILE > 34.6, 0, 3000, 'Earth past the bar');
  yield* go(c, 32);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 15);
  yield* go(c, 18);
  yield* until(c, () => gateOpen(c) && c.player('water').x / TILE > 21.5, 0, 2000, 'the gate');
  yield* go(c, 24);
  c.flag('held_a');
  yield* until(c, () => c.player('earth').x / TILE > 34.6, 0, 3000, 'Earth past the bar');
  yield* go(c, 30);
};

// --- shortcuts that must fail ---------------------------------------------------------------

// A shallow bank: Earth rides the pan only as deep as he can still jump out of, then runs for
// the gate himself. The gate opens only past 3.16 tiles of depth, deeper than Earth can jump.
/** @type {import('../../kit.mjs').Script} */
const earthShallowBank = function* (c) {
  yield* go(c, 2.5);
  yield* until(c, () => c.bottom >= 12 * TILE + 60, 0, 1200, 'the pan to sink two tiles');
  yield* jump(c, 1, { steerUntil: 5 });
  yield* go(c, 25, { max: 900 });
  yield* go(c, 27, { max: 900 });
};

// Fire and Water wait at the gate for the shallow banker.
/** @type {import('../../kit.mjs').Script} */
const waitAtGate = function* (c) {
  yield* go(c, c.me.element === 'fire' ? 17 : 19);
  yield* until(c, () => gateOpen(c), 0, 3000, 'the gate');
  yield* go(c, c.me.element === 'fire' ? 30 : 32);
};

// After a full bank, Earth tries to climb out of the bottom by the flue instead of the tunnel.
/** @type {import('../../kit.mjs').Script} */
const earthClimbsTheFlue = function* (c) {
  yield* go(c, 2.5);
  yield* until(c, () => c.has('held_a') && c.has('held_b') && boxTop(c) < 1.2, 0, 3000, 'a full glass');
  yield* go(c, 1, { max: 300 });
  for (let i = 0; i < 6; i++) {
    yield* jump(c, 0);
    yield* wait(c, 5);
  }
  yield* until(c, () => c.bottom <= 12 * TILE, IN_JUMP, 600, 'out of the flue');
  yield* go(c, 25, { max: 900 });
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [
        { name: 'Earth banks a shallow glass and runs for the gate', scripts: { fire: waitAtGate, water: waitAtGate, earth: earthShallowBank } },
        { name: 'Earth climbs the escape flue after a full bank', scripts: { fire, water, earth: earthClimbsTheFlue } },
      ],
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
