// Cold Convoy: Earth + Air. See NOTES.md for the design.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, leap, until, interact, wait, waitFlag } from '../../kit.mjs';

const stoneX = (c) => c.ent('stone').s.x / TILE; // left edge of the stone, in tiles
const built = (c, id) => c.ent(id).s.open === 0; // a bridge (inverted wide door) fully there
const opened = (c, id) => c.ent(id).s.open >= 90; // a 3-tall door fully up

/** Push the stone right until its left edge reaches x (guarding on Earth, like building.md says). */
function* pushRight(c, x, max = 1200) {
  for (let t = 0; t < max; t++) {
    if (stoneX(c) >= x) return;
    yield IN_RIGHT;
  }
  throw new Error(`earth could not push the stone to x=${x} (stone at ${stoneX(c).toFixed(2)})`);
}

// ---- the intended solution --------------------------------------------------------------------

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // 0. Air's gem lies at the bottom of pit 1, reachable only while bridge 1 is down: before the stone goes on.
  yield* go(c, 13);
  yield* go(c, 10.2);
  yield* leap(c, 9.4);
  yield* leap(c, 8.4);
  // 1. Ahead of the stone, onto the near end of plate 1 (the mouth), and wait for the bridge.
  yield* go(c, 8.5);
  c.flag('air-at-mouth');
  yield* until(c, () => built(c, 'b1'), 0, 900, 'the stone to hold up bridge 1');
  // 2. Across, to the shut door at the far end: standing on the bridge, which only the stone holds.
  yield* until(c, () => c.tx >= 16.3, IN_RIGHT, 400, 'Air to reach door 1');
  c.flag('air-at-d1');
  yield* until(c, () => opened(c, 'd1'), 0, 1500, 'Earth to open door 1');
  // 3. Into the hall and up the two steps to the lever: door 1 opens for good, the far door (dm) shuts.
  yield* go(c, 21.4);
  yield* leap(c, 24);
  yield* leap(c, 20.5);
  yield* leap(c, 24);
  yield* go(c, 24);
  yield* interact(c);
  if (!c.ent('lever').s.on) throw new Error(`air missed the lever (at ${c.tx.toFixed(2)}, ${(c.bottom / TILE).toFixed(2)})`);
  c.flag('lever');
  // 4. Down again, and be Earth's ladder to his gem on the hanging ledge; then out of his way.
  yield* until(c, () => c.tx < 18.6, IN_LEFT, 200, 'Air off the lever step');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 14 * TILE - 2, 0, 120, 'Air to land');
  yield* until(c, () => c.tx >= 22.25, IN_RIGHT, 300, 'Air to the ladder spot');
  yield* wait(c, 10);
  c.flag('ladder');
  yield* until(c, () => c.has('earth-on-ledge'), 0, 3000, 'Earth onto the hanging ledge');
  // ...and again from the ledge: Earth's gem is on the step above it.
  yield* go(c, 21.4);
  yield* leap(c, 23.5);
  yield* go(c, 23.4);
  c.flag('ladder-2');
  yield* until(c, () => c.has('earth-gem'), 0, 3000, 'Earth to take his gem');
  yield* until(c, () => c.has('earth-down'), 0, 900, 'Earth to climb down');
  yield* until(c, () => c.tx < 22.6, IN_LEFT, 200, 'Air off the ledge');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 14 * TILE - 2, 0, 120, 'Air to land');
  // 5. Home is back west, over bridge 1, and the stone is busy holding door 2: Earth is the bridge now.
  yield* go(c, 19.6);
  c.flag('air-at-d1-east');
  yield* until(c, () => built(c, 'b1'), 0, 900, 'Earth to hold up bridge 1');
  yield* go(c, 5);
  yield* until(c, () => c.tx < 4.4, IN_LEFT, 600, 'Air back at the stone'); // the stone, home on P2
  yield* jump(c, -1, { hold: 8 }); // onto the stone first: the step at (4,10) caps a jump from here
  if (c.bottom > 13 * TILE + 2) throw new Error(`air missed the stone (at ${c.tx.toFixed(2)})`);
  yield* jump(c, -1, { hold: 20, steerUntil: 1.8 });
  if (c.bottom > 12 * TILE + 2) throw new Error(`air missed the first step (at ${c.tx.toFixed(2)})`);
  yield* go(c, 2.45);
  yield* jump(c, 1, { hold: 20, steerUntil: 5.6 });
  if (c.bottom > 10 * TILE + 2) throw new Error(`air missed the second step (at ${c.tx.toFixed(2)})`);
  yield* go(c, 7.4);
  yield* jump(c, 1, { hold: 12, steerUntil: 9.8 }); // over the drop
  yield* go(c, 15.2);
  c.flag('air-under-shelf');
  // 6. Home is a shelf four tiles up: only from Earth's head.
  yield* waitFlag(c, 'earth-at-shelf');
  yield* wait(c, 10);
  yield* leap(c, 13.1);
  yield* wait(c, 6);
  for (let t = 0; t < 16; t++) yield IN_JUMP; // straight up past the lip of the shelf...
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT | IN_JUMP, 120, 'Air to land on her shelf'); // ...then over it
  if (c.bottom > 6 * TILE + 2) throw new Error(`air missed her shelf (at ${c.tx.toFixed(2)}, ${(c.bottom / TILE).toFixed(2)})`);
  yield* until(c, () => c.tx >= 15.3, IN_RIGHT, 60, 'Air into her door');
  c.flag('air-home');
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'air-at-mouth');
  // 1. The stone onto the near end of plate 1: from now on bridge 1 is there, held by the stone.
  yield* pushRight(c, 6.75);
  yield* waitFlag(c, 'air-at-d1');
  // 2. Up onto the ledge: P1 opens door 1 in front of Air. The stone cannot be pushed up here.
  yield* go(c, 3.45); // wholly under the open column, clear of the step at (4,10)
  yield* wait(c, 4);
  yield* jump(c, -1, { hold: 20, steerUntil: 1.8 });
  if (c.bottom > 12 * TILE + 2) throw new Error(`earth missed the first step (at ${c.tx.toFixed(2)})`);
  yield* go(c, 2.45);
  yield* jump(c, 1, { hold: 20, steerUntil: 5.6 });
  if (c.bottom > 10 * TILE + 2) throw new Error(`earth missed the second step (at ${c.tx.toFixed(2)})`);
  yield* go(c, 7.4);
  yield* jump(c, 1, { hold: 12, steerUntil: 9.6 }); // over the drop
  yield* go(c, 12);
  yield* waitFlag(c, 'lever');
  // 3. Down again, round to the far side of the stone, and push it BACK home onto P2 (door 2's key,
  //    in the start room). Bridge 1 is Earth's own weight from now on.
  yield* until(c, () => c.tx < 8.55 || c.bottom > 10 * TILE + 4, IN_LEFT, 300, 'Earth over the drop');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 14 * TILE - 2, 0, 90, 'Earth to drop to the mouth');
  for (let t = 0; t < 900 && stoneX(c) > 3.05; t++) yield IN_LEFT;
  if (stoneX(c) > 3.1) throw new Error(`earth could not push the stone home (stone at ${stoneX(c).toFixed(2)})`);
  c.flag('stone-on-p2');
  // 4. His gem: from Air's head onto the hanging ledge, and down again off its west end.
  yield* go(c, 21.2);
  yield* waitFlag(c, 'ladder');
  yield* leap(c, 22.1);
  yield* jump(c, 1);
  if (c.bottom > 11 * TILE + 2) throw new Error(`earth missed the ledge (at ${c.tx.toFixed(2)}, ${(c.bottom / TILE).toFixed(2)})`);
  yield* go(c, 25.2);
  c.flag('earth-on-ledge');
  yield* waitFlag(c, 'ladder-2');
  yield* wait(c, 10);
  yield* leap(c, 23.4);
  yield* jump(c, -1);
  if (c.bottom > 8 * TILE + 2) throw new Error(`earth missed step 2 (at ${c.tx.toFixed(2)}, ${(c.bottom / TILE).toFixed(2)})`);
  yield* go(c, 20.3);
  c.flag('earth-gem');
  yield* until(c, () => c.tx < 18.6, IN_LEFT, 300, 'Earth off step 2');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 14 * TILE - 2, 0, 120, 'Earth to land');
  c.flag('earth-down');
  // 5. Earth is bridge 1 for Air's way home, from its far end, then walks out through door 2.
  yield* waitFlag(c, 'air-at-d1-east');
  yield* go(c, 17.5, { tol: 0.15 });
  yield* until(c, () => c.player('air').x / TILE < 7.5, 0, 900, 'Air to get off bridge 1');
  // 6. After her, over bridge 1 (his own weight), up the steps to the loft, and be her ladder.
  yield* until(c, () => c.tx < 4.45, IN_LEFT, 600, 'Earth back at the stone');
  yield* jump(c, -1, { hold: 8 }); // onto the stone, home on P2
  if (c.bottom > 13 * TILE + 2) throw new Error(`earth missed the stone (at ${c.tx.toFixed(2)})`);
  yield* jump(c, -1, { hold: 20, steerUntil: 1.8 });
  if (c.bottom > 12 * TILE + 2) throw new Error(`earth missed the first step (at ${c.tx.toFixed(2)})`);
  yield* go(c, 2.45);
  yield* jump(c, 1, { hold: 20, steerUntil: 5.6 });
  if (c.bottom > 10 * TILE + 2) throw new Error(`earth missed the second step (at ${c.tx.toFixed(2)})`);
  yield* waitFlag(c, 'air-under-shelf');
  yield* go(c, 7.4);
  yield* jump(c, 1, { hold: 12, steerUntil: 9.6 }); // over the drop
  yield* until(c, () => c.tx >= 13.2, IN_RIGHT, 300, 'Earth to the foot of the shelf');
  yield* wait(c, 15);
  c.flag('earth-at-shelf');
  yield* waitFlag(c, 'air-home');
  // 7. Down the drop to the mouth of bridge 1, over it, through door 1 (the lever) and out by door 2.
  yield* go(c, 9.4);
  yield* until(c, () => c.tx < 8.55 || c.bottom > 10 * TILE + 4, IN_LEFT, 300, 'Earth over the drop');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 14 * TILE - 2, 0, 90, 'Earth to drop to the mouth');
  yield* go(c, 37);
};

