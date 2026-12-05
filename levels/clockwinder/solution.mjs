// Clockwinder. The big lift climbs only while a timed button is on, and the climb outlasts the
// timer; each button can be reached only from a little loop lift whose lower stop is in one
// element's own liquid. Whoever winds the clock stays behind on the loop; the other rides.
import { IN_INTERACT, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, leap, until, waitFlag } from '../../kit.mjs';

const BOTTOM = 18 * TILE; // big lift, lower stop
const TOP = 9 * TILE; //     big lift, upper stop
const LAVA_LOW = 18 * TILE, LAVA_TOP = 13 * TILE;
const WATER_LOW = 8 * TILE, WATER_TOP = 3 * TILE;

const liftY = (c) => c.ent('lift').s.y;
const at = (c, id, y) => Math.abs(c.ent(id).s.y - y) < 0.5;

// Stand in the middle of a one-tile platform, so the shaft walls don't catch you.
function* centre(c, x) {
  const goal = (x + 0.5) * TILE;
  for (let t = 0; Math.abs(c.cx - goal) > 1.5; t++) {
    if (t > 120) throw new Error(`${c.me.element} could not centre on ${x}`);
    yield t % 3 ? 0 : (c.cx < goal ? IN_RIGHT : IN_LEFT);
  }
  yield 0;
}
function* board(c, x) { yield* leap(c, x, 14); yield* centre(c, x); }

// Ride a loop lift and press its button every lap (a press on a running timed button restarts
// it), until `stop`. On the first top stop after a press, hop for the gem in the shaft above.
function* wind(c, loopId, topY, gemId, stop, ready = () => true) {
  let t = 0, jumpHold = 0, pressedHere = false;
  while (!stop()) {
    t++;
    let bits = t % 2 && ready() ? IN_INTERACT : 0;
    const atTop = at(c, loopId, topY);
    if (atTop) {
      if (!c.ent(gemId).s.gone && c.me.grounded === 1 && pressedHere && jumpHold === 0 && ready()) jumpHold = 8;
      pressedHere = true;
    } else if (!atTop) pressedHere = false;
    if (jumpHold > 0) { bits |= IN_JUMP; jumpHold--; }
    yield bits;
  }
}

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 21);
  yield* board(c, 20); //                               onto the big lift, which waits at the bottom
  c.flag('water_aboard');
  yield* until(c, () => liftY(c) <= TOP + 0.5, 0, 3000, 'the lift to reach the top');
  yield* go(c, 23); //                                     off at the top, out of Fire's way
  c.flag('water_up');
  yield* go(c, 33); //                                     through the water crawl
  yield* until(c, () => at(c, 'waterloop', WATER_LOW), 0, 600, 'the water loop to come down');
  yield* board(c, 34);
  // ride, but don't press until Fire is aboard: wind too early and the lift never comes down for him
  yield* wind(c, 'waterloop', WATER_TOP, 'gemW', () => c.has('fire_up'), () => c.has('fire_aboard'));
  yield* until(c, () => at(c, 'waterloop', WATER_LOW) && c.me.grounded === 1, 0, 600, 'the water loop to come down');
  yield* go(c, 22);
  yield* jump(c, -1, { hold: 12, steerUntil: 18 }); //    over the open lift shaft
  yield* go(c, 17); //                                     onto the freeze pad
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 120, 'the pool to freeze');
  c.flag('frozen');
  yield* until(c, () => c.player('fire').inDoor === 1, 0, 900, 'Fire to get home');
  yield* go(c, 3);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 10);
  yield* go(c, 5); //                                      through the lava crawl
  yield* waitFlag(c, 'water_aboard');
  yield* until(c, () => at(c, 'lavaloop', LAVA_LOW), 0, 600, 'the lava loop to come down');
  yield* board(c, 4);
  // Stop winding as soon as the press just made will carry the lift the rest of the way (350
  // ticks at 0.6 px a tick is 210 px): the sooner the clock runs out, the sooner the lift is back.
  yield* wind(c, 'lavaloop', LAVA_TOP, 'gemF', () => c.ent('gemF').s.gone && at(c, 'lavaloop', LAVA_TOP) && liftY(c) - TOP < 190);
  yield* until(c, () => at(c, 'lavaloop', LAVA_LOW) && c.me.grounded === 1, 0, 600, 'the lava loop to come down');
  yield* go(c, 19);
  yield* until(c, () => liftY(c) >= BOTTOM - 0.5, 0, 2000, 'the big lift to come back down');
  yield* board(c, 20);
  c.flag('fire_aboard');
  yield* until(c, () => liftY(c) <= TOP + 0.5, 0, 3000, 'the lift to carry Fire up');
  yield* go(c, 13);
  c.flag('fire_up');
  yield* waitFlag(c, 'frozen');
  yield* go(c, 2);
};

// ---- cheats that must not work ------------------------------------------------
// 1. Press and run: Fire winds the clock once and runs back to the lift to ride it. The lift
//    leaves without him, and by the time it is back down the timer is spent.
const firePressesAndRuns = function* (c) {
  yield* go(c, 10);
  yield* go(c, 5);
  yield* until(c, () => at(c, 'lavaloop', LAVA_LOW), 0, 600, 'the lava loop');
  yield* board(c, 4);
  for (let t = 0; c.ent('clockF').s.on !== 1; t++) { if (t > 600) throw new Error('fire never pressed the button'); yield t % 2 ? IN_INTERACT : 0; }
  yield* until(c, () => at(c, 'lavaloop', LAVA_LOW) && c.me.grounded === 1, 0, 600, 'the loop back down');
  yield* go(c, 19);
  yield* until(c, () => liftY(c) >= BOTTOM - 0.5, 0, 2000, 'the lift down');
  yield* board(c, 20);
  c.flag('fire_on');
  yield* until(c, () => liftY(c) <= TOP + 0.5, 0, 3000, 'the lift to reach the top with both');
  yield* go(c, 13);
  yield* go(c, 2);
};
const waterWaitsBesideTheLift = function* (c) {
  yield* go(c, 23);
  yield* waitFlag(c, 'fire_on');
  yield* until(c, () => liftY(c) <= TOP + 0.5, 0, 3000, 'the lift to reach the top');
};
// 2. Water tries to wind from the lava loop herself, so that Fire can ride first.
const waterTakesTheLavaLoop = function* (c) {
  yield* go(c, 22);
  yield* jump(c, -1, { hold: 14, steerUntil: 18 }); //    over the lift platform
  yield* go(c, 10);
  yield* go(c, 4); //                                      into the lava crawl
};
const fireWaitsOutOfTheWay = function* (c) {
  yield* go(c, 30);
  yield* until(c, () => c.ent('clockF').s.on === 1, 0, 3000, 'somebody to wind the lava clock');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire, water },
      shortcuts: [
        { name: 'Fire presses once and runs back to ride the lift', scripts: { fire: firePressesAndRuns, water: waterWaitsBesideTheLift }, maxTicks: 3000 },
        { name: 'Water winds from the lava loop so Fire can ride first', scripts: { fire: fireWaitsOutOfTheWay, water: waterTakesTheLavaLoop }, maxTicks: 3000 },
      ],
    },
  ],
  roles: {
    'fire,water': {
      fire: 'Winds the clock from the lava loop, lap after lap, while Water rides the big lift up; then rides up himself.',
      water: 'Rides up first, waits until Fire is aboard at the bottom, then winds from the water loop and freezes the pool for him.',
    },
  },
};
