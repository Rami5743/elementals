// Leapfrog: nobody can jump onto either shelf, and nobody can jump onto either shelf from a
// partner who is standing still. Ride a partner's jump and jump off at the top of it: that throw
// is the only way up.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, leap, until, interact, wait } from '../../kit.mjs';

const ROW = (r) => r * TILE;

// Climb onto the partner's head (the partner stands still at `at`).
function* mount(c, at) {
  yield* leap(c, at);
  yield* until(c, () => c.me.grounded === 1 && c.bottom < c.player(c.me.element === 'fire' ? 'water' : 'fire').y + 4, 0, 120, 'to settle on the partner');
}

// The base: jump straight up, full height, when the rider says so.
function* base(c, flag) {
  yield* until(c, () => c.has(flag), 0, 3000, `the rider (${flag})`);
  yield* wait(c, 10);
  for (let t = 0; t < 30; t++) yield IN_JUMP;
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing after the throw');
}

// The rider: wait for the base's jump to be `delay` ticks old, then jump, and steer `dir`
// once the feet are above `shelfRow`, until landing.
function* ride(c, flag, delay, dir, shelfRow) {
  const partner = c.me.element === 'fire' ? 'water' : 'fire';
  c.flag(flag);
  yield* until(c, () => c.player(partner).grounded === 0, 0, 200, 'the base to jump');
  yield* wait(c, delay);
  let t = 0;
  for (; t < 400; t++) {
    const bits = (t < 30 ? IN_JUMP : 0) | (c.bottom < ROW(shelfRow) - 2 ? dir : 0);
    yield bits;
    if (t > 5 && c.me.grounded === 1) return;
  }
  throw new Error(`${c.me.element} never landed after the throw`);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // Hall A: Water is the base, Fire is thrown onto the lava shelf.
  yield* until(c, () => c.player('water').grounded === 1 && Math.abs(c.player('water').x + 11 - 5.5 * TILE) < 6, 0, 600, 'Water at the throwing spot');
  yield* mount(c, 5);
  yield* ride(c, 'throwFire', 14, IN_LEFT, 15);
  yield* go(c, 1); // the gem
  yield* go(c, 2);
  yield* interact(c); // the lever opens Water's door
  c.flag('lever');
  // Down off the shelf and through the door into Hall B.
  yield* until(c, () => c.ent('door').s.open >= 90, 0, 300, 'the door');
  yield* go(c, 17);
  c.flag('fireAtB');
  // Hall B: Fire is the base, Water is thrown onto the water shelf.
  yield* base(c, 'throwWater');
  c.flag('thrown');
  // Under the shelf to the shaft; Water's plate brings the lift down.
  yield* go(c, 25.5);
  yield* until(c, () => c.ent('lift').s.d >= 7 * TILE - 1, 0, 900, 'the lift to come down');
  yield* go(c, 27.5);
  c.flag('aboard');
  yield* until(c, () => c.ent('lift').s.d <= 0.5, 0, 900, 'the lift to come up');
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 5);
  yield* base(c, 'throwFire');
  // Wait for the door, walk into Hall B and stand clear of Fire's landing.
  yield* until(c, () => c.has('lever') && c.ent('door').s.open >= 90, 0, 1500, 'the door');
  yield* go(c, 15);
  yield* until(c, () => c.has('fireAtB'), 0, 900, 'Fire at the throwing spot');
  yield* mount(c, 17);
  yield* ride(c, 'throwWater', 14, IN_RIGHT, 15);
  yield* go(c, 21); // the gem
  yield* go(c, 22); // the plate: the lift comes down
  yield* until(c, () => c.has('aboard'), 0, 1500, 'Fire on the lift');
  yield* go(c, 20.5); // let go: the lift carries Fire up
  yield* until(c, () => c.ent('lift').s.d <= 0.5 && c.player('fire').x > 30 * TILE, 0, 900, 'Fire clear of the lift');
  yield* leap(c, 24);
  yield* go(c, 32);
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
      fire: 'Is thrown onto the lava shelf to pull the lever, then throws Water and rides her lift.',
      water: 'Throws Fire onto the lava shelf, is thrown onto the water shelf, and works the lift by letting go.',
    },
  },
};
