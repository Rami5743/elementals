import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, jump, leap, until, wait, waitFlag } from '../../kit.mjs';

const ST = (c) => c.ent('stone').s;
const vaultOpen = (c) => c.ent('vault').s.open >= 4 * TILE;
const onPan = (c, el) => {
  const p = c.player(el);
  return p.x >= 21 * TILE && p.x + 20 <= 25 * TILE && p.y < 11 * TILE;
};

// A hopping walk: climbs one-tile steps and hops over a partner.
function* bound(c, x, hold = 14, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 8 && c.me.grounded === 1) return;
    if (c.me.grounded === 1 && h <= 0) h = hold;
    yield (d > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(1)})`);
}

// Off the sunk pan, up the basin steps and through the vault to the door at `exit`.
function* home(c, exit) {
  yield* until(c, () => vaultOpen(c), 0, 1500, 'the vault to open');
  yield* bound(c, 29);
  yield* go(c, exit);
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 8);
  // push the stone right until it is over the bridge: the bridge gives way under it
  yield* until(c, () => ST(c).x >= 14 * TILE + 4, IN_RIGHT, 900, 'the stone onto the bridge');
  yield* until(c, () => ST(c).y > 12 * TILE, 0, 300, 'the stone to fall');
  // the belt in the cellar takes it onto the small pan of the rope
  c.flag('dropped');
  yield* go(c, 8);
  c.flag('earth-ready');
  yield* waitFlag(c, 'carrier-ready');
  yield* leap(c, 10); // onto Water's head
  c.flag('aboard');
  yield* until(c, () => c.tx > 18.6, 0, 900, 'the ride across');
  yield* go(c, 24); // off Water's head, over the gem, to the far end of the big pan
  c.flag('earth-on-pan');
  yield* home(c, 38);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'earth-ready');
  yield* go(c, 10);
  c.flag('carrier-ready');
  yield* waitFlag(c, 'aboard');
  yield* wait(c, 20);
  yield* go(c, 19); // Earth rides across on Water's head: the bridge never feels it
  yield* waitFlag(c, 'earth-on-pan');
  yield* go(c, 23);
  c.flag('water-on-pan');
  yield* home(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* waitFlag(c, 'water-on-pan');
  yield* go(c, 22);
  c.flag('fire-on-pan');
  yield* home(c, 34);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 6);
  yield* jump(c, 0); // the gem up under the roof
  yield* waitFlag(c, 'fire-on-pan');
  yield* go(c, 21); // the half that tips the rope
  yield* home(c, 32);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    { elements: ['fire', 'water', 'earth', 'air'], scripts: { fire, water, earth, air } },
  ],
};
