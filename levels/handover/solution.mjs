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
  yield* walk(c, 6.6);                                 // over the lava ford, Air aboard
  c.flag('ford');
  yield* hold(c, () => c.has('air-off'), 300, 'Air off my head');
  yield* hopOnto(c, 'air');                            // the shelf: now Fire rides Air
  c.flag('fire-on');
}
export function* fireSeam(c) {
  yield* hold(c, () => c.has('at-seam'), 600, 'Air at the end of the mist');
  // off her head, forward, into the lava notch at the seam
  for (let t = 0; ; t++) {
    if (c.me.grounded && c.bottom === 17 * T && c.tx > 13) break;
    if (t > 120) throw new Error('fire could not step into the seam notch');
    yield c.me.x < airP(c).x + 21 ? IN_RIGHT : 0;   // just clear of her head, then straight down
  }
  yield* walk(c, 12.95);                               // the left of the notch, under the open part
  c.flag('seam');
  yield* hold(c, () => c.has('aboard') && airOnFire(c), 300, 'Air on my head');
  yield* walk(c, 17.6);                                // the lava run, Air aboard
  c.flag('run');
  yield* hold(c, () => c.has('air-off2'), 300, 'Air off my head');
  yield* hopOnto(c, 'air');                            // second dry spot: Fire rides Air again
  c.flag('fire-on2');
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
  yield* walk(c, 35);
  for (let t = 0; c.ent('torch_breeze').s.on !== 1; t++) {  // the torch over the lava starts the breeze
    if (t > 60) throw new Error('fire could not light the breeze torch');
    yield t < 14 ? IN_JUMP : 0;
  }
  yield* until(c, () => c.me.grounded, 0, 90, 'down in the lava');
  yield* walk(c, 36);                                  // into the breeze: it takes her off my head
  c.flag('at-breeze');
  yield* hold(c, () => !airOnFire(c) && airP(c).y + 28 <= 6 * T, 300, 'Air up the breeze');
  for (let t = 0; c.ent('gem_fire').s.gone !== 1; t++) {   // my gem, over the lava, while she is up there
    if (t > 90) throw new Error('fire missed his gem');
    yield t < 14 ? IN_JUMP : 0;
  }
  yield* until(c, () => c.me.grounded, 0, 90, 'back in the lava');
  yield* walk(c, 34.85);                               // out of the breeze, against the tunnel mouth
  c.flag('waiting');
  yield* hold(c, () => galeOn(c), 600, 'the turbine');
  yield* hold(c, () => airOnFire(c), 600, 'Air back on my head');
  yield* walk(c, 30);                                  // back to the notch, under her door
  c.flag('home-run');
  // up the gale with her, past the torch: her door wants it lit as well as the turbine
  yield* until(c, () => c.tx < 29.3, IN_LEFT, 60, 'into the gale');
  yield* keepAt(c, 26.6 * T, () => c.ent('torch').s.on === 1, 300, 'the torch');
  c.flag('lit');
  yield* keepAt(c, 28.6 * T, () => c.has('air-home'), 300, 'Air at her door');
  // into the niche behind her: my door is the near one
  yield* until(c, () => c.me.grounded && c.bottom === 3 * T && c.tx > 31.9, IN_RIGHT, 200, 'the niche');
  yield* walk(c, 32);
}
export function* fire(c) {
  yield* fireFord(c);
  yield* fireSeam(c);
  yield* fireDrops(c);
  yield* fireWades(c);
}

// ---------------------------------------------------------------- air
/** Off Fire's head to the right, onto the dry floor that starts at tile x. */
export function* stepOffAhead(c, x) {
  for (let t = 0; t < 120; t++) {
    if (c.me.grounded && c.bottom === 17 * T && c.me.x >= x * T) return;
    yield c.me.x < Math.max(fireP(c).x + 23, x * T + 4) ? IN_RIGHT : 0;
  }
  throw new Error('air did not get down ahead of Fire');
}
export function* airFord(c) {
  yield* hopOnto(c, 'fire');
  yield* hold(c, () => c.has('ford'), 300, 'the far side of the ford');
  yield* stepOffAhead(c, 7);
  c.flag('air-off');
  yield* hold(c, () => c.has('fire-on'), 300, 'Fire on my head');
}
export function* airSeam(c) {
  yield* walk(c, 12.2);                                // to the end of the mist, Fire aboard
  c.flag('at-seam');
  yield* hold(c, () => c.has('seam'), 200, 'Fire in the notch');
  yield* hopOnto(c, 'fire');                           // onto his head; the lip stops an overshoot
  yield* keepAt(c, 13 * T + 14, () => c.me.x >= 13 * T + 2, 40, 'the open part of the notch');
  yield 0;
  yield* until(c, () => c.ent('gem_air').s.gone === 1, IN_JUMP, 40, 'my gem over the notch');
  yield* until(c, () => airOnFire(c), 0, 60, 'back on Fire');
  c.flag('aboard');
  yield* hold(c, () => c.has('run'), 600, 'the end of the lava run');
  yield* stepOffAhead(c, 18);
  c.flag('air-off2');
  yield* hold(c, () => c.has('fire-on2'), 300, 'Fire on my head');
}
export function* airClimbs(c) {
  yield* until(c, () => c.tx > 22.4, IN_RIGHT, 200, 'over the mist into the thermal');
  yield* keepAt(c, 23 * T, () => c.bottom < 4 * T && c.me.vy > -0.5, 1200, 'the top of the thermal');
}
export function* airFlies(c, dropAt = 26.0, waitAt = 26.6) {
  yield* until(c, () => c.tx > dropAt, IN_RIGHT | IN_JUMP, 300, 'over the hole');
  c.flag('drop');
  yield* keepAt(c, waitAt * T, () => c.has('in-notch'), 200, 'Fire in the notch', IN_JUMP);
  yield* until(c, () => airOnFire(c), IN_RIGHT | IN_JUMP, 300, 'down on Fire');
}
export function* airRidesToBank(c) {
  yield* hold(c, () => c.has('at-breeze') && c.bottom < 3 * T, 300, 'the breeze to lift me');
  yield* keepAt(c, 35 * T + 16, () => c.ent('turbine').s.on === 1, 200, 'the turbine');
  yield* hold(c, () => c.has('waiting'), 300, 'Fire out of the breeze');
  // down the column against the face, onto Fire
  yield* keepAt(c, fireP(c).x + 11, () => airOnFire(c), 400, 'down on Fire', IN_JUMP);
  // up the gale (it lifts me off his head), and into my door once he has lit the torch
  yield* hold(c, () => c.has('home-run'), 600, 'the notch');
  yield* keepAt(c, 28.5 * T, () => c.has('lit') && c.bottom < 2.2 * T && c.ent('door').s.open >= 60, 600, 'the door open');
  yield* until(c, () => c.me.grounded && c.bottom === 3 * T && c.tx > 32.9, IN_RIGHT | IN_JUMP, 200, 'my door');
  c.flag('air-home');
  yield* walk(c, 33);
}
export function* air(c) {
  yield* airFord(c);
  yield* airSeam(c);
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
