import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE } from '../../kit.mjs';
import { go, until, wait, waitFlag } from '../../kit.mjs';
import { climbAboard, hop } from '../_lib.mjs';

const HALL = 13 * TILE;   // feet on the hall floor, the bridge and the east bank
const LEDGE = 3 * TILE;   // feet on the launch ledge

/** The lift is at its top stop. */
const liftUp = (c) => c.ent('lift').s.y <= LEDGE + 0.5;

/** Air, carrying whoever is on her head: off the end of the ledge and glide east until landing. */
export function* glideEast(c, stopAt = 40) {
  yield* until(c, () => !c.me.grounded, IN_RIGHT, 300, 'off the ledge');
  yield* until(c, () => c.me.grounded === 1 || c.tx >= stopAt, IN_RIGHT | IN_JUMP, 600, 'the glide to land');
}

/** Earth, beside Air under the ledge's low roof: straight up, then across onto her head. */
export function* boardUnderTheRoof(c) {
  const air = () => c.player('air');
  yield* until(c, () => c.me.x <= air().x + 21, IN_LEFT, 300, 'beside Air');
  for (let t = 0; t < 120; t++) {
    const a = air();
    const above = c.bottom <= a.y;
    const d = a.x + 10 - c.cx;
    yield (t < 20 ? IN_JUMP : 0) | (Math.abs(d) > 1 || !above ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0);
    if (t > 4 && c.me.grounded === 1) break;
  }
  if (c.bottom !== air().y) throw new Error(`earth is not on air under the roof (bottom=${c.bottom}, air top=${air().y})`);
}

/** A runner: from the near span, east through the shadow onto the far bank. */
export function* runTheShadow(c, home) {
  yield* go(c, 22.5, { tol: 6 });
  yield* until(c, () => c.ent('span2').s.open === 0, 0, 3000, 'the shadow to reach the first span');
  yield* until(c, () => c.tx >= 29.5 && c.me.grounded === 1, IN_RIGHT, 300, 'over the shadow onto the far bank');
  c.flag(c.me.element + 'Across');
  yield* go(c, home);
}

/** Square on the lift at the foot of the shaft, pressed against its west wall. */
export function* ontoTheLift(c) {
  yield* until(c, () => c.me.x <= 2 * TILE + 0.5 && c.me.grounded === 1, IN_LEFT, 300, 'onto the lift');
}

/** Over the return lift's shaft at x=15 (open while that lift is down in the pit). */
export function* hopTheShaft(c) {
  let held = 0;
  for (let t = 0; t < 150; t++) {
    if (c.tx > 16.2 && c.me.grounded === 1) return;
    if (held === 0 && c.tx > 14.3 && c.me.grounded) held = 14;
    yield IN_RIGHT | (held > 0 ? IN_JUMP : 0);
    if (held > 0) held--;
  }
  throw new Error(`${c.me.element} could not get over the shaft (at ${c.tx.toFixed(2)})`);
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* ontoTheLift(c);                                         // up alone: the stone fills the doorway
  c.flag('trip1');
  yield* until(c, () => liftUp(c), 0, 1200, 'the lift to the ledge');
  yield* until(c, () => c.ent('stone').s.y > 3 * TILE || c.tx > 11.62, IN_RIGHT, 600, 'the stone over the edge');
  c.flag('earthUp');
  yield* until(c, () => c.ent('keep').s.on === 1, 0, 200, 'the stone onto the keeper plate');
  c.flag('stoneKept');
  yield* until(c, () => c.bottom < LEDGE - 10, IN_JUMP, 30, 'a hop for his gem');
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'back on the ledge');
  yield* go(c, 6);
  yield* waitFlag(c, 'onLedge');
  yield* boardUnderTheRoof(c);
  c.flag('earthBack');
  yield* waitFlag(c, 'landed');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === HALL, IN_JUMP | IN_RIGHT, 120, 'off Air’s head');
  c.flag('earthDown');
  yield* go(c, 34);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* waitFlag(c, 'earthUp');
  yield* until(c, () => c.ent('lift').s.y >= 13 * TILE - 0.5, 0, 1200, 'the lift back down');
  yield* ontoTheLift(c);
  c.flag('trip2');
  yield* until(c, () => liftUp(c), 0, 1200, 'the lift to the ledge');
  yield* go(c, 4.2);
  c.flag('onLedge');
  yield* waitFlag(c, 'earthBack');
  yield* waitFlag(c, 'ready');
  yield* until(c, () => !c.me.grounded, IN_RIGHT, 300, 'off the ledge');
  yield* until(c, () => c.tx >= 27.6, IN_RIGHT | IN_JUMP, 600, 'the glide to the far side of the pit');
  if (!(c.has('fireAcross') && c.has('waterAcross'))) throw new Error('air: the runners are not across before the dive');
  // both runners are on the far bank: now she may dive for her gem (Earth's weight leaves the plates)
  yield* until(c, () => c.bottom >= 11.35 * TILE, IN_RIGHT, 60, 'the dive');
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT | IN_JUMP, 300, 'the glide to land');
  c.flag('landed');
  yield* waitFlag(c, 'earthDown');
  yield* go(c, 32);
};

