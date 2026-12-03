// One Plank Each. Two moats of four liquid strips under a two-tile roof, either side of an island:
//   moat A (x 3-14): lava, water, mud, mist      island (x 15-22)      moat B (x 23-34): mist, lava, water, mud
// Only a strip's owner can stand in it; everyone else crosses it on the owner's head, stepping from
// head to head at the seams. Fire starts on the far left bank and lives on the island; Earth starts
// on the island and lives on the far right; Water and Air start and end on the island.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, wait, waitFlag } from '../../kit.mjs';

const FLOOR = 18 * TILE; // feet of anyone on a bank, the island, or their own liquid
const W = { fire: 22, water: 22, earth: 26, air: 20 };
const H = { fire: 30, water: 30, earth: 30, air: 28 };

// Wader stations (centre x, px): 16 px either side of each seam.
const A = { lw: 192, wm: 288, mv: 384, vi: 480 };
const B = { iv: 736, vl: 832, lw: 928, wm: 1024, out: 1120 };
const L_ = (s) => s - 16;
const R_ = (s) => s + 16;

const cxOf = (c, el) => c.player(el).x + W[el] / 2;
const on = (c, el) => c.me.grounded === 1 && Math.abs(c.bottom - c.player(el).y) < 3 && Math.abs(c.cx - cxOf(c, el)) < 16;
const still = (c, el) => Math.abs(c.player(el).vx) < 0.5;

