// Clockwork Ferry: the ferry sails while any two of its keys are on.
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_INTERACT, TILE, go, jump, until, wait, waitFlag, interact } from '../../kit.mjs';

export const HOME_X = 10 * TILE, FAR_X = 23 * TILE;
export const ferryX = (c) => c.ent('ferry').s.x;
export const docked = (c) => ferryX(c) <= HOME_X + 0.5;
export const arrived = (c) => ferryX(c) >= FAR_X - 0.5;
export const on = (c, id) => c.ent(id).s.on === 1;

// Air: wind the turbine from the moving deck, then land back on it.
export function* wind(c, from = 16.9, gem = false, land = 0.5) {
  yield* until(c, () => c.tx >= from, 0, 900, 'the deck to carry Air under the notch');
  let t = 0;
  // jump, steering to stay under the turbine column until the clock is wound
  while (!on(c, 'clock') || t < 4) {
    const goal = (gem && !c.ent('airgem').s.gone ? 16.5 : 18.5) * TILE;
    const d = goal - c.cx;
    yield (t < 30 ? IN_JUMP : 0) | (d > 4 ? IN_RIGHT : d < -4 ? IN_LEFT : 0);
    if (++t > 120) throw new Error('air missed the turbine');
  }
  // come down onto the deck: steer to the deck's middle
  for (let k = 0; k < 200; k++) {
    if (c.me.grounded === 1) return;
    const mid = ferryX(c) + land * TILE;               // back where she stood on the deck
    const d = mid - c.cx;
    yield d > 4 ? IN_RIGHT : d < -4 ? IN_LEFT : 0;
  }
  throw new Error('air did not land');
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 2);                                   // drops into the mud pit onto the home plate
  yield* until(c, () => on(c, 'homekey'), IN_LEFT, 120, 'Earth on the home key');
  c.flag('homekey');
  yield* waitFlag(c, 'fireOnKey');
  yield* jump(c, 1, { steerUntil: 3.5 });            // climb out
  yield* until(c, () => docked(c) && c.has('airForward'), 0, 2000, 'the ferry home with Air at the front');
  yield* go(c, 11);
  c.flag('earthAboard');
  yield* until(c, () => arrived(c) && c.player('air').x > 29 * TILE, 0, 1500, 'the far dock and Air off');
  yield* go(c, 28);
  yield* jump(c, 0);                                 // his gem over the dock
  yield* go(c, 31);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 13);
  yield* until(c, () => c.has('homekey') && c.player('air').x >= 10 * TILE && c.player('air').grounded === 1 && c.player('fire').x >= 10.5 * TILE, 0, 900, 'everyone aboard');
  yield* interact(c);                                // the starter
  yield* waterAcross(c);
};

/** Water from the moment the ferry sails: her gem, the flames, then her door. */
export function* waterAcross(c) {
  yield* until(c, () => arrived(c), 0, 2000, 'the far dock');
  yield* go(c, 27);
  yield* jump(c, 0);                                 // her gem over the dock
  yield* until(c, () => c.ent('flames').s.gone === 1, IN_RIGHT, 300, 'the flames to go out');
  yield* go(c, 28);                                  // let Fire by
  yield* until(c, () => c.has('fireOnKey'), 0, 600, 'Fire on the far key');
  yield* go(c, 33);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 11);
  yield* fireAcross(c);
};

/** Fire from his place on the deck: over to the far key, and home last. */
export function* fireAcross(c) {
  yield* until(c, () => arrived(c) && c.ent('flames').s.gone === 1, 0, 2000, 'the far dock and no flames');
  yield* go(c, 32);
  yield* jump(c, 0);                                 // his gem over the doors
  yield* go(c, 35);
  yield* until(c, () => on(c, 'farkey'), IN_RIGHT, 400, 'Fire on the far key');
  c.flag('fireOnKey');
  yield* until(c, () => c.player('earth').inDoor === 1 && c.player('air').inDoor === 1 && c.player('water').inDoor === 1, 0, 4000, 'the others in their doors');
  yield* jump(c, -1, { steerUntil: 34.5 });
  yield* go(c, 34);
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 10);
  yield* airFromDeck(c);
};

/** Air from her place on the deck at the home dock: both crossings. */
export function* airFromDeck(c) {
  yield* wind(c);
  // ride home: stay aboard, move to the front so Earth can board behind
  yield* until(c, () => docked(c), 0, 3000, 'the ferry home');
  yield* go(c, 13);
  c.flag('airForward');
  yield* until(c, () => c.has('earthAboard') && c.player('earth').grounded === 1, 0, 2000, 'Earth aboard');
  yield* interact(c);                                // the starter
  yield* until(c, () => ferryX(c) > HOME_X + 4, 0, 2000, 'the ferry to leave');
  yield* wind(c, 16.2, true, 3.5);                              // the gem high in the notch on the way to the turbine
  yield* until(c, () => arrived(c), 0, 1500, 'the far dock');
  yield* go(c, 32);
}

