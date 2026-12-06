// Dead Letter: every gate stands on a two-tile grating over a crawlway one tile high, so a gate
// that shuts on somebody posts them down the manhole (no head can hold it), and while a gate is
// open the crawl can jump back up through it. Each crawlway ends in somebody's own liquid, where
// the button that opens the gate from below is; Earth's weight opens any gate from above.
//  1. Earth holds gate 1 from above; Water drops down its manhole, Fire walks through.
//  2. Earth lets go. Water opens gate 1 from her water: Earth does NOT go through it but drops down
//     the manhole, and Water races the gate back up.
//  3. Earth crawls to the mud, opens gate 2 for Fire and Water and races it back up himself.
//  4. Earth holds gate 3 from above; Fire drops down its manhole, Water walks through. Earth lets
//     go; Fire opens gate 3 from the lava for Earth and races it back up.
import { IN_DOWN, IN_JUMP, TILE, go, interact, until, wait } from '../../kit.mjs';

const G1 = 9, G2 = 20, G3 = 30;
const open = (c, g) => c.ent(g).s.open;
const inCrawl = (c) => c.me.grounded === 1 && c.bottom === 19 * TILE;
const px = (c, el) => c.player(el).x / TILE;

/** One full jump straight up; returns once standing again. */
function* hop(c) {
  for (let i = 0; i < 16; i++) yield IN_JUMP;
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing after a hop');
}

/** From the crawl, climb the ladder of gratings, jump up into the open doorway, then step out. */
function* climbOut(c, gate, g, out) {
  yield* go(c, g + 0.5, { tol: 4, noHop: true });
  while (c.bottom > 11 * TILE) yield* hop(c);
  yield* until(c, () => open(c, gate) >= 90, 0, 900, `${gate} to be open above the manhole`);
  yield* hop(c);
  if (c.bottom > 9 * TILE) throw new Error(`${c.me.element} did not make the doorway of ${gate}`);
  console.error('DLT', c.me.element, gate, 'doorway', c.state.tick); // TEMP
  yield* go(c, out, { noHop: true });
}

/** Stand on the grating under an open gate and drop down the shaft to the crawl. */
function* dropIn(c, g) {
  yield* go(c, g + 0.5, { tol: 4 });
  for (let n = 0; n < 8 && !inCrawl(c); n++) {
    yield* wait(c, 2, IN_DOWN);
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing in the shaft');
  }
  if (!inCrawl(c)) throw new Error(`${c.me.element} did not reach the crawl`);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, G1 - 2);
  yield* until(c, () => open(c, 'gate1') >= 96 && c.has('waterDown'), 0, 1200, 'Earth to open gate 1');
  yield* go(c, 17);
  c.flag('fireB');
  yield* until(c, () => open(c, 'gate2') >= 96, 0, 3000, 'Earth to open gate 2 from the mud');
  yield* go(c, 28);
  yield* until(c, () => open(c, 'gate3') >= 96, 0, 1500, 'Earth to open gate 3');
  yield* dropIn(c, G3);
  yield* go(c, 37, { noHop: true });
  c.flag('fireDown');
  yield* until(c, () => c.has('earthReady3'), 0, 1500, 'Earth to stand by gate 3');
  yield* interact(c); console.error("DLT", c.me.element, "press", c.state.tick); // TEMP
  yield* until(c, () => px(c, 'earth') > G3 + 2.5, 0, 300, 'Earth to go through');
  yield* climbOut(c, 'gate3', G3, 33);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* until(c, () => open(c, 'gate1') >= 96, 0, 1200, 'Earth to open gate 1');
  yield* dropIn(c, G1);
  yield* go(c, 3, { noHop: true });
  c.flag('waterDown');
  yield* until(c, () => c.has('earthReady1'), 0, 1500, 'Earth to stand by gate 1');
  yield* interact(c); console.error("DLT", c.me.element, "press", c.state.tick); // TEMP
  yield* until(c, () => px(c, 'earth') > G1 + 2.5, 0, 300, 'Earth to drop in and move off');
  yield* climbOut(c, 'gate1', G1, 16);
  c.flag('waterB');
  yield* until(c, () => open(c, 'gate2') >= 96, 0, 3000, 'Earth to open gate 2 from the mud');
  yield* go(c, 27);
  yield* until(c, () => c.has('fireDown'), 0, 1500, 'Fire to go down to the lava');
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 4);
  yield* until(c, () => c.has('waterDown') && c.has('fireB'), 0, 2400, 'Water to go down and Fire through');
  yield* go(c, G1 - 1);
  c.flag('earthReady1');
  yield* until(c, () => open(c, 'gate1') >= 96, 0, 1200, 'Water to open gate 1 from below');
  yield* dropIn(c, G1); // down the manhole, not through the gate
  yield* go(c, 26, { noHop: true });
  yield* until(c, () => c.has('waterB'), 0, 1500, 'Water to come up to gate 2');
  yield* interact(c); console.error("DLT", c.me.element, "press", c.state.tick); // TEMP
  yield* climbOut(c, 'gate2', G2, 24); // onto the plate that holds gate 3
  yield* until(c, () => c.has('fireDown') && px(c, 'water') > 33, 0, 1500, 'Fire down, Water through');
  yield* go(c, G3 - 1);
  c.flag('earthReady3');
  yield* until(c, () => open(c, 'gate3') >= 96, 0, 1200, 'Fire to open gate 3 from below');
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
      fire: 'Opens the last gate from the button in the lava at the end of its crawl, and races it back up.',
      water: 'Opens the first gate for Earth from the button in her water, and races it back up.',
      earth: 'Holds gates open from above, goes down the first manhole to open the middle gate from the mud, and races it back up.',
    },
  },
};
