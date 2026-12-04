// Two Baths. The far pan carries 2 of its own, so the near pan goes down only under all three loads
// (Fire, Water and the crate pull 1 each on a rope): Water has to ride down into the LAVA bath as
// ballast, and the crate she pushes off into the lava, onto the plate that holds her own door, is
// what takes her back up. Then she drops into her own bath, holds Fire's door from there, and
// climbs out of it to her own.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const rope = (c) => c.ent('rope').s;
const crate = (c) => c.ent('crate').s;
const DOWN = 6 * TILE;

/** Climb a one-tile chimney of one-way ledges until the feet are at row `row`. */
function* climb(c, row) {
  for (let i = 0; i < 12 && c.bottom > row * TILE + 1; i++) {
    yield* wait(c, 4);
    yield* jump(c, 0, { hold: 16 });
  }
  if (c.bottom > row * TILE + 1) throw new Error(`water could not climb to row ${row} (at ${c.bottom / TILE})`);
}

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // the crate floats in the moat behind a lump of ice; once Fire has melted it, wade in behind it
  yield* until(c, () => c.has('fire-up'), 0, 1500, 'Fire to clear the way');
  yield* go(c, 24.5);
  yield* jump(c, 1, { steerUntil: 28.5 });
  yield* go(c, 28.5);
  // float it out and push it right along the hall, until the wall stops it on the near pan
  yield* until(c, () => crate(c).x <= 6 * TILE + 2, IN_LEFT, 1500, 'the crate onto the near pan');
  c.flag('loaded'); // crate and Water: 2 against the far pan's 2, nothing moves
  yield* until(c, () => rope(c).d >= DOWN - 1, 0, 1500, 'the ride down');
  yield* waitFlag(c, 'fire-off');
  // push the crate off the pan into the lava, onto the plate, without following it
  yield* until(c, () => crate(c).x <= 5 * TILE + 2 || c.cx <= 6 * TILE + 12, IN_LEFT, 300, 'the crate off the pan');
  yield* until(c, () => rope(c).d <= 0 && c.me.grounded === 1, 0, 900, 'the ride up');
  // along the hall, through the moat, up the step and down the far shaft into the water bath
  yield* go(c, 29);
  yield* jump(c, 1, { steerUntil: 31 });
  yield* go(c, 32);
  yield* until(c, () => c.bottom >= 14 * TILE - 1 && c.me.grounded === 1, IN_RIGHT, 400, 'the drop down the far shaft');
  yield* go(c, 30); // onto the plate under the water: Fire's door opens
  c.flag('water-on-plate');
  yield* until(c, () => c.player('fire').inDoor === 1, 0, 1500, 'Fire to get home');
  // out of her own bath by the chimney; her door at the top is held by the crate in the lava
  yield* go(c, 36);
  yield* climb(c, 4);
  yield* jump(c, 1, { steerUntil: 37.4 });
  yield* go(c, 38);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 24);
  yield* until(c, () => c.ent('pen').s.gone === 1, IN_RIGHT, 300, 'the ice to melt');
  // out of the crate's way: up on the shelf
  yield* go(c, 18.5);
  yield* jump(c, -1, { steerUntil: 16.6 });
  yield* until(c, () => c.bottom <= 7 * TILE + 1 && c.me.grounded === 1, 0, 120, 'the shelf');
  c.flag('fire-up');
  yield* waitFlag(c, 'loaded');
  yield* go(c, 9.5);
  // onto Water's head: three loads against two, and down it all goes
  yield* jump(c, -1, { steerUntil: 7.3 });
  yield* until(c, () => rope(c).d >= DOWN - 1, 0, 1500, 'the ride down');
  yield* jump(c, 1, { steerUntil: 10 }); // off into the lava, for the gem
  yield* go(c, 10);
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
      fire: 'Melts the ice that pens the crate in the moat, rides down on Water\'s head as the third weight, and waits in the lava for his door, which is held from the water bath.',
      water: 'Floats the crate out of the moat onto the near pan, rides into the lava bath as ballast, pushes the crate off onto her own door\'s plate and so is lifted out, holds Fire\'s door from her bath, and climbs out of it.',
    },
  },
};
