// Understudy: the last gate is keyed in the first room, so the one stand-in (a crate that floats)
// has to be carried back from the far end to Water's pool before Water can leave.
// Keys: water -> gates 1 and 3; lava -> gates 2 and 3; mud -> gate 2.
// Sills: gate 1 stands in mud (only Earth pushes the crate through it), gate 2 in lava (only
// Fire), gate 3 in sludge (the crate never goes there).
import { IN_LEFT, TILE, go, jump, drop, until, waitFlag } from '../../kit.mjs';

const open = (c, id) => c.ent(id).s.open >= 120;

// Hop a one-tile sill going right (dir 1) or left (dir -1).
function* hop(c, sill, dir) {
  yield* go(c, sill - dir);
  yield* jump(c, dir, { steerUntil: sill + 2 * dir });
  yield* until(c, () => c.me.grounded === 1, 0, 120, `landing past x=${sill}`);
}

// Climb out of a trench (a pool two tiles down under a one-way plank).
function* climbOut(c) {
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * TILE, 0, 120, 'back on the plank');
}

function* intoTrench(c, x) {
  yield* go(c, x);
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * TILE, 0, 120, 'the trench floor');
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* intoTrench(c, 8);
  yield* go(c, 9); // gem
  yield* go(c, 8); // lava key: gates 2 and 3
  c.flag('fireOnKey');
  yield* waitFlag(c, 'earthOnKey'); // Earth holds gate 2 from the mud
  yield* climbOut(c); // gate 3 shuts, gate 2 stays open on the mud key
  yield* until(c, () => open(c, 'gate1'), 0, 300, 'gate 1');
  yield* hop(c, 13, 1); // the mud sill
  yield* go(c, 21); // wade the lava sill
  yield* go(c, 26); // along the plank, over Earth
  yield* jump(c, 1, { steerUntil: 29.7 }); // over the crate
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing past the crate');
  // push the crate back over the plank and through the lava sill into room 1
  yield* until(c, () => c.tx <= 17.6, IN_LEFT, 1500, 'pushing the crate through gate 2');
  yield* jump(c, -1, { steerUntil: 14.5 }); // back over the crate
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing past the crate');
  yield* hop(c, 13, -1); // gate 1 is still open on Water's key
  yield* intoTrench(c, 8);
  c.flag('fireBack'); // lava key again: gates 2 and 3
  yield* waitFlag(c, 'earthOnKey2');
  yield* waitFlag(c, 'waterHome');
  yield* climbOut(c);
  yield* until(c, () => open(c, 'gate1'), 0, 300, 'gate 1 (the crate on Water\'s key)');
  yield* hop(c, 13, 1);
  yield* until(c, () => open(c, 'gate2'), 0, 300, 'gate 2 (Earth on the mud key)');
  yield* go(c, 21);
  yield* go(c, 31);
  yield* until(c, () => open(c, 'gate3'), 0, 300, 'gate 3');
  yield* hop(c, 32, 1);
  yield* go(c, 36);
  c.flag('fireHome');
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 3); // wade out to her key: gates 1 and 3 open
  c.flag('waterOnKey');
  yield* waitFlag(c, 'crateHome');
  // the crate is on the floor beside her pool; get round it and push it out onto her key
  yield* go(c, 5);
  yield* jump(c, 1, { steerUntil: 8.5 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing past the crate');
  yield* until(c, () => c.tx <= 4.4, IN_LEFT, 600, 'posting the crate');
  c.flag('posted');
  yield* go(c, 12);
  yield* hop(c, 13, 1); // the mud sill (gate 1 held by the crate)
  yield* go(c, 17);
  yield* jump(c, 0); // gem
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  yield* hop(c, 21, 1); // the lava sill (gate 2 held by Fire)
  yield* go(c, 31);
  yield* hop(c, 32, 1); // gate 3 held by the crate and Fire
  yield* go(c, 38);
  c.flag('waterHome');
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'waterOnKey');
  yield* waitFlag(c, 'fireOnKey');
  yield* until(c, () => open(c, 'gate1'), 0, 300, 'gate 1');
  yield* go(c, 13); // wade the mud sill
  yield* until(c, () => open(c, 'gate2'), 0, 300, 'gate 2');
  yield* hop(c, 21, 1);
  yield* intoTrench(c, 26);
  yield* go(c, 27); // gem
  yield* go(c, 26); // mud key: gate 2
  c.flag('earthOnKey');
  yield* waitFlag(c, 'fireBack'); // Fire is on the lava key again: gate 2 open without Earth
  yield* climbOut(c);
  yield* hop(c, 21, -1);
  // push the crate the rest of the way: through the mud sill to the floor beside Water's pool
  yield* until(c, () => c.tx <= 7.7, IN_LEFT, 1500, 'pushing the crate through gate 1');
  // straight back to the mud: gate 1 is still open on Water's key, gate 2 on Fire's
  yield* go(c, 13);
  c.flag('crateHome');
  yield* until(c, () => open(c, 'gate2'), 0, 300, 'gate 2');
  yield* hop(c, 21, 1);
  yield* intoTrench(c, 26);
  c.flag('earthOnKey2');
  yield* waitFlag(c, 'waterHome');
  yield* waitFlag(c, 'fireHome');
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
      fire: 'Holds the lava key, trades it for Earth\'s mud key to push the crate through the lava sill, and goes back to hold it again.',
      water: 'Holds the first gate from her pool, then posts the crate on her key so that she can leave.',
      earth: 'Holds the mud key while Fire fetches the crate, then pushes it through the mud sill to Water, and holds the mud key again for Fire.',
    },
  },
};
