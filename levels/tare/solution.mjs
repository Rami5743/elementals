// Tare: the scale before the gate weighs only feet.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';
import { climbAboard, rideAlong } from '../_lib.mjs';

const T = (n) => n * TILE;
const open = (c, id, px = 64) => c.ent(id).s.open >= px;
const gateOpen = (c) => open(c, 'gateLight', 120) && open(c, 'gateHeavy', 120);

/** Hop over the sludge sill, rightwards from the scale or leftwards from the antechamber. */
export function* hopSill(c, dir, hold = 8) {
  const target = dir > 0 ? 14 : 10;
  yield* jump(c, dir, { hold, steerUntil: target });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing after the sill');
}

/** Hop the store's sludge sill (x 33) in direction `dir`. */
export function* hopStore(c, dir) {
  yield* go(c, dir > 0 ? 32 : 34);
  yield* jump(c, dir, { hold: 8, steerUntil: dir > 0 ? 35 : 31 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing after the store sill');
}

/** @type {import('../../kit.mjs').Script} */
export const water = function* (c) {
  yield* go(c, 11);                                         // onto the scale: light, the gate opens
  yield* until(c, () => gateOpen(c), 0, 200, 'the gate');
  yield* hopSill(c, 1);
  c.flag('wThrough');
  yield* go(c, 32);                                         // over her own water, to the store
  yield* until(c, () => open(c, 'store', 100), 0, 1200, 'the store door');
  yield* hopStore(c, 1);
  yield* go(c, 37);                                         // on the freeze pad: ice
  c.flag('wOnPad');
  yield* until(c, () => c.has('fAcross'), 0, 3000, 'Fire to cross the ice');
  yield* until(c, () => open(c, 'store', 100), 0, 3000, 'the store door again');
  yield* hopStore(c, -1);
  c.flag('wOut');
  yield* go(c, 13);                                         // back to the gate
  yield* until(c, () => gateOpen(c), 0, 3000, 'the gate from the far side');
  yield* hopSill(c, -1);
  yield* go(c, 8);
  c.flag('wBack');
  yield* until(c, () => c.has('eAboard'), 0, 600, 'Earth to climb on');
  yield* go(c, 11);
  yield* until(c, () => gateOpen(c), 0, 200, 'the gate with Earth aboard');
  yield* hopSill(c, 1, 6);
  yield* go(c, 16);
  yield* until(c, () => c.has('eOff'), 0, 600, 'Earth to step off');
  yield* go(c, 26);
};

/** @type {import('../../kit.mjs').Script} */
export const earth = function* (c) {
  yield* waitFlag(c, 'wThrough');
  yield* go(c, 9);                                          // heavy on the scale: the store opens, the gate shuts
  yield* waitFlag(c, 'wOnPad');
  yield* go(c, 6);                                          // off: the store shuts on Water, the gate can open
  c.flag('eOff1');
  yield* waitFlag(c, 'fAcross');
  yield* go(c, 9);                                          // on again to let Water out
  yield* waitFlag(c, 'wOut');
  yield* go(c, 5);                                          // off, so the torch can hold the gate for her
  yield* waitFlag(c, 'wBack');
  yield* until(c, () => c.player('water').x - c.me.x < T(1.1), IN_RIGHT, 300, 'Earth beside Water');
  yield* climbAboard(c, 'water');
  c.flag('eAboard');
  yield* rideAlong(c, 'water', () => c.player('water').x > T(14.6) && c.player('water').grounded === 1, 1200);
  yield* go(c, 15);
  c.flag('eOff');
};

/** @type {import('../../kit.mjs').Script} */
export const fire = function* (c) {
  yield* waitFlag(c, 'eOff1');
  yield* go(c, 11);
  yield* until(c, () => gateOpen(c), 0, 200, 'the gate for Fire');
  yield* hopSill(c, 1);
  yield* go(c, 16);
  yield* jump(c, 0, { hold: 12 });                          // touch the torch
  yield* until(c, () => c.ent('torch').s.on === 1, 0, 60, 'the torch');
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 600, 'the ice');
  yield* go(c, 23);                                         // over the ice
  c.flag('fAcross');
  yield* go(c, 24);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'water', 'earth'], scripts: { fire, water, earth } }],
  roles: {
    'fire,water,earth': {
      fire: 'Crosses on the ice and lights the torch, which holds the gate for anyone light.',
      water: 'Freezes the pool from the store, then comes back for Earth and carries him through the gate.',
      earth: 'Holds the store open from the scale, and passes the gate only on Water\'s head.',
    },
  },
};
