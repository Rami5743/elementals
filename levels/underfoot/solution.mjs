// Underfoot: the solution, as one script per player (see docs/SOLUTIONS.md).
//
// Downstairs: Earth climbs Water's head out of her pool, Water climbs Fire's head out of his lava,
// and Fire walks on through his lava to the first cage, which Earth pulls up by riding its pan.
// Upstairs the same rule wants the opposite order: Water climbs Earth's head out of his mud first,
// then Earth climbs Fire's out of the lava, and Fire comes last in the second cage.
import { FOREVER, IN_LEFT, IN_RIGHT, TILE, go, jump, until } from '../../kit.mjs';

const ROW = (r) => r * TILE;
/** A cage (a rope's second platform) is up level with the floor above it. */
export const cageUp = (c, id, row) => c.ent(id).s.y <= ROW(row);
const landed = (c, row) => c.me.grounded === 1 && c.bottom <= ROW(row);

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

/** Climb onto the head of the partner standing on the tile beside, in direction dir. */
export function* climbOn(c, dir, x) {
  yield* jump(c, dir, { steerUntil: x });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on a head');
}

/** From a carrier's head, centred under a hole: up through the grating, onto the floor above. */
export function* upThrough(c, x, row) {
  yield* center(c, x);
  yield* jump(c, 0);
  yield* until(c, () => landed(c, row), 0, 200, `landing on row ${row}`);
}

/** Carry the rider into your own pool's hole column and stand there, centred. */
export function* beLadder(c, x) {
  yield* go(c, x, { noHop: true });
  yield* center(c, x);
}

/** Earth downstairs: up Water's head, then the first pan under Fire's cage; ends in the west loft. */
export function* earthDownstairs(c) {
  // 1. his gem while Water comes; then up her head out of her pool
  yield* go(c, 7);
  yield* jump(c, 0);
  yield* go(c, 9);
  yield* until(c, () => c.has('waterOnBank'), 0, FOREVER, 'Water on the bank');
  yield* climbOn(c, 1, 10);
  c.flag('earthAboard');
  yield* until(c, () => c.has('waterUnderHole'), 0, FOREVER, 'Water under the hole');
  yield* upThrough(c, 11, 13);
  c.flag('earthUp');
  // 2. the first pan pulls the cage up the moment he stands on it: wait for Fire to be aboard
  yield* go(c, 5);
  yield* until(c, () => c.has('fireOnCage'), 0, FOREVER, 'Fire on the first cage');
  yield* jump(c, -1, { steerUntil: 3 });
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing on the pan');
  yield* until(c, () => c.has('fireOff'), 0, FOREVER, 'Fire off the first cage');
  // 3. out of the well
  yield* jump(c, 1, { steerUntil: 4 });
  yield* jump(c, 1, { steerUntil: 5 });
}

/** Earth upstairs, from the west loft: Water's ladder out of his mud, then up Fire's head. */
export function* earthUpstairs(c) {
  // along the loft to his mud (hopping over Water where it is high enough)
  yield* go(c, 22);
  yield* center(c, 22);
  c.flag('earthInMud');
  yield* until(c, () => c.has('waterUp2'), 0, FOREVER, 'Water up into the top room');
  // 4. through the mud crawl to the lava's bank, up Fire's head out of the lava
  yield* go(c, 29);
  yield* until(c, () => c.has('fireOnBank2'), 0, FOREVER, 'Fire on the bank');
  yield* climbOn(c, 1, 30);
  c.flag('earthAboard2');
  yield* until(c, () => c.has('fireUnderHole2'), 0, FOREVER, 'Fire under the hole');
  yield* upThrough(c, 31, 10);
  c.flag('earthUp2');
  // 5. the second pan, once Fire is in the second cage
  yield* go(c, 36);
  yield* until(c, () => c.has('fireOnCage2'), 0, FOREVER, 'Fire on the second cage');
  yield* go(c, 37);
  yield* until(c, () => c.has('fireOff2'), 0, FOREVER, 'Fire off the second cage');
  yield* jump(c, 1, { steerUntil: 38 });
  yield* until(c, () => false, 0, FOREVER, 'home');
}

/** @type {import('../../kit.mjs').Script} */
export const earth = function* (c) {
  yield* earthDownstairs(c);
  yield* earthUpstairs(c);
};

