import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, jump, leap, interact, until, wait, waitFlag } from '../../kit.mjs';

const ST = (c) => c.ent('stone').s;
const vaultOpen = (c) => c.ent('vault').s.open >= 4 * TILE;
const cageOpen = (c) => c.ent('cage').s.open >= TILE;
const stoneOnSmallPan = (c) => ST(c).x >= 19 * TILE - 1 && ST(c).y > 15 * TILE;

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

// Straight up through the gratings overhead until standing on the hatch in the cage floor.
function* climbToCage(c) {
  for (let tries = 0; tries < 6 && c.bottom > 10 * TILE; tries++) {
    for (let t = 0; t < 4; t++) yield 0;
    for (let t = 0; t < 20; t++) yield IN_JUMP;
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on a grating');
  }
  if (c.bottom > 10 * TILE) throw new Error('earth could not climb into the cage');
}

// Down off a grating.
function* dropThrough(c) {
  yield* wait(c, 2);
  yield* wait(c, 12, IN_DOWN);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
}

// Off the sunk pan, up the basin steps and through the vault to the door at `exit`.
function* home(c, exit) {
  yield* until(c, () => vaultOpen(c), 0, 5000, 'the vault to open');
  yield* bound(c, 29);
  yield* go(c, exit);
}

// Earth's part up to climbing onto Air's head for the second crossing; `then` is what follows.
const makeEarth = (then) => function* (c) {
  // Trip 1: Fire is the only one outside the cage, so Fire carries Earth over to the key.
  yield* waitFlag(c, 'fire-ready');
  yield* leap(c, 11); // onto Fire's head
  c.flag('aboard-1');
  yield* until(c, () => c.tx > 18.6, 0, 900, 'the first ride across');
  yield* go(c, 20); // off Fire's head onto the key: the cage door opens for good
  yield* until(c, () => cageOpen(c), 0, 120, 'the cage to open');
  yield* waitFlag(c, 'fire-clear');
  // But the stone sits in the cage's only doorway, and the way in behind it is from below.
  // Down the only way Earth can go alone: onto the bridge, which drops Earth into the cellar.
  yield* go(c, 15, { max: 600 });
  yield* until(c, () => c.bottom > 16 * TILE && c.me.grounded === 1, 0, 120, 'the fall into the cellar');
  c.flag('earth-fell');
  // The belt runs back towards the passage, homewards. First walk up it to the lever at the
  // mouth of the shaft and turn it: from now on it runs to the shaft, for the stone.
  yield* until(c, () => c.tx >= 18.2, IN_RIGHT, 600, 'the lever at the shaft');
  yield* interact(c);
  yield* until(c, () => c.tx <= 14.7, IN_LEFT, 600, 'back along the belt');
  yield* bound(c, 12); // up the step into the passage, and the earth gem
  yield* go(c, 1);
  yield* climbToCage(c); // up the gratings and through the hatch into the cage, behind the stone
  c.flag('earth-back');
  // The cage floor carries Earth into the stone: push it out of the doorway and on to the bridge.
  yield* until(c, () => ST(c).x >= 14 * TILE + 4 || ST(c).y > 9.3 * TILE, IN_RIGHT, 1200, 'the stone onto the bridge');
  yield* until(c, () => ST(c).y > 12 * TILE, 0, 300, 'the stone to fall');
  c.flag('dropped');
  yield* go(c, 10);
  c.flag('earth-ready-2');
  // Trip 2: Air carries Earth over the bridge and straight onto the big pan.
  yield* waitFlag(c, 'air-ready');
  yield* leap(c, 11);
  c.flag('aboard-2');
  yield* then(c);
};

/** @type {import('../../kit.mjs').Script} */
const earth = makeEarth(function* (c) {
  yield* home(c, 38);
});

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 11); // hops over Earth
  c.flag('fire-ready');
  yield* waitFlag(c, 'aboard-1');
  yield* wait(c, 20);
  yield* go(c, 19); // the bridge carries Fire, and Earth on Fire's head is weightless to it
  yield* until(c, () => cageOpen(c), 0, 300, 'the cage to open');
  yield* go(c, 22); // hop over Earth, out of the way of Earth's way down
  c.flag('fire-clear');
  // The pan is two wide and wants all four: Fire rides on Water's head.
  yield* waitFlag(c, 'water-on-pan');
  yield* until(c, () => stoneOnSmallPan(c), 0, 3000, 'the stone on the small pan');
  yield* leap(c, 24); // two on the pan now: 2 against the loaded small pan's 4
  c.flag('fire-on-pan');
  yield* home(c, 34);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // Shut in the cage behind the stone until Earth has pushed it out and over the bridge.
  yield* waitFlag(c, 'earth-ready-2');
  yield* dropThrough(c);
  yield* go(c, 12); // out through the doorway, over Earth, to the water gem under the low roof
  yield* go(c, 24); // over the bridge to the far end of the pan: 1 against the stone's 4
  c.flag('water-on-pan');
  yield* home(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* wait(c, 30);
  yield* jump(c, 0); // the air gem, up in the cage
  yield* waitFlag(c, 'earth-ready-2');
  yield* until(c, () => c.player('water').x > 13 * TILE, 0, 900, 'Water to go by');
  yield* dropThrough(c);
  yield* go(c, 11); // out of the cage, over Earth
  c.flag('air-ready');
  yield* waitFlag(c, 'aboard-2');
  yield* wait(c, 20);
  // The lightest carries the heaviest: Earth on Air's head is weightless to the bridge.
  yield* waitFlag(c, 'fire-on-pan');
  yield* go(c, 23); // onto the pan with Earth aboard: Air's half tips the rope, 4.5 against 4
  yield* home(c, 32);
};

