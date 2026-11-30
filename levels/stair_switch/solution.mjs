// Stair Switch: three doors, three levers, and every lever flips two of the doors.
// So the number of open doors is always even: the three are never open together.
import { IN_DOWN, IN_INTERACT, IN_JUMP, TILE, go, until, wait } from '../_lib.mjs';

const open = (c, p) => c.ent(`p${p}a`).s.open >= 90 && c.ent(`p${p}b`).s.open >= 90;
const shut = (c, p) => !open(c, p);

/** Drop through the hatch you are standing on, into your nook. */
function* drop(c) {
  for (let t = 0; t < 40 && c.bottom <= 18 * TILE; t++) yield IN_DOWN;
  yield* until(c, () => c.me.grounded === 1, 0, 120, `${c.me.element} to land in the nook`);
}
/** Jump back up through the hatch overhead. */
function* climbOut(c) {
  for (let t = 0; t < 20; t++) yield IN_JUMP;
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * TILE, 0, 120, `${c.me.element} to climb out`);
}
function* pull(c) { yield IN_INTERACT; yield 0; yield* wait(c, 30); }
/** Down the hatch at x, along the nook to the lever three tiles right, pull, and back up. */
function* nookPull(c, hx) {
  yield* go(c, hx);
  yield* drop(c);
  yield* go(c, hx + 3);
  yield* pull(c);
  yield* go(c, hx);
  yield* climbOut(c);
}

// 1. Fire's lever is the only one anybody can reach at the start: doors 0 and 2 open.
// 3. Later Fire waits in room 2 and walks home when the last door opens.
const fire = function* (c) {
  yield* nookPull(c, 5);
  c.flag('fire-pulled');
  yield* until(c, () => open(c, 0), 0, 300, 'door 0');
  yield* go(c, 23);
  yield* until(c, () => open(c, 2) && c.has('air-again'), 0, 3000, 'the last door');
  yield* go(c, 34);
};

// 2. Air's lever (room 1) opens door 1 and shuts door 2 again.
// 4. After Water has shut doors 0 and 1, Air pulls again: doors 1 and 2 open together.
const air = function* (c) {
  yield* until(c, () => c.has('fire-pulled') && open(c, 0), 0, 1200, 'door 0');
  yield* go(c, 14);
  yield* drop(c);
  yield* go(c, 17);
  yield* pull(c);
  c.flag('air-pulled');
  yield* until(c, () => c.has('water-pulled'), 0, 3000, 'Water to pull');
  yield* pull(c);
  c.flag('air-again');
  yield* go(c, 14);
  yield* climbOut(c);
  yield* go(c, 38);
};

// 3. Water crosses into room 2 and pulls her lever: doors 0 and 1 shut, Air is cut off.
const water = function* (c) {
  yield* until(c, () => open(c, 0) && c.has('fire-pulled'), 0, 1200, 'door 0');
  yield* go(c, 12);
  yield* until(c, () => open(c, 1), 0, 1200, 'door 1');
  yield* nookPull(c, 24);
  c.flag('water-pulled');
  yield* go(c, 26);
  yield* until(c, () => open(c, 2) && c.has('air-again'), 0, 3000, 'the last door');
  yield* until(c, () => c.player('fire').x > 31 * TILE, 0, 600, 'Fire ahead');
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'air'],
      scripts: { fire, water, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,air': {
      fire: 'Pulls the only lever anyone can reach at the start, which opens the first and last doors.',
      water: 'Pulls her lever in the third room, shutting both doors around her and cutting Air off, so that Air\'s second pull opens the way home.',
      air: 'Pulls twice: once to open the middle door, and again after Water, which opens the middle and last doors together.',
    },
  },
};
