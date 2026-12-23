// Handover: Air flies Fire over the hole, Fire drops into the lava notch, Air lands on his head.
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, IN_INTERACT, TILE, go, until, wait } from '../../kit.mjs';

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
/** Coordination flags, namespaced by round so a recovery can play the solution again. */
export const fl = (c, n) => c.flag((c.ns || '') + n);
export const has = (c, n) => c.has((c.ns || '') + n);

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

/** From anywhere in the cellar: west along it, up the gale at x 1, into the start room. */
export function* backToTheStart(c, x = 2) {
  yield* until(c, () => c.me.grounded && c.bottom === 21 * T, 0, 600, 'the cellar floor');
  yield* until(c, () => c.tx < 1.6, IN_LEFT, 900, 'the gale at the west end of the cellar');
  yield* keepAt(c, 1 * T + 16, () => c.bottom < 17 * T + 2, 300, 'the top of the gale');
  yield* until(c, () => c.me.grounded && c.bottom === 17 * T && c.tx > 2, IN_RIGHT, 120, 'the start room');
  yield* walk(c, x);
}

/** Steer to keep centre at pixel px (in a fan: hover) until pred. */
export function* keepAt(c, px, pred, max, what, extra = 0) {
  for (let t = 0; t < max; t++) {
    if (pred()) return;
    const d = (typeof px === 'function' ? px() : px) - c.cx;
    yield (Math.abs(d) < 3 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT) | extra;
  }
  throw new Error(`${c.me.element} timed out waiting for ${what} (at ${c.tx.toFixed(2)}, ${(c.bottom / T).toFixed(2)})`);
}

