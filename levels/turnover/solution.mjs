// Turnover: Earth + Air. Air reaches the clock only from Earth's head; Earth crosses the pit only on
// Air's head. The stone goes over first (only Earth can load it), Air flies home on the wind, and
// Earth crosses last, inside one run-down of the clock.
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const on = (c, id) => c.ent(id).s.on === 1;
const tileX = (c, id) => c.ent(id).s.x / TILE;

/** Hop up onto something to the side: jump, steering until the centre passes x. */
function* hopTo(c, dir, x, hold = 20) {
  for (let t = 0; t < 120; t++) {
    const done = dir > 0 ? c.tx >= x : c.tx <= x;
    const bits = (done ? 0 : dir > 0 ? IN_RIGHT : IN_LEFT) | (t < hold ? IN_JUMP : 0);
    yield bits;
    if (t > 4 && c.me.grounded === 1 && done) return;
  }
  throw new Error(`${c.me.element} could not hop to ${x} (at ${c.tx.toFixed(2)}, ${(c.bottom / TILE).toFixed(2)})`);
}

/** Earth: from the floor of the west room up the shelf into the gallery mouth. */
function* earthUpToGallery(c) {
  yield* go(c, 2);
  yield* hopTo(c, 1, 3.4);
  yield* until(c, () => c.bottom === 13 * TILE, 0, 60, 'earth on the shelf');
  yield* hopTo(c, 1, 5.3);
  yield* until(c, () => c.bottom === 12 * TILE, 0, 60, 'earth in the gallery mouth');
}

/** Earth: from the gallery back down to the ladder spot against the west wall. */
function* earthToLadder(c) {
  yield* until(c, () => c.bottom === 15 * TILE && c.tx < 2.2, IN_LEFT, 400, 'earth back on the floor');
  yield* until(c, () => c.tx < 1.45, IN_LEFT, 120, 'earth against the wall');
  c.flag('ladder');
}

/** Air: climb onto Earth's head under the niche and touch the clock. */
function* airSpinsClock(c) {
  yield* waitFlag(c, 'ladder');
  yield* go(c, 2.6);
  yield* hopTo(c, -1, 1.45, 30);
  const earth = c.player('earth');
  yield* until(c, () => c.bottom === earth.y && c.me.grounded === 1, IN_LEFT, 120, 'air on earth');
  yield* until(c, () => on(c, 'clock'), IN_LEFT | IN_JUMP, 60, 'the clock');
  yield* until(c, () => c.me.grounded === 1, IN_LEFT, 120, 'air back on earth');
  c.flag('spun');
}

/** Air: glide from the bank onto the shelf, wait there for the gate, go through. */
function* airCrossing(c) {
  yield* go(c, 11.3);
  yield* run(c, 12.3);
  yield* until(c, () => c.me.grounded === 1 && c.tx > 18.5, IN_RIGHT | IN_JUMP, 200, 'the shelf');
  yield* until(c, () => c.tx > 21.8, IN_RIGHT, 300, 'through the gate');
}
function* run(c, x) { yield* until(c, () => c.tx >= x, IN_RIGHT, 120, 'run'); }

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // 1. load the stone: push it along the gallery onto the hatch
  yield* earthUpToGallery(c);
  yield* until(c, () => tileX(c, 'stone') >= 10, IN_RIGHT, 400, 'the stone onto the hatch');
  // 2. be the ladder for the first crossing
  yield* earthToLadder(c);
  yield* waitFlag(c, 'home');
  // 3. ladder again, then onto the hatch before the clock runs out
  c.flag('ladder2');
  yield* waitFlag(c, 'spun2');
  yield* until(c, () => c.player('air').x > c.me.x + 1.5 * TILE, 0, 120, 'air off my head');
  yield* earthUpToGallery(c);
  yield* go(c, 10);
  c.flag('onhatch');
  // ride Air over the pit; get off in the exit room
  yield* until(c, () => c.bottom >= 18 * TILE - 30 && c.me.grounded === 1 && c.tx > 24, 0, 900, 'the ride');
  yield* go(c, 24);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* airSpinsClock(c);
  // crossing 1: the stone
  yield* go(c, 10);
  yield* until(c, () => c.ent('stone').s.y + TILE <= c.me.y + 1 && Math.abs(c.ent('stone').s.y + TILE - c.me.y) < 2, 0, 90, 'the stone on my head');
  yield* airCrossing(c);
  yield* go(c, 33.5);
  yield* until(c, () => c.tx >= 34.3, IN_RIGHT, 120, 'the fan');
  yield* until(c, () => c.bottom <= 4 * TILE && c.tx < 33.2, IN_LEFT, 400, 'up the wind');
  yield* until(c, () => c.tx < 4.5, IN_LEFT, 600, 'the corridor');
  yield* until(c, () => c.me.grounded === 1 && c.bottom > 10 * TILE, 0, 200, 'down the shaft');
  c.flag('home');
  // crossing 2: Earth
  yield* waitFlag(c, 'ladder2');
  yield* airSpinsClock2(c);
  yield* go(c, 9);
  yield* waitFlag(c, 'onhatch');
  yield* go(c, 10);
  const earth = c.player('earth');
  yield* until(c, () => earth.y + 30 === c.me.y && earth.grounded === 1, 0, 90, 'earth on my head');
  yield* airCrossing(c);
  yield* go(c, 25);
  yield* until(c, () => c.bottom === 18 * TILE, 0, 120, 'the exit room');
  yield* go(c, 28);
};

function* airSpinsClock2(c) {
  // the shaft drops Air onto the shelf beside the ladder spot: step off it onto Earth's head
  const earth = c.player('earth');
  yield* until(c, () => c.bottom === earth.y && c.me.grounded === 1, IN_LEFT, 120, 'air on earth');
  yield* until(c, () => on(c, 'clock'), IN_LEFT | IN_JUMP, 60, 'the clock');
  yield* until(c, () => c.me.grounded === 1, IN_LEFT, 120, 'air back on earth');
  c.flag('spun2');
  yield* until(c, () => c.tx > 3, IN_RIGHT, 120, 'off earth');
}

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
      earth: 'Loads the stone onto the hatch, is the ladder under the clock twice, and crosses last on Air\'s head.',
      air: 'Spins the clock from Earth\'s head, carries the stone and then Earth over the pit, and flies home on the wind in between.',
    },
  },
};
