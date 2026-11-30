import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, jump, leap, until, wait, waitFlag } from '../../kit.mjs';

const ST = (c) => c.ent('stone').s;
const vaultOpen = (c) => c.ent('vault').s.open >= 4 * TILE;
const cageOpen = (c) => c.ent('cage').s.open >= 4 * TILE;

// A hopping walk: climbs one-tile steps and hops over a partner or the stone.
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

// Straight up through the gratings overhead until standing on the hatch in the hall floor.
function* climbToHall(c) {
  for (let tries = 0; tries < 6 && c.bottom > 10 * TILE; tries++) {
    for (let t = 0; t < 4; t++) yield 0;
    for (let t = 0; t < 20; t++) yield IN_JUMP;
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on a grating');
  }
  if (c.bottom > 10 * TILE) throw new Error('earth could not climb to the hall');
}

// Off the sunk pan, up the basin steps and through the vault to the door at `exit`.
function* home(c, exit) {
  yield* until(c, () => vaultOpen(c), 0, 1500, 'the vault to open');
  yield* bound(c, 29);
  yield* go(c, exit);
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // Trip 1: Fire is the only one outside the cage, so Fire carries Earth over to the key.
  yield* waitFlag(c, 'fire-ready');
  yield* leap(c, 11); // onto Fire's head
  c.flag('aboard-1');
  yield* until(c, () => c.tx > 18.6, 0, 900, 'the first ride across');
  yield* go(c, 20); // off Fire's head onto the key: the cage opens for good
  yield* until(c, () => cageOpen(c), 0, 120, 'the cage to open');
  yield* waitFlag(c, 'fire-clear');
  // Home the only way Earth can go alone: onto the bridge, which drops Earth into the cellar.
  yield* go(c, 15, { max: 600 });
  yield* until(c, () => c.bottom > 16 * TILE, 0, 120, 'the fall into the cellar');
  // The belt runs towards the shaft; walk against it and up the step into the passage.
  yield* bound(c, 12); // the earth gem
  yield* go(c, 9);
  yield* climbToHall(c); // up the gratings and through the hatch into the hall
  c.flag('earth-back');
  // Into the open cage and over the stone, then push it all the way to the bridge.
  yield* go(c, 5);
  yield* bound(c, 3);
  yield* until(c, () => ST(c).x >= 14 * TILE + 4, IN_RIGHT, 1200, 'the stone onto the bridge');
  yield* until(c, () => ST(c).y > 12 * TILE, 0, 300, 'the stone to fall');
  c.flag('dropped');
  yield* go(c, 10);
  c.flag('earth-ready-2');
  // Trip 2: Water carries Earth straight onto the big pan. Earth stays aboard: the pan's own
  // scale would set the brake under a heavy body standing on its own feet.
  yield* waitFlag(c, 'water-ready');
  yield* leap(c, 11);
  c.flag('aboard-2');
  yield* home(c, 38);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 11); // hops over Earth
  c.flag('fire-ready');
  yield* waitFlag(c, 'aboard-1');
  yield* wait(c, 20);
  yield* go(c, 19); // the bridge carries Fire, and Earth on Fire's head is weightless to it
  yield* until(c, () => cageOpen(c), 0, 300, 'the cage to open');
  yield* go(c, 24); // out of Earth's way, onto the big pan: one against the small pan's one, a tie
  c.flag('fire-clear');
  yield* home(c, 34);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'earth-ready-2');
  yield* go(c, 12); // hops over Earth to the water gem, under the low roof
  yield* go(c, 11);
  c.flag('water-ready');
  yield* waitFlag(c, 'aboard-2');
  yield* wait(c, 20);
  yield* go(c, 23); // across the bridge and onto the pan with Earth aboard: 1 + 1 + 2 = 4, a tie
  c.flag('water-on-pan');
  yield* home(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* waitFlag(c, 'dropped');
  yield* go(c, 7);
  yield* jump(c, 0); // the gem up under the roof
  yield* waitFlag(c, 'water-on-pan');
  yield* go(c, 21); // Air's half tips the rope: 4.5 against 4
  yield* home(c, 32);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    { elements: ['fire', 'water', 'earth', 'air'], scripts: { fire, water, earth, air } },
  ],
};