/** Fire or Water: a hand on the lift for both trips, then a runner in the shadow. */
function* hand(c, plate, home, last) {
  const aside = plate === 8 ? 7 : 11;
  yield* waitFlag(c, 'trip1');
  yield* go(c, plate);                                           // Earth goes up
  yield* waitFlag(c, 'earthUp');
  yield* go(c, aside);                                           // let go: the lift comes back down
  yield* waitFlag(c, 'trip2');
  yield* go(c, plate);                                           // Air goes up
  yield* waitFlag(c, 'onLedge');
  if (last) yield* hop(c);                                       // free to let go now: his gem over the plate
  yield* waitFlag(c, 'stoneKept');
  if (last) yield* waitFlag(c, 'waterGone');
  yield* go(c, 14);
  yield* hopTheShaft(c);
  if (!last) {
    yield* go(c, 19);
    yield* hop(c);                                               // her gem over the near span
    yield* go(c, 23);
    c.flag('waterGone');
    yield* until(c, () => c.player('fire').x / TILE > 20, 0, 600, 'fire behind her');
    c.flag('ready');
  }
  yield* runTheShadow(c, home);
}

const fire = (c) => hand(c, 8, 36, true);
const water = (c) => hand(c, 10, 38, false);

// ---- Shortcuts that must fail ----------------------------------------------------------------

/** Earth: up alone, the stone over the edge, then stays on the ledge (a shortcut helper). */
function* earthClearsTheDoorway(c) {
  yield* ontoTheLift(c);
  c.flag('trip1');
  yield* until(c, () => liftUp(c), 0, 1200, 'the lift to the ledge');
  yield* until(c, () => c.ent('stone').s.y > 3 * TILE || c.tx > 11.62, IN_RIGHT, 600, 'the stone over the edge');
  c.flag('earthUp');
  yield* until(c, () => c.ent('keep').s.on === 1, 0, 200, 'the stone onto the keeper plate');
  c.flag('stoneKept');
}

/** Earth clears the doorway and steps down off the end of the ledge, out of Air's way. */
function* earthStepsDown(c) {
  yield* earthClearsTheDoorway(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 12 * TILE, IN_RIGHT, 300, 'down off the ledge');
  yield* go(c, 14);
}

/** A runner who sets off the moment Air leaves the ledge, whatever she is carrying. */
function* runOnLaunch(c, plate) {
  yield* waitFlag(c, 'trip1');
  yield* go(c, plate);
  yield* waitFlag(c, 'earthUp');
  yield* go(c, plate === 8 ? 7 : 11);
  yield* waitFlag(c, 'trip2');
  yield* go(c, plate);
  yield* waitFlag(c, 'onLedge');
  yield* waitFlag(c, 'stoneKept');
  yield* go(c, 14);
  yield* hopTheShaft(c);
  yield* go(c, plate === 8 ? 20 : 22);
  yield* until(c, () => c.player('air').x / TILE > 12.5, 0, 3000, 'Air to take off');
  yield* until(c, () => c.tx >= 29.5 && c.me.grounded === 1, IN_RIGHT, 300, 'over the pit onto the far bank');
  yield* go(c, plate === 8 ? 36 : 38);
}

