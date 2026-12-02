// Chock and Block: Fire rides the cage, Earth (with Air on its head) is the counterweight on the
// geared pan, and the crate under the geared pan stops the cage at the torch corridor halfway up.
import { IN_LEFT, IN_RIGHT, IN_DOWN, IN_JUMP, TILE, go, jump, until, wait } from '../../kit.mjs';

const rope = (c) => c.ent('rope').s;
const cageTop = (c) => 10.9375 * TILE + rope(c).d; // pixel y of the cage (first platform)
const T = (row) => row * TILE;

/** Climb a stack of one-way ledges straight up until standing on `row`. */
function* climbTo(c, row, max = 12) {
  for (let i = 0; i < max && c.bottom > T(row) + 1; i++) {
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'footing before a climb');
    yield 0;
    yield* jump(c, 0, { hold: 20 });
    yield* until(c, () => c.me.grounded === 1 && c.me.vy === 0, 0, 120, 'landing on a ledge');
  }
  if (c.bottom > T(row) + 1) throw new Error(`${c.me.element} could not climb to row ${row} (at ${(c.bottom / TILE).toFixed(2)})`);
}
/** Drop through one-way ledges until standing on `row`. */
function* dropTo(c, row) {
  for (let t = 0; t < 600; t++) {
    if (c.me.grounded === 1 && c.bottom >= T(row) - 1) return;
    yield c.me.grounded === 1 && t % 6 === 0 ? IN_DOWN : 0;
  }
  throw new Error(`${c.me.element} could not drop to row ${row} (at ${(c.bottom / TILE).toFixed(2)})`);
}
/** Wait until the rope has stopped moving. */
function* ropeStill(c, what, max = 3000) {
  let last = -1, still = 0;
  for (let t = 0; t < max; t++) {
    const d = rope(c).d;
    still = d === last ? still + 1 : 0;
    last = d;
    if (still >= 15) return;
    yield 0;
  }
  throw new Error(`rope never settled (${what})`);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 11.5);
  yield* jump(c, -1, { hold: 20, steerUntil: 9.6 }); // up the step to the lava corridor
  yield* go(c, 3); // through the lava, and down onto the cage
  yield* until(c, () => rope(c).d >= 9 * TILE - 1, 0, 900, 'the cage to reach the bottom');
  c.flag('raised');
  // ride back up when the counterweight boards; the chock stops the cage at the torch corridor
  yield* until(c, () => rope(c).d < 9 * TILE - 4, 0, 4000, 'the cage to start up');
  yield* ropeStill(c, 'cage at the middle');
  if (Math.abs(cageTop(c) - T(12)) > 1) throw new Error(`cage stopped at ${(cageTop(c) / TILE).toFixed(3)}, not the corridor`);
  yield* go(c, 6.5); // gem, torch
  yield* until(c, () => c.ent('torch').s.on === 1, IN_RIGHT, 120, 'the torch');
  c.flag('torch');
  yield* until(c, () => c.bottom >= T(20) - 1 && c.me.grounded === 1, IN_RIGHT, 300, 'the drop out of the corridor');
  yield* go(c, 12);
  yield* climbTo(c, 11);
  c.flag('fireUp');
  yield* go(c, 26);
  yield* until(c, () => c.ent('gate').s.open >= 6 * TILE - 2, 0, 600, 'the gate');
  yield* go(c, 29);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 13);
  yield* dropTo(c, 14); // ledge 12, then ledge 14
  yield* go(c, 15.5); // through the doorway, down onto the balcony
  yield* go(c, 16.5);
  yield* until(c, () => c.has('chocked'), 0, 3000, 'the chock');
  yield* go(c, 18); // onto the geared pan: alone, Earth only balances Fire
  c.flag('earthOn');
  yield* until(c, () => rope(c).d === 0, 0, 6000, 'the pan to reach the bottom');
  yield* until(c, () => c.has('airUp'), 0, 2000, 'Air out of the right well');
  yield* until(c, () => c.tx >= 23.2, IN_RIGHT, 600, 'the right well'); // off the pan to the right
  yield* climbTo(c, 11);
  yield* go(c, 26);
  yield* until(c, () => c.ent('gate').s.open >= 6 * TILE - 2, 0, 600, 'the gate');
  yield* go(c, 30);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 12);
  yield* dropTo(c, 20); // down the ladder well
  yield* go(c, 14.4);
  yield* until(c, () => c.has('raised'), 0, 2000, 'the geared pan to rise');
  // push the crate under the raised pan
  yield* until(c, () => c.ent('chock').s.x >= 18 * TILE + 1, IN_RIGHT, 400, 'the crate under the pan');
  c.flag('chocked');
  yield* go(c, 13);
  yield* climbTo(c, 14);
  yield* go(c, 15.5);
  yield* until(c, () => c.has('earthOn'), 0, 1200, 'Earth on the pan');
  yield* wait(c, 10);
  yield* jump(c, 1, { hold: 20, steerUntil: 18.5 }); // onto Earth's head
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'landing on Earth');
  yield* ropeStill(c, 'pan on the chock');
  // hop off onto the balcony: Earth alone keeps the pan pressed on the chock
  yield* jump(c, -1, { hold: 20, steerUntil: 16.5 });
  yield* until(c, () => c.has('fireUp'), 0, 2000, 'Fire back in the hall');
  yield* go(c, 15.4);
  yield* jump(c, -1, { hold: 20, steerUntil: 14.5 }); // up the lip into the doorway
  yield* go(c, 13);
  yield* dropTo(c, 20);
  yield* go(c, 17);
  // crawl under the pan and knock the chock out
  yield* until(c, () => c.tx >= 23.3, IN_RIGHT, 600, 'the chock out from under the pan and into the well');
  yield* climbTo(c, 11);
  c.flag('airUp');
  yield* go(c, 26);
  yield* until(c, () => c.ent('gate').s.open >= 6 * TILE - 2, 0, 600, 'the gate');
  yield* go(c, 31);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'earth', 'air'],
      scripts: { fire, earth, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,earth,air': {
      fire: 'Rides the cage down and back up, and lights the torch in the corridor where the chock stops it.',
      earth: 'The counterweight on the geared pan, trapped on it while the chock holds.',
      air: 'Pushes the chock under the raised pan, adds the weight Earth lacks, then crawls under the loaded pan and knocks the chock out.',
    },
  },
};
