// Dead Letter: Earth holds the gate open from above while Fire goes down onto the ice plug under
// the grating and melts it, and Water follows him down into the crawl. Fire climbs back up through
// the manhole while Earth still holds; then Earth lets go, and Water, from her button at the far
// end of the crawl, opens the gate for Earth and races it back to the manhole.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, gone, interact, until, wait } from '../../kit.mjs';

const open = (c) => c.ent('gate').s.open;
const GATE = 20;

/** Jump straight up from the crawl through the grating into the open doorway, then step out right. */
function* climbOut(c) {
  yield* go(c, GATE, { tol: 3 });
  yield* until(c, () => open(c) >= 90, 0, 900, 'the gate to be open above the manhole');
  for (let i = 0; i < 16; i++) yield IN_JUMP;
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 11 * TILE, 0, 120, 'landing on the grating');
  yield* go(c, GATE + 2, { noHop: true });
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, GATE - 1);
  yield* until(c, () => open(c) >= 96, 0, 1200, 'Earth to open the gate');
  yield* go(c, GATE, { tol: 3 });
  yield* wait(c, 2, IN_DOWN); // drop through the grating onto the plug
  yield* until(c, () => gone(c, 'plug'), 0, 200, 'the plug to melt');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 13 * TILE, 0, 120, 'landing in the crawl');
  yield* go(c, GATE + 3, { noHop: true }); // out of Water's way
  c.flag('plug');
  yield* until(c, () => c.player('water').x < 15 * TILE, 0, 600, 'Water to go down the crawl');
  yield* climbOut(c);
  c.flag('fireUp');
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, GATE - 3);
  yield* until(c, () => c.has('plug'), 0, 1500, 'Fire to melt the plug');
  yield* go(c, GATE, { tol: 3 });
  yield* wait(c, 2, IN_DOWN);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 13 * TILE, 0, 120, 'landing in the crawl');
  yield* go(c, 3, { noHop: true });
  yield* until(c, () => c.has('earthReady'), 0, 1500, 'Earth to stand by the gate');
  yield* interact(c);
  yield* until(c, () => c.player('earth').x > 22 * TILE, IN_RIGHT, 600, 'Earth to go through');
  yield* climbOut(c);
  yield* go(c, 32);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 12);
  yield* until(c, () => c.has('fireUp'), 0, 2400, 'Fire to come back up');
  yield* go(c, GATE - 1);
  c.flag('earthReady');
  yield* until(c, () => open(c) >= 96, 0, 1200, 'Water to open the gate from below');
  yield* go(c, 35);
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
      fire: 'Goes down onto the ice plug under the grating and melts it, opening the manhole.',
      water: 'Works the gate from the crawl, from a button in her own water, and races it back up.',
      earth: 'Holds the gate open from above on the heavy plate, and is the last one through.',
    },
  },
};
