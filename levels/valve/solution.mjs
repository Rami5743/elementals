// Valve: Water + Air. See NOTES.md for the design.
//
// The drop shaft at x=20 is full of a breeze that blows only while nothing sits in the well at its
// foot. Alone, Air is always blown back up it and Water always falls down it; Water rides up on
// Air's head. The plain breeze at x=1 always blows.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';
import { climbOnto, rideAlong } from '../_lib.mjs';

export const WELL = 20; // the drop shaft's column, and the well at its foot
export const GALLERY = 8 * TILE; // the gallery's floor
export const windOn = (c) => c.ent('wind').s.on === 1;
const onFloor = (c, y) => c.me.grounded === 1 && c.bottom === y;

/** Jump and steer to tile x, wait to land, and stand there. */
export function* hopTo(c, x, hold = 30) {
  const dir = x * TILE + TILE / 2 > c.cx ? 1 : -1;
  yield* jump(c, dir, { hold, steerUntil: x });
  yield* until(c, () => c.me.grounded === 1, 0, 300, `landing near ${x}`);
  yield* go(c, x);
}

// ---- Water ---------------------------------------------------------------------------------

/** Water: step into the well and sit there; the wind stills. */
export function* waterSits(c) {
  const west = c.tx < WELL;
  yield* go(c, west ? WELL - 1 : WELL + 1);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * TILE, west ? IN_RIGHT : IN_LEFT, 120, 'Water in the well');
  yield* until(c, () => !windOn(c), 0, 30, 'the wind to still');
}

/** Water: out of the well to the west; the wind blows again. */
export function* waterOut(c) {
  yield* hopTo(c, 18);
}

/** Water: climb onto Air's head and ride there until `done`. */
export function* waterRidesUp(c, done) {
  yield* climbOnto(c, 'air');
  c.flag('aboard');
  yield* rideAlong(c, 'air', done, 1800);
}

/** Water, in the gallery: over the shaft's mouth to the flames, out with them, and back. */
export function* waterDouses(c) {
  yield* go(c, 18);
  yield* hopTo(c, 22);
  yield* until(c, () => c.ent('flames').s.gone === 1, IN_RIGHT, 120, 'the flames');
  c.flag('doused');
  yield* hopTo(c, 18);
}

// ---- Air -----------------------------------------------------------------------------------

/** Air: walk out over the shaft and drop onto whatever sits in the well. */
export function* airDropsIn(c) {
  const bits = c.tx < WELL ? IN_RIGHT : IN_LEFT;
  yield* until(c, () => Math.abs(c.cx - (WELL * TILE + TILE / 2)) < 12, bits, 300, 'Air over the shaft');
  for (let t = 0; t < 400; t++) {
    const d = WELL * TILE + TILE / 2 - c.cx;
    yield Math.abs(d) < 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
    if (c.me.grounded === 1 && c.bottom > 18 * TILE) return;
  }
  throw new Error('Air never came down the shaft');
}

/** Air: carry Water west to the plain up-wind, up it (past Air's gem), and into the gallery. */
export function* airCarriesUp(c) {
  yield* until(c, () => c.tx <= 1.6, IN_LEFT, 900, 'into the up-wind');
  yield* until(c, () => c.bottom < GALLERY - 8, 0, 600, 'up the up-wind');
  yield* until(c, () => onFloor(c, GALLERY), IN_RIGHT, 300, 'onto the gallery');
  yield* go(c, 9); // under Water's gem: she takes it off Air's head
}

/** Air in the gallery: across the shaft's mouth and over the crate, to stand behind it. */
export function* airOverCrate(c) {
  yield* go(c, 17);
  yield* jump(c, 1, { steerUntil: 22.5 });
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing by the crate');
  const behind = () => c.cx > c.ent('crate').s.x + 28 + 4;
  yield* until(c, () => c.cx > c.ent('crate').s.x - 14, IN_RIGHT, 120, 'up to the crate');
  for (let t = 0; !(behind() && c.me.grounded === 1); t++) {
    yield (t < 20 ? IN_JUMP : 0) | (behind() ? 0 : IN_RIGHT);
    if (t > 240) throw new Error('Air never got over the crate');
  }
}

