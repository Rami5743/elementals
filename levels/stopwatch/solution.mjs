// Stopwatch: the dial (a crate riding a slow shuttle in the slot at the top) runs only while
// somebody holds one of the two buttons, and both buttons are at the bottom of wells whose only
// way out is a fan that blows while the hand stands on that well's mark. Fire runs the dial for
// Water, Water runs it back for Fire, and the last stop frees Water herself.
import { IN_INTERACT, IN_LEFT, IN_RIGHT, TILE, go, holdAt, jump, until, wait } from '../../kit.mjs';

const on = (c, id) => c.ent(id).s.on === 1;

/** Hold the dial's button until `pred`, then let go. */
function* runDial(c, pred, what, max = 3000) {
  yield* until(c, pred, IN_INTERACT, max, what);
}

/** Ride a well's fan up and step off onto the floor beside the mouth. */
function* rideOut(c, fanX, floorRow, landX) {
  yield* until(c, () => c.bottom < floorRow * TILE - 8, fanX < c.tx ? IN_LEFT : 0, 600, 'the fan to lift me');
  yield* until(c, () => c.bottom < (floorRow - 1) * TILE, 0, 300, 'to rise above the floor');
  yield* go(c, landX);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 1.6); // into the left well while its fan is still (the hand starts on C)
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 13 * TILE, 0, 200, 'to land in the well');
  yield* go(c, 3);
  yield* jump(c, 0); // Fire's gem
  yield* go(c, 4);
  // Run the dial from C towards A. On the way the hand crosses B and the hatch blinks open for Water.
  yield* runDial(c, () => on(c, 'markA'), 'the hand to reach A');
  // Fan 1 blows: ride out.
  yield* until(c, () => c.bottom < 7 * TILE - 40, IN_LEFT, 600, 'fan 1 to lift me out');
  yield* until(c, () => c.tx > 3.5 && c.me.grounded === 1, IN_RIGHT, 300, 'to step out onto the hall floor');
  yield* go(c, 18); // stand on the hatch; Water will stop the hand on B
  c.flag('fireOnHatch');
  yield* until(c, () => c.bottom >= 13 * TILE && c.me.grounded === 1, 0, 3000, 'the hatch to drop me');
  c.flag('fireInM');
  yield* go(c, 28);
  yield* until(c, () => c.ent('gateR').s.open >= 64, 0, 3000, 'the gate to R');
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 18); // stand on the hatch and wait for the hand to cross B
  yield* until(c, () => c.bottom >= 13 * TILE && c.me.grounded === 1, 0, 3000, 'the hatch to drop me');
  yield* go(c, 14.6); // into the right well
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * TILE, 0, 200, 'to land in well 2');
  yield* go(c, 16);
  yield* jump(c, 0); // Water's gem
  yield* go(c, 17);
  // Keep the dial going to A as well (Fire is still holding), so fan 1 lets Fire out.
  yield* runDial(c, () => on(c, 'markA'), 'the hand to reach A');
  yield* until(c, () => c.has('fireOnHatch'), 0, 3000, 'Fire on the hatch');
  // Now the precise bit: run it back and let go while the hand is on B.
  yield* runDial(c, () => on(c, 'markB'), 'the hand to reach B');
  yield* until(c, () => c.has('fireInM'), 0, 600, 'Fire to drop into M');
  yield* runDial(c, () => on(c, 'markC'), 'the hand to reach C');
  yield* until(c, () => c.bottom < 13 * TILE - 40, IN_LEFT, 600, 'fan 2 to lift me out');
  yield* until(c, () => c.tx > 15.6 && c.me.grounded === 1, IN_RIGHT, 300, 'to step out onto the M floor');
  yield* go(c, 35);
};

// ---- Shortcuts that must fail ----

/** Fire runs the dial alone, stops it on B and tries to climb out of the well to the open hatch. */
const fireStopsOnBAndClimbs = function* (c) {
  yield* go(c, 1.6);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 13 * TILE, 0, 200, 'to land in the well');
  yield* go(c, 4);
  yield* runDial(c, () => on(c, 'markB'), 'the hand to reach B');
  for (let i = 0; i < 6; i++) {
    yield* go(c, 2);
    yield* jump(c, 1, { steerUntil: 4 });
  }
  yield* go(c, 18); // the hatch is open, if only he could get there
};
const waterWaitsOnTheHatch = function* (c) {
  yield* go(c, 12);
  yield* wait(c, 5000);
};

/** Both go down the left well; Fire jumps out from Water's head. */
const waterIsTheStep = function* (c) {
  yield* go(c, 1.6);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 13 * TILE, 0, 200, 'to land in the well');
  yield* go(c, 1.5);
  c.flag('stepReady');
  yield* wait(c, 5000);
};
const fireJumpsFromHerHead = function* (c) {
  yield* until(c, () => c.has('stepReady'), 0, 600, 'Water in the well');
  yield* go(c, 1.6);
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'to land on Water');
  for (let i = 0; i < 6; i++) {
    yield* jump(c, 0, { hold: 30 });
    yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 200, 'to land');
    yield* go(c, 1.5);
    yield* until(c, () => c.me.grounded === 1, 0, 200, 'to land');
  }
  yield* go(c, 5); // out on the hall floor, if the step worked
};

/** Water takes the open gate home as soon as Fire's run of the dial reaches C; Fire is left upstairs. */
const fireHoldsUntilWaterIsHome = function* (c) {
  yield* go(c, 1.6);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 13 * TILE, 0, 200, 'to land in the well');
  yield* go(c, 4);
  yield* runDial(c, () => c.has('waterHome') && on(c, 'markA'), 'Water home and the hand on A', 5000);
  yield* until(c, () => c.bottom < 7 * TILE - 40, IN_LEFT, 600, 'fan 1 to lift me out');
  yield* until(c, () => c.tx > 3.5 && c.me.grounded === 1, IN_RIGHT, 300, 'to step out onto the hall floor');
  yield* go(c, 18);
  yield* until(c, () => c.bottom >= 13 * TILE, 0, 3000, 'the hatch to open with nobody at a button');
  yield* go(c, 37);
};
const waterGoesHomeFirst = function* (c) {
  yield* go(c, 18);
  yield* until(c, () => c.bottom >= 13 * TILE && c.me.grounded === 1, 0, 3000, 'the hatch to drop me');
  yield* go(c, 29);
  yield* until(c, () => c.ent('gateR').s.open >= 64, 0, 3000, 'the gate to R');
  yield* go(c, 35);
  c.flag('waterHome');
  yield* wait(c, 5000);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire, water },
      shortcuts: [
        { name: 'Fire stops the hand on B himself and climbs out to the open hatch', scripts: { fire: fireStopsOnBAndClimbs, water: waterWaitsOnTheHatch } },
        { name: 'Fire jumps out of the well from Water\'s head', scripts: { fire: fireJumpsFromHerHead, water: waterIsTheStep } },
        { name: 'Water goes home through the gate on C, leaving Fire upstairs', scripts: { fire: fireHoldsUntilWaterIsHome, water: waterGoesHomeFirst } },
      ],
    },
  ],
  roles: {
    'fire,water': {
      fire: 'Goes down the left well and runs the dial past B for Water; is let out when the hand reaches A.',
      water: 'Drops through the hatch on B, goes down the right well, runs the dial back to free Fire, stops it on B for him, then on C for both.',
    },
  },
};
