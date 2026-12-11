// Draught Excluder: the solution (see docs/SOLUTIONS.md and NOTES.md).
//
// The curtain (a plate in the one-tile door tunnel, room side) shuts the door in front of it, runs
// the wind outside and opens the door to Water's exit. Water keeps the wind while Air drops the
// crate down the chute into the canal; Air comes in over the wall and lifts Water out through the
// window; Water floats the crate through the doorway into the curtain from outside; Air flies
// Water back up to the window, and rides on to the loft.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, wait, waitFlag, steerTo } from '../../kit.mjs';
import { climbOnto, rideAlong } from '../_lib.mjs';

const T = TILE;
export const windOn = (c) => c.ent('wind').s.on === 1;
export const crate = (c) => c.ent('crate').s;
/** The crate has dropped down the chute into the canal (it floats at the hall's floor level). */
export const crateDown = (c) => crate(c).y > 12 * T;
/** The crate is in the curtain (its left edge inside x12). */
export const crateIn = (c) => crate(c).x < 13 * T - 20 && crate(c).y > 17 * T;
export const inLoft = (p) => p.y + 30 <= 5 * T + 1;
const feet = (p) => p.y + (p.element === 'air' ? 28 : 30);
/** Standing on the window sill (row 16 top, three tiles above the room floor). */
export const onSill = (p) => feet(p) === 16 * T;
/** Standing on the ledge outside the window (row 15 top, four tiles above the hall floor). */
export const onLedge = (p) => feet(p) === 15 * T;
export const inRoom = (p) => p.x + 11 < 12 * T && p.y > 13 * T;

/** Air: walk east off a ledge and glide to tile x. */
export function* glideOff(c, x) {
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 120, 'the edge');
  yield* steerTo(c, x, true);
}

/** Air: jump into the wind from beside the shaft (dir +1 from the west side, -1 from the east). */
function* intoWind(c, dir) {
  yield* until(c, () => windOn(c), 0, 3000, 'the wind');
  const side = dir > 0 ? IN_RIGHT : IN_LEFT;
  for (let t = 0; t < 14; t++) yield side | IN_JUMP;
  yield* until(c, () => c.tx >= 20.3 && c.tx <= 21.7, side, 60, 'the shaft');
}

/** From the ledge outside the window, over the gap above the chute onto the sill. */
export function* ledgeToSill(c) {
  yield* jump(c, -1, { hold: 12, steerUntil: 12.8 });
  yield* until(c, () => c.me.grounded === 1 && onSill(c.me), IN_LEFT, 120, 'the window sill');
}

/** Air: rise in the wind until well above the ledge, then glide west onto it. */
function* windToWindow(c, x = 15.6) {
  yield* until(c, () => c.me.y < 9 * T, 0, 300, 'well above the ledge');
  yield* steerTo(c, x, true);
}

const water = function* (c) {
  // 1. Over the canal (her floor) and through the door tunnel into the curtain: the wind blows.
  yield* go(c, 12, { noHop: true, tol: 3 });
  yield* until(c, () => windOn(c), 0, 120, 'the wind to start');
  // 2. Keep it until Air has dropped the crate and come in over the wall, then step off.
  yield* waitFlag(c, 'airIn');
  yield* go(c, 10.8, { noHop: true, tol: 3 });
  // 3. Up on Air's head, onto the window sill, and up onto the ledge outside.
  yield* waitFlag(c, 'boost');
  yield* climbOnto(c, 'air');
  yield* jump(c, 1, { hold: 30, steerUntil: 12.6 });
  yield* until(c, () => c.me.grounded === 1 && onSill(c.me), IN_RIGHT, 120, 'the window sill');
  // 4. Down off the sill onto the floating crate, and over it onto the canal east of it.
  yield* until(c, () => c.tx > 15.3 && c.me.grounded === 1, IN_RIGHT, 200, 'the canal east of the crate');
  c.flag('waterOut');
  // 5. Float the crate west along the canal, through the doorway, into the curtain.
  yield* until(c, () => crateIn(c), IN_LEFT, 600, 'the crate into the curtain');
  yield* until(c, () => windOn(c), 0, 60, 'the wind');
  yield* go(c, 16.2, { noHop: true });
  c.flag('ready');
  // 6. Onto Air beside the shaft; she flies us up to the window, and I go home inside.
  yield* waitFlag(c, 'carry');
  yield* climbOnto(c, 'air');
  c.flag('aboard');
  yield* rideAlong(c, 'air', () => c.has('landed'), 1200);
  yield* ledgeToSill(c);
  yield* until(c, () => c.tx < 12.4, IN_LEFT, 120, 'into the window');
  c.flag('waterIn');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * T, IN_LEFT, 200, 'the room floor');
  yield* go(c, 2, { noHop: true });
};

