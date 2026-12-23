// Hearthrug: the intended solution, one script per player.
import { IN_DOWN, IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, wait } from '../../kit.mjs';

const T = TILE;
const grounded = (c) => c.me.grounded === 1;
const P = (c, el) => c.player(el);
const ptx = (c, el) => (P(c, el).x + (el === 'earth' ? 13 : 11)) / T;
const isOpen = (c, id, px = 90) => c.ent(id).s.open >= px;
const rugOn = (c) => c.ent('rug').s.on === 1;
const stoneDown = (c) => c.ent('stone').s.y >= 18 * T - 40;     // floating on the rug
const frozen = (c) => c.ent('pool').s.on === 1;

/** Up the two one-way steps at the west end of the hall to the stair head (floor row 15). */
export function* upTheStairs(c) {
  yield* go(c, 2, { noHop: true });
  yield* jump(c, 0);
  yield* until(c, () => grounded(c) && c.bottom === 17 * T, 0, 90, 'landing on the low step');
  yield* jump(c, 0);
  yield* until(c, () => grounded(c) && c.bottom === 15 * T, 0, 90, 'landing on the stair head');
}

/** Hop the sludge sill under a door at column x, going east. */
function* hopSillEast(c, x) {
  yield* go(c, x - 1, { noHop: true });
  yield* jump(c, 1, { steerUntil: x + 0.6 });
  yield* until(c, () => grounded(c), 0, 90, 'landing past the sill');
}

// ---- Fire --------------------------------------------------------------------------------
/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 26, { noHop: true });                       // onto the lava rug: the gate opens
  c.flag('rug');
  yield* until(c, () => c.has('earth_ready'), 0, 4000, 'Earth at the stone');
  yield* go(c, 23, { noHop: true });                       // give the key up: the trapdoor opens
  c.flag('fire_off');
  yield* until(c, () => stoneDown(c) && rugOn(c), 0, 1200, 'the stone on the rug');
  yield* upTheStairs(c);
  yield* until(c, () => frozen(c) && isOpen(c, 'poolgate'), 0, 3000, 'ice and the pool door');
  yield* go(c, 12, { noHop: true });
  yield* hopSillEast(c, 13);
  c.flag('fire_past_door');
  yield* hopSillEast(c, 17);
  yield* go(c, 21);
};

// ---- Water -------------------------------------------------------------------------------
/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* upTheStairs(c);
  c.flag('water_up');
  yield* go(c, 10, { noHop: true });                       // wade the pool, under the shelf
  yield* jump(c, 1, { steerUntil: 11 });
  yield* until(c, () => grounded(c) && c.bottom === 13 * T, 0, 90, 'landing on the shelf');
  yield* go(c, 11, { noHop: true });
  yield* until(c, () => frozen(c), 0, 60, 'the pool to freeze');
  c.flag('frozen');
  yield* until(c, () => c.has('fire_past_door'), 0, 6000, 'Fire past the pool door');
  yield* go(c, 10.5, { noHop: true });
  yield* wait(c, 2, IN_DOWN);
  yield* until(c, () => grounded(c) && c.bottom === 15 * T, IN_DOWN, 60, 'down off the shelf');
  yield* go(c, 12, { noHop: true });
  yield* hopSillEast(c, 13);
  c.flag('water_past_door');
  yield* hopSillEast(c, 17);
  yield* go(c, 19);
};

// ---- Earth -------------------------------------------------------------------------------
/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* until(c, () => c.has('water_up'), 0, 1200, 'Water up the stairs');
  yield* upTheStairs(c);
  yield* until(c, () => c.has('frozen'), 0, 1200, 'the pool to freeze');
  yield* go(c, 12, { noHop: true });
  yield* until(c, () => isOpen(c, 'gate'), 0, 1200, 'the gate');
  yield* hopSillEast(c, 13);
  yield* hopSillEast(c, 17);
  yield* go(c, 24, { noHop: true });
  c.flag('earth_ready');
  yield* until(c, () => c.has('fire_off') && isOpen(c, 'trap', 30), 0, 1200, 'the trapdoor to open');
  yield* until(c, () => c.tx >= 25.6, IN_RIGHT, 300, 'pushing the stone into the chute');
  yield* until(c, () => stoneDown(c) && rugOn(c), 0, 300, 'the stone on the rug');
  yield* go(c, 25, { noHop: true });                       // onto the stone's plate
  yield* until(c, () => c.has('water_past_door') && c.has('fire_past_door'), 0, 6000, 'both past the pool door');
  yield* go(c, 23, { noHop: true });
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
      fire: 'Keeps the gate on the lava rug, then gives the key up so the stone can fall onto it.',
      water: 'Freezes the pool from the shelf for Earth, and again for Fire.',
      earth: 'Pushes the stone down the chute, then stands on its plate to keep the pool door open.',
    },
  },
};