/** Jump straight up onto a partner standing next to / under you, steering toward them. */
export function* hopOnto(c, partner, max = 200) {
  // first walk up beside them: under a two-tile roof a jump carries only so far
  for (let w = 0; w < 300; w++) {
    const p = c.player(partner);
    const d = (p.x + pw(p) / 2) - c.cx;
    if (Math.abs(d) <= 24 && c.me.grounded) break;
    yield d > 0 ? IN_RIGHT : IN_LEFT;
  }
  yield 0;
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
  yield* hold(c, () => airOnFire(c), 1500, 'Air on my head');
  yield* walk(c, 7.6);                                 // over the lava ford, Air aboard
  fl(c, 'ford');
  yield* hold(c, () => has(c, 'air-off'), 300, 'Air off my head');
  yield* hopOnto(c, 'air');                            // the shelf: now Fire rides Air
  fl(c, 'fire-on');
}
export function* fireSeam(c) {
  yield* hold(c, () => has(c, 'at-seam'), 600, 'Air at the end of the mist');
  // off her head, forward, into the lava notch at the seam
  for (let t = 0; ; t++) {
    if (c.me.grounded && c.bottom === 17 * T && c.tx > 13) break;
    if (t > 120) throw new Error('fire could not step into the seam notch');
    yield c.me.x < airP(c).x + 21 ? IN_RIGHT : 0;   // just clear of her head, then straight down
  }
  yield* walk(c, 12.95);                               // the left of the notch, under the open part
  fl(c, 'seam');
  yield* hold(c, () => has(c, 'aboard') && airOnFire(c), 300, 'Air on my head');
  yield* walk(c, 17.6);                                // the lava run, Air aboard
  fl(c, 'run');
  yield* hold(c, () => has(c, 'air-off2'), 300, 'Air off my head');
  yield* hopOnto(c, 'air');                            // second dry spot: Fire rides Air again
  fl(c, 'fire-on2');
}
export function* fireDrops(c) {
  yield* hold(c, () => has(c, 'drop'), 1500, 'the word to drop');
  // walk off Air's head toward the notch, steering on the way down; the face stops him over it
  yield* until(c, () => c.me.grounded && (c.bottom === 13 * T || c.bottom === 21 * T), IN_RIGHT, 300, 'the notch');
  if (c.bottom !== 13 * T) throw new Error('fire missed the notch');
  fl(c, 'in-notch');
}
export function* fireWades(c, { doorTorch = true } = {}) {
  yield* fireFarRoom(c);
  yield* fireUpAndIn(c, { doorTorch });
}
/** Through the tunnel with Air aboard: the breeze torch, the breeze, her turbine, and back to the notch. */
export function* fireFarRoom(c) {
  yield* hold(c, () => airOnFire(c), 300, 'Air on my head');
  yield* walk(c, 35);
  for (let t = 0; c.ent('torch_breeze').s.on !== 1; t++) {  // the torch over the lava starts the breeze
    if (t > 60) throw new Error('fire could not light the breeze torch');
    yield t < 14 ? IN_JUMP : 0;
  }
  yield* until(c, () => c.me.grounded, 0, 90, 'down in the lava');
  yield* walk(c, 36);                                  // into the breeze: it takes her off my head
  fl(c, 'at-breeze');
  yield* hold(c, () => !airOnFire(c), 120, 'Air lifted off my head');
  for (let t = 0; c.ent('gem_fire').s.gone !== 1; t++) {   // my gem, over the lava, while she rides up
    if (t > 90) throw new Error('fire missed his gem');
    yield t < 14 ? IN_JUMP : 0;
  }
  yield* until(c, () => c.me.grounded, 0, 90, 'back in the lava');
  yield* hold(c, () => !airOnFire(c) && airP(c).y + 28 <= 6 * T, 300, 'Air up the breeze');
  yield* walk(c, 34.85);                               // out of the breeze, against the tunnel mouth
  fl(c, 'waiting');
  yield* hold(c, () => galeOn(c), 600, 'the turbine');
  yield* hold(c, () => airOnFire(c), 600, 'Air back on my head');
  yield* walk(c, 30);                                  // back to the notch, under her door
  fl(c, 'home-run');
}
/** From the notch: up the gale past the door torch, and into the niche. */
export function* fireUpAndIn(c, { doorTorch = true } = {}) {
  // up the gale with her, past the torch: her door wants it lit as well as the turbine
  yield* until(c, () => c.tx < 29.3, IN_LEFT, 60, 'into the gale');
  if (doorTorch) yield* keepAt(c, 26.6 * T, () => c.ent('torch').s.on === 1, 300, 'the torch');
  fl(c, 'lit');
  yield* keepAt(c, 28.6 * T, () => c.ent('door').s.open >= 60 && c.bottom < 3 * T - 2, 300, 'the door to open');
  // into the niche first: my door is the far one
  yield* until(c, () => c.me.grounded && c.bottom === 3 * T && c.tx > 32.4, IN_RIGHT, 200, 'the niche');
  yield* walk(c, 33);
  fl(c, 'fire-home');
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
  yield* hold(c, () => has(c, 'ford'), 300, 'the far side of the ford');
  yield* stepOffAhead(c, 8);
  fl(c, 'air-off');
  yield* hold(c, () => has(c, 'fire-on'), 300, 'Fire on my head');
}
export function* airSeam(c) {
  yield* walk(c, 11.9);                                // to the end of the mist, Fire aboard
  fl(c, 'at-seam');
  yield* hold(c, () => has(c, 'seam'), 200, 'Fire in the notch');
  yield* hopOnto(c, 'fire');                           // onto his head; the lip stops an overshoot
  yield* keepAt(c, 13 * T + 14, () => c.me.x >= 13 * T + 2, 40, 'the open part of the notch');
  yield 0;
  yield* until(c, () => c.ent('gem_air').s.gone === 1, IN_JUMP, 40, 'my gem over the notch');
  yield* until(c, () => airOnFire(c), 0, 60, 'back on Fire');
  fl(c, 'aboard');
  yield* hold(c, () => has(c, 'run'), 600, 'the end of the lava run');
  yield* stepOffAhead(c, 18);
  fl(c, 'air-off2');
  yield* hold(c, () => has(c, 'fire-on2'), 300, 'Fire on my head');
}
export function* airClimbs(c) {
  yield* until(c, () => c.tx > 21.4, IN_RIGHT, 200, 'over the mist to the thermal clock');
  yield 0;
  yield IN_INTERACT;                                   // the clock: four seconds of thermal
  yield* keepAt(c, 22 * T, () => c.bottom < 4 * T && c.me.vy > -0.5, 1200, 'the top of the thermal');
}
export function* airFlies(c, dropAt = 26.0, waitAt = 29.0) {
  yield* until(c, () => c.tx > dropAt, IN_RIGHT | IN_JUMP, 300, 'over the hole');
  fl(c, 'drop');
  yield* keepAt(c, waitAt * T, () => has(c, 'in-notch'), 200, 'Fire in the notch', IN_JUMP);
  yield* until(c, () => airOnFire(c), IN_RIGHT | IN_JUMP, 300, 'down on Fire');
}
export function* airRidesToBank(c) {
  yield* airFarRoom(c);
  yield* airUpAndIn(c);
}
/** Up the breeze off Fire's head, the turbine, and back down onto him. */
export function* airFarRoom(c) {
  yield* hold(c, () => has(c, 'at-breeze') && c.bottom < 3 * T, 300, 'the breeze to lift me');
  yield* keepAt(c, 35 * T + 16, () => c.ent('turbine').s.on === 1, 200, 'the turbine');
  yield* hold(c, () => has(c, 'waiting'), 300, 'Fire out of the breeze');
  // down the column against the face, onto Fire
  yield* keepAt(c, () => fireP(c).x + 11, () => airOnFire(c), 600, 'down on Fire', IN_JUMP);
}
/** From Fire's head in the notch: up the gale, and into my door behind him. */
export function* airUpAndIn(c) {
  // up the gale (it lifts me off his head), and into my door once he has lit the torch
  yield* hold(c, () => has(c, 'home-run'), 600, 'the notch');
  yield* keepAt(c, 28.5 * T, () => c.bottom < 2.2 * T && fireP(c).x > 32.4 * T && fireP(c).y + 30 === 3 * T, 900, 'Fire through the door');
  yield* until(c, () => c.me.grounded && c.bottom === 3 * T && c.tx > 31.6, IN_RIGHT | IN_JUMP, 200, 'my door');
  yield* walk(c, 32);
}
export function* air(c) {
  yield* airFord(c);
  yield* airSeam(c);
  yield* airClimbs(c);
  yield* airFlies(c);
  yield* airRidesToBank(c);
}

