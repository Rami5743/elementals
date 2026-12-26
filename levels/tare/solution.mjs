// Tare: the scale before the gate weighs only feet.
// The gate opens on a light reading of the scale (the light plate, or the torch) and shuts on a heavy
// one; the same heavy reading opens the store, where Water's freeze pad is.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';
import { climbAboard, climbOnto, rideAlong } from '../_lib.mjs';

const T = (n) => n * TILE;
const open = (c, id, px = 64) => c.ent(id).s.open >= px;
export const gateOpen = (c) => open(c, 'gateLight', 184) && open(c, 'gateHeavy', 184);

/** Hop over the gate's sludge sill (x 12), rightwards from the scale or leftwards from the antechamber. */
export function* hopSill(c, dir, hold = 8) {
  yield* jump(c, dir, { hold, steerUntil: dir > 0 ? 14 : 10 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing after the sill');
}

/** Hop the store's sludge sill (x 33). */
export function* hopStore(c, dir) {
  yield* go(c, dir > 0 ? 32 : 34);
  yield* jump(c, dir, { hold: 8, steerUntil: dir > 0 ? 35 : 31 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing after the store sill');
}

// ---- Water ----------------------------------------------------------------------------------
/** Through the gate on her own feet, over her water, into the store and onto the freeze pad. */
export function* waterToPad(c) {
  yield* go(c, 11);                                         // onto the scale: light, the gate opens
  yield* until(c, () => gateOpen(c), 0, 200, 'the gate');
  yield* hopSill(c, 1);
  c.flag('wThrough');
  yield* go(c, 32);
  yield* until(c, () => open(c, 'store', 100), 0, 1200, 'the store door');
  yield* hopStore(c, 1);
  yield* go(c, 37);                                         // on the freeze pad: ice
  c.flag('wOnPad');
}
/** Hold the pad until Fire is over, then out of the store when Earth opens it. */
export function* waterOut(c) {
  yield* until(c, () => c.has('fAcross'), 0, 3000, 'Fire to cross the ice');
  if (!c.ent('gemWater').s.gone) {                          // the gem up in the corner of the store
    yield* go(c, 38);
    yield* jump(c, 0, { hold: 20 });
  }
  yield* until(c, () => open(c, 'store', 100), 0, 3000, 'the store door again');
  yield* hopStore(c, -1);
  c.flag('wOut');
}
/** Back through the gate, which only the torch can be holding for her now. */
export function* waterBack(c) {
  yield* go(c, 13);
  yield* until(c, () => gateOpen(c), 0, 3000, 'the gate from the far side');
  yield* hopSill(c, -1);
  yield* go(c, 8);
  c.flag('wBack');
}
export const water = function* (c) {
  yield* waterToPad(c);
  yield* waterOut(c);
  yield* waterBack(c);
  yield* until(c, () => c.has('eAboard'), 0, 600, 'Earth to climb on');
  yield* go(c, 11);                                         // her feet on the scale: light, Earth rides
  yield* until(c, () => gateOpen(c), 0, 200, 'the gate with Earth aboard');
  yield* hopSill(c, 1, 6);
  yield* until(c, () => c.has('eOff'), 0, 600, 'Earth to step off');
  yield* go(c, 26);
};

// ---- Earth ----------------------------------------------------------------------------------
/** Heavy on the scale to let Water in, off to let Fire through, on again to let her out. */
export function* earthKeeps(c) {
  yield* waitFlag(c, 'wThrough');
  yield* go(c, 9);
  yield* waitFlag(c, 'wOnPad');
  yield* go(c, 6);
  c.flag('eOff1');
  yield* waitFlag(c, 'fAcross');
  yield* go(c, 9);
  yield* waitFlag(c, 'wOut');
  yield* go(c, 5);
}
export const earth = function* (c) {
  yield* earthKeeps(c);
  yield* waitFlag(c, 'wBack');
  yield* until(c, () => c.player('water').x - c.me.x < T(1.1), IN_RIGHT, 300, 'Earth beside Water');
  yield* climbAboard(c, 'water');
  c.flag('eAboard');
  yield* rideAlong(c, 'water', () => c.player('water').x > T(13.4) && c.player('water').grounded === 1, 1200);
  yield* until(c, () => c.tx >= 14.1, IN_RIGHT, 30, 'Earth over his gem');
  yield* jump(c, 0, { hold: 30 });                          // off Water's head: the gem under the roof
  yield* until(c, () => c.tx >= 14.9 && c.me.grounded === 1 && c.bottom === 17 * TILE, IN_RIGHT, 120, 'Earth down beside Water');
  yield* go(c, 15);
  c.flag('eOff');
};

// ---- Fire -----------------------------------------------------------------------------------
export function* fireCrosses(c) {
  yield* waitFlag(c, 'eOff1');
  yield* go(c, 11);
  yield* until(c, () => gateOpen(c), 0, 200, 'the gate for Fire');
  yield* hopSill(c, 1);
  yield* go(c, 13);
  yield* jump(c, 0, { hold: 30 });                          // the gem under the roof
  yield* go(c, 16);
  yield* jump(c, 0, { hold: 12 });                          // touch the torch
  yield* until(c, () => c.ent('torch').s.on === 1, 0, 60, 'the torch');
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 600, 'the ice');
  yield* go(c, 23);                                         // over the ice
  c.flag('fAcross');
}
export const fire = function* (c) {
  yield* fireCrosses(c);
  yield* go(c, 24);
};

// ---- Shortcuts that must fail ---------------------------------------------------------------
// 1. The torch holds the gate for anyone light: Earth tries to walk through it on his own feet.
const waterStaysOut = function* (c) {
  yield* waterToPad(c);
  yield* waterOut(c);
  yield* go(c, 26);
};
const earthWalksThrough = function* (c) {
  yield* earthKeeps(c);
  yield* go(c, 11);
  yield* until(c, () => gateOpen(c), IN_RIGHT, 400, 'the gate to open for Earth on the scale');
  yield* hopSill(c, 1);
  yield* go(c, 15);
};
// 2. Water comes back, stands at the lip of the sill under the gate, and Earth follows her through.
const waterHoldsTheGate = function* (c) {
  yield* waterToPad(c);
  yield* waterOut(c);
  yield* waterBack(c);
  yield* go(c, 11);
  for (let t = 0; c.me.x + 22 < T(12) + 3; t++) {          // edge up to the lip of the sill in taps
    yield t % 4 === 0 ? IN_RIGHT : 0;
    if (t > 400) throw new Error('Water never reached the lip');
  }
  yield* until(c, () => c.me.vx === 0, 0, 30, 'Water to settle');
  c.flag('wLip');
  yield* until(c, () => c.has('eBehind'), 0, 600, 'Earth behind her');
  yield* until(c, () => c.ent('gateHeavy').s.open < 184, 0, 120, 'the gate to come down on her');
  yield* wait(c, 20);
  const y0 = c.me.y;                                        // the gate rests on her head: can she still hop on?
  yield* until(c, () => c.me.y < y0 - 8, IN_JUMP, 60, 'Water to hop on with the gate resting on her head');
  yield* hopSill(c, 1, 4);
  yield* go(c, 26);
};
const earthFollows = function* (c) {
  yield* earthKeeps(c);
  yield* waitFlag(c, 'wLip');
  yield* until(c, () => c.player('water').x - c.me.x < T(0.9), IN_RIGHT, 300, 'Earth behind Water');
  c.flag('eBehind');
  yield* until(c, () => c.player('water').x > T(12.4), 0, 300, 'Water to go');
  yield* jump(c, 1, { hold: 10, steerUntil: 15 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'Earth landing');
  yield* go(c, 15);
};
// 3. Fire lights the torch and comes back; Water stands OFF the scale with Fire on her head and Earth on
//    top of Fire, and Earth leaps from the top of the tower over the scale and the sill.
const waterTowerFoot = function* (c) {
  yield* waterToPad(c);
  yield* waterOut(c);
  yield* waterBack(c);
  yield* go(c, 7);
  c.flag('wFoot');
  yield* until(c, () => c.has('eLeapt'), 0, 1500, 'Earth to leap');
  yield* go(c, 11);
  yield* until(c, () => gateOpen(c), 0, 400, 'the gate');
  yield* hopSill(c, 1);
  yield* go(c, 26);
};
const fireTowerMiddle = function* (c) {
  yield* fireCrosses(c);
  yield* go(c, 13);                                         // straight back over the ice Water still holds
  yield* until(c, () => gateOpen(c), 0, 3000, 'the gate back');
  yield* hopSill(c, -1);
  yield* go(c, 3);
  yield* waitFlag(c, 'wFoot');
  yield* until(c, () => c.player('water').x - c.me.x < T(1.1), IN_RIGHT, 300, 'Fire beside Water');
  yield* climbOnto(c, 'water');
  yield* until(c, () => Math.abs(c.me.x - c.player('water').x) < 2, c.me.x < c.player('water').x ? IN_RIGHT : IN_LEFT, 40, 'Fire centred');
  c.flag('fMiddle');
  yield* until(c, () => c.has('eLeapt'), 0, 900, 'Earth to leap');
};
const earthTowerTop = function* (c) {
  yield* earthKeeps(c);
  yield* go(c, 1.6);
  yield* waitFlag(c, 'fMiddle');
  yield* until(c, () => c.player('water').x - c.me.x < T(1.2), IN_RIGHT, 300, 'Earth beside the tower');
  yield* climbOnto(c, 'fire');
  yield* jump(c, 1, { hold: 30, steerUntil: 16 });
  c.flag('eLeapt');
  yield* until(c, () => c.me.grounded === 1 && c.me.x > T(13), 0, 200, 'Earth to land past the gate');
  yield* go(c, 15);
};
// 4. Water carries Fire over her own pool instead of freezing it: nobody needs the store at all.
const waterFerriesFire = function* (c) {
  yield* until(c, () => c.ent('torch').s.on === 1 && c.player('fire').x < T(10), 0, 1200, 'the torch and Fire back');
  yield* go(c, 7);
  c.flag('wReady');
  yield* until(c, () => c.has('fAboard'), 0, 600, 'Fire aboard');
  yield* go(c, 11);
  yield* until(c, () => gateOpen(c), 0, 200, 'the gate');
  yield* hopSill(c, 1, 6);
  yield* go(c, 24);
  yield* until(c, () => c.player('fire').inDoor === 1, 0, 300, 'Fire home');
  yield* go(c, 26);
};
const fireRidesWater = function* (c) {
  yield* go(c, 11);                                         // first through alone, to light the torch
  yield* until(c, () => gateOpen(c), 0, 200, 'the gate for Fire');
  yield* hopSill(c, 1);
  yield* go(c, 16);
  yield* jump(c, 0, { hold: 12 });
  yield* until(c, () => c.ent('torch').s.on === 1, 0, 60, 'the torch');
  yield* go(c, 13);
  yield* until(c, () => gateOpen(c), 0, 200, 'the gate back');
  yield* hopSill(c, -1);
  yield* go(c, 9);
  yield* waitFlag(c, 'wReady');
  yield* until(c, () => c.me.x - c.player('water').x < T(1.1), IN_LEFT, 300, 'Fire beside Water');
  yield* climbAboard(c, 'water');
  c.flag('fAboard');
  yield* rideAlong(c, 'water', () => c.player('water').x > T(23), 1800);
  yield* go(c, 24);
};
const earthWaits = function* (c) { yield* until(c, () => false, 0, 6000, 'nothing'); };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth'],
    scripts: { fire, water, earth },
    shortcuts: [
      { name: 'Earth walks through the gate the torch holds open', scripts: { fire, water: waterStaysOut, earth: earthWalksThrough } },
      { name: 'Water holds the gate on her head at the sill, Earth follows her through', scripts: { fire, water: waterHoldsTheGate, earth: earthFollows } },
      { name: 'Earth leaps from the top of a tower of three standing off the scale', scripts: { fire: fireTowerMiddle, water: waterTowerFoot, earth: earthTowerTop } },
      { name: 'Water ferries Fire over her pool instead of freezing it', scripts: { fire: fireRidesWater, water: waterFerriesFire, earth: earthWaits } },
    ],
  }],
  roles: {
    'fire,water,earth': {
      fire: 'Crosses on the ice, and lights the torch, which holds the gate for anyone light.',
      water: 'Freezes the pool from the store, then comes back for Earth and carries him through the gate.',
      earth: 'Holds the store open from the scale, and passes the gate only on Water\'s head.',
    },
  },
};
