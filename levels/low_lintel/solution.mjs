// Low Lintel: a door that comes down onto somebody stays at their height, and only ever comes down.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, runJump, until, wait, waitFlag } from '../../kit.mjs';

const px = (x) => x * TILE;
const lintelOpen = (c) => c.ent('lintel').s.open;
const crate = (c) => c.ent('crate').s;
const stone = (c) => c.ent('stone').s;

/** Air: lays the crate on the plate, then brings it last through the sunken door. */
const air = function* (c) {
  // 1. push the crate onto the plate: the lintel opens while it lies there
  yield* until(c, () => crate(c).x >= px(5) + 1, IN_RIGHT, 400, 'the crate onto the plate');
  c.flag('crate-on-plate');
  // 2. wait for Earth to stand under the lintel (Water is already on the freeze pad)
  yield* waitFlag(c, 'doorstop');
  // 3. push the crate off the plate, over the ice, and on under the lintel behind Earth
  yield* until(c, () => c.tx >= 26.2, IN_RIGHT, 1500, 'the crate through the lintel');
  c.flag('air-through');
  // 4. wait for the others to go home, then follow
  yield* until(c, () => c.player('water').inDoor === 1, 0, 2000, 'Water home');
  yield* jump(c, 1, { steerUntil: 30 });
  yield* jump(c, 0); // the gem up in the loft
  yield* runJump(c, 31, 32.2, 34.6);
  yield* go(c, 35);
};

/** Earth: takes the stone over the ice to the heavy plate, then holds the lintel up with its head. */
const earth = function* (c) {
  yield* until(c, () => c.ent('pad').s.on === 1 && lintelOpen(c) >= 96, 0, 1500, 'Water on the pad');
  yield* until(c, () => stone(c).x >= px(28) + 1, IN_RIGHT, 2000, 'the stone onto the heavy plate');
  // back under the lintel, while the crate still holds it open
  yield* go(c, 22);
  c.flag('doorstop');
  // the crate arrives; step out ahead of it so the door comes down onto the crate
  yield* until(c, () => crate(c).x + 30 >= c.me.x - 3, 0, 2000, 'the crate to reach the lintel');
  yield* go(c, 26.4);
  yield* jump(c, 1, { steerUntil: 31 });
  yield* go(c, 31);
  yield* until(c, () => c.ent('gate').s.open >= 90, 0, 2000, 'the gate');
  yield* runJump(c, 31, 32.2, 34.6);
  yield* go(c, 37);
};

/** Water: wades the lake, climbs to the freeze pad beyond the lintel and keeps the lake frozen. */
const water = function* (c) {
  yield* until(c, () => lintelOpen(c) >= 96, 0, 600, 'the lintel to open');
  yield* go(c, 26.5);
  yield* jump(c, -1, { steerUntil: 24.5 });
  yield* go(c, 24.5);
  // hold the pad until Air is over the lake
  yield* until(c, () => c.has('air-through'), 0, 3000, 'Air over the lake');
  yield* until(c, () => c.ent('gate').s.open >= 90, 0, 2000, 'the gate');
  yield* jump(c, 1, { steerUntil: 30 });
  yield* go(c, 30);
  yield* until(c, () => c.player('earth').x > px(34), 0, 600, 'Earth to go first');
  yield* runJump(c, 30, 32.2, 34.6);
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['water', 'earth', 'air'],
      scripts: { water, earth, air },
      shortcuts: [],
    },
  ],
  roles: {
    'water,earth,air': {
      water: 'Keeps the lake frozen from the far side of the lintel while the stone, the crate and Air cross it.',
      earth: 'Takes the stone to the heavy plate, then stands under the lintel so the crate can leave the plate.',
      air: 'Lays the crate on the plate, and at the end is the only one who can follow it under the door it lowers.',
    },
  },
};
