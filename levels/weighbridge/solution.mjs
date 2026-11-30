import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, jump, leap, interact, until, wait, waitFlag } from '../../kit.mjs';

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
  yield* until(c, () => vaultOpen(c), 0, 5000, 'the vault to open');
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
  yield* until(c, () => c.bottom > 16 * TILE && c.me.grounded === 1, 0, 120, 'the fall into the cellar');
  // The belt runs back towards the passage, homewards. Before leaving, walk up it to the lever
  // at the mouth of the shaft and turn it: from now on it runs to the shaft, for the stone.
  yield* until(c, () => c.tx >= 18.2, IN_RIGHT, 600, 'the lever at the shaft');
  yield* interact(c);
  yield* until(c, () => c.tx <= 14.7, IN_LEFT, 600, 'back along the belt');
  yield* bound(c, 12); // up the step into the passage, and the earth gem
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
  // Trip 2: Air carries Earth over the bridge and straight onto the big pan.
  yield* waitFlag(c, 'air-ready');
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
  yield* go(c, 22); // hop over Earth, out of the way of Earth's way home
  c.flag('fire-clear');
  // The pan is two wide and wants all four: Fire rides on Water's head.
  yield* waitFlag(c, 'water-on-pan');
  yield* leap(c, 24);
  c.flag('fire-on-pan');
  yield* home(c, 34);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'dropped');
  yield* until(c, () => c.player('earth').x < 11 * TILE, 0, 300, 'Earth to come back');
  yield* go(c, 12); // hops over Earth to the water gem, under the low roof
  yield* go(c, 24); // across the bridge to the far end of the pan: 1 against the stone's 4
  c.flag('water-on-pan');
  yield* home(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* waitFlag(c, 'dropped');
  yield* go(c, 7);
  yield* jump(c, 0); // the gem up under the roof
  yield* waitFlag(c, 'water-on-pan');
  yield* go(c, 11);
  c.flag('air-ready');
  yield* waitFlag(c, 'aboard-2');
  yield* wait(c, 20);
  // The lightest carries the heaviest: Earth on Air's head is weightless to the bridge.
  yield* waitFlag(c, 'fire-on-pan');
  yield* go(c, 23); // onto the pan with Earth aboard: Air's half tips the rope, 4.5 against 4
  yield* home(c, 32);
};

const waterEarly = function* (c) {
  yield* waitFlag(c, 'earth-back');
  yield* until(c, () => cageOpen(c), 0, 300, 'cage');
  yield* go(c, 22); // early onto the pan: the empty small pan rises
  yield* waitFlag(c, 'dropped');
  yield* until(c, () => c.ent('stone').s.y > 15 * TILE, 0, 300, 'stone in the cellar');
  yield* wait(c, 200); // the belt holds the stone back at the step while the small pan is up
  c.flag('water-off');
  yield* waitFlag(c, 'fire-off');
  yield* bound(c, 27); // off again, east up the basin
  yield* until(c, () => c.ent('rope').s.y >= 17 * TILE - 1, 0, 600, 'the small pan back down');
  yield* bound(c, 22); // back west over the gratings onto the pan
  c.flag('water-on-pan');
  yield* home(c, 36);
};

const fireRecover = function* (c) {
  yield* go(c, 11);
  c.flag('fire-ready');
  yield* waitFlag(c, 'aboard-1');
  yield* wait(c, 20);
  yield* go(c, 19);
  yield* until(c, () => cageOpen(c), 0, 300, 'the cage to open');
  yield* go(c, 24);
  c.flag('fire-clear');
  yield* waitFlag(c, 'water-off');
  yield* bound(c, 29); // everyone off: the big pan rises, the small pan comes down under the stone
  c.flag('fire-off');
  yield* until(c, () => c.ent('rope').s.y >= 17 * TILE - 1, 0, 600, 'the small pan back down');
  yield* wait(c, 90);
  yield* bound(c, 24);
  yield* go(c, 23.8);
  yield* home(c, 34);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    { elements: ['fire', 'water', 'earth', 'air'], scripts: { fire, water, earth, air } },
  ],
};