/** Walk until the centre is within `tol` px of `px`, then stand still. */
function* to(c, px, tol = 2, max = 2000) {
  for (let t = 0; t < max; t++) {
    const d = px - c.cx;
    if (Math.abs(d) <= tol && Math.abs(c.me.vx) < 0.5) return;
    yield Math.abs(d) <= tol ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
  throw new Error(`${c.me.element} could not reach ${(px / TILE).toFixed(2)} (at ${c.tx.toFixed(2)})`);
}

/** Hop onto a partner's head from beside them. */
function* mount(c, el, hold = 6) {
  yield* until(c, () => still(c, el), 0, 600, `${el} to stand still`);
  for (let tries = 0; tries < 6; tries++) {
    for (let t = 0; t < hold; t++) yield IN_JUMP | (cxOf(c, el) > c.cx ? IN_RIGHT : IN_LEFT);
    for (let t = 0; t < 80; t++) {
      if (on(c, el)) break;
      const d = cxOf(c, el) - c.cx;
      yield Math.abs(d) < 3 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
    }
    if (on(c, el)) { yield* settle(c, el); return; }
    yield* wait(c, 4);
  }
  throw new Error(`${c.me.element} could not get onto ${el}`);
}

/** Stand centred on a partner's head. */
function* settle(c, el) {
  for (let t = 0; t < 120; t++) {
    const d = cxOf(c, el) - c.cx;
    if (on(c, el) && Math.abs(d) < 3 && Math.abs(c.me.vx) < 0.5) break;
    yield Math.abs(d) < 3 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
  if (!on(c, el)) throw new Error(`${c.me.element} fell off ${el}`);
  yield* wait(c, 4);
}

/** From one head, step across onto the next one (a tap of jump if the next head is 2 px higher). */
function* step(c, el) {
  yield* until(c, () => still(c, el), 0, 600, `${el} to stand still`);
  const dir = cxOf(c, el) > c.cx ? IN_RIGHT : IN_LEFT;
  let stuck = 0, last = c.cx;
  for (let t = 0; t < 300; t++) {
    if (on(c, el) && Math.abs(cxOf(c, el) - c.cx) < 8) break;
    stuck = Math.abs(c.cx - last) < 0.1 ? stuck + 1 : 0;
    last = c.cx;
    yield dir | (stuck > 3 && c.me.grounded === 1 ? IN_JUMP : 0);
    if (stuck > 3) stuck = 0;
  }
  yield* settle(c, el);
}

/** Walk off a head forward, down onto the strip (own liquid) or the island, then to `px`. */
function* stepDown(c, px) {
  const dir = px > c.cx ? IN_RIGHT : IN_LEFT;
  yield* until(c, () => c.me.grounded === 1 && c.bottom === FLOOR, dir, 300, `${c.me.element} to step down`);
  yield* to(c, px);
}

// ---------------------------------------------------------------------------------------------

const fire = function* (c) {
  // Moat A: walk the lava to the seam and wait for Water.
  yield* to(c, L_(A.lw));
  yield* waitFlag(c, 'water-at-lw');
  yield* mount(c, 'water');
  c.flag('fire-on-water');
  yield* waitFlag(c, 'water-at-wm-f');
  yield* step(c, 'earth');
  c.flag('fire-on-earth');
  yield* waitFlag(c, 'earth-at-mv-f');
  yield* step(c, 'air');
  c.flag('fire-on-air');
  yield* waitFlag(c, 'air-at-vi-f');
  yield* stepDown(c, 22 * TILE + 16);
  c.flag('fire-on-island');
  // Moat B: straight back out to work, first in after Air.
  yield* waitFlag(c, 'airB-ready-fire');
  yield* mount(c, 'air');
  c.flag('fire-on-airB');
  yield* waitFlag(c, 'airB-at-vl');
  yield* stepDown(c, R_(B.vl));
  c.flag('fire-in-B');
  yield* waitFlag(c, 'water-on-fireB');
  yield* to(c, L_(B.lw));
  c.flag('fire-at-lw2');
  yield* waitFlag(c, 'water-in-B');
  yield* to(c, R_(B.vl));
  c.flag('fire-back-vl');
  yield* waitFlag(c, 'earth-on-fireB');
  yield* to(c, L_(B.lw));
  c.flag('fire-at-lw2-e');
  // Take Water home, then go home on Air.
  yield* waitFlag(c, 'earth-home');
  yield* waitFlag(c, 'water-on-fire-home');
  yield* to(c, R_(B.vl));
  c.flag('fire-at-vl-home');
  yield* waitFlag(c, 'water-on-island');
  yield* waitFlag(c, 'air-at-vl-for-fire');
  yield* mount(c, 'air');
  c.flag('fire-on-air-home');
  yield* waitFlag(c, 'air-at-iv-fire');
  yield* stepDown(c, 19 * TILE + 16);
};

const water = function* (c) {
  // Moat A: out on Air, across on Earth, into the water.
  yield* waitFlag(c, 'airA-ready-water');
  yield* to(c, R_(A.vi));
  yield* mount(c, 'air');
  c.flag('water-on-air');
  yield* waitFlag(c, 'air-at-mv-w');
  yield* step(c, 'earth');
  c.flag('water-on-earth');
  yield* waitFlag(c, 'earth-at-wm');
  yield* stepDown(c, R_(A.lw));
  c.flag('water-at-lw');
  yield* waitFlag(c, 'fire-on-water');
  yield* to(c, L_(A.wm));
  c.flag('water-at-wm-f');
  // Home again first: she went out last.
  yield* waitFlag(c, 'fire-on-island');
  yield* waitFlag(c, 'earth-back-wm');
  yield* mount(c, 'earth');
  c.flag('water-on-earth2');
  yield* waitFlag(c, 'earth-at-mv-w2');
  yield* waitFlag(c, 'air-back-mv');
  yield* step(c, 'air');
  c.flag('water-on-air2');
  yield* waitFlag(c, 'air-at-vi-w');
  yield* stepDown(c, 20 * TILE + 16);
  c.flag('water-island-a');
  // Moat B: out on Air, across on Fire, into the water.
  yield* waitFlag(c, 'airB-ready-water');
  yield* to(c, 22 * TILE + 16);
  yield* mount(c, 'air');
  c.flag('water-on-airB');
  yield* waitFlag(c, 'airB-at-vl-w');
  yield* step(c, 'fire');
  c.flag('water-on-fireB');
  yield* waitFlag(c, 'fire-at-lw2');
  yield* stepDown(c, R_(B.lw));
  c.flag('water-in-B');
  yield* waitFlag(c, 'earth-on-waterB');
  yield* to(c, L_(B.wm));
  c.flag('water-at-wm2');
  // Home: first out of moat B, on Fire and then Air.
  yield* waitFlag(c, 'earth-home');
  yield* to(c, R_(B.lw));
  yield* mount(c, 'fire');
  c.flag('water-on-fire-home');
  yield* waitFlag(c, 'fire-at-vl-home');
  yield* waitFlag(c, 'air-at-vl-home');
  yield* step(c, 'air');
  c.flag('water-on-air-home');
  yield* waitFlag(c, 'air-at-iv-water');
  yield* stepDown(c, 17 * TILE + 16);
  c.flag('water-on-island');
};

const earth = function* (c) {
  // Moat A: out on Air into the mud.
  yield* to(c, R_(A.vi));
  yield* waitFlag(c, 'airA-ready-earth');
  yield* mount(c, 'air');
  c.flag('earth-on-air');
  yield* waitFlag(c, 'air-at-mv');
  yield* stepDown(c, L_(A.mv));
  c.flag('earth-in-A');
  yield* waitFlag(c, 'water-on-earth');
  yield* to(c, R_(A.wm));
  c.flag('earth-at-wm');
  yield* waitFlag(c, 'water-at-lw');
  yield* waitFlag(c, 'fire-on-earth');
  yield* to(c, L_(A.mv));
  c.flag('earth-at-mv-f');
  // Take Water home, then go home on Air.
  yield* waitFlag(c, 'fire-on-island');
  yield* to(c, R_(A.wm));
  c.flag('earth-back-wm');
  yield* waitFlag(c, 'water-on-earth2');
  yield* to(c, L_(A.mv));
  c.flag('earth-at-mv-w2');
  yield* waitFlag(c, 'water-island-a');
  yield* waitFlag(c, 'air-back-mv2');
  yield* mount(c, 'air');
  c.flag('earth-on-air2');
  yield* waitFlag(c, 'air-at-vi-e');
  yield* stepDown(c, 18 * TILE + 16);
  c.flag('earth-island-a');
  // Moat B: the crossing everybody came out for.
  yield* waitFlag(c, 'airB-ready-earth');
  yield* to(c, 22 * TILE + 16);
  yield* mount(c, 'air');
  c.flag('earth-on-airB');
  yield* waitFlag(c, 'airB-at-vl-e');
  yield* step(c, 'fire');
  c.flag('earth-on-fireB');
  yield* waitFlag(c, 'fire-at-lw2-e');
  yield* step(c, 'water');
  c.flag('earth-on-waterB');
  yield* waitFlag(c, 'water-at-wm2');
  yield* stepDown(c, 37 * TILE + 16);
  c.flag('earth-home');
};

const air = function* (c) {
  // Moat A: ferry Earth out, then Water, then wait for Fire.
  yield* to(c, L_(A.vi));
  c.flag('airA-ready-earth');
  yield* waitFlag(c, 'earth-on-air');
  yield* to(c, R_(A.mv));
  c.flag('air-at-mv');
  yield* waitFlag(c, 'earth-in-A');
  yield* to(c, L_(A.vi));
  c.flag('airA-ready-water');
  yield* waitFlag(c, 'water-on-air');
  yield* to(c, R_(A.mv));
  c.flag('air-at-mv-w');
  yield* waitFlag(c, 'fire-on-air');
  yield* to(c, L_(A.vi));
  c.flag('air-at-vi-f');
  // Bring Water home, then Earth.
  yield* waitFlag(c, 'fire-on-island');
  yield* to(c, R_(A.mv));
  c.flag('air-back-mv');
  yield* waitFlag(c, 'water-on-air2');
  yield* to(c, L_(A.vi));
  c.flag('air-at-vi-w');
  yield* waitFlag(c, 'water-island-a');
  yield* to(c, R_(A.mv));
  c.flag('air-back-mv2');
  yield* waitFlag(c, 'earth-on-air2');
  yield* to(c, L_(A.vi));
  c.flag('air-at-vi-e');
  yield* waitFlag(c, 'earth-island-a');
  // Over everybody's heads to moat B: jump and glide, stop over the mist and drop.
  yield* to(c, 15 * TILE + 16);
  for (let t = 0; t < 30; t++) yield IN_JUMP | (t > 6 ? IN_RIGHT : 0);
  for (let t = 0; t < 400 && c.me.grounded !== 1; t++) yield c.cx < R_(B.iv) - 4 ? IN_RIGHT | IN_JUMP : 0;
  yield* until(c, () => c.me.grounded === 1, 0, 400, 'air to land in moat B');
  yield* to(c, R_(B.iv));
  // Moat B: ferry Fire, Water, Earth out.
  c.flag('airB-ready-fire');
  yield* waitFlag(c, 'fire-on-airB');
  yield* to(c, L_(B.vl));
  c.flag('airB-at-vl');
  yield* waitFlag(c, 'fire-in-B');
  yield* to(c, R_(B.iv));
  c.flag('airB-ready-water');
  yield* waitFlag(c, 'water-on-airB');
  yield* to(c, L_(B.vl));
  c.flag('airB-at-vl-w');
  yield* waitFlag(c, 'water-on-fireB');
  yield* to(c, R_(B.iv));
  yield* waitFlag(c, 'fire-back-vl');
  c.flag('airB-ready-earth');
  yield* waitFlag(c, 'earth-on-airB');
  yield* to(c, L_(B.vl));
  c.flag('airB-at-vl-e');
  // Home: Water, then Fire, then Air.
  yield* waitFlag(c, 'earth-home');
  c.flag('air-at-vl-home');
  yield* waitFlag(c, 'water-on-air-home');
  yield* to(c, R_(B.iv));
  c.flag('air-at-iv-water');
  yield* waitFlag(c, 'water-on-island');
  yield* to(c, L_(B.vl));
  c.flag('air-at-vl-for-fire');
  yield* waitFlag(c, 'fire-on-air-home');
  yield* to(c, R_(B.iv));
  c.flag('air-at-iv-fire');
  yield* until(c, () => c.player('fire').y + H.fire === FLOOR && cxOf(c, 'fire') < B.iv, 0, 600, 'fire off Air');
  yield* to(c, 21 * TILE + 16);
};

// ---- shortcuts that must fail ----------------------------------------------------------------

const idle = function* (c) { yield* wait(c, 10); };

/** Air: jump from the island's left end and glide over everybody's heads, dropping at `px`. */
function* glideOver(c, px) {
  yield* to(c, 15 * TILE + 16);
  for (let t = 0; t < 30; t++) yield IN_JUMP | (t > 6 ? IN_RIGHT : 0);
  for (let t = 0; t < 400 && c.me.grounded !== 1; t++) yield c.cx < px - 4 ? IN_RIGHT | IN_JUMP : 0;
  yield* until(c, () => c.me.grounded === 1, 0, 400, 'air to land');
  yield* to(c, px);
}

// (a) Moat B first: Air carries Earth out over its mist, and Earth walks on towards the lava,
// whose owner is still stranded on the far left bank.
const airFerriesEarthIntoB = function* (c) {
  yield* glideOver(c, R_(B.iv));
  c.flag('x-air-ready');
  yield* waitFlag(c, 'x-earth-on');
  yield* to(c, L_(B.vl));
  c.flag('x-air-at-seam');
};
const earthTriesBFirst = function* (c) {
  yield* waitFlag(c, 'x-air-ready');
  yield* go(c, 21.6, { tol: 0.3 }); // hops over Water
  yield* to(c, 22 * TILE + 16);
  yield* mount(c, 'air');
  c.flag('x-earth-on');
  yield* waitFlag(c, 'x-air-at-seam');
  yield* to(c, 37 * TILE + 16);
};

// (b) Fire skips Water: Earth stands in moat A's mud at the water's edge, and Fire takes a run
// along the lava and leaps the water strip for Earth's head.
const airTakesEarthToMud = function* (c) {
  yield* to(c, L_(A.vi));
  c.flag('x-air-ready');
  yield* waitFlag(c, 'x-earth-on');
  yield* to(c, R_(A.mv));
  c.flag('x-air-at-seam');
};
const earthWaitsAtTheWater = function* (c) {
  yield* to(c, R_(A.vi));
  yield* waitFlag(c, 'x-air-ready');
  yield* mount(c, 'air');
  c.flag('x-earth-on');
  yield* waitFlag(c, 'x-air-at-seam');
  yield* stepDown(c, R_(A.wm));
  c.flag('x-earth-waiting');
};
const fireLeapsTheWater = function* (c) {
  yield* to(c, 3 * TILE + 16);
  yield* waitFlag(c, 'x-earth-waiting');
  // Full run, jump held, steering for Earth's head the whole way.
  yield* until(c, () => c.cx >= L_(A.lw) - 4, IN_RIGHT, 300, 'fire to reach the seam');
  for (let t = 0; t < 120; t++) yield IN_RIGHT | (t < 30 ? IN_JUMP : 0);
  yield* until(c, () => on(c, 'earth'), 0, 120, 'fire to land on Earth');
  yield* wait(c, 600);
};

// (c) Air glides Earth over moat B on its head, launching from the island.
const airGlidesEarth = function* (c) {
  yield* glideOver(c, 21 * TILE + 16);
  c.flag('x-air-ready');
  yield* waitFlag(c, 'x-earth-on');
  for (let t = 0; t < 30; t++) yield IN_RIGHT | IN_JUMP;
  for (let t = 0; t < 600; t++) yield IN_RIGHT | (c.me.grounded === 1 ? 0 : IN_JUMP);
};
const earthRidesTheGlide = function* (c) {
  yield* waitFlag(c, 'x-air-ready');
  yield* go(c, 19.9, { tol: 0.3 }); // hops over Water
  yield* to(c, 20 * TILE + 16);
  yield* mount(c, 'air');
  c.flag('x-earth-on');
  yield* wait(c, 600);
  yield* to(c, 37 * TILE + 16);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Earth crosses moat B before Fire has been fetched', scripts: { fire: idle, water: idle, earth: earthTriesBFirst, air: airFerriesEarthIntoB }, maxTicks: 1500 },
        { name: 'Fire leaps moat A\'s water onto Earth\'s head', scripts: { fire: fireLeapsTheWater, water: idle, earth: earthWaitsAtTheWater, air: airTakesEarthToMud }, maxTicks: 1500 },
        { name: 'Air glides Earth over moat B', scripts: { fire: idle, water: idle, earth: earthRidesTheGlide, air: airGlidesEarth }, maxTicks: 1500 },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Is fetched across moat A, then goes straight back out to wade the lava of moat B for Earth.',
      water: 'Already home, but wades out into both moats: the last one out in each, so the first one back.',
      earth: 'Wades the mud of moat A for Fire, comes home, then crosses moat B to his own door.',
      air: 'Wades the mist next to the island on both sides: first out, last home, and the ferry for everyone.',
    },
  },
};