// ---------------------------------------------------------------- shortcuts that must fail

/** Air hovers at the right edge of the thermal, at the very top, and stays there. */
function* airHoversAtTheTop(c) {
  yield* airFord(c); yield* airSeam(c); yield* airClimbs(c);
  fl(c, 'top');
  yield* keepAt(c, 23 * T - 11, () => false, 4000, 'forever');
}
/** Fire walks off the hovering Air's head toward the notch: the hole is wider than his fall. */
function* fireStepsOffAtTheTop(c) {
  yield* fireFord(c); yield* fireSeam(c);
  yield* hold(c, () => has(c, 'top') && airP(c).x + 20 >= 23 * T - 2, 1500, 'Air at the edge of the thermal');
  yield* until(c, () => c.me.grounded && c.bottom > 6 * T, IN_RIGHT, 300, 'somewhere to land');
  if (c.bottom !== 13 * T) throw new Error(`fire fell short of the notch, into the hole (landed at x ${c.tx.toFixed(1)}, y ${(c.bottom / T).toFixed(0)})`);
  yield* fireWades(c);
}

/** Both drop into the cellar and try a boost under the notch: Air jumps, Fire jumps off her near the top. */
function* airBoostsFromTheCellar(c) {
  yield* airFord(c); yield* airSeam(c); yield* airClimbs(c);
  yield* until(c, () => c.tx > 24.6, IN_RIGHT, 200, 'over the hole');
  yield* until(c, () => c.me.grounded && c.bottom === 21 * T, 0, 600, 'the cellar, Fire still aboard');
  for (let i = 0; i < 6; i++) {
    yield* walk(c, 28.8);
    yield* hold(c, () => fireOnAir(c), 400, 'Fire on my head');
    fl(c, 'jump' + i);
    for (let t = 0; t < 16; t++) yield IN_JUMP;
    yield* until(c, () => c.me.grounded, 0, 120, 'down again');
    if (fireP(c).y + 30 === 13 * T) { yield* hold(c, () => false, 3000, 'the rest'); }
  }
  throw new Error('no boost reached the notch');
}
function* fireBoostsFromTheCellar(c) {
  yield* fireFord(c); yield* fireSeam(c);
  yield* hold(c, () => airP(c).grounded && airP(c).y + 28 === 21 * T, 1500, 'the cellar on her head');
  for (let i = 0; i < 6; i++) {
    if (!fireOnAir(c)) { yield* until(c, () => c.me.grounded, 0, 120, 'the floor'); yield* hopOnto(c, 'air'); }
    yield* hold(c, () => has(c, 'jump' + i), 600, 'her jump');
    yield* until(c, () => airP(c).vy > -1.5 + i * 0.5, 0, 40, 'the top of her jump');
    for (let t = 0; t < 16; t++) yield IN_JUMP | IN_RIGHT;
    yield* until(c, () => c.me.grounded, IN_RIGHT, 120, 'landing');
    if (c.bottom === 13 * T) { yield* fireWades(c); return; }
    yield* walk(c, 27.8);
  }
  throw new Error('fire never got out of the cellar onto the notch');
}

