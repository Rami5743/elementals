// Solution scripts for Purchase: one generator per player, yielding input bits once a tick.
import { IN_RIGHT, TILE, go, interact, jump, until, wait, waitFlag } from '../../kit.mjs';

const A_BOTTOM = 12 * TILE;       // the counterweight platform's full drop
const CAGE_REST = 15 * TILE;      // the cage at the foot of its sealed shaft

const rope = (c) => c.ent('rope').s;
const bridgeDone = (c, id) => c.ent(id).s.open === 0;  // an inverted door: shut = a whole bridge

/** Earth: from the counterweight's bottom stop, ride the loop lift back up to the loft. */
function* liftUp(c) {
  yield* go(c, 9.6, { noHop: true });
  // the lift only runs while the crate is home at the foot of its shaft
  yield* until(c, () => c.ent('lift').s.y === 15 * TILE, 0, 1200, 'the lift to come down');
  yield* jump(c, -1, { hold: 12, steerUntil: 8 }); // a one-tile step up onto it
  yield* until(c, () => c.ent('lift').s.y === 4 * TILE, 0, 900, 'the lift to reach the loft');
  yield* go(c, 10);
}

/** Earth steps onto the counterweight platform and rides it down to the cellar. */
function* ride(c) {
  yield* go(c, 12.5);
  yield* until(c, () => rope(c).d === A_BOTTOM, 0, 900, 'the platform to reach the cellar');
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // the block starts in: a ride now would only lift the crate to the middle stop
  yield* go(c, 29);
  yield* interact(c);                 // take the snatch block out
  yield* go(c, 30);
  c.flag('fire_ready');
  // out of gear, Earth sends the crate to the top stop and the top bridge closes over
  yield* until(c, () => bridgeDone(c, 'bridge_top'), 0, 900, 'the top bridge');
  yield* go(c, 19);                   // the island: the plate latches Earth's cellar door, Fire's gem
  yield* go(c, 29);                   // back over the same bridge to the lever
  yield* interact(c);                 // put the block in ... and nothing moves
  yield* wait(c, 40);
  if (!bridgeDone(c, 'bridge_top')) throw new Error('the crate moved when the gear changed');
  c.flag('gear_in');
  // Earth lets the crate all the way down and comes round to ride again, in gear this time
  yield* until(c, () => bridgeDone(c, 'bridge_mid'), 0, 3000, 'the middle bridge');
  yield* go(c, 38);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'fire_ready');
  yield* ride(c);                     // first ride, out of gear: the crate to the top
  yield* waitFlag(c, 'gear_in');
  yield* liftUp(c);                   // off the rope (the crate falls home), and back up
  yield* until(c, () => rope(c).y === CAGE_REST, 0, 900, 'the cage to come home');
  yield* ride(c);                     // second ride, in gear: the crate to the middle
  yield* until(c, () => c.player('fire').inDoor === 1, 0, 1200, 'Fire to get home');
  yield* go(c, 3);                    // only now may the counterweight leave: through the door Fire latched
};

// ---- Shortcuts that must fail ----

/** Fire walks for its exit; says so plainly if it ends up in a trench instead. */
function* fireTriesForHome(c) {
  for (let t = 0; t < 400 && !c.me.inDoor; t++) {
    yield IN_RIGHT;
    if (c.bottom > 15 * TILE) throw new Error(`fire fell into the trench at x=${c.tx.toFixed(1)}: no bridge`);
  }
  yield* until(c, () => c.me.inDoor === 1, 0, 60, 'fire to stand in its exit');
}

/** Fire's opening that every cheat shares: block out, over the top bridge to the island and back. */
function* fireVisitsTheIsland(c) {
  yield* go(c, 29);
  yield* interact(c);
  yield* go(c, 30);
  c.flag('fire_ready');
  yield* until(c, () => bridgeDone(c, 'bridge_top'), 0, 900, 'the top bridge');
  yield* go(c, 19);
  yield* go(c, 29);
}