/** Air: push the crate west into the shaft; it falls into the well and stills the wind for good. */
export function* airDropsTheCrate(c) {
  yield* airOverCrate(c);
  yield* until(c, () => c.ent('crate').s.y > 10 * TILE, IN_LEFT, 900, 'the crate to fall into the shaft');
}

/** Air: down the dead shaft onto the crate, and home. */
export function* airHome(c) {
  yield* until(c, () => !windOn(c), 0, 300, 'the crate to land in the well');
  yield* airDropsIn(c);
  yield* hopTo(c, 23);
  yield* go(c, 36);
}

// ---- the solution --------------------------------------------------------------------------

const water = function* (c) {
  yield* waterSits(c); // 1. sit, so that Air can come down
  c.flag('sat');
  yield* waitFlag(c, 'airOff');
  yield* waterOut(c);
  c.flag('waterOut');
  yield* waitFlag(c, 'airReady');
  yield* waterRidesUp(c, () => c.has('upstairs')); // 2. up on Air's head
  yield* jump(c, 0); // her gem, off Air's head
  yield* waterDouses(c); // 3. free the crate
  yield* go(c, 5); // home
};

const air = function* (c) {
  yield* waitFlag(c, 'sat');
  yield* airDropsIn(c); // onto Water's head
  yield* hopTo(c, 15);
  c.flag('airOff');
  yield* waitFlag(c, 'waterOut');
  c.flag('airReady');
  yield* waitFlag(c, 'aboard');
  yield* airCarriesUp(c);
  c.flag('upstairs');
  yield* waitFlag(c, 'doused');
  yield* until(c, () => c.player('water').x < 19 * TILE, 0, 600, 'Water back over the mouth');
  yield* airDropsTheCrate(c); // 4. the crate takes Water's seat
  yield* airHome(c);
};

// ---- shortcuts that must fail --------------------------------------------------------------

/** Air tries to come down the shaft with nobody in the well: the wind throws her back up. */
const airComesDownAlone = function* (c) {
  for (let i = 0; i < 3; i++) {
    yield* go(c, 18);
    yield* until(c, () => c.tx >= WELL, IN_RIGHT, 300, 'Air over the shaft');
    yield* wait(c, 150);
  }
  yield* until(c, () => c.bottom > 18 * TILE, IN_RIGHT, 600, 'Air downstairs without a sitter');
  yield* go(c, 36);
};
const waterWaitsBeside = function* (c) {
  yield* go(c, 17);
};

/** No crate: Water lets Air down from the well at the end, then has no way back up to her door. */
const waterSitsLast = function* (c) {
  yield* waterSits(c);
  c.flag('sat');
  yield* waitFlag(c, 'airOff');
  yield* waterOut(c);
  yield* go(c, 12);
  yield* until(c, () => c.bottom < GALLERY + 1, IN_JUMP, 900, 'Water back upstairs');
  yield* go(c, 5);
};
const airGoesHomeOnWater = function* (c) {
  yield* waitFlag(c, 'sat');
  yield* airDropsIn(c);
  yield* hopTo(c, 23);
  c.flag('airOff');
  yield* go(c, 36);
};

/** Air tries to drop the crate first, before Water is upstairs: the flames are in the way. */
const airCrateFirst = function* (c) {
  yield* airDropsTheCrate(c);
  yield* airHome(c);
};
const waterWaitsByTheUpwind = function* (c) {
  yield* until(c, () => !windOn(c), 0, 2000, 'the crate in the well');
  yield* go(c, 1);
  yield* until(c, () => c.bottom < GALLERY + 1, 0, 600, 'Water lifted by the up-wind alone');
  yield* go(c, 5);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['water', 'air'],
    scripts: { water, air },
    shortcuts: [
      { name: 'Air comes down the shaft with nobody in the well', scripts: { water: waterWaitsBeside, air: airComesDownAlone } },
      { name: 'Water sits for Air at the end instead of the crate', scripts: { water: waterSitsLast, air: airGoesHomeOnWater } },
      { name: 'Air drops the crate before Water is upstairs', scripts: { water: waterWaitsByTheUpwind, air: airCrateFirst } },
    ],
  }],
  roles: {
    'water,air': {
      water: 'Sits in the well to bring Air down, rides up on her head, douses the flames and goes home upstairs.',
      air: 'Comes down onto Water, carries her up the plain wind, pushes the crate into the well and drops onto it.',
    },
  },
};
