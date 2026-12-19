// Underfoot: the solution, as one script per player (see docs/SOLUTIONS.md).
//
// Earth climbs Water's head out of her pool into his room (the pan), Water climbs Fire's head out
// of his lava into the loft, and Fire walks on through his lava to the cage, which Earth pulls up
// by riding the pan down into his home.
import { FOREVER, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait } from '../../kit.mjs';

const ROW = (r) => r * TILE;
/** The cage (the rope's second platform) has come up level with the loft floor. */
export const cageUp = (c) => c.ent('rope').s.y <= ROW(13);
/** The cage is down in the bay. */
export const cageDown = (c) => c.ent('rope').s.y >= ROW(16);

/** Nudge until the body's centre is within 2 px of tile x's centre (holes are one tile wide). */
export function* center(c, x, max = 240) {
  const goal = x * TILE + TILE / 2;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) <= 2 && Math.abs(c.me.vx) < 0.5) return;
    yield Math.abs(d) <= 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
  throw new Error(`${c.me.element} could not centre on ${x} (at ${c.tx.toFixed(2)})`);
}

/** @type {import('../../kit.mjs').Script} */
export const earth = function* (c) {
  // wait on the bank for Water to come out of her pool and stand beside him
  yield* until(c, () => c.has('waterOnBank'), 0, FOREVER, 'Water on the bank');
  yield* jump(c, 1, { steerUntil: 10 }); // onto her head
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on Water');
  c.flag('earthAboard');
  // she carries him into the hole column; then up through the grating
  yield* until(c, () => c.has('underHole'), 0, FOREVER, 'Water under the hole');
  yield* center(c, 11);
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= ROW(13), 0, 200, 'landing in his room');
  c.flag('earthUp');
  yield* go(c, 5);
  // the pan pulls the cage up the moment he stands on it, so wait for Fire to be aboard
  yield* until(c, () => c.has('fireOnCage'), 0, FOREVER, 'Fire on the cage');
  yield* jump(c, -1, { steerUntil: 3 });
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing on the pan');
  yield* until(c, () => c.has('fireOff'), 0, FOREVER, 'Fire off the cage');
  yield* go(c, 2);
  yield* until(c, () => false, 0, FOREVER, 'home');
};

/** @type {import('../../kit.mjs').Script} */
export const water = function* (c) {
  yield* go(c, 10); // through her crawl and pool, out onto Earth's bank
  c.flag('waterOnBank');
  yield* until(c, () => c.has('earthAboard'), 0, FOREVER, 'Earth on her head');
  yield* go(c, 11, { noHop: true });
  yield* center(c, 11);
  c.flag('underHole');
  yield* until(c, () => c.has('earthUp'), 0, FOREVER, 'Earth up');
  // back to the lava's bank, where Fire waits: down into the pit under the loft's drop and out
  yield* go(c, 16, { noHop: true });
  yield* jump(c, 1, { steerUntil: 17 });
  yield* go(c, 19, { noHop: true });
  yield* until(c, () => c.has('fireOnBank'), 0, FOREVER, 'Fire on the bank');
  yield* jump(c, 1, { steerUntil: 20 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on Fire');
  c.flag('waterAboard');
  yield* until(c, () => c.has('fireUnderHole'), 0, FOREVER, 'Fire under the hole');
  yield* center(c, 21);
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= ROW(13), 0, 200, 'landing in the loft');
  c.flag('waterUp');
  yield* go(c, 24);
  yield* until(c, () => false, 0, FOREVER, 'home');
};

/** @type {import('../../kit.mjs').Script} */
export const fire = function* (c) {
  yield* go(c, 20);
  c.flag('fireOnBank');
  yield* until(c, () => c.has('waterAboard'), 0, FOREVER, 'Water on his head');
  yield* go(c, 21, { noHop: true });
  yield* center(c, 21);
  c.flag('fireUnderHole');
  yield* until(c, () => c.has('waterUp'), 0, FOREVER, 'Water up');
  yield* go(c, 28); // through the lava crawl into the bay, onto the cage
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'standing on the cage');
  c.flag('fireOnCage');
  yield* until(c, () => cageUp(c), 0, FOREVER, 'the cage at the top');
  yield* go(c, 25);
  c.flag('fireOff');
  yield* until(c, () => false, 0, FOREVER, 'home');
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
      fire: 'Stands in his lava so Water can climb him into the loft, then walks on through it to the cage, the only way up that needs nobody underneath.',
      water: 'Stands in her pool so Earth can climb her into his room, then climbs Fire into the loft.',
      earth: 'The only weight that pulls the cage up: he rides its pan down into his home and brings Fire up last.',
    },
  },
};
