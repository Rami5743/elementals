// Solution scripts for Purchase: one generator per player, yielding input bits once a tick.
import { TILE, go, interact, until, wait, waitFlag } from '../../kit.mjs';

const A_BOTTOM = 12 * TILE;       // the counterweight platform's full drop
const CAGE_REST = 15 * TILE;      // the cage at the foot of its shaft

const rope = (c) => c.ent('rope').s;
const bridgeDone = (c, id) => c.ent(id).s.open === 0;  // an inverted door: shut = a whole bridge

/** Earth: ride the loop lift from the cellar up to the loft. */
function* liftUp(c) {
  yield* go(c, 3.6, { noHop: true });
  yield* until(c, () => c.ent('lift').s.y === 16 * TILE, 0, 900, 'the lift to come down');
  yield* go(c, 2);
  yield* until(c, () => c.ent('lift').s.y === 4 * TILE, 0, 900, 'the lift to reach the loft');
  yield* go(c, 6);
}

/** Earth steps onto the counterweight platform and rides it down to the cellar. */
function* ride(c) {
  yield* go(c, 12.5);
  yield* until(c, () => rope(c).d === A_BOTTOM, 0, 900, 'the platform to reach the cellar');
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // the block starts in: a ride now would stop the crate at the middle, beyond reach
  yield* go(c, 18);
  yield* interact(c);                 // take the snatch block out
  yield* go(c, 19);                   // the edge of the first trench
  c.flag('fire_ready');
  // out of gear, Earth sends the crate to the top stop: the top bridge closes over
  yield* until(c, () => bridgeDone(c, 'bridge_top'), 0, 900, 'the top bridge');
  yield* go(c, 30);                   // across to the island: Fire's gem, and the plate latches Earth's cellar door
  yield* go(c, 29);
  yield* interact(c);                 // put the snatch block in ... and nothing moves
  yield* wait(c, 40);
  if (!bridgeDone(c, 'bridge_top')) throw new Error('the crate moved when the gear changed');
  c.flag('gear_in');
  // Earth lets the crate all the way down and comes round to ride again
  yield* until(c, () => bridgeDone(c, 'bridge_mid'), 0, 3000, 'the middle bridge');
  yield* go(c, 38);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'fire_ready');
  yield* ride(c);                     // first ride, out of gear: the crate to the top
  yield* waitFlag(c, 'gear_in');
  yield* until(c, () => c.ent('cellar_door').s.open >= 64, 0, 600, 'the cellar door');
  yield* liftUp(c);                   // off the rope (the crate drops), Earth's gem; the lift waits for the crate to get home
  yield* until(c, () => rope(c).y === CAGE_REST, 0, 900, 'the cage to come home');
  yield* ride(c);                     // second ride, in gear: the crate to the middle
  yield* until(c, () => c.player('fire').inDoor === 1, 0, 1200, 'Fire to get home');
  yield* go(c, 4);                    // only now may the counterweight leave
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'earth'],
      scripts: { fire, earth },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,earth': {
      fire: 'Crosses the top bridge, puts the snatch block in for the next ride, and crosses the middle bridge when the crate stops there.',
      earth: 'The only counterweight heavy enough: rides the platform down twice, climbing back by the lift between, and stays on it until Fire is home.',
    },
  },
};
