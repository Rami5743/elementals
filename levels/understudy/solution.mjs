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

// Earth's part. `pushTo` is where Earth stops pushing the crate home (7.7: on the floor beside
// Water's pool); `flagName` is what he tells Water when it is there.
const makeEarth = (pushTo = 7.7, flagName = 'crateHome') => function* (c) {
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
  yield* until(c, () => c.tx <= pushTo, IN_LEFT, 1500, 'pushing the crate through gate 1');
  // straight back to the mud: gate 1 is still open on Water's key, gate 2 on Fire's
  yield* go(c, 13);
  c.flag(flagName);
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
/** @type {import('../../kit.mjs').Script} */
const earth = makeEarth();

// ---- Shortcuts that must fail -------------------------------------------------------------

// (a) Earth props gate 1 from the mud sill and Water rides through on his head, so the crate
// is never needed. The door comes down on Earth before Water can get from her pool to him.
const waterRunsForTheProp = function* (c) {
  yield* go(c, 3);
  c.flag('waterOnKey');
  yield* waitFlag(c, 'earthInSill');
  yield* go(c, 12);
  yield* jump(c, 1, { steerUntil: 13 }); // onto Earth's head, under the door
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  c.flag('waterAboard');
  yield* until(c, () => false, 0, 6000, 'riding through gate 1');
};
const earthPropsGate1 = function* (c) {
  yield* waitFlag(c, 'waterOnKey');
  yield* until(c, () => open(c, 'gate1'), 0, 300, 'gate 1');
  yield* go(c, 13); // standing in the mud sill, under the door
  c.flag('earthInSill');
  yield* waitFlag(c, 'waterAboard');
  yield* go(c, 20); // carry her into room 1
  yield* until(c, () => c.player('water').x > 14 * TILE, 0, 600, 'Water through gate 1 without the crate');
};
const fireIdle = function* (c) { yield* waitFlag(c, 'never'); };

// (b) Fire skips Earth's leg: he pushes the crate on through the mud sill himself. It sticks
// in the sill: nobody but Earth can stand in the mud behind it.
const fireDoesBothLegs = function* (c) {
  yield* intoTrench(c, 8);
  yield* go(c, 8);
  c.flag('fireOnKey');
  yield* waitFlag(c, 'earthOnKey');
  yield* climbOut(c);
  yield* hop(c, 13, 1);
  yield* go(c, 21);
  yield* go(c, 26);
  yield* jump(c, 1, { steerUntil: 29.7 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing past the crate');
  // he pushes until his own feet reach the mud, as far as anybody but Earth can follow it
  for (let t = 0; c.tx > 7.6; t++) {
    if (t > 2000) throw new Error(`fire could not push the crate through the mud sill (crate stuck at x=${(c.ent('crate').s.x / TILE).toFixed(2)})`);
    yield c.me.x > 14 * TILE + 1 ? IN_LEFT : 0;
  }
  c.flag('crateHome');
};
const earthHoldsMud = function* (c) {
  yield* waitFlag(c, 'waterOnKey');
  yield* waitFlag(c, 'fireOnKey');
  yield* go(c, 13);
  yield* until(c, () => open(c, 'gate2'), 0, 300, 'gate 2');
  yield* hop(c, 21, 1);
  yield* intoTrench(c, 26);
  c.flag('earthOnKey');
};

// (c) Earth, having brought the crate home, shoves it on toward Water's key from the bank so
// that Water can simply walk off. A non-owner can only push it onto the pool's first tile, which
// is not the key, so gate 1 shuts the moment Water steps off.
const earthShovesItOn = makeEarth(5.6, 'crateShoved'); // Earth's feet stay on the bank
const waterWalksOff = function* (c) {
  yield* go(c, 3);
  c.flag('waterOnKey');
  yield* waitFlag(c, 'crateShoved');
  yield* jump(c, 1, { steerUntil: 6.5 }); // off the key and over the crate
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  yield* go(c, 12);
  yield* until(c, () => open(c, 'gate1'), 0, 600, 'gate 1 with the crate shoved on from the bank');
  yield* hop(c, 13, 1);
  yield* go(c, 38);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [
        { name: 'Earth props gate 1 from the mud sill and carries Water through', scripts: { fire: fireIdle, water: waterRunsForTheProp, earth: earthPropsGate1 }, maxTicks: 2400 },
        { name: 'Fire pushes the crate home through both sills himself', scripts: { fire: fireDoesBothLegs, water: waterRunsForTheProp, earth: earthHoldsMud }, maxTicks: 4000 },
        { name: 'Earth shoves the crate onto Water\'s key from the bank', scripts: { fire, water: waterWalksOff, earth: earthShovesItOn }, maxTicks: 6000 },
      ],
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
