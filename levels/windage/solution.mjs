// Windage: one plank, two pans. The left pan lies at the foot of a gale in a sealed pit; the right
// pan is Earth's only lift. The plank sums what STANDS on each half, so whoever the gale lifts off
// the left pan stops counting at once.
//   Earth (2) rides up only against crate + Fire + Water (3): crate first, then Fire walks on (2 v 2,
//   the plank goes level), then Water drops in from the loft (3 v 2).
//   Earth latches the heavy plate on the deck (its own door downstairs) and steps back onto the pan.
//   Fire and Water press the pit's timed button: the gale blows them off the scale, the crate alone
//   (1) cannot hold Earth (2), and Earth rides down.
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, until, wait, waitFlag, interact } from '../../kit.mjs';

const plank = (c) => c.ent('plank').s.d; // +128: left pan down, right pan up (deck)
const leftDown = (c) => plank(c) >= 128;
const level = (c) => plank(c) === 0;
const rightDown = (c) => plank(c) <= -128;
const galeOn = (c) => c.ent('gale').s.on === 1;

/** Ride the gale up the column, steer through this element's gem, then land in the loft at x. */
function* flyHome(c, gemX, homeX) {
  const goal = gemX * TILE + TILE / 2;
  // drift to the gem's column while rising
  for (let t = 0; t < 400 && c.me.y > 3 * TILE; t++) {
    const d = goal - c.cx;
    yield Math.abs(d) < 4 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
  yield* until(c, () => c.me.y <= 3 * TILE, 0, 400, 'rising to the gem');
  // leave the column to the left and come down in the loft
  yield* until(c, () => c.tx < 13 && c.me.grounded === 1, IN_LEFT, 600, 'landing in the loft');
  yield* go(c, homeX);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // wait for Earth to be on the pan (the left pan then rises flush with the loft floor)
  yield* waitFlag(c, 'earthAboard');
  yield* until(c, () => rightDown(c), 0, 600, 'the left pan up at the loft');
  // push the crate onto the left pan
  yield* go(c, 10);
  yield* until(c, () => c.ent('crate').s.x >= 14.6 * TILE, IN_RIGHT, 600, 'pushing the crate onto the pan');
  yield* go(c, 13); // back off the edge
  c.flag('crateIn');
  // walk on: 2 against 2, the plank goes level
  yield* go(c, 16, { tol: 6 });
  yield* until(c, () => level(c), 0, 400, 'the plank to go level');
  c.flag('fireIn');
  yield* until(c, () => leftDown(c), 0, 600, 'the pit');
  yield* waitFlag(c, 'earthDone');
  yield* go(c, 15, { tol: 6 });
  yield* interact(c); // the gale: 7 s
  yield* flyHome(c, 15, 2);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'fireIn');
  // drop into the column onto the level pan: 3 against 2
  yield* go(c, 12);
  yield* until(c, () => c.me.grounded === 1 && c.tx > 14, IN_RIGHT, 600, 'dropping into the pit');
  yield* go(c, 14.6, { tol: 4 });
  yield* until(c, () => leftDown(c), 0, 600, 'the pit');
  yield* waitFlag(c, 'earthDone');
  yield* until(c, () => galeOn(c), 0, 600, 'the gale');
  yield* flyHome(c, 16, 4);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // onto the right pan from the middle ledge: it sinks to the bottom hall
  yield* go(c, 20.6, { tol: 4 });
  c.flag('earthAboard');
  yield* until(c, () => leftDown(c), 0, 3000, 'the ride up to the deck');
  yield* go(c, 25);   // gem
  yield* go(c, 29);   // the seal: Earth's own door downstairs latches open
  yield* until(c, () => c.ent('trap').s.open > 0, 0, 300, 'the trapdoor');
  yield* go(c, 20.6, { tol: 4 }); // back onto the pan
  c.flag('earthDone');
  yield* until(c, () => rightDown(c), 0, 3000, 'the ride down');
  yield* go(c, 28.5, { tol: 4 });
  yield* until(c, () => c.me.inDoor === 1, 0, 300, 'home');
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
      fire: 'Loads the crate, then walks onto the windy pan to level the plank; later presses the gale.',
      water: 'Drops into the pit last, tipping the plank; later is blown off the scale with Fire.',
      earth: 'Rides the right pan up, latches its own door on the deck, and rides back down.',
    },
  },
};