/** Water downstairs: Earth's ladder, then up Fire's head into the west loft. */
export function* waterDownstairs(c) {
  // 1. through her crawl and pool, out onto Earth's bank; carry him under the hole
  yield* go(c, 10);
  c.flag('waterOnBank');
  yield* until(c, () => c.has('earthAboard'), 0, FOREVER, 'Earth on her head');
  yield* beLadder(c, 11);
  c.flag('waterUnderHole');
  yield* until(c, () => c.has('earthUp'), 0, FOREVER, 'Earth up');
  // 2. back to the lava's bank (down into the pit under the loft's drop and out), up Fire's head
  yield* go(c, 16, { noHop: true });
  yield* jump(c, 1, { steerUntil: 17 });
  yield* go(c, 19, { noHop: true });
  yield* until(c, () => c.has('fireOnBank'), 0, FOREVER, 'Fire on the bank');
  yield* climbOn(c, 1, 20);
  c.flag('waterAboard');
  yield* until(c, () => c.has('fireUnderHole'), 0, FOREVER, 'Fire under the hole');
  yield* upThrough(c, 21, 13);
  c.flag('waterUp');
  // 3. her gem, then out of Earth's way, where the loft is high enough for him to hop over her
  yield* go(c, 9);
  yield* jump(c, 0);
  yield* go(c, 13);
}

/** Water upstairs: first, on Earth's head out of his mud. */
export function* waterUpstairs(c) {
  // 4. upstairs she goes first, on Earth's head out of his mud
  yield* until(c, () => c.has('earthInMud'), 0, FOREVER, 'Earth in his mud');
  yield* go(c, 21, { noHop: true });
  yield* climbOn(c, 1, 22);
  yield* upThrough(c, 22, 10);
  c.flag('waterUp2');
  yield* go(c, 25);
  yield* until(c, () => false, 0, FOREVER, 'home');
}

/** @type {import('../../kit.mjs').Script} */
export const water = function* (c) {
  yield* waterDownstairs(c);
  yield* waterUpstairs(c);
};

/** Fire downstairs: Water's ladder, then the first cage; ends in the east loft beside the lava. */
export function* fireDownstairs(c) {
  // 1. Water's ladder out of his lava
  yield* go(c, 20);
  c.flag('fireOnBank');
  yield* until(c, () => c.has('waterAboard'), 0, FOREVER, 'Water on his head');
  yield* beLadder(c, 21);
  c.flag('fireUnderHole');
  yield* until(c, () => c.has('waterUp'), 0, FOREVER, 'Water up');
  // 2. on through the lava crawl into the bay, onto the first cage
  yield* go(c, 28);
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'standing on the cage');
  c.flag('fireOnCage');
  yield* until(c, () => cageUp(c, 'rope', 13), 0, FOREVER, 'the first cage at the top');
  yield* go(c, 30);
  c.flag('fireOff');
}

/** Fire upstairs: Earth's ladder out of the lava, then the second cage. */
export function* fireUpstairs(c) {
  // 3. Earth's ladder out of the upstairs lava
  c.flag('fireOnBank2');
  yield* until(c, () => c.has('earthAboard2'), 0, FOREVER, 'Earth on his head');
  yield* beLadder(c, 31);
  c.flag('fireUnderHole2');
  yield* until(c, () => c.has('earthUp2'), 0, FOREVER, 'Earth up');
  // 4. through the lava crawl to the second cage
  yield* go(c, 35);
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'standing on the second cage');
  c.flag('fireOnCage2');
  yield* until(c, () => cageUp(c, 'rope2', 10), 0, FOREVER, 'the second cage at the top');
  yield* go(c, 31); // his gem, over the hole Earth came up
  yield* jump(c, 0);
  yield* go(c, 33);
  c.flag('fireOff2');
  yield* until(c, () => false, 0, FOREVER, 'home');
}

/** @type {import('../../kit.mjs').Script} */
export const fire = function* (c) {
  yield* fireDownstairs(c);
  yield* fireUpstairs(c);
};

// ---- shortcuts that must fail ---------------------------------------------------------------

/** Upstairs, Fire carries Earth on his head through the lava to the second cage instead of being
 *  his ladder: the crawl's roof scrapes Earth off onto the dry sill, and the bay stays Fire's. */
