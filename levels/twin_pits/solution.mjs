// Twin Pits: one rope, two bridges. Scripts yield each player's input bits once a tick.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, leap, until, wait, waitFlag } from '../../kit.mjs';

const FLOOR = 11 * TILE; // the bank, the island and a bridge that is up
const stone = (c) => c.ent('stone').s;

/** To the lip of pit A. */
function* overTheSteps(c) {
  yield* go(c, 7.3);
}

/** Hop over the stone lying on the island (it sits on tile 15). */
function* hopTheStone(c) {
  yield* go(c, 13.6);
  yield* jump(c, 1, { steerUntil: 17 });
}

/** Up onto the raised end of the island (tiles 19-21). */
function* ontoTheShelf(c) {
  yield* go(c, 17.5);
  yield* jump(c, 1, { steerUntil: 19.5 });
}

/** Wait until the platform under me has come up level with the banks. */
const risen = (c) => c.me.grounded === 1 && Math.abs(c.bottom - FLOOR) < 2;

const fire = function* (c) {
  yield* go(c, 4.3);
  yield* leap(c, 3.5);
  yield* leap(c, 2.5);
  // up the shaft and out over the lava gallery, where only Fire can stand
  yield* jump(c, 1, { steerUntil: 6 });
  yield* go(c, 13); // gem
  yield* go(c, 19); // falls through the hall roof onto the island's shelf
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing on the shelf');
  // down into pit B: now the far pan weighs 1.5 and the near bridge carries one light player
  yield* go(c, 23);
  yield* until(c, () => c.me.grounded === 1 && c.bottom > 15 * TILE, 0, 300, 'reaching the bottom of pit B');
  c.flag('fireInB');
  yield* go(c, 22.6);
  yield* until(c, () => risen(c), 0, 3000, 'pit B to come up');
  yield* go(c, 36);
};

const water = function* (c) {
  yield* waitFlag(c, 'fireInB');
  yield* overTheSteps(c);
  yield* go(c, 12.5); // over bridge A: 1 against 1.5, it holds
  yield* hopTheStone(c);
  yield* ontoTheShelf(c);
  yield* go(c, 24); // drops into pit B onto the gem: now 2.5 down there
  yield* until(c, () => c.me.grounded === 1 && c.bottom > 15 * TILE, 0, 300, 'reaching the bottom of pit B');
  c.flag('waterInB');
  yield* until(c, () => risen(c), 0, 3000, 'pit B to come up');
  yield* until(c, () => c.player('fire').x > 27 * TILE, 0, 600, 'Fire to go ahead');
  yield* go(c, 34);
};

const earth = function* (c) {
  yield* waitFlag(c, 'waterInB');
  yield* overTheSteps(c);
  yield* go(c, 12.5); // over bridge A: 2 against 2.5, it holds
  yield* hopTheStone(c);
  yield* go(c, 17); // gem
  yield* go(c, 16.3);
  // push the stone left until it lies wholly on bridge A; Earth stays on the island
  yield* until(c, () => stone(c).x + 30 <= 12 * TILE - 1, IN_LEFT, 900, 'the stone to be on bridge A');
  yield* go(c, 15);
  // bridge A sinks with the stone and the two in pit B come up; wait for them to leave it
  yield* until(c, () => c.player('water').x > 27 * TILE && c.player('fire').x > 27 * TILE, 0, 3000, 'the others to be on the far bank');
  yield* ontoTheShelf(c);
  yield* go(c, 32); // over bridge B: 2.5 against the stone's 3, it holds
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
      fire: 'Wades the lava gallery to the island and goes down into pit B first, so the near bridge carries one light player.',
      water: 'Crosses on Fire\'s weight and goes down into pit B too, so the near bridge carries Earth.',
      earth: 'Crosses last, pushes the stone onto the near bridge to bring the other two up, and crosses the far bridge on the stone\'s weight.',
    },
  },
};
