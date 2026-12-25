// Clockwork Ferry: the ferry sails while any two of its keys are on.
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_INTERACT, TILE, go, jump, until, wait, waitFlag, interact } from '../../kit.mjs';

const HOME_X = 10 * TILE, FAR_X = 23 * TILE;
const ferryX = (c) => c.ent('ferry').s.x;
const docked = (c) => ferryX(c) <= HOME_X + 0.5;
const arrived = (c) => ferryX(c) >= FAR_X - 0.5;
const on = (c, id) => c.ent(id).s.on === 1;

// Air: wind the turbine from the moving deck, then land back on it.
function* wind(c, from = 16.9, gem = false) {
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
    const mid = ferryX(c) + 3.5 * TILE;              // the front tile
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
  yield* until(c, () => arrived(c), 0, 2000, 'the far dock');
  yield* go(c, 27);
  yield* jump(c, 0);                                 // her gem over the dock
  yield* until(c, () => c.ent('flames').s.gone === 1, IN_RIGHT, 300, 'the flames to go out');
  yield* go(c, 28);                                  // let Fire by
  yield* until(c, () => c.has('fireOnKey'), 0, 600, 'Fire on the far key');
  yield* go(c, 33);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 11);
  yield* until(c, () => arrived(c) && c.ent('flames').s.gone === 1, 0, 2000, 'the far dock and no flames');
  yield* go(c, 32);
  yield* jump(c, 0);                                 // his gem over the doors
  yield* go(c, 35);
  yield* until(c, () => on(c, 'farkey'), IN_RIGHT, 400, 'Fire on the far key');
  c.flag('fireOnKey');
  yield* until(c, () => c.player('earth').inDoor === 1 && c.player('air').inDoor === 1 && c.player('water').inDoor === 1, 0, 4000, 'the others in their doors');
  yield* jump(c, -1, { steerUntil: 34.5 });
  yield* go(c, 34);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 10);
  yield* wind(c);
  // ride home: stay aboard, move to the front so Earth can board behind
  yield* until(c, () => docked(c), 0, 3000, 'the ferry home');
  yield* go(c, 13);
  c.flag('airForward');
  yield* until(c, () => c.has('earthAboard') && c.player('earth').grounded === 1, 0, 2000, 'Earth aboard');
  yield* interact(c);                                // the starter
  yield* until(c, () => ferryX(c) > HOME_X + 4, 0, 2000, 'the ferry to leave');
  yield* wind(c, 16.2, true);                              // the gem high in the notch on the way to the turbine
  yield* until(c, () => arrived(c), 0, 1500, 'the far dock');
  yield* go(c, 32);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'water', 'earth', 'air'], scripts: { fire, water, earth, air } }],
  roles: {
    'fire,water,earth,air': {
      earth: 'Keeps the home key so the first crossing can sail, and is fetched last.',
      air: 'Winds the clock over the middle from the deck on every crossing, and rides home to do it again.',
      fire: 'Keeps the far key so the ferry can fetch Earth.',
      water: 'Puts out the flames between the far dock and Fire\'s key.',
    },
  },
};
