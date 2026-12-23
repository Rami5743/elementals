// Hearthrug: the intended solution, one script per player.
import { IN_DOWN, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait } from '../../kit.mjs';

const T = TILE;
const grounded = (c) => c.me.grounded === 1;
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

/** Hop the sludge sill under a door at column x, going east (dir 1) or west (dir -1). */
export function* hopSill(c, x, dir = 1) {
  yield* go(c, x - dir, { noHop: true });
  yield* jump(c, dir, { steerUntil: x + 0.6 * dir });
  yield* until(c, () => grounded(c), 0, 90, 'landing past the sill');
}

// ---- Fire --------------------------------------------------------------------------------
/** Into the pit and onto the lava rug: the gate opens, the pool door and the trapdoor shut. */
export function* fireOnTheRug(c) {
  yield* go(c, 26, { noHop: true });
  yield* until(c, () => grounded(c) && rugOn(c), 0, 120, 'standing on the rug');
}
/** Out of the pit onto the hall floor: the pool door opens, the gate shuts. */
export function* fireOffTheRug(c) {
  yield* go(c, 23, { noHop: true });
  yield* until(c, () => !rugOn(c), 0, 60, 'off the rug');
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* fireOnTheRug(c);                                  // Water comes through the gate
  yield* until(c, () => c.has('water_in_lock'), 0, 3000, 'Water in the airlock');
  yield* fireOffTheRug(c);                                 // Water goes on through the pool door
  yield* until(c, () => c.has('earth_in_lock'), 0, 3000, 'Earth in the airlock');
  yield* fireOnTheRug(c);                                  // Earth goes on through the gate
  yield* until(c, () => c.has('earth_in_hall'), 0, 3000, 'Earth in the hall');
  yield* fireOffTheRug(c);                                 // for good: his own way is the long one
  c.flag('fire_off');
  yield* upTheStairs(c);
  yield* until(c, () => frozen(c) && isOpen(c, 'poolgate'), 0, 3000, 'ice and the pool door');
  yield* go(c, 12, { noHop: true });
  yield* hopSill(c, 13);
  yield* go(c, 16, { noHop: true });                       // on the airlock's east plate
  c.flag('fire_in_lock');
  yield* until(c, () => isOpen(c, 'gate'), 0, 3000, 'the gate (the stone on the rug)');
  yield* hopSill(c, 17);
  c.flag('fire_home_side');
  yield* go(c, 21);
};

// ---- Water -------------------------------------------------------------------------------
/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* until(c, () => isOpen(c, 'gate'), 0, 600, 'the gate');
  yield* hopSill(c, 17, -1);
  yield* go(c, 15, { noHop: true });
  c.flag('water_in_lock');
  yield* until(c, () => isOpen(c, 'poolgate'), 0, 600, 'the pool door');
  yield* hopSill(c, 13, -1);
  yield* go(c, 12, { noHop: true });
  yield* jump(c, -1, { steerUntil: 11 });
  yield* until(c, () => grounded(c) && c.bottom === 13 * T, 0, 90, 'landing on the shelf');
  yield* go(c, 11, { noHop: true });
  yield* until(c, () => frozen(c), 0, 60, 'the pool to freeze');
  c.flag('frozen');
  yield* until(c, () => c.has('fire_in_lock'), 0, 6000, 'Fire in the airlock');
  yield* go(c, 10.5, { noHop: true });
  yield* wait(c, 2, IN_DOWN);
  yield* until(c, () => grounded(c) && c.bottom === 15 * T, IN_DOWN, 60, 'down off the shelf');
  yield* go(c, 12, { noHop: true });
  yield* hopSill(c, 13);
  yield* go(c, 14, { noHop: true });                       // on the airlock's west plate
  yield* until(c, () => c.has('fire_home_side'), 0, 3000, 'Fire through the gate');
  yield* go(c, 16, { noHop: true });
  yield* hopSill(c, 17);
  yield* go(c, 19);
};

// ---- Earth -------------------------------------------------------------------------------
/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* upTheStairs(c);
  yield* until(c, () => c.has('frozen'), 0, 3000, 'the pool to freeze');
  yield* go(c, 12, { noHop: true });
  yield* until(c, () => isOpen(c, 'poolgate'), 0, 1200, 'the pool door');
  yield* hopSill(c, 13);
  yield* go(c, 15, { noHop: true });
  c.flag('earth_in_lock');
  yield* until(c, () => isOpen(c, 'gate'), 0, 1200, 'the gate');
  yield* hopSill(c, 17);
  yield* go(c, 23, { noHop: true });
  c.flag('earth_in_hall');
  yield* until(c, () => c.has('fire_off') && isOpen(c, 'trap', 30), 0, 1500, 'the trapdoor to open');
  yield* until(c, () => c.tx >= 25.6, IN_RIGHT, 300, 'pushing the stone into the chute');
  yield* until(c, () => stoneDown(c) && rugOn(c), 0, 3000, 'the stone on the rug');
  yield* go(c, 23, { noHop: true });
};

export const scripts = { fire, water, earth };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts,
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth': {
      fire: 'Works the airlock from the lava rug (on: the gate, off: the pool door), then leaves it for good and comes home the long way.',
      water: 'Goes back through the airlock to the shelf and freezes the pool for Earth, and keeps it frozen for Fire.',
      earth: 'Comes over the ice and through the airlock, then pushes the stone down the chute once Fire and Water wait on the airlock plates.',
    },
  },
};
