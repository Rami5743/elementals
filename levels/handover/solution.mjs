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
  yield* walk(c, 7);                                   // over the ford, Air aboard
  c.flag('ford');
  yield* hold(c, () => c.has('air-off'), 300, 'Air off my head');
}
export function* fireDownToPit(c) {
  yield* until(c, () => c.me.grounded && c.bottom === 21 * T, IN_RIGHT, 600, 'the pit floor');
  yield* walk(c, 13.2);
  yield* hold(c, () => c.has('air-ready'), 900, 'Air under me');
  yield* hopOnto(c, 'air');
  c.flag('fire-on');
}
export function* fireRides(c) {
  yield* hold(c, () => c.has('drop'), 1500, 'the word to drop');
  // walk off Air's head toward the notch, steering on the way down
  yield* until(c, () => c.me.grounded && c.bottom === 12 * T, IN_RIGHT, 200, 'the notch');
  c.flag('in-notch');
}
export function* fireWades(c) {
  yield* hold(c, () => airOnFire(c), 300, 'Air on my head');
  yield* walk(c, 32);
  c.flag('at-bank');
  yield* hold(c, () => galeOn(c), 600, 'the gale');
  yield* walk(c, 29.6);
  yield* hold(c, () => c.bottom < 3 * T, 300, 'the top of the gale');
  yield* until(c, () => c.me.grounded && c.bottom === 4 * T, IN_RIGHT, 200, 'my ledge');
  yield* walk(c, 34);
}
export function* fire(c) {
  yield* fireFord(c);
  yield* fireDownToPit(c);
  yield* fireRides(c);
  yield* fireWades(c);
}

// ---------------------------------------------------------------- air
export function* airFord(c) {
  yield* hopOnto(c, 'fire');
  yield* hold(c, () => c.has('ford'), 300, 'the far side of the ford');
  // off Fire's head, into the thermal, glide down into the hole
  c.flag('air-off');
  yield* until(c, () => c.tx > 8.2, IN_RIGHT, 60, 'into the thermal');
  yield* keepAt(c, 9 * T, () => c.bottom < 6 * T, 400, 'up the thermal');
  yield* until(c, () => c.tx > 10.6, IN_RIGHT | IN_JUMP, 200, 'out of the thermal');
  yield* keepAt(c, 10.6 * T, () => c.me.grounded, 600, 'the pit floor', IN_JUMP);
  c.flag('air-ready');
  yield* hold(c, () => c.has('fire-on'), 400, 'Fire on my head');
}
export function* airFlies(c) {
  yield* until(c, () => c.tx < 9.6, IN_LEFT, 120, 'into the thermal');
  yield* keepAt(c, 9 * T, () => c.bottom < 4 * T && c.me.vy > -0.5, 1200, 'the top of the thermal');
  yield* until(c, () => c.tx > 12.6, IN_RIGHT | IN_JUMP, 300, 'over the hole');
  c.flag('drop');
  yield* until(c, () => c.has('in-notch'), IN_JUMP, 120, 'Fire in the notch');
  yield* until(c, () => airOnFire(c), IN_RIGHT | IN_JUMP, 300, 'down on Fire');
}
export function* airRidesToBank(c) {
  yield* hold(c, () => c.has('at-bank'), 900, 'the bank');
  yield* until(c, () => c.me.grounded && c.bottom === 9 * T, IN_RIGHT | IN_JUMP, 200, 'onto the bank');
  yield* walk(c, 36);
  yield* wait(c, 5);
  yield* walk(c, 38);
}
export function* air(c) {
  yield* airFord(c);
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