/** The two-flight plan: Fire waits in the notch, Air dives back to fly again on her own. */
function* airTriesASecondFlight(c) {
  yield* airFord(c); yield* airSeam(c); yield* airClimbs(c);
  yield* until(c, () => c.tx > 26.0, IN_RIGHT | IN_JUMP, 300, 'over the hole');
  fl(c, 'drop');
  yield* keepAt(c, 26 * T, () => c.me.grounded, 600, 'down into the cellar');
  yield* backToTheStart(c);
  // and over the lava ford alone, as far as a run and a jump under the low roof will carry her
  for (let t = 0; t < 120; t++) yield IN_RIGHT | (c.tx > 3.3 && t < 60 ? IN_JUMP : 0);
  yield* walk(c, 8);
  throw new Error('air crossed the ford alone');
}
function* fireWaitsInTheNotch(c) {
  yield* fireFord(c); yield* fireSeam(c); yield* fireDrops(c);
  yield* hold(c, () => false, 5000, 'Air to come back by herself');
}

/** Without the breeze: Air jumps for the turbine from Fire's head. */
function* fireCarriesAirUnderTheTurbine(c) {
  yield* fireFord(c); yield* fireSeam(c); yield* fireDrops(c);
  yield* hold(c, () => airOnFire(c), 300, 'Air on my head');
  yield* walk(c, 34.85);
  fl(c, 'under-turbine');
  yield* hold(c, () => false, 3000, 'the turbine');
}
function* airJumpsForTheTurbine(c) {
  yield* airFord(c); yield* airSeam(c); yield* airClimbs(c); yield* airFlies(c);
  yield* hold(c, () => has(c, 'under-turbine'), 600, 'under the turbine');
  for (let i = 0; i < 5; i++) {
    yield 0;
    for (let t = 0; t < 30; t++) yield IN_JUMP;
    yield* until(c, () => c.me.grounded, IN_JUMP, 200, 'back on Fire');
    if (c.ent('turbine').s.on) break;
  }
  if (!c.ent('turbine').s.on) throw new Error('air cannot reach the turbine from Fire\'s head');
  yield* airRidesToBank(c);
}

export const shortcuts = [
  { name: 'Fire steps off Air hovering at the top of the thermal', scripts: { fire: fireStepsOffAtTheTop, air: airHoversAtTheTop } },
  { name: 'Fire boosts off Air from the cellar onto the notch', scripts: { fire: fireBoostsFromTheCellar, air: airBoostsFromTheCellar } },
  { name: 'Two flights: Fire waits in the notch, Air comes back to fly alone', scripts: { fire: fireWaitsInTheNotch, air: airTriesASecondFlight } },
  { name: 'Air jumps for the turbine from Fire\'s head, without the breeze', scripts: { fire: fireCarriesAirUnderTheTurbine, air: airJumpsForTheTurbine } },
  { name: 'Fire never lights the door torch', scripts: { fire: (c) => (function* () { yield* fireFord(c); yield* fireSeam(c); yield* fireDrops(c); yield* fireWades(c, { doorTorch: false }); })(), air } },
];

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'air'],
    scripts: { fire, air },
    shortcuts,
  }],
  roles: {
    'fire,air': {
      fire: 'Carries Air over his lava, drops into the notch and catches her, then rides the gale.',
      air: 'Flies Fire over the hole, lands on his head, hops onto the bank and starts the gale.',
    },
  },
};
