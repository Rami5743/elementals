// Understudy: the last gate is keyed in the first room, so the one stand-in (a crate that floats)
// has to be carried back from the far end to Water's pool before Water can leave.
import { IN_LEFT, IN_RIGHT, TILE, go, jump, drop, until, waitFlag, wait } from '../../kit.mjs';

const open = (c, id) => c.ent(id).s.open >= 120;

// Hop a one-tile sill (lava, mud or sludge) going right or left.
function* hop(c, sill, dir) {
  yield* go(c, sill - dir);
  yield* jump(c, dir, { steerUntil: sill + 2 * dir });
}

// Climb out of a trench (a pool two tiles down under a one-way plank).
function* climbOut(c) {
  const floor = 18 * TILE;
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === floor, 0, 120, 'back on the plank');
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 8);
  yield* drop(c); // into the lava trench
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'the lava floor');
  yield* go(c, 9); // gem
  yield* go(c, 8); // on the lava key: gate 2 opens
  c.flag('fireOnKey');
  yield* waitFlag(c, 'earthBack'); // the crate is in room 1, Earth is back in room 2
  yield* climbOut(c); // gate 2 shuts behind Earth
  yield* go(c, 12);
  yield* go(c, 13); // walk the lava sill (Water holds gate 1)
  yield* go(c, 16);
  yield* jump(c, 1, { steerUntil: 19.5 }); // over the crate
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing past the crate');
  // push the crate back through gate 1 to the dry floor beside Water's pool
  yield* until(c, () => c.tx <= 7.6, IN_LEFT, 1200, 'pushing the crate home');
  yield* go(c, 11); // out of Water's way
  c.flag('crateHome');
  yield* waitFlag(c, 'earthOnKey');
  yield* until(c, () => open(c, 'gate1'), 0, 300, 'gate 1 (the crate on Water\'s key)');
  yield* go(c, 13);
  yield* go(c, 20);
  yield* until(c, () => open(c, 'gate2'), 0, 300, 'gate 2');
  yield* hop(c, 21, 1);
  yield* go(c, 30);
  yield* until(c, () => open(c, 'gate3'), 0, 300, 'gate 3');
  yield* hop(c, 32, 1);
  yield* go(c, 38);
  c.flag('fireHome');
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 3); // wade out to her key: gates 1 and 3 open
  c.flag('waterOnKey');
  yield* waitFlag(c, 'crateHome');
  // the crate is on the floor at x6; get round it and push it out onto her key
  yield* go(c, 5);
  yield* jump(c, 1, { steerUntil: 8.5 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing past the crate');
  yield* until(c, () => c.tx <= 4.4, IN_LEFT, 600, 'posting the crate');
  c.flag('posted');
  yield* go(c, 6);
  yield* waitFlag(c, 'fireHome');
  yield* go(c, 12);
  yield* hop(c, 13, 1); // the lava sill (gate 1 held by the crate)
  yield* go(c, 17);
  yield* jump(c, 0); // gem
  yield* go(c, 20);
  yield* hop(c, 21, 1); // the mud sill (gate 2 held by Earth)
  yield* go(c, 31);
  yield* hop(c, 32, 1);
  yield* go(c, 36);
  c.flag('waterHome');
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'waterOnKey');
  yield* waitFlag(c, 'fireOnKey');
  yield* until(c, () => open(c, 'gate1'), 0, 300, 'gate 1');
  yield* hop(c, 13, 1);
  yield* until(c, () => open(c, 'gate2'), 0, 300, 'gate 2');
  yield* go(c, 21); // wade the mud sill
  yield* go(c, 22);
  yield* jump(c, 1, { steerUntil: 25.5 }); // over the crate onto the plank
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on the plank');
  yield* until(c, () => c.tx <= 18.6, IN_LEFT, 900, 'pushing the crate through gate 2');
  yield* go(c, 24); // back into room 2 while Fire still holds gate 2
  c.flag('earthBack');
  yield* go(c, 26);
  yield* drop(c); // into the mud trench
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'the mud floor');
  yield* go(c, 27); // gem
  yield* go(c, 26); // on the mud key: gates 2 and 3
  yield* waitFlag(c, 'posted');
  c.flag('earthOnKey');
  yield* waitFlag(c, 'waterHome');
  yield* climbOut(c);
  yield* go(c, 31);
  yield* until(c, () => open(c, 'gate3'), 0, 300, 'gate 3 (the crate on Water\'s key)');
  yield* hop(c, 32, 1);
  yield* go(c, 34);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth': {
      fire: 'Holds the lava key so Earth can fetch the crate, then pushes it back through the lava sill to Water.',
      water: 'Holds the first gate from her pool, then posts the crate on her key so she can leave last.',
      earth: 'Pushes the crate through the mud sill, then holds the mud key for the last crossings.',
    },
  },
};
