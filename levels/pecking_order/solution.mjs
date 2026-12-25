// Pecking Order: the solution for Fire + Water + Air.
//
// A one-wide loop lift runs up a shaft shut by three hatches and, at the very top, a block of ice.
// A loaded lift stops under a shut hatch (an empty one runs straight through), and only whoever is
// on top of the tower is then level with the ledge beside it. Each hatch latches open when its
// owner steps off to the right, into the one-tile pocket of their own element beside the shaft:
// lava for the lowest, water for the middle one, void mist for the top one (anyone can step off to
// the left, onto a dry ledge, and nothing opens). The ice melts only for Fire's
// head. So the first ride is a tower dealt from the top (Fire, then Water, then Air step off) and
// the empty lift runs on through the ice; everyone drops back down the shaft, and the second ride
// goes up with Fire on top, for the ice.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';
import { climbOnto } from '../_lib.mjs';

const BAY = 19;                       // the shaft's column, and the lift's bottom stop
const BOTTOM = 20 * TILE;             // the platform's top at the bottom stop, flush with the hall floor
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

/** Step off the tower into our own pocket on the right, once our head is under the hatch above `row`. */
export function* stepOffUnder(c, row, what) {
  yield* until(c, () => headAt(c, row), 0, 1500, `the tower to stop under the ${what}`);
  yield* until(c, () => c.tx >= 21.45 && c.me.grounded === 1, IN_RIGHT, 160, `into the pocket under the ${what}`);
}

/** Drop back down the shaft from a ledge once the lift has gone up past it, and climb out of the notch. */
export function* dropBack(c, rest = 0) {
  yield* until(c, () => liftY(c) < c.me.y, 0, 1500, 'the lift to go past');
  yield* until(c, () => c.tx <= 19.5 || !c.me.grounded, IN_LEFT, 160, 'off the ledge');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'the bottom of the shaft');
  yield* jump(c, -1, { steerUntil: 17.5 });          // up out of the notch
  if (rest) yield* go(c, rest);                      // and out of the way
}

/** Ride the second trip to the top, step off into the loft, jump for our gem and walk home. */
export function* rideHome(c, exit, gemX) {
  yield* until(c, () => liftUp(c), 0, 1500, 'the lift at the top');
  if (c.me.y < 3 * TILE - 2) {
    // up on somebody's head: step off into the loft
    yield* until(c, () => c.tx >= 20.5, IN_RIGHT, 120, 'into the loft');
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'the loft floor');
  }
  yield* go(c, gemX);
  yield* jump(c, 0, { hold: 12 });
  yield* go(c, exit);
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // first ride: at the bottom of the tower
  yield* awaitLift(c, 17);
  yield* board(c);
  c.flag('airOn');
  yield* stepOffUnder(c, 9, 'top hatch');           // into the mist: the top hatch latches open
  c.flag('airOff');
  yield* dropBack(c);
  // second ride: in the middle
  yield* until(c, () => c.has('waterOn2'), 0, 3000, 'Water on the lift');
  yield* go(c, 18);
  yield* climbOnto(c, 'water');
  yield* centre(c);
  c.flag('airOn2');
  yield* rideHome(c, 32, 28);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* awaitLift(c, 16);
  yield* waitFlag(c, 'airOn');
  yield* go(c, 18);
  yield* climbOnto(c, 'air');
  yield* centre(c);
  c.flag('waterOn');
  yield* stepOffUnder(c, 12, 'middle hatch');       // into her water: the middle hatch latches open
  yield* dropBack(c);
  yield* until(c, () => !liftDown(c), 0, 3000, 'the lift to leave');
  // second ride: at the bottom
  yield* awaitLift(c, 17);
  yield* board(c);
  c.flag('waterOn2');
  yield* rideHome(c, 34, 34);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* awaitLift(c, 15);
  yield* waitFlag(c, 'waterOn');
  yield* go(c, 18);
  yield* climbOnto(c, 'water');
  yield* centre(c);
  yield* stepOffUnder(c, 15, 'first hatch');        // into the lava: the first hatch latches open
  yield* dropBack(c);
  // second ride: on top
  yield* until(c, () => c.has('airOn2'), 0, 4000, 'Air on the lift');
  yield* go(c, 18);
  yield* climbOnto(c, 'air');
  yield* centre(c);
  yield* rideHome(c, 36, 38);
};