const air = function* (c) {
  // 1. Up the wind Water keeps, out over the loft floor beside the crate.
  yield* go(c, 18.4, { noHop: true });
  yield* intoWind(c, 1);
  yield* until(c, () => c.me.y < 2 * T, 0, 600, 'the top of the shaft');
  yield* until(c, () => c.tx < 19.2, IN_LEFT, 120, 'out of the wind over the loft floor');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'the loft floor');
  // 2. Push the crate west into the chute: it drops into the canal.
  yield* until(c, () => crateDown(c) || c.tx < 15.1, IN_LEFT, 300, 'the crate down the chute');
  yield* until(c, () => crateDown(c), 0, 120, 'the crate to land');
  c.flag('crateDown');
  // 3. Down the hole east of the shaft, back into the wind, and over the wall into the room.
  yield* go(c, 27, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * T, 0, 300, 'the hall floor');
  yield* go(c, 22.2, { noHop: true });
  yield* intoWind(c, -1);
  yield* windToWindow(c);
  yield* ledgeToSill(c);
  yield* until(c, () => c.tx < 11.6, IN_LEFT, 120, 'into the room');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'the room floor');
  c.flag('airIn');
  yield* go(c, 9.6, { noHop: true });
  yield* until(c, () => !windOn(c) && c.player('water').grounded === 1, 0, 600, 'Water off the curtain');
  c.flag('boost');
  yield* until(c, () => onSill(c.player('water')), 0, 600, 'Water up on the sill');
  yield* waitFlag(c, 'waterOut');
  // 4. Up to the window and glide out over the canal to the dry floor.
  yield* jump(c, 1, { hold: 30, steerUntil: 12.6 });
  yield* until(c, () => c.me.grounded === 1 && onSill(c.me), IN_RIGHT, 120, 'the window sill');
  yield* glideOff(c, 18.4);
  yield* go(c, 18.4, { noHop: true });
  // 5. Water floats the crate into the curtain; the wind blows for good. Carry her up.
  yield* waitFlag(c, 'ready');
  yield* go(c, 18.4, { noHop: true, tol: 3 });
  c.flag('carry');
  yield* waitFlag(c, 'aboard');
  yield* wait(c, 10);
  yield* intoWind(c, 1);
  yield* windToWindow(c, 15.8);
  c.flag('landed');
  yield* waitFlag(c, 'waterIn');
  // 6. Back into the wind and up to the loft.
  for (let t = 0; t < 300 && c.me.y > 4 * T; t++) yield c.tx < 20.6 ? IN_RIGHT | IN_JUMP : c.tx > 21.4 ? IN_LEFT : 0;
  yield* until(c, () => c.me.y < 2 * T, 0, 600, 'the top of the shaft');
  yield* steerTo(c, 24, false);
  yield* go(c, 24, { noHop: true });
};

export const solutions = {
  sets: [
    {
      elements: ['water', 'air'],
      scripts: { water, air },
    },
  ],
  roles: {
    'water,air': {
      water: 'Keeps the wind from inside the room, floats the crate into the curtain from outside, and rides back in over the wall.',
      air: 'Drops the crate from the loft, lifts Water out over the wall, and flies her back in before riding up.',
    },
  },
};