/** Air: up on the second trip and off the ledge alone: nothing heavy in the sky. */
function* airFliesAlone(c) {
  yield* waitFlag(c, 'earthUp');
  yield* until(c, () => c.ent('lift').s.y >= 13 * TILE - 0.5, 0, 1200, 'the lift back down');
  yield* ontoTheLift(c);
  c.flag('trip2');
  yield* until(c, () => liftUp(c), 0, 1200, 'the lift to the ledge');
  yield* go(c, 4.2);
  c.flag('onLedge');
  yield* waitFlag(c, 'stoneKept');
  yield* glideEast(c);
  yield* go(c, 32);
}

/** Earth: the stone onto the keeper, down off the ledge, onto Fire's head at the end of the
 *  near span, and off it at the top of Fire's jump, up into the plates over the pit. */
function* earthThrownIntoTheSky(c) {
  yield* earthClearsTheDoorway(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === HALL, IN_RIGHT, 300, 'down off the ledge');
  yield* go(c, 14);
  yield* hopTheShaft(c);
  yield* go(c, 20);
  yield* waitFlag(c, 'fireUnder');
  yield* climbAboard(c, 'fire');
  c.flag('earthOnFire');
  yield* waitFlag(c, 'fireJumps');
  yield* wait(c, 14);                                            // near the top of Fire's jump
  yield* until(c, () => c.me.grounded === 1, IN_JUMP, 200, 'the throw');
}
function* fireThrowsEarth(c) {
  yield* waitFlag(c, 'trip1');
  yield* go(c, 8);
  yield* waitFlag(c, 'stoneKept');
  yield* go(c, 14);
  yield* hopTheShaft(c);
  yield* go(c, 21.5);
  c.flag('fireUnder');
  yield* waitFlag(c, 'earthOnFire');
  c.flag('fireJumps');
  yield* wait(c, 1, IN_JUMP);
  yield* until(c, () => c.me.grounded === 1, IN_JUMP, 200, 'the jump');
  yield* until(c, () => c.tx >= 29.5 && c.me.grounded === 1, IN_RIGHT, 300, 'over the pit');
  yield* go(c, 36);
}
function* waterRunsUnderTheThrow(c) {
  yield* waitFlag(c, 'trip1');
  yield* go(c, 10);
  yield* waitFlag(c, 'stoneKept');
  yield* go(c, 14);
  yield* hopTheShaft(c);
  yield* go(c, 18);
  yield* waitFlag(c, 'fireJumps');
  yield* until(c, () => c.tx >= 29.5 && c.me.grounded === 1, IN_RIGHT, 300, 'over the pit');
  yield* go(c, 38);
}

/** Air, standing on a partner's head under the keeper's grating: up through it, so the stone
 *  comes onto her head, and off its side, wearing it. (From the floor nobody reaches it.) */
export function* airTakesTheStone(c, step) {
  yield* waitFlag(c, step + 'Under');                           // the step waits one column east of the grating
  yield* go(c, 14.5);
  yield* climbAboard(c, step);
  c.flag('airOn' + step);
  yield* waitFlag(c, step + 'Carried');                         // ...and carries her in under it
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 9 * TILE, IN_JUMP, 120, 'up through the keeper’s grating');
  if (c.ent('keep').s.on === 1) throw new Error('air did not lift the stone off the grating');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === HALL, IN_LEFT, 200, 'down off the grating, wearing it');
}

/** Earth, after the stone has gone: off the end of the ledge, down onto the empty keeper's grating. */
export function* earthStepsOntoTheGrating(c) {
  yield* until(c, () => !c.me.grounded, IN_RIGHT, 200, 'off the end of the ledge');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'the drop');
  if (c.bottom !== 9 * TILE) throw new Error(`earth missed the keeper’s grating (bottom ${c.bottom})`);
  if (c.ent('keep').s.on !== 1) throw new Error('earth is not on the keeper plate');
}