// ---- shortcuts that must fail -------------------------------------------------------------------

/** Build a tower on the lift at the bottom, `under` is the partner we climb onto (none: we board). */
export function* towerUp(c, at, under, myFlag) {
  yield* awaitLift(c, at);
  if (under) {
    yield* waitFlag(c, `${under}On`);
    yield* go(c, 18);
    yield* climbOnto(c, under);
    yield* centre(c);
  } else {
    yield* board(c);
  }
  c.flag(myFlag);
}
const h1Open = (c) => c.ent('h1').s.on === 1;

/** Nobody steps off: does Fire's head on top open the first hatch, as it would the ice? */
const headsOnly = {
  air: function* (c) { yield* towerUp(c, 17, null, 'airOn'); yield* until(c, () => liftUp(c), 0, 2400, 'the lift at the top'); },
  water: function* (c) { yield* towerUp(c, 16, 'air', 'waterOn'); yield* until(c, () => liftUp(c), 0, 2400, 'the lift at the top'); },
  fire: function* (c) { yield* towerUp(c, 15, 'water', 'fireOn'); yield* until(c, () => liftUp(c), 0, 2400, 'the lift at the top'); },
};

/** Water on top steps off beside Fire's lava and waits there: does anybody but Fire open his hatch? */
const besideTheLava = {
  air: function* (c) { yield* towerUp(c, 17, null, 'airOn'); yield* until(c, () => h1Open(c), 0, 2400, 'the first hatch to open'); },
  fire: function* (c) { yield* towerUp(c, 16, 'air', 'fireOn'); yield* until(c, () => h1Open(c), 0, 2400, 'the first hatch to open'); },
  water: function* (c) {
    yield* towerUp(c, 15, 'fire', 'waterOn');
    yield* until(c, () => headAt(c, 15), 0, 1500, 'the tower to stop under the first hatch');
    yield* until(c, () => c.tx >= 20.4 && c.me.grounded === 1, IN_RIGHT, 160, 'onto the dry step by the lava');
    yield* until(c, () => h1Open(c), 0, 2400, 'the first hatch to open');          // beside the plate, not in the lava
  },
};

/** Fire in the middle of the tower walks for his own pocket: can anyone but the top step off? */
const middleStepsOff = {
  air: function* (c) { yield* towerUp(c, 17, null, 'airOn'); yield* until(c, () => h1Open(c), 0, 2400, 'the first hatch to open'); },
  fire: function* (c) {
    yield* towerUp(c, 16, 'air', 'fireOn');
    yield* until(c, () => c.has('waterOn') && c.player('water').y === 15 * TILE, 0, 1500, 'the tower to stop under the first hatch');
    yield* until(c, () => h1Open(c), IN_RIGHT, 2400, 'the first hatch to open');   // pressing right, into rock
  },
  water: function* (c) { yield* towerUp(c, 15, 'fire', 'waterOn'); yield* until(c, () => h1Open(c), 0, 2400, 'the first hatch to open'); },
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'air'],
      scripts: { fire, water, air },
      shortcuts: [
        { name: "Nobody steps off: Fire's head on top meets the first hatch", scripts: headsOnly, maxTicks: 2600 },
        { name: "Water steps off onto the dry step beside Fire's lava pocket", scripts: besideTheLava, maxTicks: 2600 },
        { name: 'Fire, in the middle of the tower, walks for his own pocket', scripts: middleStepsOff, maxTicks: 2600 },
      ],
    },
  ],
  roles: {
    'fire,water,air': {
      fire: 'Owns the lowest hatch (his lava pocket) and is the only head the ice at the top melts for: dealt off first on the first ride, on top of the second.',
      water: 'Owns the middle hatch (her water pocket): the middle of the first tower, on top once Fire has stepped off.',
      air: 'Owns the top hatch (her mist pocket): the bottom of the first tower, on top only once both the others have gone.',
    },
  },
};
