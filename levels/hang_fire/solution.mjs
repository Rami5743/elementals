import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

export const on = (c, id) => c.ent(id).s.on === 1;
export const open = (c, id) => c.ent(id).s.open;

/** Air: ride the breeze shaft (x=1) to the top and step out onto the gallery. */
export function* rideUp(c) {
  yield* go(c, 1, { tol: 6 });
  yield* until(c, () => c.me.y < 1.6 * TILE, 0, 600, 'the breeze to lift Air');
  yield* until(c, () => c.tx >= 3, IN_RIGHT | IN_JUMP, 200, 'Air out of the breeze');
  yield* until(c, () => c.me.grounded === 1, IN_JUMP, 600, 'Air to land on the gallery');
}

/** Air: step into the shaft at x=11 from beside it and sink straight down, gliding with no direction. */
export function* glideDown(c, from) {
  const dir = from < 11 ? IN_RIGHT : IN_LEFT;
  if (Math.abs(c.tx - from) > 0.3) yield* go(c, from, { noHop: true });
  yield* until(c, () => c.me.grounded === 0, dir, 60, 'Air into the shaft');
  yield* wait(c, 9);               // past coyote time, or the press is a jump
  yield* until(c, () => c.me.grounded === 1, IN_JUMP, 1200, 'Air to sink down the shaft');
}

/** Fire: from the floor beyond his door up the two steps to the bank. */
export function* climbToBank(c) {
  if (c.bottom <= 17 * TILE) { yield* go(c, 15.2); yield* jump(c, 1, { hold: 6, steerUntil: 17 }); }
  if (c.tx < 16.6) { yield* until(c, () => c.tx >= 16.45, IN_RIGHT, 60, 'Fire into the dip'); yield* wait(c, 3); yield* jump(c, 1, { hold: 14, steerUntil: 17.2 }); } // out of the dip
  yield* go(c, 17);
  yield* jump(c, 1, { hold: 14, steerUntil: 19 });
  yield* jump(c, 1, { hold: 14, steerUntil: 21 });
  yield* jump(c, 1, { hold: 8, steerUntil: 23 });
  yield* go(c, 23);
}

const air = function* (c) {
  // 1. up, and straight down the shaft past the keys while Fire waits at his door
  yield* rideUp(c);
  yield* until(c, () => c.player('fire').x > 11.6 * TILE, 0, 2000, 'Fire beside his door');
  yield* glideDown(c, 9.5);
  // 2. back up, over the hole to the turbine: the thermal for Fire, and wind in the shaft
  yield* go(c, 3);
  yield* rideUp(c);
  yield* go(c, 8);
  yield* jump(c, 0, { hold: 30 });   // gem high in the gallery
  yield* until(c, () => c.has('fireOnBank'), 0, 3000, 'Fire on the bank');
  yield* go(c, 9.5);
  yield* jump(c, 1, { hold: 12, steerUntil: 12.5 });
  yield* go(c, 13);
  yield* until(c, () => c.tx <= 12.2, IN_LEFT, 120, 'Air off the turbine');
  yield* wait(c, 4);
  // 3. wait for the wind in the shaft to drop and for Fire to be home at his door, then down again
  yield* until(c, () => !on(c, 'shaftwind') && open(c, 'hatch') > 30 && c.has('fireBack'), 0, 3000, 'calm, hatch, Fire');
  yield* glideDown(c, 12.2);
  yield* dropHome(c);
};

/** Air, from the foot of her shaft: west along the tunnel and into her home under the open hatch. */
export function* dropHome(c) {
  yield* until(c, () => c.bottom >= 19 * TILE - 1 && c.me.grounded === 1, IN_LEFT, 300, 'Air into her home');
}