/** Earth rides, goes round by the lift, rides again and goes home. */
const earthRidesTwice = function* (c) {
  yield* waitFlag(c, 'fire_ready');
  yield* ride(c);
  yield* waitFlag(c, 'gear_in');
  yield* liftUp(c);
  yield* until(c, () => rope(c).y === CAGE_REST, 0, 900, 'the cage to come home');
  yield* ride(c);
  yield* until(c, () => c.player('fire').inDoor === 1, 0, 900, 'Fire to get home');
  yield* go(c, 3);
};

/** 1. Never put the block back in: the second ride sends the crate to the top again. */
const fireNeverPutsTheBlockIn = function* (c) {
  yield* fireVisitsTheIsland(c);
  c.flag('gear_in');                  // lever left alone
  yield* until(c, () => rope(c).y === CAGE_REST, 0, 1500, 'the crate to come home');
  yield* until(c, () => rope(c).d === A_BOTTOM, 0, 3000, 'the second ride');
  yield* wait(c, 120);
  yield* fireTriesForHome(c);
};

/** 2. Put the block in and wait for the stopped crate to sink to the middle by itself. */
const fireWaitsForTheCrateToSink = function* (c) {
  yield* fireVisitsTheIsland(c);
  yield* interact(c);
  yield* wait(c, 300);                // Earth stays on the rope; the crate stays at the top
  yield* fireTriesForHome(c);
};
const earthStaysOnTheRope = function* (c) {
  yield* waitFlag(c, 'fire_ready');
  yield* ride(c);
  yield* until(c, () => c.player('fire').inDoor === 1, 0, 3000, 'Fire to get home');
  yield* go(c, 3);
};

/** 3. Put the block in and run onto the middle bridge while the crate falls past its stop. */
const fireChasesTheFallingCrate = function* (c) {
  yield* fireVisitsTheIsland(c);
  yield* interact(c);
  c.flag('gear_in');
  yield* until(c, () => c.ent('bridge_mid').s.open < 7 * TILE - 8, 0, 1500, 'the middle bridge to start');
  yield* fireTriesForHome(c);
};
const earthStepsOffAtOnce = function* (c) {
  yield* waitFlag(c, 'fire_ready');
  yield* ride(c);
  yield* waitFlag(c, 'gear_in');
  yield* go(c, 9);                    // off the rope: the crate falls past the middle stop
  yield* until(c, () => c.player('fire').inDoor === 1, 0, 1200, 'Fire to get home');
  yield* go(c, 3);
};

/** 4. Leave the block in and go straight over the middle bridge, never visiting the island. */
const fireSkipsTheIsland = function* (c) {
  yield* go(c, 30);
  c.flag('fire_ready');
  yield* until(c, () => bridgeDone(c, 'bridge_mid'), 0, 900, 'the middle bridge');
  yield* go(c, 38);
};
const earthRidesOnceAndGoesHome = function* (c) {
  yield* waitFlag(c, 'fire_ready');
  yield* ride(c);
  yield* until(c, () => c.player('fire').inDoor === 1, 0, 1200, 'Fire to get home');
  yield* go(c, 3);                    // the cellar door was never latched
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'earth'],
      scripts: { fire, earth },
      shortcuts: [
        { name: 'never put the block back in: ride out of gear twice', scripts: { fire: fireNeverPutsTheBlockIn, earth: earthRidesTwice } },
        { name: 'put the block in and wait for the stopped crate to sink', scripts: { fire: fireWaitsForTheCrateToSink, earth: earthStaysOnTheRope } },
        { name: 'chase the middle bridge while the crate falls past', scripts: { fire: fireChasesTheFallingCrate, earth: earthStepsOffAtOnce } },
        { name: 'skip the island and take the middle bridge first', scripts: { fire: fireSkipsTheIsland, earth: earthRidesOnceAndGoesHome } },
      ],
    },
  ],
  roles: {
    'fire,earth': {
      fire: 'Works the snatch block in the yard: takes it out so the crate stops at the top, crosses to the island to unlatch Earth\'s cellar door, then puts it back in for the next ride and crosses the middle bridge.',
      earth: 'The only counterweight heavy enough: rides the platform down twice, climbing back by the lift between, and stays on it until Fire is home.',
    },
  },
};