// ---- shortcuts that must fail ------------------------------------------------------------------

/** Earth to his post in the loft by the intended route. */
function* earthToPost(c) {
  yield* go(c, 3.6);
  yield* wait(c, 4);
  yield* jump(c, -1, { hold: 20, steerUntil: 1.8 });
  yield* go(c, 2.45);
  yield* jump(c, 1, { hold: 20, steerUntil: 5.6 });
  yield* go(c, 7.4);
  yield* jump(c, 1, { hold: 12, steerUntil: 9.6 });
  yield* go(c, 12);
}

/** Earth walks Air over bridge 1 himself, then runs back for his post: the bridge goes with him. */
const earthEscortsThenRuns = function* (c) {
  yield* go(c, 8.4);
  yield* until(c, () => built(c, 'b1'), 0, 300, 'bridge 1');
  yield* go(c, 15);
  yield* waitFlag(c, 'air-at-d1');
  yield* go(c, 4);
  yield* earthToPost(c);
  yield* wait(c, 3000);
};
const airFollowsTheEscort = function* (c) {
  yield* until(c, () => built(c, 'b1'), 0, 600, 'bridge 1');
  yield* until(c, () => c.tx >= 16.3, IN_RIGHT, 400, 'door 1');
  c.flag('air-at-d1');
  yield* until(c, () => opened(c, 'd1'), 0, 2000, 'door 1 to open');
  if (c.bottom > 14 * TILE + 2) throw new Error('air fell into pit 1 when Earth left the bridge');
  yield* go(c, 30);
};

