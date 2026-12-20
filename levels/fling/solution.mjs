// Fling: the ferry flies four tiles over the sludge, a head too high to board, so every rider is
// thrown aboard by a partner who stays behind. See NOTES.md.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, until, wait } from '../../kit.mjs';

const BASE = 11; // where the thrower stands, two tiles east of the ferry's west stop (8-9)
const WEST = 8 * TILE; // the ferry's x at its west stop
const EAST = 30 * TILE; // and at its east stop

const ferry = (c) => c.ent('ferry').s;
const atWest = (c) => ferry(c).x === WEST;
const atEast = (c) => ferry(c).x === EAST;

/** Hop toward tile x (a hop for every landing), for steps and the notch. */
function* bound(c, x, hold = 14, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0;
  yield 0; // jump is edge-triggered: let go of it first
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 6 && c.me.grounded === 1) return;
    if (c.me.grounded === 1 && h <= 0) h = hold;
    yield (d > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(1)})`);
}

/** Climb onto the head of `who`, standing still at tile x: from beside, straight up, steer on. */
function* mount(c, who, x) {
  const p = () => c.player(who);
  const onHead = () => c.me.grounded === 1 && Math.abs(c.bottom - p().y) < 2;
  yield* go(c, x + 1, { noHop: true });
  for (let t = 0; t < 300 && !onHead(); t++) {
    const pc = p().x + 11;
    const d = pc - c.cx;
    const air = c.me.grounded !== 1;
    yield (t < 16 ? IN_JUMP : 0) | (air && c.bottom < p().y ? (d > 2 ? IN_RIGHT : d < -2 ? IN_LEFT : 0) : 0);
    if (!air && t > 20) t = -1; // landed beside: try again
  }
  if (!onHead()) throw new Error(`${c.me.element} could not climb onto ${who}`);
  for (let t = 0; t < 10; t++) yield 0;
}

/** The rider's half of a throw: jump `delay` ticks after the base leaves the ground, steer onto the ferry. */
function* ride(c, who, delay = 12, land = 9) {
  const base = () => c.player(who);
  yield* until(c, () => base().grounded !== 1, 0, 3000, `${who} to jump`);
  for (let t = 0; t < delay; t++) yield 0;
  const target = land * TILE + TILE / 2; // a tile of the ferry at the west stop
  for (let t = 0; t < 200; t++) {
    const d = target - c.cx;
    const steer = c.me.y + 30 < 11 * TILE - 4 ? (d > 3 ? IN_RIGHT : d < -3 ? IN_LEFT : 0) : 0;
    yield (t < 20 ? IN_JUMP : 0) | steer;
    if (t > 25 && c.me.grounded === 1) break;
  }
  if (c.bottom !== 11 * TILE) throw new Error(`${c.me.element} missed the ferry (feet ${c.bottom})`);
}

/** The base's half: wait for the ferry to stand at the west stop, then jump. */
function* fling(c, who) {
  yield* until(c, () => atWest(c) && Math.abs(c.player(who).y + 30 - c.me.y) < 2, 0, 3000, `the ferry at the west stop with ${who} aboard me`);
  for (let t = 0; t < 20; t++) yield IN_JUMP;
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
}

/** Off the ferry at the east stop, down into the hall. */
function* alight(c) {
  yield* until(c, () => atEast(c), 0, 2000, 'the east stop');
  yield* until(c, () => c.tx > 32.2 && c.me.grounded === 1 && c.bottom === 15 * TILE, IN_RIGHT, 300, 'the east hall');
}

const fire = function* (c) {
  yield* until(c, () => c.has('earth-aboard'), 0, 1200, 'Earth aboard the ferry');
  yield* bound(c, 1); // over the step into the lava notch: the ferry leaves
  c.flag('notch');
  yield* until(c, () => c.has('post'), 0, 4000, 'the stone on the post');
  yield* bound(c, 3);
  yield* go(c, BASE + 1); // hops over Water
  yield* mount(c, 'water', BASE);
  c.flag('fire-aboard-water');
  yield* ride(c, 'water');
  c.flag('fire-on-ferry');
  yield* alight(c);
  c.flag('fire-over');
  yield* go(c, 37);
};

const water = function* (c) {
  yield* until(c, () => c.has('earth-east'), 0, 600, 'Earth past the throw');
  yield* go(c, BASE);
  c.flag('water-ready');
  yield* until(c, () => c.has('earth-aboard-water'), 0, 900, 'Earth on my head');
  yield* fling(c, 'earth');
  yield* until(c, () => c.has('fire-aboard-water'), 0, 4000, 'Fire on my head');
  yield* fling(c, 'fire');
  yield* until(c, () => c.has('fire-on-ferry'), 0, 300, 'Fire aboard');
  yield* go(c, 12);
  yield* wait(c, 4, IN_DOWN); // through the grating into the crawl
  yield* until(c, () => c.bottom === 17 * TILE, 0, 120, 'the crawl');
  yield* go(c, 27, { noHop: true });
  yield* until(c, () => c.bottom === 15 * TILE && c.me.grounded === 1, IN_JUMP, 60, 'up through the east grating');
  yield* bound(c, 33); // over the stone's berth
  yield* go(c, 36);
};

const stoneDown = (c) => c.ent('post').s.on === 1;

const earth = function* (c) {
  yield* go(c, BASE + 1);
  c.flag('earth-east');
  yield* until(c, () => c.has('water-ready'), 0, 600, 'Water at the throw');
  yield* mount(c, 'water', BASE);
  c.flag('earth-aboard-water');
  yield* ride(c, 'water'); // beside the stone, which stands on the ferry's west tile
  c.flag('earth-aboard');
  yield* until(c, () => atEast(c), 0, 2000, 'the east stop');
  // shove the stone off the west end of the ferry: it drops onto the post
  yield* until(c, () => c.tx <= 30.42, IN_LEFT, 200, 'the stone pushed off');
  yield* until(c, () => stoneDown(c), 0, 200, 'the stone on the post');
  c.flag('post');
  yield* until(c, () => c.tx > 32.2 && c.me.grounded === 1 && c.bottom === 15 * TILE, IN_RIGHT, 300, 'the east hall');
  yield* until(c, () => c.has('fire-over'), 0, 4000, 'Fire over');
  yield* go(c, 38);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'water', 'earth'], scripts: { fire, water, earth } }],
};
