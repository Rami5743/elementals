// Pecking Order: the solution for Fire + Water + Air.
//
// A one-wide lift shaft holds four blocks: ice, flames, a hatch, and a second ice. A loaded lift
// stops under any block it meets, and only the head on top of the tower ever meets one; the hatch
// is latched open by a vane on the ledge under it, which only Air turns. So the first ride goes up
// as a tower dealt from the top: Fire melts the first ice and steps off under the flames, Water
// puts them out and steps off under the hatch, Air steps off after her onto the vane and the empty
// lift runs on up. Everyone drops back down the shaft, and the second ride goes up with Fire on
// top for the last ice.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';
import { climbOnto } from '../_lib.mjs';

const BAY = 19;                       // the shaft's column, and the lift's bottom stop
const BOTTOM = 19 * TILE;             // the platform's top at the bottom stop
const TOP = 4 * TILE;                 // ...and at the top stop
const liftY = (c) => c.ent('lift').s.y;
const liftDown = (c) => liftY(c) === BOTTOM;
const liftUp = (c) => liftY(c) === TOP;
const headAt = (c, row) => Math.abs(c.me.y - row * TILE) <= 2 && c.me.vy === 0; // our head is under the block above that row

/** Wait in the hall at tile x until the lift is standing at the bottom. */
export function* awaitLift(c, x) {
  yield* go(c, x);
  yield* until(c, () => liftDown(c), 0, 3000, 'the lift at the bottom');
}

/** Stand centred over the shaft: a tower that overhangs it catches on the rock beside it. */
export function* centre(c) {
  const mid = BAY * TILE + TILE / 2;
  for (let t = 0; t < 120; t++) {
    const d = mid - c.cx;
    if (Math.abs(d) < 1.5 && c.me.grounded === 1) return;
    yield (t % 2 === 0 && Math.abs(d) >= 1.5) ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0;
  }
  throw new Error(`${c.me.element} could not centre over the shaft (at ${c.tx.toFixed(2)})`);
}

/** Board the empty lift: walk onto the platform. */
export function* board(c) {
  yield* until(c, () => c.tx >= 19.3 && c.me.grounded === 1, IN_RIGHT, 300, 'onto the lift');
  yield* centre(c);
}

/** Step off the tower into the ledge on the right, once our head is under the block in `row`. */
export function* stepOffUnder(c, row, what, deep = 21.5) {
  yield* until(c, () => headAt(c, row), 0, 1500, `the tower to stop under the ${what}`);
  yield* until(c, () => c.tx >= deep, IN_RIGHT, 120, `onto the ledge under the ${what}`);
}

/** Drop back down the shaft from a ledge once the lift has gone up past it, and climb out of the notch. */
export function* dropBack(c) {
  yield* until(c, () => liftY(c) < c.me.y, 0, 1500, 'the lift to go past');
  yield* until(c, () => c.tx < 19.6 || !c.me.grounded, IN_LEFT, 120, 'off the ledge');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'the bottom of the shaft');
  yield* jump(c, -1, { steerUntil: 17.5 });
}

/** Ride the second trip to the top, step off into the loft and walk home. */
export function* rideHome(c, exit) {
  yield* until(c, () => liftUp(c), 0, 1500, 'the lift at the top');
  if (c.me.y < 3 * TILE - 2) {
    // up on somebody's head: step off into the loft
    yield* until(c, () => c.tx >= 20.5, IN_RIGHT, 120, 'into the loft');
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'the loft floor');
  }
  yield* go(c, exit);
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // first ride: at the bottom of the tower
  yield* awaitLift(c, 17);
  yield* board(c);
  c.flag('airOn');
  yield* stepOffUnder(c, 9, 'hatch', 20.5);         // onto the vane: the hatch latches open
  c.flag('airOff');
  yield* dropBack(c);
  // second ride: in the middle
  yield* until(c, () => c.has('waterOn2'), 0, 3000, 'Water on the lift');
  yield* go(c, 18);
  yield* climbOnto(c, 'water');
  yield* centre(c);
  c.flag('airOn2');
  yield* rideHome(c, 32);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* awaitLift(c, 16);
  yield* waitFlag(c, 'airOn');
  yield* go(c, 18);
  yield* climbOnto(c, 'air');
  yield* centre(c);
  c.flag('waterOn');
  yield* stepOffUnder(c, 9, 'hatch', 22.4);         // flames out over her head, then the hatch
  yield* dropBack(c);
  yield* until(c, () => !liftDown(c), 0, 3000, 'the lift to leave');
  // second ride: at the bottom
  yield* awaitLift(c, 17);
  yield* board(c);
  c.flag('waterOn2');
  yield* rideHome(c, 34);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* awaitLift(c, 15);
  yield* waitFlag(c, 'waterOn');
  yield* go(c, 18);
  yield* climbOnto(c, 'water');
  yield* centre(c);
  yield* stepOffUnder(c, 12, 'flames');             // the first ice melted over his head
  yield* dropBack(c);
  // second ride: on top
  yield* until(c, () => c.has('airOn2'), 0, 4000, 'Air on the lift');
  yield* go(c, 18);
  yield* climbOnto(c, 'air');
  yield* centre(c);
  yield* rideHome(c, 36);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'air'],
      scripts: { fire, water, air },
    },
  ],
  roles: {
    'fire,water,air': {
      fire: 'Melts both ice blocks, so he has to be on top of the first ride and of the second.',
      water: 'Puts out the flames from the top of the tower once Fire has stepped off.',
      air: 'The only head that opens the hatch: at the bottom of the first ride, so she is on top when it gets there.',
    },
  },
};
