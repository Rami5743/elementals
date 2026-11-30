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

// The base: jump straight up, full height, when the rider says so. `still` is the cheat: stay
// standing and let the rider jump off a head that is not moving.
function* base(c, flag, still = false) {
  yield* until(c, () => c.has(flag), 0, 3000, `the rider (${flag})`);
  if (still) { yield* wait(c, 150); return; }
  yield* wait(c, 10);
  for (let t = 0; t < 30; t++) yield IN_JUMP;
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing after the throw');
}

// The rider: wait until the base's jump is `delay` ticks old, then jump, and steer `dir` once the
// feet are above `shelfRow`, until landing. With `still`, the base is not going to jump: jump off
// the standing head straight away.
function* ride(c, flag, delay, dir, shelfRow, still = false) {
  c.flag(flag);
  if (still) yield* wait(c, 20);
  else {
    yield* until(c, () => c.player(other(c)).grounded === 0, 0, 200, 'the base to jump');
    yield* wait(c, delay);
  }
  for (let t = 0; t < 400; t++) {
    yield (t < 30 ? IN_JUMP : 0) | (c.bottom < ROW(shelfRow) - 2 ? dir : 0);
    if (t > 5 && c.me.grounded === 1) return;
  }
  throw new Error(`${c.me.element} never landed after the throw`);
}

// Is `who` standing still at the throwing spot `x`?
const standingAt = (c, who, x) => c.player(who).grounded === 1 && Math.abs(c.player(who).x + 11 - (x + 0.5) * TILE) < 6;

// The intended route, with switches for the cheats in `shortcuts` below.
const makeFire = (v = {}) => function* (c) {
  c.flag('fireBase');
  // Hall A, first: Fire is the base, Water is thrown onto her rock perch for her gem. It has to
  // come first: once Fire is up on the lava again he leaves Hall A for good.
  yield* base(c, 'throwWaterA');
  yield* go(c, 6);
  c.flag('fireAside');
  // Then Water is the base, and Fire is thrown onto the lava shelf (5 up).
  yield* until(c, () => standingAt(c, 'water', 4), 0, 600, 'Water at the throwing spot');
  yield* mount(c, 4);
  yield* ride(c, 'throwFire', 14, IN_RIGHT, 18, v.standingLA);
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= ROW(15), 0, 30, 'fire up on the lava shelf');
  yield* go(c, 9); // the gem
  yield* go(c, 7);
  yield* interact(c); // lever off: Water's door opens and stays open (and the lift is disarmed)
  c.flag('lever');
  yield* until(c, () => c.ent('door').s.open >= 60, 0, 300, 'the door');
  // The cheat skips this: put the lever back on. The door is latched open now; the lift only
  // answers Water's plate while the lever is on.
  if (!v.leverOff) yield* interact(c);
  // Down off the west end of the shelf, and through the door behind Water.
  yield* go(c, 5);
  yield* until(c, () => c.player('water').x > 15 * TILE, 0, 1200, 'Water through her door');
  yield* go(c, 22);
  c.flag('fireAtB');
  // Hall B: Fire is the base, Water is thrown onto the water shelf (5 up).
  yield* base(c, 'throwWater');
  // Under the shelf to the shaft; Water's plate brings the lift down.
  yield* until(c, () => c.has('onPlate'), 0, 900, 'Water on the plate');
  yield* go(c, 26);
  yield* until(c, () => c.ent('lift').s.d >= 10 * TILE - 1, 0, 900, 'the lift to come down');
  yield* go(c, 27.9); // the right half of the lift, leaving room for Water
  c.flag('aboard');
  yield* until(c, () => c.ent('lift').s.d <= 0.5, 0, 900, 'the lift to come up');
  yield* until(c, () => c.has('waterUp'), 0, 900, 'Water up');
  yield* go(c, 34); // out of Water's way, beside where she will throw him from
  c.flag('fireAtPerch');
  yield* until(c, () => standingAt(c, 'water', 32), 0, 600, 'Water at the last throwing spot');
  yield* mount(c, 32);
  yield* ride(c, 'throwLast', 14, IN_RIGHT, 11, v.standingLast);
  yield* go(c, 37);
};

