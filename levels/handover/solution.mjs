// Handover: Air flies Fire over the hole, Fire drops into the lava notch, Air lands on his head.
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, until, wait } from '../../kit.mjs';

const T = TILE;
export const fireP = (c) => c.player('fire');
export const airP = (c) => c.player('air');
export const SIZE = { fire: [22, 30], water: [22, 30], earth: [26, 30], air: [20, 28] };
const pw = (p) => SIZE[p.element][0];
const ph = (p) => SIZE[p.element][1];
const tx = (p) => (p.x + pw(p) / 2) / T;
/** Air is standing on Fire's head. */
export const airOnFire = (c) => {
  const f = fireP(c), a = airP(c);
  return a.grounded && Math.abs(a.y + ph(a) - f.y) < 2 && Math.abs(tx(a) - tx(f)) < 0.8;
};
/** Fire is standing on Air's head. */
export const fireOnAir = (c) => {
  const f = fireP(c), a = airP(c);
  return Math.abs(f.y + ph(f) - a.y) < 2 && Math.abs(tx(a) - tx(f)) < 0.8 && f.vy === 0;
};
export const galeOn = (c) => c.ent('gale').s.on === 1;

/** Stand still (a rider: hold nothing) until pred. */
function* hold(c, pred, max, what) { yield* until(c, pred, 0, max, what); }

/** Walk toward tile x (centre) and stop, no hopping. */
export function* walk(c, x, max = 900) {
  const goal = x * T + T / 2;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 4) return;
    yield d > 0 ? IN_RIGHT : IN_LEFT;
  }
  throw new Error(`${c.me.element} could not walk to ${x} (at ${c.tx.toFixed(2)})`);
}

/** Steer to keep centre at pixel px (in a fan: hover) until pred. */
export function* keepAt(c, px, pred, max, what, extra = 0) {
  for (let t = 0; t < max; t++) {
    if (pred()) return;
    const d = px - c.cx;
    yield (Math.abs(d) < 3 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT) | extra;
  }
  throw new Error(`${c.me.element} timed out waiting for ${what} (at ${c.tx.toFixed(2)}, ${(c.bottom / T).toFixed(2)})`);
}

/** Jump straight up onto a partner standing next to / under you, steering toward them. */
export function* hopOnto(c, partner, max = 200) {
  let t = 0;
  for (; t < max; t++) {
    const p = c.player(partner);
    const onIt = c.me.grounded && Math.abs(c.bottom - p.y) < 2;
    if (onIt && Math.abs(c.cx - (p.x + pw(p) / 2)) < 12) return;
    const d = (p.x + pw(p) / 2) - c.cx;
    const dir = Math.abs(d) < 3 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
    yield dir | (t < 12 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not climb onto ${partner}`);
}

// ---------------------------------------------------------------- fire
export function* fireFord(c) {
  yield* hold(c, () => airOnFire(c), 300, 'Air on my head');
  yield* walk(c, 6.6);                                 // to the end of the ford, Air aboard
  c.flag('ford');
  yield* hold(c, () => c.has('air-off'), 300, 'Air off my head');
}
export function* fireMounts(c) {
  yield* hopOnto(c, 'air');                            // now Fire rides Air
  c.flag('fire-on');
}
export function* fireDrops(c) {
  yield* hold(c, () => c.has('drop'), 1500, 'the word to drop');
  // walk off Air's head toward the notch, steering on the way down; the face stops him over it
  yield* until(c, () => c.me.grounded && (c.bottom === 13 * T || c.bottom === 21 * T), IN_RIGHT, 300, 'the notch');
  if (c.bottom !== 13 * T) throw new Error('fire missed the notch');
  c.flag('in-notch');
}
export function* fireWades(c) {
  yield* hold(c, () => airOnFire(c), 300, 'Air on my head');
  yield* walk(c, 34);
  c.flag('at-bank');
  yield* hold(c, () => galeOn(c), 600, 'the gale');
  yield* walk(c, 32.5);
  yield* hold(c, () => c.bottom < 3 * T, 300, 'the top of the gale');
  yield* until(c, () => c.me.grounded && c.bottom === 5 * T, IN_RIGHT, 200, 'my ledge');
  yield* walk(c, 37);
}
export function* fire(c) {
  yield* fireFord(c);
  yield* fireMounts(c);
  yield* fireDrops(c);
  yield* fireWades(c);
}

// ---------------------------------------------------------------- air
/** Off Fire's head to the right, onto the shelf short of the thermal. */
export function* stepOffAhead(c) {
  for (let t = 0; t < 120; t++) {
    if (c.me.grounded && c.bottom === 17 * T) return;
    yield c.me.x < Math.max(fireP(c).x + 23, 7 * T + 4) ? IN_RIGHT : 0;
  }
  throw new Error('air did not get down ahead of Fire');
}
export function* airFord(c) {
  yield* hopOnto(c, 'fire');
  yield* hold(c, () => c.has('ford'), 300, 'the far side of the ford');
  yield* stepOffAhead(c);
  c.flag('air-off');
  yield* hold(c, () => c.has('fire-on'), 300, 'Fire on my head');
}
export function* airClimbs(c) {
  yield* until(c, () => c.tx > 13.4, IN_RIGHT, 200, 'over the mist into the thermal');
  yield* keepAt(c, 14 * T, () => c.bottom < 4 * T && c.me.vy > -0.5, 1200, 'the top of the thermal');
}
export function* airFlies(c, dropAt = 17.0, waitAt = 17.6) {
  yield* until(c, () => c.tx > dropAt, IN_RIGHT | IN_JUMP, 300, 'over the hole');
  c.flag('drop');
  yield* keepAt(c, waitAt * T, () => c.has('in-notch'), 200, 'Fire in the notch', IN_JUMP);
  yield* until(c, () => airOnFire(c), IN_RIGHT | IN_JUMP, 300, 'down on Fire');
}
export function* airRidesToBank(c) {
  yield* hold(c, () => c.has('at-bank'), 900, 'the bank');
  yield* until(c, () => c.me.grounded && c.bottom === 10 * T, IN_RIGHT | IN_JUMP, 200, 'onto the bank');
  yield* walk(c, 37);
  yield* walk(c, 38);
}
export function* air(c) {
  yield* airFord(c);
  yield* airClimbs(c);
  yield* airFlies(c);
  yield* airRidesToBank(c);
}

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'air'],
    scripts: { fire, air },
  }],
  roles: {
    'fire,air': {
      fire: 'Carries Air over his lava, drops into the notch and catches her, then rides the gale.',
      air: 'Flies Fire over the hole, lands on his head, hops onto the bank and starts the gale.',
    },
  },
};
