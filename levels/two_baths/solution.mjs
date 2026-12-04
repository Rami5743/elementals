// Two Baths. The far pan carries 2 of its own, so the near pan goes down only under all three loads
// (Fire, Water and the crate pull 1 each): Water has to ride down into the LAVA bath as ballast,
// and the crate she pushes off into the lava, onto the plate that holds her own door, is what
// takes her back up. Then she drops into her own bath and holds Fire's door from there.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const rope = (c) => c.ent('rope').s;
const crate = (c) => c.ent('crate').s;
const DOWN = 6 * TILE;

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 6); // onto the left half of the near pan: 1 against 2, nothing moves
  c.flag('water-aboard');
  // ride down into the lava bath under Fire and the crate (the gem hangs over the bottom stop)
  yield* until(c, () => rope(c).d >= DOWN - 1, 0, 1500, 'the ride down');
  yield* waitFlag(c, 'fire-off');
  // push the crate off the pan into the lava, without following it: the pan rises at once
  yield* until(c, () => crate(c).x >= 8 * TILE - 2 || c.cx >= 8 * TILE - 12, IN_RIGHT, 300, 'the crate off the pan');
  yield* until(c, () => rope(c).d <= 0 && c.me.grounded === 1, 0, 900, 'the ride up');
  // along the hall, through the moat, up the step and down the far shaft into the water bath
  yield* go(c, 25);
  yield* go(c, 29);
  yield* jump(c, 1, { steerUntil: 31 });
  yield* go(c, 32);
  yield* until(c, () => c.bottom >= 14 * TILE - 1 && c.me.grounded === 1, IN_RIGHT, 400, 'the drop down the far shaft');
  yield* go(c, 30); // onto the plate under the water: Fire's door opens
  c.flag('water-on-plate');
  yield* until(c, () => c.player('fire').inDoor === 1, 0, 1500, 'Fire to get home');
  yield* go(c, 24); // her own door is held by the crate floating in the lava
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* waitFlag(c, 'water-aboard');
  yield* go(c, 16);
  // the crate onto the right half of the pan, against Water: 2 against 2, still nothing
  yield* until(c, () => crate(c).x <= 7 * TILE, IN_LEFT, 600, 'the crate onto the pan');
  yield* go(c, 8.6);
  // up onto the crate: three loads against two, and down it all goes
  yield* jump(c, -1, { hold: 14, steerUntil: 7.4 });
  yield* until(c, () => rope(c).d >= DOWN - 1, 0, 1500, 'the ride down');
  yield* go(c, 10); // off the crate into the lava, past the plate, for the gem
  c.flag('fire-off');
  yield* until(c, () => rope(c).d <= 0, 0, 900, 'Water to be lifted out');
  yield* until(c, () => c.has('water-on-plate') && c.ent('firegate').s.open >= 150, 0, 3000, 'his door');
  yield* go(c, 13);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'water'], scripts: { fire, water }, shortcuts: [] }],
  roles: {
    'fire,water': {
      fire: 'Loads the crate and rides it down as the third weight; his door is held from the water bath.',
      water: 'Rides into the lava bath as ballast, pushes the crate off onto her own door\'s plate and so is lifted out, then holds Fire\'s door from her bath.',
    },
  },
};