const fire = function* (c) {
  // 1. through his door while Air sinks past its keys
  yield* go(c, 12);
  yield* until(c, () => open(c, 'fdoor') >= 31, 0, 3000, "Fire's door");
  yield* go(c, 14.6);
  yield* climbToBank(c);
  c.flag('fireOnBank');
  // 2. when the thermal blows, walk (don't jump) off the bank and drift across the keys
  yield* until(c, () => on(c, 'thermal'), 0, 3000, 'the thermal');
  yield* until(c, () => c.me.grounded === 1 && c.tx > 35, IN_RIGHT, 600, 'Fire across the pit');
  yield* go(c, 37);
  yield* jump(c, 0, { hold: 30 });   // gem over the far bank
  // 3. home along the lava, under the bank, to the far side of his door
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE - 1, IN_LEFT, 300, 'Fire into the lava');
  yield* go(c, 17);
  yield* jump(c, -1, { hold: 14, steerUntil: 14.6 });
  yield* go(c, 14.6);
  c.flag('fireBack');
  yield* until(c, () => open(c, 'fdoor') >= 31, 0, 3000, "Fire's door, going home");
  yield* go(c, 13, { noHop: true });
  yield* jump(c, 0, { hold: 14 });   // up through the ledge into his home
};

// ---- shortcuts that must fail ----------------------------------------------------------------

/** Air: over the hole to the turbine (from the gallery) and back off it. */
export function* spin(c) {
  yield* go(c, 9.5);
  yield* jump(c, 1, { hold: 12, steerUntil: 12.5 });
  yield* go(c, 13);
  yield* until(c, () => c.tx <= 12.2, IN_LEFT, 120, 'Air off the turbine');
  yield* wait(c, 4);
}

/** Air keeps trying to get down the shaft until she is at its foot. */
export function* glideUntilDown(c) {
  for (let i = 0; i < 12 && c.me.y < 14 * TILE; i++) yield* glideDown(c, 12.2);
}

// 1. One spin for both: Air spins on her first trip (it is right there), then goes down.
const airSpinsFirst = function* (c) {
  yield* rideUp(c);
  yield* spin(c);
  yield* glideUntilDown(c);      // blown back up until the wind drops, then down past the keys
  yield* go(c, 3);
};
const fireUsesTheOneSpin = function* (c) {
  yield* go(c, 12);
  yield* until(c, () => open(c, 'fdoor') >= 31, 0, 3000, "Fire's door");
  yield* go(c, 14.6);
  yield* climbToBank(c);
  yield* until(c, () => on(c, 'thermal'), 0, 2400, 'the thermal (one spin only)');
  yield* until(c, () => c.me.grounded === 1 && c.tx > 35, IN_RIGHT, 600, 'Fire across the pit');
};

// 2. Fire jumps off the bank into the thermal instead of walking off: he sails over the keys.
const fireJumpsOff = function* (c) {
  yield* go(c, 12);
  yield* until(c, () => open(c, 'fdoor') >= 31, 0, 3000, "Fire's door");
  yield* go(c, 14.6);
  yield* climbToBank(c);
  c.flag('fireOnBank');
  yield* until(c, () => on(c, 'thermal'), 0, 3000, 'the thermal');
  yield* jump(c, 1, { hold: 30, steerUntil: 36 });
  yield* until(c, () => c.me.grounded === 1 && c.tx > 35, IN_RIGHT, 600, 'Fire across the pit');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE - 1, IN_LEFT, 300, 'Fire into the lava');
  yield* go(c, 17);
  yield* jump(c, -1, { hold: 14, steerUntil: 14.6 });
  yield* go(c, 14.6);
  c.flag('fireBack');
  yield* until(c, () => open(c, 'fdoor') >= 31, 0, 3000, "Fire's door, going home");
  yield* go(c, 13, { noHop: true });
  yield* jump(c, 0, { hold: 14 });
};

// 3. Fire stands in his lava under the keys and jumps for them, with the thermal blowing.
const fireHopsFromTheLava = function* (c) {
  yield* go(c, 12);
  yield* until(c, () => open(c, 'fdoor') >= 31, 0, 3000, "Fire's door");
  yield* go(c, 14.6);
  yield* climbToBank(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE - 1, IN_RIGHT, 200, 'Fire into the lava');
  yield* go(c, 29.5);
  c.flag('fireOnBank');
  for (let i = 0; i < 14; i++) {
    yield* jump(c, i % 2 ? 1 : -1, { hold: 30, steerUntil: i % 2 ? 31 : 28 });
    if (open(c, 'hatch') > 0) return;
  }
  throw new Error('the hatch stayed shut while Fire jumped from the lava');
};