const makeWater = (v = {}) => function* (c) {
  yield* until(c, () => c.has('fireBase') && standingAt(c, 'fire', 4), 0, 900, 'Fire at the throwing spot');
  yield* go(c, 5.5);
  yield* mount(c, 4);
  yield* ride(c, 'throwWaterA', 14, IN_LEFT, 21);
  yield* go(c, 1); // her first gem
  yield* until(c, () => c.has('fireAside'), 0, 600, 'Fire out of the way');
  yield* go(c, 4);
  yield* base(c, 'throwFire', v.standingLA);
  yield* until(c, () => c.has('lever') && c.ent('door').s.open >= 60, 0, 1500, 'the door');
  yield* go(c, 18);
  yield* until(c, () => c.has('fireAtB'), 0, 900, 'Fire at the throwing spot');
  yield* go(c, 20.5);
  yield* mount(c, 22);
  if (v.straightUp) {
    // The cheat: be thrown straight at the top of the lift shaft (the storey's floor, 10 up).
    yield* ride(c, 'throwWater', 14, IN_RIGHT, 13);
    yield* until(c, () => c.me.grounded === 1 && c.bottom <= ROW(10), 0, 60, 'water up on the storey');
  }
  yield* ride(c, 'throwWater', 14, IN_RIGHT, 17);
  yield* go(c, 25); // the gem
  yield* go(c, 26); // the plate: the lift comes down
  c.flag('onPlate');
  yield* until(c, () => c.has('aboard'), 0, 1500, 'Fire on the lift');
  yield* go(c, 25); // let go: the lift sets off up with Fire ...
  if (v.noCatch) {
    // The cheat: let it go up without her, then jump from the shelf to where it stops (5 up).
    yield* until(c, () => c.ent('lift').s.d <= 0.5, 0, 900, 'the lift to reach the top');
    yield* jumpRight(c);
    yield* until(c, () => c.me.grounded === 1 && c.bottom <= ROW(10), 0, 60, 'water up on the storey');
  }
  // ... and get on it on its way back up: jump as it rises into reach.
  yield* until(c, () => c.ent('lift').s.y <= ROW(15) + 24, 0, 600, 'the lift to come by');
  yield* jumpRight(c);
  yield* until(c, () => c.ent('lift').s.d <= 0.5, 0, 600, 'the lift to reach the top');
  c.flag('waterUp');
  yield* until(c, () => c.has('fireAtPerch'), 0, 600, 'Fire to move along');
  yield* go(c, 32);
  yield* base(c, 'throwLast', v.standingLast);
  yield* until(c, () => c.player('fire').y < ROW(6), 0, 600, 'Fire on the perch');
  // Home is under the floor: down through the trapdoor and along the passage.
  yield* go(c, 33);
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= ROW(20), 0, 300, 'the bottom of the chute');
  yield* go(c, 31);
};

function* jumpRight(c) {
  for (let t = 0; t < 120; t++) {
    yield (t < 20 ? IN_JUMP : 0) | IN_RIGHT;
    if (t > 4 && c.me.grounded === 1) return;
  }
}

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire: makeFire(), water: makeWater() },
      shortcuts: [
        {
          name: 'Fire climbs onto the lava shelf from a partner who is standing still',
          scripts: { fire: makeFire({ standingLA: true }), water: makeWater({ standingLA: true }) },
        },
        {
          name: 'Fire leaves the lever off and walks through Water\'s door with her',
          scripts: { fire: makeFire({ leverOff: true }), water: makeWater() },
        },
        {
          name: 'Water is thrown straight up the lift shaft to the storey',
          scripts: { fire: makeFire(), water: makeWater({ straightUp: true }) },
        },
        {
          name: 'Water lets the lift go without her and jumps up after it',
          scripts: { fire: makeFire(), water: makeWater({ noCatch: true }) },
        },
        {
          name: 'Fire climbs onto his perch from a partner who is standing still',
          scripts: { fire: makeFire({ standingLast: true }), water: makeWater({ standingLast: true }) },
        },
      ],
    },
  ],
  roles: {
    'fire,water': {
      fire: 'Comes down off the lava to throw Water onto her perch, is thrown onto the lava shelf, lets Water through her door and shuts it again to arm the lift, throws Water onto her shelf, rides the lift up, and is thrown onto his perch.',
      water: 'Is thrown onto her perch for her gem, throws Fire onto the lava, is thrown onto the water shelf, brings the lift down for Fire and gets on it on its way back up, throws Fire home, and drops through the trapdoor to her own door.',
    },
  },
};