/** The wrong plan: Air takes the stone off the keeper's grating (from Fire's head) and flies it;
 *  Earth steps off the ledge onto the grating and keeps the near span instead. */
function* earthKeepsTheNearSpan(c) {
  yield* earthClearsTheDoorway(c);
  yield* waitFlag(c, 'airHasTheStone');
  yield* earthStepsOntoTheGrating(c);
  c.flag('earthKeeps');
  yield* until(c, () => c.has('fireAcross') && c.has('waterAcross'), 0, 3000, 'the runners across');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === HALL, IN_RIGHT, 200, 'down off his post');
  yield* go(c, 14);
  yield* hopTheShaft(c);
  yield* until(c, () => c.tx >= 29.5 && c.me.grounded === 1, IN_RIGHT, 400, 'over the pit');
  yield* go(c, 34);
}
function* airFliesTheStone(c) {
  yield* waitFlag(c, 'stoneKept');
  yield* airTakesTheStone(c, 'fire');
  c.flag('airHasTheStone');
  yield* waitFlag(c, 'earthKeeps');
  yield* until(c, () => c.ent('lift').s.y >= 13 * TILE - 0.5, 0, 1200, 'the lift back down');
  yield* go(c, 2.6);
  yield* ontoTheLift(c);
  c.flag('trip2');
  yield* until(c, () => liftUp(c), 0, 1200, 'the lift to the ledge');
  yield* go(c, 4.2);
  c.flag('onLedge');
  yield* waitFlag(c, 'runnersReady');
  yield* glideEast(c);
  yield* go(c, 32);
}
function* handThenRunner(c, plate) {
  yield* waitFlag(c, 'trip1');
  yield* go(c, plate);
  yield* waitFlag(c, 'earthUp');
  yield* go(c, plate === 8 ? 7 : 11);
  if (plate === 8) {                                             // Fire is Air's step up to the grating
    yield* waitFlag(c, 'stoneKept');
    yield* go(c, 13);
    c.flag('fireUnder');
    yield* waitFlag(c, 'airOnfire');
    yield* go(c, 12);
    c.flag('fireCarried');
    yield* waitFlag(c, 'airHasTheStone');
  }
  yield* waitFlag(c, 'trip2');
  yield* go(c, plate);
  yield* waitFlag(c, 'onLedge');
  yield* until(c, () => c.ent('keep').s.on === 1, 0, 1200, 'the near span');
  yield* go(c, 14);
  yield* hopTheShaft(c);
  yield* go(c, plate === 8 ? 21 : 23);
  c.flag(plate === 8 ? 'fireReady' : 'waterReady');
  if (plate === 10) { yield* waitFlag(c, 'fireReady'); c.flag('runnersReady'); }
  yield* runTheShadow(c, plate === 8 ? 36 : 38);
}

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [
      { name: 'Air flies alone and the runners go', scripts: { earth: earthStepsDown, air: airFliesAlone, fire: (c) => runOnLaunch(c, 8), water: (c) => runOnLaunch(c, 10) } },
      { name: 'Earth is thrown up into the sky plates from Fire’s head', scripts: { earth: earthThrownIntoTheSky, fire: fireThrowsEarth, water: waterRunsUnderTheThrow, air: (c) => wait(c, 6000) } },
      { name: 'The stone flies and Earth keeps the near span', scripts: { earth: earthKeepsTheNearSpan, air: airFliesTheStone, fire: (c) => handThenRunner(c, 8), water: (c) => handThenRunner(c, 10) } },
    ],
  }],
  roles: {
    'fire,water,earth,air': {
      fire: 'One of the lift’s two hands, for both trips; then a runner in the wake of the flight.',
      water: 'The lift’s other hand, for both trips; then a runner in the wake of the flight.',
      earth: 'Rides up alone to push the stone off the ledge onto the keeper’s grating, then rides Air as the weight in the sky.',
      air: 'The only flier: carries Earth over the pit so that his weight holds the bridge up under her.',
    },
  },
};
