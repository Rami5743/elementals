// Leapfrog: nobody can jump onto any of the shelves, and nobody can jump onto them from a partner
// who is standing still. Ride a partner's jump and jump off near the top of it: that throw is the
// only way up.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, leap, until, interact, wait, drop } from '../../kit.mjs';

const ROW = (r) => r * TILE;
const other = (c) => (c.me.element === 'fire' ? 'water' : 'fire');

// Climb onto the partner's head (the partner stands still at `at`).
function* mount(c, at) {
  yield* leap(c, at);
  yield* until(c, () => c.me.grounded === 1 && c.bottom < c.player(other(c)).y + 4, 0, 120, 'to settle on the partner');
}

// The base: jump straight up, full height, when the rider says so.
function* base(c, flag) {
  yield* until(c, () => c.has(flag), 0, 3000, `the rider (${flag})`);
  yield* wait(c, 10);
  for (let t = 0; t < 30; t++) yield IN_JUMP;
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing after the throw');
}

// The rider: wait until the base's jump is `delay` ticks old, then jump, and steer `dir` once the
// feet are above `shelfRow`, until landing.
function* ride(c, flag, delay, dir, shelfRow) {
  c.flag(flag);
  yield* until(c, () => c.player(other(c)).grounded === 0, 0, 200, 'the base to jump');
  yield* wait(c, delay);
  for (let t = 0; t < 400; t++) {
    yield (t < 30 ? IN_JUMP : 0) | (c.bottom < ROW(shelfRow) - 2 ? dir : 0);
    if (t > 5 && c.me.grounded === 1) return;
  }
  throw new Error(`${c.me.element} never landed after the throw`);
}

// Stand still at the throwing spot `x` (tile centre) until the partner arrives there.
const standingAt = (c, who, x) => c.player(who).grounded === 1 && Math.abs(c.player(who).x + 11 - (x + 0.5) * TILE) < 6;

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // Fire starts up on the lava, at the Hall B end of the tunnel. Nothing up here helps yet: back
  // through the tunnel, off the end of the shelf, down into Hall A to be Water's base.
  yield* go(c, 4);
  c.flag('fireBase');
  // Hall A, first: Fire is the base, Water is thrown onto her rock perch for her gem. It has to
  // come first: once Fire is up on the lava again he leaves Hall A for good.
  yield* base(c, 'throwWaterA');
  yield* go(c, 6);
  c.flag('fireAside');
  // Then Water is the base, Fire is thrown onto the lava shelf (4 up: a forgiving throw).
  yield* until(c, () => standingAt(c, 'water', 4), 0, 600, 'Water at the throwing spot');
  yield* mount(c, 4);
  yield* ride(c, 'throwFire', 14, IN_RIGHT, 18);
  yield* go(c, 9); // the gem
  yield* go(c, 7);
  yield* interact(c); // lever off: Water's door opens (and the lift is disarmed)
  c.flag('lever');
  yield* until(c, () => c.player('water').x > 13.5 * TILE, 0, 1200, 'Water through her door');
  yield* interact(c); // lever on again: her door shuts behind her, the lift is armed
  // Fire's own way east: the lava tunnel, then down off the ledge into Hall B.
  yield* go(c, 14);
  yield* go(c, 22);
  c.flag('fireAtB');
  // Hall B: Fire is the base, Water is thrown onto the water shelf (5 up: the hard throw).
  yield* base(c, 'throwWater');
  // Under the shelf to the shaft; Water's plate brings the lift down.
  yield* until(c, () => c.has('onPlate'), 0, 900, 'Water on the plate');
  yield* go(c, 26);
  yield* until(c, () => c.ent('lift').s.d >= 8 * TILE - 1, 0, 900, 'the lift to come down');
  yield* go(c, 27.9); // the right half of the lift, leaving room for Water
  c.flag('aboard');
  yield* until(c, () => c.ent('lift').s.d <= 0.5, 0, 900, 'the lift to come up');
  yield* until(c, () => c.has('waterUp'), 0, 900, 'Water up');
  yield* go(c, 34); // out of Water's way, beside where she will throw him from
  c.flag('fireAtPerch');
  yield* until(c, () => standingAt(c, 'water', 32), 0, 600, 'Water at the last throwing spot');
  yield* mount(c, 32);
  yield* ride(c, 'throwLast', 14, IN_RIGHT, 13);
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 8.5); // under the lava shelf, out of the way of Fire coming down
  yield* until(c, () => c.has('fireBase') && standingAt(c, 'fire', 4), 0, 900, 'Fire at the throwing spot');
  yield* go(c, 5.5);
  yield* mount(c, 4);
  yield* ride(c, 'throwWaterA', 14, IN_LEFT, 21);
  yield* go(c, 1); // her first gem
  yield* until(c, () => c.has('fireAside'), 0, 600, 'Fire out of the way');
  yield* go(c, 4);
  yield* base(c, 'throwFire');
  yield* until(c, () => c.has('lever') && c.ent('door').s.open >= 60, 0, 1500, 'the door');
  yield* go(c, 18);
  yield* until(c, () => c.has('fireAtB'), 0, 900, 'Fire at the throwing spot');
  yield* go(c, 20.5);
  yield* mount(c, 22);
  yield* ride(c, 'throwWater', 14, IN_RIGHT, 17);
  yield* go(c, 25); // the gem
  yield* go(c, 26); // the plate: the lift comes down
  c.flag('onPlate');
  yield* until(c, () => c.has('aboard'), 0, 1500, 'Fire on the lift');
  yield* go(c, 25); // let go: the lift sets off up with Fire ...
  // ... and catch it as it comes past the shelf: jump as it rises into reach.
  const liftTop = () => c.ent('lift').s.y;
  yield* until(c, () => liftTop() <= ROW(15) + 24, 0, 600, 'the lift to come by');
  for (let t = 0; t < 120; t++) {
    yield (t < 20 ? IN_JUMP : 0) | IN_RIGHT;
    if (t > 4 && c.me.grounded === 1) break;
  }
  yield* until(c, () => c.ent('lift').s.d <= 0.5, 0, 600, 'the lift to reach the top');
  c.flag('waterUp');
  yield* until(c, () => c.has('fireAtPerch'), 0, 600, 'Fire to move along');
  yield* go(c, 32);
  yield* base(c, 'throwLast');
  yield* until(c, () => c.player('fire').y < ROW(8), 0, 600, 'Fire on the perch');
  // Home is under the floor: down through the trapdoor and along the passage.
  yield* go(c, 33);
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= ROW(20), 0, 300, 'the bottom of the chute');
  yield* go(c, 31);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire, water },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water': {
      fire: 'Is thrown onto the lava shelf to pull the lever, throws Water onto her shelf, rides the lift up, and is thrown onto his perch.',
      water: 'Throws Fire onto the lava shelf, is thrown onto the water shelf, brings the lift down and catches it on its way back up, then throws Fire home.',
    },
  },
};
