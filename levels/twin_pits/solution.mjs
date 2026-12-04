// Twin Pits: one rope, two bridges. Scripts yield each player's input bits once a tick.
// The rope: far bridge B (tiles 21-25) is the first platform, near bridge A (tiles 8-12) the second.
// On a rope Fire and Water weigh 1, Earth 2, the crate 1, the stone 3; bridge A carries half a
// body of its own, so with nobody aboard A is down and B is up.
import { IN_LEFT, TILE, go, jump, leap, until, waitFlag } from '../../kit.mjs';

const FLOOR = 11 * TILE; // the banks, the island, and a bridge that is up
const PIT = 16 * TILE; // a bridge that is down
const near = (c) => c.ent('rope').s; // the second platform: bridge A
const nearIsUp = (c) => Math.abs(near(c).y - FLOOR) < 2; // pixels
const level = (c, y) => c.me.grounded === 1 && Math.abs(c.bottom - y) < 2;

/** Over the stone lying on the island (it sits on tile 15). */
function* hopTheStone(c) {
  yield* go(c, 13.6);
  yield* jump(c, 1, { steerUntil: 17 });
}

/** Up onto the island's shelf (tiles 19-20), one tile higher than everything round it. */
function* ontoTheShelf(c) {
  yield* go(c, 17.5);
  yield* jump(c, 1, { steerUntil: 19.5 });
}

const fire = function* (c) {
  // Bridge A is down: nobody can leave the left bank on foot. Fire takes the lava gallery.
  yield* go(c, 4.3);
  yield* leap(c, 3.5);
  yield* leap(c, 2.5);
  yield* jump(c, 1, { steerUntil: 6 });
  yield* go(c, 13); // gem
  yield* go(c, 19); // falls through the hall roof onto the island's shelf
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing on the shelf');
  // 1. Onto bridge B: 1 against A's 0.5, so B sinks with Fire and A comes up for the others.
  yield* go(c, 24.5);
  yield* until(c, () => level(c, PIT), 0, 400, 'bridge B to take Fire down');
  c.flag('fireDown');
  // 3. Water rides A down (1.5 against 1) and B brings Fire back up.
  yield* until(c, () => level(c, FLOOR), 0, 1500, 'Water to bring bridge B up');
  yield* go(c, 27.5);
  yield* jump(c, 1, { steerUntil: 31 }); // over the crate
  yield* go(c, 30.6);
  // 4. Push the crate onto B and walk on behind it: Fire and crate (2) outweigh Water (1.5).
  yield* until(c, () => c.tx <= 24.6, IN_LEFT, 900, 'the crate to be on bridge B');
  yield* until(c, () => level(c, PIT), 0, 400, 'bridge B to take Fire and the crate down');
  c.flag('crateDown');
  // 7. The stone on A (3.5) brings everyone on B (3) back up.
  yield* until(c, () => level(c, FLOOR), 0, 3000, 'the stone to bring bridge B up');
  yield* go(c, 37);
};

const water = function* (c) {
  yield* waitFlag(c, 'fireDown');
  yield* until(c, () => nearIsUp(c), 0, 600, 'bridge A to come up');
  // 2. Onto bridge A on purpose: it sinks under her and brings Fire up on B.
  yield* go(c, 10.5);
  yield* until(c, () => level(c, PIT), 0, 400, 'bridge A to take Water down');
  // 5. Fire's crate on B brings her back up.
  yield* until(c, () => level(c, FLOOR), 0, 3000, 'the crate to bring bridge A up');
  yield* hopTheStone(c);
  yield* ontoTheShelf(c);
  // 6. Down into pit B beside Fire and the crate: now B weighs 3 and A holds Earth.
  yield* go(c, 21.6);
  yield* until(c, () => level(c, PIT), 0, 400, 'landing in pit B');
  yield* go(c, 22);
  c.flag('waterDown');
  yield* until(c, () => level(c, FLOOR), 0, 3000, 'the stone to bring bridge B up');
  yield* until(c, () => c.player('fire').x > 27 * TILE, 0, 600, 'Fire to go ahead');
  yield* jump(c, 1, { steerUntil: 26.5 }); // over the crate
  yield* go(c, 35);
};

const earth = function* (c) {
  yield* waitFlag(c, 'waterDown');
  yield* until(c, () => nearIsUp(c), 0, 600, 'bridge A to be up');
  // 7. Over bridge A: 2.5 against 3, it holds.
  yield* go(c, 13.5);
  yield* jump(c, 1, { steerUntil: 17 }); // over the stone
  yield* go(c, 17); // gem
  yield* go(c, 16.3);
  // 8. Push the stone onto A from the island side and stay on the island.
  yield* until(c, () => c.ent('stone').s.x + 30 <= 13 * TILE - 1, IN_LEFT, 900, 'the stone to be on bridge A');
  yield* go(c, 15.5);
  yield* until(c, () => c.player('water').x > 27 * TILE && c.player('fire').x > 27 * TILE, 0, 3000, 'the others to be on the far bank');
  yield* ontoTheShelf(c);
  // 9. Over bridge B with the crate still on it: 1 + 2 against the stone's 3.5, it holds.
  yield* go(c, 22.5);
  yield* jump(c, 1, { steerUntil: 26.5 }); // over the crate
  yield* go(c, 33);
};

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
      fire: 'Wades the lava gallery to the island, sinks bridge B to raise bridge A, then loads the crate onto B to fetch Water back up.',
      water: 'Rides bridge A down on purpose to bring Fire up, then goes down into pit B so that bridge A will hold Earth.',
      earth: 'Crosses last and pushes the stone onto bridge A, which brings the others up and holds bridge B for the last crossing.',
    },
  },
};
