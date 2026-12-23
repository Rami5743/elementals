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
  yield* go(c, 28, { noHop: true });                       // the gem on the lava past the rug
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
  yield* go(c, 6, { noHop: true });                        // wade out for the gem over the pool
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
  yield* go(c, 2, { noHop: true });
  yield* jump(c, 0);                                        // the gem over the stair head
  yield* until(c, () => grounded(c), 0, 90, 'landing back on the stair head');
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
  yield* go(c, 24, { noHop: true });                       // onto the stone's old plate: the third key
  yield* until(c, () => stoneDown(c) && rugOn(c), 0, 3000, 'the stone on the rug');
  yield* go(c, 23, { noHop: true });
};

// ---- Shortcuts that must fail ------------------------------------------------------------
/** Fire comes the long way and simply tries the gate, held or not. */
const fireTriesTheGate = function* (c) {
  yield* fireOnTheRug(c);
  yield* until(c, () => c.has('water_in_lock'), 0, 3000, 'Water in the airlock');
  yield* fireOffTheRug(c);
  yield* until(c, () => c.has('earth_in_lock'), 0, 3000, 'Earth in the airlock');
  yield* fireOnTheRug(c);
  yield* until(c, () => c.has('earth_holds_gate'), 0, 3000, 'Earth under the gate');
  yield* fireOffTheRug(c);
  c.flag('fire_off');
  yield* upTheStairs(c);
  yield* until(c, () => frozen(c) && isOpen(c, 'poolgate'), 0, 3000, 'ice and the pool door');
  yield* go(c, 12, { noHop: true });
  yield* hopSill(c, 13);
  yield* go(c, 16, { noHop: true });
  c.flag('fire_in_lock');
  yield* wait(c, 60);
  yield* hopSill(c, 17);                                   // under the gate Earth is holding
  c.flag('fire_home_side');
  yield* go(c, 21);
};

/** Earth comes through as usual, then stands at the gate's sill as Fire lets go of the rug. */
const earthHoldsTheGate = function* (c) {
  yield* upTheStairs(c);
  yield* until(c, () => c.has('frozen'), 0, 3000, 'the pool to freeze');
  yield* go(c, 12, { noHop: true });
  yield* until(c, () => isOpen(c, 'poolgate'), 0, 1200, 'the pool door');
  yield* hopSill(c, 13);
  yield* go(c, 15, { noHop: true });
  c.flag('earth_in_lock');
  yield* until(c, () => isOpen(c, 'gate'), 0, 1200, 'the gate');
  yield* hopSill(c, 17);
  yield* go(c, 18, { noHop: true });
  while (c.me.x > 574) yield IN_LEFT;                      // overhang the sludge as far as is safe
  c.flag('earth_holds_gate');
  yield* until(c, () => c.has('fire_home_side'), 0, 4000, 'Fire past him');
  yield* go(c, 23, { noHop: true });
};

/** Earth drops the stone into the chute early, then goes back to be one of the two airlock keys. */
const earthPreloadsTheStone = function* (c) {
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
  yield* until(c, () => c.tx >= 25.6, IN_RIGHT, 300, 'pushing the stone into the chute');
  yield* go(c, 18, { noHop: true });
  yield* hopSill(c, 17, -1);                               // back into the airlock while the rug is held
  yield* go(c, 16, { noHop: true });
  c.flag('earth_in_hall');                                 // (a lie: it tells Fire to let go of the rug)
};
/** Fire, with Earth on the east plate: he takes the west one. */
const fireWithEarthInTheLock = function* (c) {
  yield* fireOnTheRug(c);
  yield* until(c, () => c.has('water_in_lock'), 0, 3000, 'Water in the airlock');
  yield* fireOffTheRug(c);
  yield* until(c, () => c.has('earth_in_lock'), 0, 3000, 'Earth in the airlock');
  yield* fireOnTheRug(c);
  yield* until(c, () => c.has('earth_in_hall'), 0, 3000, 'Earth back in the airlock');
  yield* fireOffTheRug(c);
  yield* upTheStairs(c);
  yield* until(c, () => frozen(c) && isOpen(c, 'poolgate'), 0, 3000, 'ice and the pool door');
  yield* go(c, 12, { noHop: true });
  yield* hopSill(c, 13);
  yield* go(c, 14, { noHop: true });
  c.flag('fire_in_lock');
  yield* until(c, () => isOpen(c, 'gate'), 0, 3000, 'the gate (the stone on the rug)');
  yield* go(c, 16);
  yield* hopSill(c, 17);
  yield* go(c, 21);
};
/** Water stays on her shelf: two keys are already in the airlock. */
const waterStaysOnTheShelf = function* (c) {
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
  c.flag('frozen');
};

/** Earth walks over the pool without waiting for the ice. */
const earthWadesThePool = function* (c) {
  yield* upTheStairs(c);
  yield* go(c, 3, { noHop: true });
  yield* jump(c, 1, { steerUntil: 12 });                   // as far a hop as the low roof allows
  yield* go(c, 12, { noHop: true });
  yield* go(c, 23);
};
const nobody = function* (c) { yield* wait(c, 10); };

export const scripts = { fire, water, earth };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts,
      shortcuts: [
        { name: 'Earth holds the gate on his head so nobody needs the stone', scripts: { fire: fireTriesTheGate, water, earth: earthHoldsTheGate } },
        { name: 'Earth preloads the stone and stands in the airlock himself', scripts: { fire: fireWithEarthInTheLock, water: waterStaysOnTheShelf, earth: earthPreloadsTheStone } },
        { name: 'Earth crosses the pool without the ice', scripts: { fire: nobody, water: nobody, earth: earthWadesThePool } },
      ],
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