/** Air takes a running jump over pit 1 while Earth holds door 1 open from the loft. */
const earthJustHoldsDoor1 = function* (c) {
  yield* earthToPost(c);
  yield* wait(c, 5000);
};
const airJumpsThePit = function* (c) {
  yield* until(c, () => opened(c, 'd1'), 0, 900, 'door 1 to open');
  yield* until(c, () => c.tx >= 8.3, IN_RIGHT, 300, 'Air to the lip of pit 1');
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT | IN_JUMP, 30, 'Air to take off');
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT | IN_JUMP, 200, 'Air to land');
  if (c.bottom > 14 * TILE + 2) throw new Error(`air landed in pit 1 (at ${c.tx.toFixed(2)})`);
  yield* go(c, 30);
};

/** Air drops into pit 1 and tries to climb out at its far end, straight into the open door 1. */
const airClimbsOutAtDoor1 = function* (c) {
  yield* until(c, () => opened(c, 'd1'), 0, 900, 'door 1 to open');
  yield* go(c, 14);
  yield* go(c, 15.5);
  for (let i = 0; i < 4; i++) yield* jump(c, 1, { hold: 20 });
  if (c.bottom > 14 * TILE + 2) throw new Error(`air cannot climb out of pit 1 at its far end (at ${c.tx.toFixed(2)})`);
  yield* go(c, 30);
};

