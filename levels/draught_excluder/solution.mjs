// Draught Excluder: the solution (see docs/SOLUTIONS.md and NOTES.md).
//
// The curtain (a plate in the one-tile door tunnel, room side) runs the wind outside and shuts the
// door in front of it. Water keeps the wind while Air fetches the crate down the chute into the
// canal; Air goes back into the room for Water and lifts her out through the window; Water floats
// the crate through the doorway into the curtain from outside; Air flies Water up to the loft.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, wait, waitFlag, steerTo } from '../../kit.mjs';
import { climbOnto, rideAlong } from '../_lib.mjs';

const T = TILE;
export const windOn = (c) => c.ent('wind').s.on === 1;
export const doorShut = (c) => c.ent('door').s.open === 0;
export const crate = (c) => c.ent('crate').s;
/** The crate has dropped down the chute into the canal (it floats at the hall's floor level). */
export const crateDown = (c) => crate(c).y > 12 * T;
/** The crate is in the curtain, x12 (its left edge within the tile). */
export const crateIn = (c) => crate(c).x < 13 * T - 20 && crate(c).y > 17 * T;
export const inLoft = (p) => p.y + 30 <= 10 * T + 1;
export const inRoom = (p) => p.x + 11 < 12 * T && p.y > 13 * T;

/** Air: walk east off a ledge and glide to tile x. */
export function* glideOff(c, x) {
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 120, 'the edge');
  yield* steerTo(c, x, true);
}

/** Air: from the hall floor beside the shaft, into the wind and up to the loft's roof. */
function* rideUp(c) {
  yield* go(c, 19, { noHop: true });
  yield* until(c, () => windOn(c), 0, 3000, 'the wind');
  for (let t = 0; t < 14; t++) yield IN_RIGHT | IN_JUMP;
  yield* until(c, () => c.tx >= 20.4, IN_RIGHT, 60, 'the shaft');
  yield* until(c, () => c.me.y < 7 * T, 0, 600, 'the top of the shaft');
}

const water = function* (c) {
  // 1. Over the canal (her floor) and through the door tunnel into the curtain: the wind blows.
  yield* go(c, 12.5, { noHop: true, tol: 4 });
  yield* until(c, () => windOn(c), 0, 120, 'the wind to start');
  // 2. Keep it until the crate is down the chute, then step off so Air can come down the shaft.
  yield* waitFlag(c, 'crateDown');
  yield* go(c, 9, { noHop: true });
  // 3. Air comes in and stands under the window: up on her head, and out over the wall.
  yield* waitFlag(c, 'boost');
  yield* climbOnto(c, 'air');
  yield* jump(c, 1, { hold: 30, steerUntil: 12.6 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 16 * T, IN_RIGHT, 120, 'the window sill');
  yield* go(c, 13.3, { noHop: true, tol: 3 });
  c.flag('waterOut');
  // 4. Down to the dry tile outside the door, over the floating crate onto the canal.
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * T, IN_RIGHT, 200, 'the hall floor');
  yield* jump(c, 1, { hold: 10, steerUntil: 16.5 });
  yield* go(c, 16.5, { noHop: true, tol: 3 });
  // 5. Float the crate west along the canal, out through the doorway, into the curtain.
  yield* until(c, () => crateIn(c) || c.tx < 13.7, IN_LEFT, 600, 'the crate into the curtain');
  yield* until(c, () => windOn(c), 0, 60, 'the wind');
  yield* go(c, 17.5, { noHop: true });
  c.flag('ready');
  // 6. Onto Air beside the shaft; she flies us both up.
  yield* waitFlag(c, 'carry');
  yield* climbOnto(c, 'air');
  c.flag('aboard');
  yield* rideAlong(c, 'air', () => inLoft(c.me) && c.player('air').grounded === 1, 1200);
  yield* go(c, 30.5, { noHop: true });
};

const air = function* (c) {
  // 1. Up the wind Water keeps, out over the loft floor beside the crate.
  yield* rideUp(c);
  yield* steerTo(c, 17.6, false);
  // 2. Push the crate west into the chute: it drops into the canal.
  yield* until(c, () => crateDown(c) || c.tx < 16.05, IN_LEFT, 300, 'the crate down the chute');
  yield* until(c, () => crateDown(c), 0, 120, 'the crate to land');
  c.flag('crateDown');
  // 3. Down the shaft once Water lets the wind drop.
  yield* until(c, () => !windOn(c), 0, 3000, 'the wind to stop');
  yield* go(c, 20.5, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * T, 0, 300, 'the hall floor');
  // 4. Over the canal and in through the door tunnel to fetch Water.
  yield* go(c, 17.5, { noHop: true });
  yield* jump(c, -1, { hold: 14, steerUntil: 14.5 });
  yield* go(c, 10.5, { noHop: true });
  c.flag('boost');
  yield* until(c, () => c.player('water').y < 15 * T, 0, 600, 'Water up on the sill');
  yield* waitFlag(c, 'waterOut');
  yield* until(c, () => c.player('water').x > 15 * T + 8 && c.player('water').grounded === 1, 0, 300, 'Water out on the canal');
  // 5. Up to the window and glide out over the canal to the dry floor.
  yield* jump(c, 1, { hold: 30, steerUntil: 12.6 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 16 * T, IN_RIGHT, 120, 'the window sill');
  yield* glideOff(c, 19.5);
  yield* go(c, 19.5, { noHop: true });
  // 6. Water floats the crate into the curtain; the wind blows for good. Carry her up.
  yield* waitFlag(c, 'ready');
  yield* go(c, 19, { noHop: true, tol: 3 });
  c.flag('carry');
  yield* waitFlag(c, 'aboard');
  yield* wait(c, 10);
  for (let t = 0; t < 14; t++) yield IN_RIGHT | IN_JUMP;
  yield* until(c, () => c.tx >= 20.6, IN_RIGHT, 60, 'the shaft');
  yield* until(c, () => c.me.y < 7 * T, 0, 900, 'the top of the shaft');
  yield* steerTo(c, 24.5, false);
  yield* wait(c, 20);
  yield* go(c, 29.5, { noHop: true });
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
      water: 'Keeps the wind from inside the room, then floats the crate into the curtain from outside.',
      air: 'Fetches the crate down from the loft, lifts Water out over the wall, and flies her up.',
    },
  },
};