// 4. Fire jumps for the keys in Air's shaft from its foot (the hatch) himself.
const fireJumpsInTheShaft = function* (c) {
  yield* go(c, 11, { noHop: true });
  for (let i = 0; i < 8; i++) {
    yield* jump(c, 0, { hold: 30 });
    if (open(c, 'fdoor') > 0) break;
  }
  if (open(c, 'fdoor') === 0) throw new Error("Fire's door stayed shut while he jumped in the shaft");
  yield* go(c, 15);
};
const airStaysPut = function* (c) { yield* wait(c, 600); };

// 5. Air hangs in the wind over the shaft (after one spin) so that the keys stay pressed while
//    Fire goes out and crosses on the same thermal.
const airHangsInTheWind = function* (c) {
  yield* rideUp(c);
  yield* spin(c);
  yield* until(c, () => c.me.grounded === 0, IN_LEFT, 60, 'Air over the shaft');
  for (let t = 0; t < 420; t++) yield (c.tx > 11.3 ? IN_LEFT : c.tx < 10.7 ? IN_RIGHT : 0) | IN_JUMP;
};
const fireWaitsForTheWindKeys = function* (c) {
  yield* go(c, 12);
  yield* until(c, () => c.has('spun') || on(c, 'thermal'), 0, 3000, 'the spin');
  yield* until(c, () => open(c, 'fdoor') >= 31 || !on(c, 'thermal'), 0, 600, 'the keys');
  if (!on(c, 'thermal')) throw new Error("Fire's door stayed shut while Air hung in the wind");
  yield* go(c, 14.6);
  yield* climbToBank(c);
  yield* until(c, () => c.me.grounded === 1 && c.tx > 35, IN_RIGHT, 600, 'Fire across the pit');
};

// 6. Fire drops through the keys while the pit is cold (a running jump off the bank, then a
//    walk off it): the hatch latches only while the turbine runs.
const fireFallsThroughTheKeysCold = function* (c) {
  yield* go(c, 12);
  yield* until(c, () => open(c, 'fdoor') >= 31, 0, 3000, "Fire's door");
  yield* go(c, 14.6);
  yield* climbToBank(c);
  yield* go(c, 22.3);
  yield* until(c, () => c.tx >= 24.3, IN_RIGHT, 100, 'Fire to the edge');
  yield* jump(c, 1, { hold: 30, steerUntil: 30 });
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 300, 'Fire into the lava');
  for (let k = 0; k < 2; k++) {
    yield* go(c, 17);
    yield* jump(c, 1, { hold: 14, steerUntil: 19 });
    yield* jump(c, 1, { hold: 14, steerUntil: 21 });
    yield* jump(c, 1, { hold: 8, steerUntil: 23 });
    yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE - 1, IN_RIGHT, 300, 'Fire off the bank');
  }
  if (open(c, 'hatch') > 0) return;
  throw new Error('the hatch stayed shut when Fire fell through the keys in the cold');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'air'],
    scripts: { fire, air },
    shortcuts: [
      { name: 'One spin for both: Air spins the turbine on her first trip', scripts: { fire: fireUsesTheOneSpin, air: airSpinsFirst } },
      { name: 'Fire jumps into the thermal instead of walking off the bank', scripts: { fire: fireJumpsOff, air } },
      { name: 'Fire jumps for the keys from his lava, thermal blowing', scripts: { fire: fireHopsFromTheLava, air } },
      { name: "Fire jumps for the shaft's keys from its foot", scripts: { fire: fireJumpsInTheShaft, air: airStaysPut } },
      { name: 'Fire drops through the keys while the pit is cold', scripts: { fire: fireFallsThroughTheKeysCold, air } },
      { name: 'Air hangs in the shaft wind over the keys while Fire goes out on the same spin', scripts: { fire: fireWaitsForTheWindKeys, air: airHangsInTheWind } },
    ],
  }],
  roles: { 'fire,air': {
    fire: 'Goes out through his door while Air glides past its keys, walks off the bank into the thermal so that he drifts across the keys to her hatch, and comes home along the lava for her second glide.',
    air: 'Glides down the shaft to open Fire\'s door, rides back up and spins the turbine that warms his pit, then waits for the wind in her shaft to drop and glides down again: past his keys and through the hatch he opened, into her home.',
  } },
};
