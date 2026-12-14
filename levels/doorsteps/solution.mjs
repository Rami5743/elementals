// Doorsteps: solution for Fire + Water + Air.
// Order: Water goes home on Air's head over the mist, Air goes home on Fire's head over the lava,
// and Fire goes home last, alone, over his water doorstep after Water has frozen it from her home.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, drop, go, interact, jump, until, wait, waitFlag } from '../../kit.mjs';
import { climbAboard } from '../_lib.mjs';

export const opened = (c, id) => c.ent(id).s.open >= 60;
export const shut = (c, id) => c.ent(id).s.open === 0;
/** The key has been pressed (the inner door is shut) and has since run out (it is open again). */
export function* throughWhenKeyRunsOut(c, inner) {
  yield* until(c, () => shut(c, inner), 0, 600, `${inner} to shut`);
  yield* until(c, () => opened(c, inner), 0, 600, `${inner} to open again`);
}
const frozen = (c) => c.ent('step_e').s.on === 1;

/** Press a key button (the player stands on its tile). */
export function* press(c) { yield* interact(c); }

/** Down through the stairwell lid at the player's feet and on down its one-way steps to the crawl. */
export function* downStairs(c) {
  for (let i = 0; i < 3 && c.bottom < 20 * TILE; i++) {
    yield* drop(c);
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing in the stairwell');
  }
  if (c.bottom !== 20 * TILE) throw new Error(`${c.me.element} not in the crawl (bottom ${c.bottom / TILE})`);
}
/** Up the stairwell whose lid spans x0..x0+2: steps at (x0+1, 18) and (x0+2, 16). */
export function* upStairs(c, x0) {
  yield* go(c, x0 + 0.6);
  yield* jump(c, 1, { steerUntil: x0 + 1 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * TILE, 0, 120, 'the first step');
  yield* jump(c, 1, { steerUntil: x0 + 2 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 16 * TILE, 0, 120, 'the second step');
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 14 * TILE, 0, 120, 'the room floor');
}
/** Through the crawl from the west stairwell to the east one, and up. */
export function* westToEast(c) {
  yield* go(c, 13);
  yield* downStairs(c);
  yield* go(c, 28.6);
  yield* upStairs(c, 28);
}

// ---- Stage 1: Air carries Water over the mist into Water's home ----------------------------------
export function* airCarriesWater(c) {
  yield* go(c, 12);
  c.flag('airAtKey');
  yield* waitFlag(c, 'waterOnAir');
  yield* press(c);
  yield* go(c, 18);                                    // into the mist doorstep
  yield* throughWhenKeyRunsOut(c, 'i_m');
  yield* waitFlag(c, 'waterHome');
  yield* go(c, 14);                                    // back out into the room
  c.flag('airBack');
}
export function* waterRidesAir(c) {
  yield* waitFlag(c, 'airAtKey');
  yield* go(c, 11);
  yield* climbAboard(c, 'air');
  c.flag('waterOnAir');
  yield* throughWhenKeyRunsOut(c, 'i_m');
  yield* go(c, 21);                                    // off Air's head, through, home
  c.flag('waterHome');
}

// ---- Stage 2: Fire carries Air over the lava into Air's home -------------------------------------
/** Fire's gem, high over the west room, while the others are busy at the mist doorstep. */
export function* fireGem(c) {
  yield* until(c, () => c.player('water').x > 11 * TILE, 0, 600, 'Water to move off');
  yield* go(c, 9);
  yield* jump(c, 0);
  yield* go(c, 8);
}
export function* fireCarriesAir(c) {
  yield* waitFlag(c, 'airBack');
  yield* go(c, 12);
  c.flag('fireAtKey');
  yield* waitFlag(c, 'airOnFire');
  yield* press(c);
  yield* go(c, 6);                                     // into the lava doorstep
  yield* throughWhenKeyRunsOut(c, 'i_w');
  yield* waitFlag(c, 'airHome');
  c.flag('fireOut');
}
export function* airRidesFire(c) {
  yield* waitFlag(c, 'fireAtKey');
  yield* go(c, 13);
  yield* climbAboard(c, 'fire');
  c.flag('airOnFire');
  yield* throughWhenKeyRunsOut(c, 'i_w');
  yield* go(c, 3);                                     // off Fire's head, through, home
  c.flag('airHome');
  yield* jump(c, 0);                                   // her gem, under the roof of her home
  yield* go(c, 1);
}

// ---- Stage 3: Water freezes Fire's doorstep from home; Fire goes round and home alone -------------
export function* waterFreezes(c) {
  yield* go(c, 22);                                    // the freeze pad
  yield* until(c, () => c.player('fire').x > 36 * TILE, 0, 6000, 'Fire home');
  yield* go(c, 24);
  yield* jump(c, 0);                                   // her gem, under the roof of her home
  yield* go(c, 25);
}
export function* fireGoesHome(c) {
  yield* westToEast(c);
  yield* go(c, 29);
  yield* until(c, () => frozen(c), 0, 600, 'the water doorstep to freeze');
  yield* press(c);
  yield* go(c, 34);                                    // onto the ice
  yield* throughWhenKeyRunsOut(c, 'i_e');
  yield* go(c, 38);
}

// ---- Shortcuts that must fail -------------------------------------------------------------------
/** Fire skips carrying Air: home over the ice as soon as Water is home. */
const fireSkipsAir = function* (c) { yield* waitFlag(c, 'waterHome'); yield* fireGoesHome(c); };
/** The same, once Air has gone down into the crawl and west out of his way. */
const fireWaitsForAirBelow = function* (c) {
  yield* waitFlag(c, 'waterHome');
  yield* until(c, () => c.player('air').y > 18 * TILE && c.player('air').x < 8 * TILE, 0, 1200, 'Air west in the crawl');
  yield* fireGoesHome(c);
};
/** Air presses the key, waits at the lava doorstep's edge and hops through as the key runs out. */
const airHopsTheLava = function* (c) {
  yield* airCarriesWater(c);
  for (const hold of [12, 30, 6]) {
    yield* go(c, 12);
    yield* press(c);
    yield* go(c, 7.25, { tol: 2 });
    yield* until(c, () => c.ent('key_w').s.on === 0, 0, 600, 'the key to run out');
    for (let t = 0; t < 40; t++) yield IN_LEFT | (t < hold ? IN_JUMP : 0);
    if (c.tx < 5) break;
  }
  yield* go(c, 1);
};
/** Air goes down into the crawl and jumps for her own home's hatch from underneath. */
const airClimbsHerHatch = function* (c) {
  yield* airCarriesWater(c);
  yield* go(c, 13);
  yield* downStairs(c);
  yield* go(c, 3);
  for (let i = 0; i < 6; i++) yield* jump(c, 0);
  yield* until(c, () => c.bottom <= 14 * TILE, 0, 60, 'Air up through her hatch');
  yield* go(c, 1);
};
/** Water, never home (so her doorstep is not frozen), stands in it for Fire, who follows her in. */
const waterLeadsFire = function* (c) {
  yield* westToEast(c);
  yield* go(c, 29);
  yield* waitFlag(c, 'fireEast');
  yield* press(c);
  yield* go(c, 34);
  yield* throughWhenKeyRunsOut(c, 'i_e');
  yield* go(c, 36);
  yield* waitFlag(c, 'never');
};
const fireFollowsWater = function* (c) {
  yield* until(c, () => c.player('water').y < 14 * TILE && c.player('water').x > 28 * TILE, 0, 900, 'Water east');
  yield* westToEast(c);
  yield* go(c, 31);
  c.flag('fireEast');
  yield* until(c, () => c.player('water').x > 33.6 * TILE, 0, 900, 'Water in her doorstep');
  yield* go(c, 32.9, { tol: 2 });                       // right behind her
  yield* until(c, () => opened(c, 'i_e') && c.player('water').x > 35 * TILE, 0, 900, 'the way in');
  yield* go(c, 38);
};

const fire = function* (c) { yield* fireGem(c); yield* fireCarriesAir(c); yield* fireGoesHome(c); };
const water = function* (c) { yield* waterRidesAir(c); yield* waterFreezes(c); };
const air = function* (c) { yield* airCarriesWater(c); yield* airRidesFire(c); };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'air'],
    scripts: { fire, water, air },
    shortcuts: [
      { name: 'Air hops through the lava airlock as its key runs out', scripts: { fire: fireSkipsAir, water, air: airHopsTheLava } },
      { name: 'Air jumps up her own hatch from the crawl', scripts: { fire: fireWaitsForAirBelow, water, air: airClimbsHerHatch } },
      { name: 'Fire follows Water through her water doorstep', scripts: { fire: fireFollowsWater, water: waterLeadsFire, air: function* (c) { yield* airCarriesWater(c); yield* airRidesFire(c); } } },
    ],
  }],
  roles: {
    'fire,water,air': {
      fire: 'Carries Air over the lava, then goes home last, alone, over the ice.',
      water: 'Rides Air over the mist, then freezes Fire\'s doorstep from her home.',
      air: 'Carries Water over the mist, then rides Fire over the lava.',
    },
  },
};
