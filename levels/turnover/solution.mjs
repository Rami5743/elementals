// Turnover: Earth + Air. Air reaches the clock only from Earth's head; Earth crosses the pit only on
// Air's head. The stone goes over first (only Earth can load it), Air flies home on the wind, and
// Earth crosses last, inside one run-down of the clock.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, wait, waitFlag } from '../../kit.mjs';

const on = (c, id) => c.ent(id).s.on === 1;
const stoneX = (c) => c.ent('stone').s.x / TILE;

/** Jump, steering until the centre passes x, and return on landing. */
function* hopTo(c, dir, x, hold = 20) {
  for (let t = 0; t < 150; t++) {
    const done = dir > 0 ? c.tx >= x : c.tx <= x;
    yield (done ? 0 : dir > 0 ? IN_RIGHT : IN_LEFT) | (t < hold ? IN_JUMP : 0);
    if (t > 4 && c.me.grounded === 1 && done) return;
  }
  throw new Error(`${c.me.element} could not hop to ${x} (at ${c.tx.toFixed(2)}, ${(c.bottom / TILE).toFixed(2)})`);
}

/** Earth: walk back out of the gallery to the ladder spot under the niche. */
function* earthToLadder(c, flag) {
  yield* until(c, () => c.tx < 1.45, IN_LEFT, 600, 'earth against the west wall');
  c.flag(flag);
}

/** Air: get onto Earth's head under the niche and touch the clock, then step off to the east. */
function* airSpinsClock(c, flag) {
  const earth = c.player('earth');
  if (c.bottom !== earth.y) yield* hopTo(c, -1, 1.45, 30);
  yield* until(c, () => c.bottom === earth.y && c.me.grounded === 1, IN_LEFT, 120, 'air on earth');
  yield* until(c, () => on(c, 'clock'), IN_LEFT | IN_JUMP, 60, 'the clock');
  yield* until(c, () => c.me.grounded === 1, IN_LEFT, 120, 'air back on earth');
  c.flag(flag);
}

/** Air: from the ladder room over the gallery (through the mist) and down onto the bank. */
function* airToBank(c) {
  yield* go(c, 4);
  yield* hopTo(c, 1, 5.5, 30);
  yield* until(c, () => c.tx >= 12.1, IN_RIGHT, 300, 'the end of the passage');
  // drop beside the bank's updraft (x=13), not into it
  for (let t = 0; t < 120 && c.me.grounded !== 1; t++) yield c.tx > 12.4 ? IN_LEFT : c.tx < 12.2 ? IN_RIGHT : 0;
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 15 * TILE, 0, 60, 'down onto the bank');
}

/** Air: hop in the slot under the hatch until whatever is on the hatch is on Air's head. */
function* airLoads(c, loaded) {
  yield* go(c, 10);
  yield* until(c, () => on(c, 'chute'), IN_JUMP, 20, 'the chute turbine');
  yield* until(c, loaded, 0, 120, 'the load on my head');
}

/** Air: glide from the bank edge through the gate. */
function* airCrossing(c) {
  yield* until(c, () => c.tx >= 13.3, IN_RIGHT, 120, 'the bank edge');
  yield* until(c, () => c.tx > 21.8, IN_RIGHT | IN_JUMP, 200, 'through the gate');
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 120, 'the landing bay');
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // 1. load the stone: push it along the gallery onto the hatch (and pick up the gem on the way)
  yield* until(c, () => stoneX(c) >= 10, IN_RIGHT, 600, 'the stone onto the hatch');
  c.flag('pushed');
  // 2. be the ladder for the first crossing
  yield* earthToLadder(c, 'ladder');
  // 3. ladder again once Air is home, then run onto the hatch before the clock runs out
  yield* waitFlag(c, 'spun2');
  yield* go(c, 10);
  c.flag('onhatch');
  // ride Air over the pit; Air drops through the open exit hatch, and Earth steps in after it
  yield* until(c, () => c.me.grounded === 1 && c.tx > 22 && c.bottom >= 15 * TILE, 0, 900, 'the far bank');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * TILE, c.tx < 25.5 ? IN_RIGHT : IN_LEFT, 200, 'the exit room');
  yield* go(c, 24);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // Air starts on the passage mouth over the gallery, out of Earth's way.
  yield* waitFlag(c, 'ladder');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 12 * TILE, IN_LEFT, 120, 'down into the ladder room');
  yield* go(c, 2.6);
  yield* airSpinsClock(c, 'spun');
  // crossing 1: the stone
  yield* airToBank(c);
  const stone = c.ent('stone');
  yield* airLoads(c, () => stone.s.y + 30 === c.me.y);
  yield* airCrossing(c);
  // leave the stone on the scale: the lintel over the slot scrapes it off
  yield* until(c, () => c.tx >= 34.3, IN_RIGHT, 300, 'the slot and the fan');
  yield* until(c, () => c.bottom <= 4 * TILE && c.tx < 33.4, IN_LEFT, 400, 'up the wind');
  yield* until(c, () => c.tx < 4.6, IN_LEFT, 600, 'the corridor');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 11 * TILE, 0, 200, 'down the shaft');
  // crossing 2: Earth
  yield* airSpinsClock(c, 'spun2');
  yield* airToBank(c);
  yield* go(c, 11.4);
  yield* waitFlag(c, 'onhatch');
  const earth = c.player('earth');
  yield* airLoads(c, () => earth.y + 30 === c.me.y && earth.grounded === 1);
  yield* airCrossing(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * TILE, IN_RIGHT, 200, 'the exit room');
  yield* go(c, 28);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['earth', 'air'],
      scripts: { earth, air },
      shortcuts: [],
    },
  ],
  roles: {
    'earth,air': {
      earth: "Loads the stone onto the hatch, is the ladder under the clock twice, and crosses last on Air's head.",
      air: 'Spins the clock from Earth\'s head, carries the stone and then Earth over the pit, and flies home on the wind in between.',
    },
  },
};