const ferry = {
  fire: function* (c) {
    yield* fireDownstairs(c);
    yield* until(c, () => c.has('earthAboard2'), 0, FOREVER, 'Earth on his head');
    yield* go(c, 35, { noHop: true });
    yield* until(c, () => false, 0, FOREVER, 'waiting in the bay');
  },
  earth: function* (c) {
    yield* earthDownstairs(c);
    yield* go(c, 22);
    yield* center(c, 22);
    c.flag('earthInMud');
    yield* until(c, () => c.has('waterUp2'), 0, FOREVER, 'Water up into the top room');
    yield* go(c, 29);
    yield* climbOn(c, 1, 30);
    c.flag('earthAboard2');
    // stay aboard and be carried: he has to end up in the bay beside the second cage
    yield* until(c, () => c.tx >= 34.5, 0, 900, 'being carried into the second bay');
  },
  water: function* (c) {
    yield* waterDownstairs(c);
    yield* until(c, () => c.has('earthInMud'), 0, FOREVER, 'Earth in his mud');
    yield* go(c, 21, { noHop: true });
    yield* climbOn(c, 1, 22);
    yield* upThrough(c, 22, 10);
    c.flag('waterUp2');
    yield* go(c, 25);
    yield* until(c, () => false, 0, FOREVER, 'home');
  },
};

/** Upstairs, Earth climbs Fire first, the order that worked downstairs: then nobody is left in the
 *  mud for Water to climb, and her room is the one only the mud hole reaches. */
const earthFirstAgain = {
  fire: function* (c) {
    yield* fireDownstairs(c);
    yield* until(c, () => c.has('earthAboard2'), 0, FOREVER, 'Earth on his head');
    yield* beLadder(c, 31);
    c.flag('fireUnderHole2');
    yield* until(c, () => c.has('earthUp2'), 0, FOREVER, 'Earth up');
    yield* go(c, 35);
    c.flag('fireOnCage2');
    yield* until(c, () => cageUp(c, 'rope2', 10), 0, FOREVER, 'the second cage at the top');
    yield* go(c, 33);
    yield* until(c, () => false, 0, FOREVER, 'home');
  },
  earth: function* (c) {
    yield* earthDownstairs(c);
    yield* go(c, 29); // straight through his mud, without stopping for Water
    yield* climbOn(c, 1, 30);
    c.flag('earthAboard2');
    yield* until(c, () => c.has('fireUnderHole2'), 0, FOREVER, 'Fire under the hole');
    yield* upThrough(c, 31, 10);
    c.flag('earthUp2');
    yield* go(c, 36);
    yield* until(c, () => c.has('fireOnCage2'), 0, FOREVER, 'Fire on the second cage');
    yield* go(c, 37);
    yield* until(c, () => false, 0, FOREVER, 'home');
  },
  water: function* (c) {
    yield* waterDownstairs(c);
    // she can only stand at the mud's edge: with nobody in it, there is no head under the hole
    yield* go(c, 21, { noHop: true });
    yield* until(c, () => c.bottom <= ROW(10), 0, 900, 'a ladder in the mud to climb into her room');
  },
};

/** Fire and Water stack in the pit under the loft's drop and climb back up it: the pit is one tile
 *  deep, so the drop is four tiles and a jump off a head falls short. */
const climbTheDrop = {
  fire: function* (c) {
    yield* go(c, 16, { noHop: true });
    yield* center(c, 16);
    c.flag('fireInPit');
    yield* until(c, () => false, 0, FOREVER, 'standing in the pit');
  },
  water: function* (c) {
    yield* until(c, () => c.has('fireInPit'), 0, FOREVER, 'Fire in the pit');
    yield* go(c, 15);
    yield* jump(c, 1, { steerUntil: 16, hold: 4 });
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on Fire');
    yield* center(c, 16);
    yield* jump(c, 0);
    yield* until(c, () => c.bottom <= ROW(13) && c.me.grounded === 1, 0, 200, 'landing in the loft');
  },
  earth: function* (c) {
    yield* until(c, () => false, 0, FOREVER, 'waiting');
  },
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [
        { name: 'Fire carries Earth over the upstairs lava to the second cage', scripts: ferry, maxTicks: 3000 },
        { name: 'upstairs, Earth climbs Fire first, as downstairs', scripts: earthFirstAgain, maxTicks: 3000 },
        { name: 'Fire and Water climb back up the loft\'s drop from the pit', scripts: climbTheDrop, maxTicks: 1200 },
      ],
    },
  ],
  roles: {
    'fire,water,earth': {
      fire: 'Stands in his lava as the ladder out of it, twice, then walks on through it to the cage, the only way up that needs nobody underneath.',
      water: 'Downstairs she is the ladder Earth climbs out of her pool; upstairs she has to climb Earth first.',
      earth: 'The only weight that pulls a cage up, on a pan he has to be up beside; downstairs he climbs first, upstairs he is the ladder first.',
    },
  },
};