// ---------------------------------------------------------------- shortcuts that must fail
// After the ferry reaches the far dock: everyone off and home (used by the cheats below).
function* farSideHome(c, door) {
  yield* until(c, () => arrived(c), 0, 1500, 'the far dock');
  if (c.me.element === 'water') {
    yield* until(c, () => c.ent('flames').s.gone === 1, IN_RIGHT, 300, 'the flames to go out');
  } else {
    yield* until(c, () => c.ent('flames').s.gone === 1, 0, 600, 'the flames to go out');
  }
  if (c.me.element === 'fire') {
    yield* go(c, 35);
    yield* until(c, () => on(c, 'farkey'), IN_RIGHT, 400, 'Fire on the far key');
    yield* wait(c, 600);
    yield* jump(c, -1, { steerUntil: 34.5 });
  }
  yield* go(c, door);
}

// 1. All four sail together: nobody keeps the home key, so once the starter lapses only the clock is on.
const allEarth = function* (c) {
  yield* go(c, 11);
  c.flag('earthAboard');
  yield* farSideHome(c, 31);
};
const allWater = function* (c) {
  yield* go(c, 13);
  yield* until(c, () => c.has('earthAboard') && c.player('air').x >= 10 * TILE && c.player('air').grounded === 1 && c.player('fire').x >= 10.5 * TILE, 0, 900, 'everyone aboard');
  yield* interact(c);
  yield* farSideHome(c, 33);
};
const allFire = function* (c) { yield* go(c, 12); yield* farSideHome(c, 34); };
const allAir = function* (c) { yield* go(c, 10); yield* wind(c); yield* farSideHome(c, 32); };

// 2. Earth keeps the home key but nobody winds the clock: the starter lapses before the far dock.
const noClockAir = function* (c) { yield* go(c, 10); yield* farSideHome(c, 32); };

// 3. Air gets off at the far dock after crossing 1, so Earth crosses on the starter and Fire's key alone.
const offAir = function* (c) {
  yield* go(c, 10);
  yield* wind(c);
  yield* until(c, () => arrived(c) && c.has('fireOnKey'), 0, 1500, 'Fire on his key');
  yield* go(c, 32);
};
const offEarth = function* (c) {
  yield* go(c, 2);
  yield* until(c, () => on(c, 'homekey'), IN_LEFT, 120, 'Earth on the home key');
  c.flag('homekey');
  yield* waitFlag(c, 'fireOnKey');
  yield* jump(c, 1, { steerUntil: 3.5 });
  yield* until(c, () => docked(c), 0, 2000, 'the ferry home');
  yield* go(c, 13);
  yield* interact(c);                                // the starter, with Fire on the far key
  yield* until(c, () => arrived(c), 0, 1500, 'the far dock');
  yield* go(c, 31);
};

// 4. Air stays on the home bank and glides off its lip into the starter to keep it running.
const glideAir = function* (c) {
  yield* until(c, () => ferryX(c) > HOME_X + 2 * TILE, 0, 900, 'the ferry to leave');
  for (let k = 0; k < 3; k++) {
    yield* go(c, 8);
    yield* until(c, () => c.me.y > 13 * TILE, IN_RIGHT | IN_JUMP | (k % 2 ? 0 : IN_INTERACT), 120, 'the glide');
    yield* until(c, () => c.me.grounded === 1, IN_INTERACT, 300, 'landing');
    if (arrived(c)) break;
  }
  yield* go(c, 30);
};
const glideWater = function* (c) {
  yield* go(c, 13);
  yield* until(c, () => c.has('homekey') && c.player('fire').x >= 10.5 * TILE, 0, 900, 'Fire aboard');
  yield* interact(c);
  yield* until(c, () => arrived(c), 0, 1500, 'the far dock');
  yield* until(c, () => c.ent('flames').s.gone === 1, IN_RIGHT, 300, 'the flames to go out');
  yield* go(c, 33);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [
      { name: 'All four sail and nobody keeps the home key', scripts: { fire: allFire, water: allWater, earth: allEarth, air: allAir } },
      { name: 'Earth keeps the home key but nobody winds the clock', scripts: { fire, water, earth, air: noClockAir } },
      { name: 'Air stays at the far dock; Fire\'s key and the starter bring Earth', scripts: { fire, water, earth: offEarth, air: offAir } },
      { name: 'Air glides off the home bank into the starter instead of riding', scripts: { fire, water: glideWater, earth, air: glideAir } },
    ],
  }],
  roles: {
    'fire,water,earth,air': {
      earth: 'Keeps the home key so the first crossing can sail, and is fetched last.',
      air: 'Winds the clock over the middle from the deck on every crossing, and rides home to do it again.',
      fire: 'Keeps the far key so the ferry can fetch Earth.',
      water: 'Puts out the flames between the far dock and Fire\'s key.',
    },
  },
};
export { fire, water, earth, air };
