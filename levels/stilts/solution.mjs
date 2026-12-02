// Stilts: two sludge pits crossed on stilts, one-tile upright doors twelve tiles tall. Alternate stilts
// are wired straight and inverted to the same keys, so a key raises half the causeway and lowers the
// other half; but a door opens from the bottom with its top fixed, so a stilt that is going down keeps
// bearing whoever stands on it until it has drawn its whole height up (about 1.5 s), while a stilt that
// is coming up is a floor the instant the key turns. Every key is somebody's own: the near key and the
// island key are heavy plates (Earth), the island's other key is at the end of a water crawlway (Water)
// and the far key at the end of a lava crawlway (Fire). The relay order follows from that.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, leap, until } from '../../kit.mjs';

const FULL = 12 * TILE;
const topThere = (c, id) => c.ent(id).s.open < FULL - 16; // a rising stilt's top is a floor at once
const fullyUp = (c, id) => c.ent(id).s.open === 0;

const C1 = [[7.5, 's1a'], [10.5, 's1b'], [13.5, 's1c'], [16.5, 's1d'], [19.5, null]];
const C2 = [[26.5, 's2a'], [29.5, 's2b'], [32.5, 's2c'], [35.5, null]];

/**
 * A walker's crossing: onto the first stilt (it stands while the key is off), then one hop per change
 * of the key, each as soon as the next stilt's top is there, and last onto the bank.
 */
function* cross(c, tag, steps) {
  for (let i = 0; i < steps.length; i++) {
    const [x, id] = steps[i];
    if (i > 0 && id) yield* until(c, () => c.has(`${tag}:k${i}`) && topThere(c, id), 0, 6000, `${id} to come up`);
    yield* leap(c, x);
    if (id && c.bottom !== 8 * TILE || id && c.tx < x - 0.4 || c.tx > x + 1.4) throw new Error(`${c.me.element} missed ${x} (at ${c.tx.toFixed(2)})`);
    c.flag(`${tag}:at${i}`);
  }
}

/**
 * The key-holder's side: switch the key once per hop, and only once the stilt the walker stands on is
 * all the way up, so that it holds the walker for its whole height after the switch.
 */
function* operate(c, tag, steps, keyX, offX) {
  let on = false;
  for (let i = 1; i < steps.length; i++) {
    const [, id] = steps[i];
    const [, here] = steps[i - 1];
    yield* until(c, () => c.has(`${tag}:at${i - 1}`) && (!here || fullyUp(c, here)), 0, 8000, `${tag} on ${here}`);
    if (!id) break;
    on = !on;
    yield* go(c, on ? keyX : offX, { noHop: true });
    c.flag(`${tag}:k${i}`);
  }
  yield* until(c, () => c.has(`${tag}:at${steps.length - 1}`), 0, 3000, `${tag} across`);
  if (on) yield* go(c, offX, { noHop: true });
}

/** Into a crawlway: walk over the shaft at `shaftX`, drop in, stand beside the key at `keyX`. */
function* intoCrawlway(c, shaftX, keyX) {
  yield* go(c, shaftX, { noHop: true });
  yield* until(c, () => c.bottom >= 10 * TILE && c.me.grounded === 1, IN_DOWN, 120, 'the crawlway floor');
  yield* go(c, keyX + (keyX > shaftX ? -1 : 1), { noHop: true }); // beside the key, not on it
}

/** Out of a crawlway: back under the shaft and jump up out of it. */
function* outOfCrawlway(c, shaftX, dir) {
  yield* go(c, shaftX, { noHop: true });
  yield* until(c, () => c.bottom <= 8 * TILE && c.me.grounded === 1, IN_JUMP | (c.bottom < 8.6 * TILE ? dir : 0), 120, 'out of the shaft');
}

// ---- The intended solution ----

const earth = function* (c) {
  yield* operate(c, 'water', C1, 1, 2);    // Earth sends Water over ...
  yield* operate(c, 'fire', C1, 1, 2);     // ... and Fire after her
  yield* until(c, () => c.has('waterKey'), 0, 4000, 'Water at her key');
  yield* go(c, 5, { noHop: true });
  yield* cross(c, 'earth', C1);            // Water brings Earth over
  yield* go(c, 20, { noHop: true });
  c.flag('earthKey');
  yield* operate(c, 'fire2', C2, 19, 20);  // Earth sends Fire on
  c.flag('earthClear');
  yield* until(c, () => c.has('water2:at3'), 0, 6000, 'Water across');
  yield* go(c, 24, { noHop: true });
  yield* cross(c, 'earth2', C2);           // Fire brings Earth last
  yield* go(c, 35, { noHop: true });
};

const water = function* (c) {
  yield* go(c, 5, { noHop: true });
  yield* cross(c, 'water', C1);
  yield* intoCrawlway(c, 23, 21);          // her gem lies in the crawlway
  c.flag('waterKey');
  yield* operate(c, 'earth', C1, 21, 22);
  yield* until(c, () => c.has('fireKey') && c.has('earthClear'), 0, 6000, 'Fire at the far key');
  yield* outOfCrawlway(c, 23, IN_RIGHT);
  yield* go(c, 24, { noHop: true });
  yield* cross(c, 'water2', C2);
  yield* go(c, 36, { noHop: true });
};