/** Air tries to reach her shelf in the loft without Earth's head. */
const earthWaits = function* (c) { yield* wait(c, 5800); };
const airClimbsHomeAlone = function* (c) {
  // Into the loft by the plainest route (the point of this script is the shelf, not the loft):
  // over the stone and Earth's head to the floor by the west block, then up onto it.
  for (let t = 0; t < 70; t++) yield IN_LEFT | (t < 14 ? IN_JUMP : 0);
  yield* wait(c, 20);
  for (let t = 0; t < 50; t++) yield IN_LEFT | (t < 20 ? IN_JUMP : 0); // over the stone and Earth's head
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 14 * TILE - 2 && c.tx < 3.6, 0, 120, 'Air on the floor by the west block');
  yield* wait(c, 10);
  for (let t = 0; t < 50; t++) yield IN_LEFT | (t < 20 ? IN_JUMP : 0); // up onto the block
  if (c.bottom > 12 * TILE + 2) throw new Error(`air missed the first step (at ${c.tx.toFixed(2)})`);
  yield* go(c, 2.45);
  yield* jump(c, 1, { hold: 20, steerUntil: 5.6 });
  yield* go(c, 7.4);
  yield* jump(c, 1, { hold: 12, steerUntil: 9.8 });
  yield* go(c, 13.1);
  for (let i = 0; i < 3; i++) {
    for (let t = 0; t < 16; t++) yield IN_JUMP;
    yield* until(c, () => c.me.grounded === 1, IN_RIGHT | IN_JUMP, 120, 'Air to land');
    if (c.bottom <= 6 * TILE + 2) break;
    yield* go(c, 13.1);
  }
  if (c.bottom > 6 * TILE + 2) throw new Error('air cannot reach her shelf alone');
  yield* wait(c, 3000);
};

export const solutions = {
  sets: [
    {
      elements: ['earth', 'air'],
      scripts: { earth, air },
      shortcuts: [
        { name: 'Earth walks Air over bridge 1, then runs for his post', scripts: { earth: earthEscortsThenRuns, air: airFollowsTheEscort } },
        { name: 'Air jumps pit 1 while Earth holds door 1', scripts: { earth: earthJustHoldsDoor1, air: airJumpsThePit } },
        { name: 'Air climbs out of pit 1 into the open door 1', scripts: { earth: earthJustHoldsDoor1, air: airClimbsOutAtDoor1 } },
        { name: 'Air climbs to her shelf alone', scripts: { earth: earthWaits, air: airClimbsHomeAlone } },
      ],
    },
  ],
  roles: {
    'earth,air': {
      earth: 'Holds door 1 from his ledge while the stone holds bridge 1; then fetches the stone to door 2 and is bridge 2 himself.',
      air: 'Crosses on the stone, pulls the lever that frees the stone, and crosses bridge 2 ahead of Earth.',
    },
  },
};
