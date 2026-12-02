// Top Hat: the wind lifts anybody bareheaded, and nobody wearing the crate. Water puts the crate on
// in her pool, walks out onto the floor of the windwell (the only one who can stand there) and
// drops through it, leaving the crate on the plate that holds the upstairs door for Fire.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, drop, wait } from '../../kit.mjs';

const landed = (c) => c.me.grounded === 1;

/** Ride the updraft from the floor of the well and step off onto the gallery at x. */
function* rideUp(c, from, to) {
  yield* go(c, from);
  const dir = to > from ? IN_RIGHT : IN_LEFT;
  yield* until(c, () => c.me.y < 6 * TILE, dir === IN_RIGHT ? IN_LEFT : IN_RIGHT, 600, 'the wind to lift');
  yield* until(c, () => c.bottom <= 8 * TILE && landed(c) && Math.abs(c.tx - to) < 0.6, dir, 600, 'to step off at the gallery');
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // 1. Up the windwell, bareheaded, to the gallery; the gem at its far end.
  yield* until(c, () => c.tx > 17.7, IN_RIGHT, 600, 'Fire to walk into the well');
  yield* until(c, () => c.me.y < 5 * TILE, 0, 600, 'Fire to rise');
  yield* until(c, () => landed(c) && c.bottom === 8 * TILE, IN_LEFT, 600, 'Fire to step off onto the gallery');
  yield* go(c, 2);
  c.flag('fire-up');
  // 2. Hold the hall door for Water from the gallery plate.
  yield* go(c, 8);
  yield* until(c, () => c.player('water').inDoor === 1, 0, 3000, 'Water to get home');
  // 3. The crate lies on the well floor plate: the gallery door stands open. Home.
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* until(c, () => c.player('fire').y < 12 * TILE, 0, 600, 'Fire to go up the well');
  // 1. Into the pool, under the grating, and up through it: Water is wearing the crate.
  yield* go(c, 5);
  yield* jump(c, 0);
  yield* until(c, () => landed(c) && c.bottom === 16 * TILE, 0, 120, 'Water to land on the hat stand');
  yield* go(c, 7);
  yield* until(c, () => landed(c) && c.bottom === 18 * TILE, IN_RIGHT, 120, 'Water to come down');
  // 2. Out onto the floor of the well: the hat keeps her on the ground.
  yield* until(c, () => c.has('fire-up'), 0, 2000, 'Fire to be up');
  yield* go(c, 18);
  yield* wait(c, 20);
  // 3. Drop through the grating: the crate stays on the plate, and the gallery door opens.
  yield* drop(c);
  yield* until(c, () => landed(c) && c.bottom === 20 * TILE, 0, 120, 'Water to land in the pit');
  yield* go(c, 20);
  yield* go(c, 21);
  yield* jump(c, 1, { steerUntil: 22.5 });
  // 4. Through the hall door Fire holds, home.
  yield* go(c, 37);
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
      fire: 'rides the wind to the gallery and holds the hall door for Water',
      water: 'wears the crate across the floor of the well and leaves it on the plate',
    },
  },
};
