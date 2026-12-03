// Bucket Brigade: four liquid strips under a two-tile roof (lava 8-13, water 14-19, mud 20-25,
// mist 26-31). Each owner wades their own strip; everyone else crosses it standing on the owner's
// head, and steps from head to head at every seam.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, until, wait, waitFlag } from '../../kit.mjs';

const FLOOR = 18 * TILE; // feet of anyone standing on the bank or on their own liquid

// Seams between strips, in px.
const SEAM = { lw: 14 * TILE, wm: 20 * TILE, mv: 26 * TILE, out: 32 * TILE };
// Where a wader stands to meet a partner across a seam: centre 16 px from it.
const LEFT_OF = (s) => s - 16;
const RIGHT_OF = (s) => s + 16;

/** Walk until the centre is within `tol` px of `px`, then stand still. */
function* to(c, px, tol = 2, max = 1500) {
  for (let t = 0; t < max; t++) {
    const d = px - c.cx;
    if (Math.abs(d) <= tol && Math.abs(c.me.vx) < 0.5) return;
    yield Math.abs(d) <= tol ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
  throw new Error(`${c.me.element} could not reach ${(px / TILE).toFixed(2)} (at ${c.tx.toFixed(2)})`);
}

const W = { fire: 22, water: 22, earth: 26, air: 20 };
const H = { fire: 30, water: 30, earth: 30, air: 28 };
const cxOf = (c, el) => c.player(el).x + W[el] / 2;
const on = (c, el) => c.me.grounded === 1 && Math.abs(c.bottom - c.player(el).y) < 3 && Math.abs(c.cx - cxOf(c, el)) < 16;

/** Hop onto a partner's head from beside them. */
function* mount(c, el, hold = 6) {
  for (let tries = 0; tries < 6; tries++) {
    for (let t = 0; t < hold; t++) yield IN_JUMP | (cxOf(c, el) > c.cx ? IN_RIGHT : IN_LEFT);
    for (let t = 0; t < 80; t++) {
      if (on(c, el)) break;
      const d = cxOf(c, el) - c.cx;
      yield Math.abs(d) < 3 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
    }
    if (on(c, el)) { yield* wait(c, 4); return; }
    yield* wait(c, 4);
  }
  throw new Error(`${c.me.element} could not get onto ${el}`);
}

/** Ride a partner's head until they are at `px` (centre) and standing still. */
function* ride(c, el, px) {
  yield* until(c, () => Math.abs(cxOf(c, el) - px) < 3 && Math.abs(c.player(el).vx) < 0.5, 0, 3000, `${el} to carry ${c.me.element} to ${(px / TILE).toFixed(2)}`);
}

/** From one head, step across onto the next one. */
function* step(c, el) {
  const dir = cxOf(c, el) > c.cx ? IN_RIGHT : IN_LEFT;
  yield* until(c, () => on(c, el) && Math.abs(cxOf(c, el) - c.cx) < 8, dir, 300, `${c.me.element} to step onto ${el}`);
  for (let t = 0; t < 120; t++) {
    const d = cxOf(c, el) - c.cx;
    if (on(c, el) && Math.abs(d) < 3 && Math.abs(c.me.vx) < 0.5) break;
    yield Math.abs(d) < 3 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
  if (!on(c, el)) throw new Error(`${c.me.element} fell off ${el}`);
  yield* wait(c, 4);
}

/** Step off a head forward, down onto the strip (own liquid) or the bank. */
function* stepDown(c, px) {
  yield* until(c, () => c.me.grounded === 1 && c.bottom === FLOOR && c.cx >= px - 4, IN_RIGHT, 300, `${c.me.element} to step down`);
  yield* to(c, px);
}

// ---- the crossing ---------------------------------------------------------------------------
// In: Fire ferries Water, then Earth, then Air across the lava; Water passes Earth and Air on;
// Earth passes Air on. Out: in the same order as in, Fire first (his strip is the first one
// nobody needs any more), Air last.

const fire = function* (c) {
  for (const who of ['water', 'earth', 'air']) {
    yield* to(c, 8 * TILE + 16);
    c.flag(`fire-ready-${who}`);
    yield* waitFlag(c, `${who}-on-fire`);
    yield* to(c, LEFT_OF(SEAM.lw));
    c.flag(`fire-at-seam-${who}`);
    yield* waitFlag(c, `${who}-off-fire`);
  }
  // Out: everyone is in place.
  yield* waitFlag(c, 'air-in-place');
  yield* waitFlag(c, 'water-in-place');
  yield* to(c, LEFT_OF(SEAM.lw));
  yield* mount(c, 'water');
  c.flag('fire-on-water');
  yield* ride(c, 'water', LEFT_OF(SEAM.wm));
  yield* step(c, 'earth');
  c.flag('fire-on-earth');
  yield* ride(c, 'earth', LEFT_OF(SEAM.mv));
  yield* step(c, 'air');
  c.flag('fire-on-air');
  yield* ride(c, 'air', LEFT_OF(SEAM.out));
  yield* stepDown(c, 38 * TILE + 16);
  c.flag('fire-home');
};

const water = function* (c) {
  yield* waitFlag(c, 'fire-ready-water');
  yield* to(c, 7 * TILE + 16);
  yield* mount(c, 'fire');
  c.flag('water-on-fire');
  yield* waitFlag(c, 'fire-at-seam-water');
  yield* stepDown(c, RIGHT_OF(SEAM.lw));
  c.flag('water-off-fire');
  for (const who of ['earth', 'air']) {
    yield* waitFlag(c, `${who}-on-fire`);
    yield* to(c, RIGHT_OF(SEAM.lw));
    yield* waitFlag(c, `${who}-on-water`);
    yield* to(c, LEFT_OF(SEAM.wm));
    c.flag(`water-at-seam-${who}`);
    yield* waitFlag(c, `${who}-off-water`);
  }
  // Out: carry Fire across first.
  yield* to(c, RIGHT_OF(SEAM.lw));
  c.flag('water-in-place');
  yield* waitFlag(c, 'fire-on-water');
  yield* to(c, LEFT_OF(SEAM.wm));
  yield* waitFlag(c, 'fire-on-earth');
  // Then go herself, once Earth is back at the seam.
  yield* waitFlag(c, 'earth-ready-water');
  yield* mount(c, 'earth');
  c.flag('water-on-earth');
  yield* ride(c, 'earth', LEFT_OF(SEAM.mv));
  yield* step(c, 'air');
  c.flag('water-on-air');
  yield* ride(c, 'air', LEFT_OF(SEAM.out));
  yield* stepDown(c, 36 * TILE + 16);
};

const earth = function* (c) {
  yield* waitFlag(c, 'water-off-fire');
  yield* waitFlag(c, 'fire-ready-earth');
  yield* to(c, 7 * TILE + 16);
  yield* mount(c, 'fire');
  c.flag('earth-on-fire');
  yield* waitFlag(c, 'fire-at-seam-earth');
  yield* step(c, 'water');
  c.flag('earth-off-fire');
  c.flag('earth-on-water');
  yield* waitFlag(c, 'water-at-seam-earth');
  yield* stepDown(c, RIGHT_OF(SEAM.wm));
  c.flag('earth-off-water');
  // Pass Air on.
  yield* waitFlag(c, 'air-on-water');
  yield* to(c, RIGHT_OF(SEAM.wm));
  yield* waitFlag(c, 'air-on-earth');
  yield* to(c, LEFT_OF(SEAM.mv));
  c.flag('earth-at-seam-air');
  yield* waitFlag(c, 'air-off-earth');
  // Out: carry Fire, then Water, then go.
  yield* to(c, RIGHT_OF(SEAM.wm));
  yield* waitFlag(c, 'fire-on-earth');
  yield* to(c, LEFT_OF(SEAM.mv));
  yield* waitFlag(c, 'fire-on-air');
  yield* to(c, RIGHT_OF(SEAM.wm));
  c.flag('earth-ready-water');
  yield* waitFlag(c, 'water-on-earth');
  yield* to(c, LEFT_OF(SEAM.mv));
  yield* waitFlag(c, 'water-on-air');
  yield* waitFlag(c, 'air-ready-earth');
  yield* mount(c, 'air');
  c.flag('earth-on-air');
  yield* ride(c, 'air', LEFT_OF(SEAM.out));
  yield* stepDown(c, 34 * TILE + 16);
};

const air = function* (c) {
  yield* waitFlag(c, 'earth-off-fire');
  yield* waitFlag(c, 'fire-ready-air');
  yield* to(c, 7 * TILE + 16);
  yield* mount(c, 'fire', 4);
  c.flag('air-on-fire');
  yield* waitFlag(c, 'fire-at-seam-air');
  yield* step(c, 'water');
  c.flag('air-off-fire');
  c.flag('air-on-water');
  yield* waitFlag(c, 'water-at-seam-air');
  yield* step(c, 'earth');
  c.flag('air-off-water');
  c.flag('air-on-earth');
  yield* waitFlag(c, 'earth-at-seam-air');
  yield* stepDown(c, RIGHT_OF(SEAM.mv));
  c.flag('air-off-earth');
  c.flag('air-in-place');
  // Out: ferry Fire, Water, Earth across the mist.
  for (const who of ['fire', 'water', 'earth']) {
    yield* to(c, RIGHT_OF(SEAM.mv));
    c.flag(`air-ready-${who}`);
    yield* waitFlag(c, `${who}-on-air`);
    yield* to(c, LEFT_OF(SEAM.out));
    yield* until(c, () => c.player(who).y + H[who] >= FLOOR - 1 && c.player(who).x > SEAM.out - 4, 0, 600, `${who} off Air`);
  }
  yield* to(c, 32 * TILE + 16);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Wades the lava: ferries the other three over it, and is the first to leave.',
      water: 'Wades the water: passes Earth and Air on, carries Fire out, then rides out.',
      earth: 'Wades the mud: passes Air on, carries Fire and Water out, then rides out.',
      air: 'Wades the mist, the last strip: is ferried in last and carries everyone out.',
    },
  },
};