// ---- Shortcuts that must fail ----

const stay = function* (c) { yield* wait(c, 5000); };

// Earth simply walks over the bridge: it gives way and drops Earth into the cellar.
const earthWalksOver = function* (c) {
  yield* go(c, 22, { max: 900 });
};

// Earth tries to jump the bridge from Fire's head: the roof over the bridge is two tiles high.
const fireLadder = function* (c) {
  yield* go(c, 11);
  c.flag('fire-ready');
  yield* wait(c, 5000);
};
const earthJumpsFromHead = function* (c) {
  yield* waitFlag(c, 'fire-ready');
  yield* leap(c, 11);
  for (let i = 0; i < 4; i++) {
    yield* wait(c, 4);
    for (let t = 0; t < 40; t++) yield IN_RIGHT | IN_JUMP;
    yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 200, 'landing');
    if (c.tx > 17) break;
  }
  yield* go(c, 22, { max: 600 });
};

// Earth gets off Air's head and stands on the pan in person beside the Water-Fire stack:
// Water 1 + Fire 1 + Earth 2 = 4 against the stone's 4, a tie, and Air's half is missing.
const earthStandsOnPan = makeEarth(function* (c) {
  yield* until(c, () => c.tx > 20.5, 0, 900, 'the second ride');
  yield* waitFlag(c, 'fire-on-pan');
  yield* go(c, 23);
  yield* wait(c, 3000);
});
const airStopsShort = function* (c) {
  yield* waitFlag(c, 'earth-ready-2');
  yield* until(c, () => c.player('water').x > 13 * TILE, 0, 900, 'Water to go by');
  yield* dropThrough(c);
  yield* go(c, 11);
  c.flag('air-ready');
  yield* waitFlag(c, 'aboard-2');
  yield* wait(c, 20);
  yield* go(c, 21); // carries Earth to the landing and stays off the pan
  yield* wait(c, 3000);
};

// Earth drops into the cellar, walks into the shaft and jumps for the vault plate from the
// small pan: the plate hangs where only the stone, lifted by the rope, can reach.
const earthJumpsInShaft = function* (c) {
  yield* go(c, 15, { max: 600 });
  yield* until(c, () => c.bottom > 16 * TILE && c.me.grounded === 1, 0, 120, 'the fall');
  yield* until(c, () => c.tx >= 19.3, IN_RIGHT, 900, 'the shaft');
  for (let i = 0; i < 20; i++) {
    yield* wait(c, 4);
    for (let t = 0; t < 30; t++) yield IN_JUMP;
    yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
  }
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Earth walks over the bridge', scripts: { fire: stay, water: stay, earth: earthWalksOver, air: stay }, maxTicks: 1500 },
        { name: "Earth jumps the bridge from Fire's head", scripts: { fire: fireLadder, water: stay, earth: earthJumpsFromHead, air: stay }, maxTicks: 1500 },
        { name: 'Earth stands on the pan in person (4 against 4)', scripts: { fire, water, earth: earthStandsOnPan, air: airStopsShort }, maxTicks: 5000 },
        { name: 'Earth jumps for the vault plate from the small pan', scripts: { fire: stay, water: stay, earth: earthJumpsInShaft, air: stay }, maxTicks: 2500 },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: "The only one outside the cage: carries Earth over to the key, then rides on Water's head on the pan.",
      water: 'Shut in the cage until the stone is out; then the base of the second stack at the far end of the pan.',
      earth: 'Rides over to the key, drops home through the bridge, turns the cellar belt, climbs into the cage behind the stone, feeds it to the bridge and rides over again.',
      air: 'Shut in the cage too; carries Earth over the second time and onto the pan, where its half tips the rope.',
    },
  },
};