const fire = function* (c) {
  yield* until(c, () => c.has('water:at1'), 0, 3000, 'Water on her way');
  yield* go(c, 5, { noHop: true });
  yield* until(c, () => c.has('water:at4'), 0, 3000, 'Water over');
  yield* cross(c, 'fire', C1);
  yield* go(c, 24, { noHop: true });
  yield* until(c, () => c.has('earthKey'), 0, 6000, 'Earth at the island key');
  yield* cross(c, 'fire2', C2);
  yield* intoCrawlway(c, 38, 35);
  c.flag('fireKey');
  yield* operate(c, 'water2', C2, 35, 36);
  yield* operate(c, 'earth2', C2, 35, 36);
  yield* outOfCrawlway(c, 38, IN_LEFT);
  yield* go(c, 37, { noHop: true });
};

// ---- Shortcuts that must fail ----

/** Two light players together on the heavy near key, for Earth: a plate reads the heaviest one only. */
const earthWaitsForLightKey = function* (c) {
  yield* go(c, 5);
  c.flag('earthOut');
  yield* cross(c, 'earth', C1);
};
const fireOnHeavyKey = function* (c) {
  yield* until(c, () => c.has('earthOut'), 0, 600, 'Earth out of the way');
  yield* go(c, 1);
  c.flag('fireOnKey');
  for (;;) yield 0;
};
const waterOnHeavyKey = function* (c) {
  yield* until(c, () => c.has('fireOnKey'), 0, 600, 'Fire on the key');
  yield* go(c, 2, { tol: 4 });
  for (;;) yield 0;
};

/** Earth works the island key for himself, then races the falling stilts to the far bank. */
const earthSelfServes = function* (c) {
  yield* operate(c, 'water', C1, 1, 2);
  yield* operate(c, 'fire', C1, 1, 2);
  yield* until(c, () => c.has('waterKey'), 0, 4000, 'Water at her key');
  yield* go(c, 5, { noHop: true });
  yield* cross(c, 'earth', C1);
  yield* go(c, 20, { noHop: true });
  c.flag('earthKey');
  yield* operate(c, 'fire2', C2, 19, 20);
  c.flag('earthClear');
  yield* operate(c, 'water2', C2, 19, 20); // Water goes over on Earth's key too
  yield* go(c, 19, { noHop: true }); // and now for himself:
  yield* until(c, () => fullyUp(c, 's2b'), 0, 600, 's2b all the way up');
  yield* go(c, 24, { noHop: true }); // off the key: s2b starts down, s2a comes up
  yield* leap(c, 26.5);
  yield* leap(c, 29.5);
  yield* leap(c, 32.5);
  yield* leap(c, 35.5);
  yield* go(c, 35, { noHop: true });
};
const fireSkipsHisKey = function* (c) {
  yield* until(c, () => c.has('water:at1'), 0, 3000, 'Water on her way');
  yield* go(c, 5, { noHop: true });
  yield* until(c, () => c.has('water:at4'), 0, 3000, 'Water over');
  yield* cross(c, 'fire', C1);
  yield* go(c, 24, { noHop: true });
  yield* until(c, () => c.has('earthKey'), 0, 6000, 'Earth at the island key');
  yield* cross(c, 'fire2', C2);
  yield* go(c, 37, { noHop: true });
};
const waterOnEarthsKey = function* (c) {
  yield* go(c, 5, { noHop: true });
  yield* cross(c, 'water', C1);
  yield* intoCrawlway(c, 23, 21);
  c.flag('waterKey');
  yield* operate(c, 'earth', C1, 21, 22);
  yield* until(c, () => c.has('earthClear') && c.has('fire2:at3'), 0, 6000, 'Fire over');
  yield* outOfCrawlway(c, 23, IN_RIGHT);
  yield* go(c, 24, { noHop: true });
  yield* cross(c, 'water2', C2);
  yield* go(c, 36, { noHop: true });
};

/** Hop along the half that stands while the key is off: four tiles from stilt to stilt. */
const waterSkipsTheHalf = function* (c) {
  yield* go(c, 5, { noHop: true });
  yield* leap(c, 7.5);
  yield* go(c, 8.4);
  yield* leap(c, 13.5);
  yield* leap(c, 19.5);
};
const idle = function* () {
  for (;;) yield 0;
};

export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [
        { name: 'Fire and Water stand on the heavy near key together to send Earth', scripts: { fire: fireOnHeavyKey, water: waterOnHeavyKey, earth: earthWaitsForLightKey } },
        { name: 'Earth works the island key for himself and races the stilts, so Fire never needs the far key', scripts: { fire: fireSkipsHisKey, water: waterOnEarthsKey, earth: earthSelfServes } },
        { name: 'Water runs along the standing half without anyone on a key', scripts: { fire: idle, water: waterSkipsTheHalf, earth: idle } },
      ],
    },
  ],
  roles: {
    'fire,water,earth': {
      earth: 'The near key and the island key, both heavy: sends Water and Fire to the island, then Fire on.',
      water: 'Crosses first and takes the island crawlway to the only light key of the first pit, to bring Earth over.',
      fire: 'Goes on alone to the far bank and down the lava crawlway to the far key, to bring Water and Earth over.',
    },
  },
};
