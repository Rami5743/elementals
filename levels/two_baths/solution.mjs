// Two Baths. The far pan carries 2 of its own, so the near pan goes down only under all three loads
// (Fire, Water and the crate pull 1 each on a rope): Water has to ride down into the LAVA bath as
// ballast, and the crate she pushes off into the lava, onto the plate that holds her own door, is
// what takes her back up. Then she drops into her own bath, holds Fire's door from there, and
// climbs out of it to her own.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const rope = (c) => c.ent('rope').s;
const crate = (c) => c.ent('crate').s;
const DOWN = 5 * TILE;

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
  yield* until(c, () => c.bottom >= 13 * TILE - 1 && c.me.grounded === 1, IN_RIGHT, 400, 'the drop down the far shaft');
  yield* go(c, 30); // onto the plate under the water: Fire's door opens
  c.flag('water-on-plate');
  yield* until(c, () => c.player('fire').inDoor === 1, 0, 1500, 'Fire to get home');
  yield* go(c, 25); // the gem at the far end of her bath
  // out of her own bath by the chimney; her door at the top is held by the crate in the lava
  yield* go(c, 36);
  yield* climb(c, 3);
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

// ---- shortcuts that must fail ----

/** Both players on the near pan, no crate: 2 against the far pan's 2. */
const waterAloneOnPan = function* (c) {
  yield* go(c, 7);
  c.flag('on-pan');
  yield* wait(c, 900);
};
const fireOnHerHead = function* (c) {
  yield* waitFlag(c, 'on-pan');
  yield* go(c, 9.5);
  yield* jump(c, -1, { steerUntil: 7.3 });
  yield* until(c, () => rope(c).d >= DOWN - 1, 0, 600, 'the pan to go down under two players');
  yield* go(c, 13);
};

/** Water floats the crate onto the pan and steps off; Fire rides the crate down alone. */
const waterLoadsAndLeaves = function* (c) {
  yield* until(c, () => c.has('fire-up'), 0, 1500, 'Fire to clear the way');
  yield* go(c, 24.5);
  yield* jump(c, 1, { steerUntil: 28.5 });
  yield* go(c, 28.5);
  yield* until(c, () => crate(c).x <= 6 * TILE + 2, IN_LEFT, 1500, 'the crate onto the near pan');
  yield* go(c, 12);
  c.flag('loaded');
  yield* wait(c, 900);
};
const fireRidesTheCrate = function* (c) {
  yield* go(c, 24);
  yield* until(c, () => c.ent('pen').s.gone === 1, IN_RIGHT, 300, 'the ice to melt');
  yield* go(c, 18.5);
  yield* jump(c, -1, { steerUntil: 16.6 });
  c.flag('fire-up');
  yield* waitFlag(c, 'loaded');
  yield* go(c, 8.5);
  yield* jump(c, -1, { steerUntil: 6.3 });
  yield* until(c, () => rope(c).d >= DOWN - 1, 0, 600, 'the pan to go down under Fire and the crate');
  yield* go(c, 13);
};

/** Water goes straight to her own bath and climbs to her door: it is held only from the lava. */
const waterHomeFirst = function* (c) {
  yield* go(c, 24);
  yield* jump(c, 1, { steerUntil: 28.5 }); // over the ice and the crate, into the moat
  yield* go(c, 29);
  yield* jump(c, 1, { steerUntil: 31 });
  yield* go(c, 32);
  yield* until(c, () => c.bottom >= 13 * TILE - 1 && c.me.grounded === 1, IN_RIGHT, 400, 'the drop down the far shaft');
  yield* go(c, 36);
  yield* climb(c, 3);
  yield* go(c, 38);
};
const fireIdles = function* (c) { yield* wait(c, 60); };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water'],
    scripts: { fire, water },
    shortcuts: [
      { name: 'both players ride the near pan without the crate', scripts: { fire: fireOnHerHead, water: waterAloneOnPan }, maxTicks: 1500 },
      { name: 'Fire rides the crate down without Water', scripts: { fire: fireRidesTheCrate, water: waterLoadsAndLeaves }, maxTicks: 3000 },
      { name: 'Water goes to her own bath first and climbs to her door', scripts: { fire: fireIdles, water: waterHomeFirst }, maxTicks: 3000 },
    ],
  }],
  roles: {
    'fire,water': {
      fire: 'Melts the ice that pens the crate in the moat, rides down on Water\'s head as the third weight, and waits in the lava for his door, which is held from the water bath.',
      water: 'Floats the crate out of the moat onto the near pan, rides into the lava bath as ballast, pushes the crate off onto her own door\'s plate and so is lifted out, holds Fire\'s door from her bath, and climbs out of it.',
    },
  },
};
