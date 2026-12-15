// Back Room: solution for Fire + Water + Earth + Air.
// Order: one press of the west key sends Water home on Air's head (mist) and Earth home on Fire's
// head (lava). Water stands on her freeze pad. A second press: Fire carries AIR into Earth's home,
// where her own airlock is. Earth carries her over the mud into her home. Fire goes round through
// the crawl and home alone over his iced doorstep.
import { IN_LEFT, IN_JUMP, TILE, drop, go, interact, jump, until, waitFlag } from '../../kit.mjs';
import { climbAboard } from '../_lib.mjs';

export const opened = (c, id) => c.ent(id).s.open >= 60;
export const shut = (c, id) => c.ent(id).s.open === 0;
/** The key has been pressed (the inner door is shut) and has since run out (it is open again). */
export function* throughWhenKeyRunsOut(c, inner) {
  yield* until(c, () => shut(c, inner), 0, 600, `${inner} to shut`);
  yield* until(c, () => opened(c, inner), 0, 600, `${inner} to open again`);
}
const frozen = (c) => c.ent('step_f').s.on === 1;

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
/** From the west room down the west stairwell, east along the crawl and up into the east room. */
export function* westToEast(c) {
  yield* go(c, 20);
  yield* downStairs(c);
  yield* go(c, 29.6);
  yield* upStairs(c, 29);
}

// ---- Stage 1: one press of the west key, two carries ----------------------------------------------
export function* airCarriesWater(c) {
  c.flag('airReady');
  yield* waitFlag(c, 'waterOnAir');
  yield* waitFlag(c, 'keyW1');
  yield* go(c, 23);                                    // into the mist doorstep
  yield* throughWhenKeyRunsOut(c, 'i_w');
  yield* waitFlag(c, 'waterHome');
  yield* go(c, 22);                                    // back out into the room
  yield* jump(c, 0);                                   // her gem, high in the west room
  yield* go(c, 21);
  c.flag('airBack');
}
export function* waterRidesAir(c) {
  yield* waitFlag(c, 'airReady');
  yield* go(c, 20);
  yield* climbAboard(c, 'air');
  c.flag('waterOnAir');
  yield* throughWhenKeyRunsOut(c, 'i_w');
  yield* go(c, 26);                                    // off Air's head, through, home
  c.flag('waterHome');
}
export function* fireCarriesEarth(c) {
  yield* go(c, 16);                                    // the west key
  c.flag('fireAtKey');
  yield* waitFlag(c, 'earthOnFire');
  yield* waitFlag(c, 'waterOnAir');
  yield* interact(c);
  c.flag('keyW1');
  yield* go(c, 12);                                    // into the lava doorstep
  yield* throughWhenKeyRunsOut(c, 'i_e');
  yield* waitFlag(c, 'earthHome');
  yield* go(c, 15);
  c.flag('fireBack');
}
export function* earthRidesFire(c) {
  yield* waitFlag(c, 'fireAtKey');
  yield* climbAboard(c, 'fire');
  c.flag('earthOnFire');
  yield* throughWhenKeyRunsOut(c, 'i_e');
  yield* go(c, 7);                                     // off Fire's head, into his home, to key A
  c.flag('earthHome');
  yield* jump(c, 0);                                   // his gem, over key A
}

// ---- Stage 2: Water holds her freeze pad until Fire is home ----------------------------------------
export function* waterFreezes(c) {
  yield* go(c, 27);
  yield* jump(c, 0);                                   // her gem, over the pad
  yield* until(c, () => c.player('fire').x > 37 * TILE, 0, 9000, 'Fire home');
  yield* go(c, 25);
}

// ---- Stage 3: a second press; Fire carries Air into Earth's home -----------------------------------
export function* fireCarriesAir(c) {
  yield* waitFlag(c, 'airBack');
  yield* go(c, 16);
  c.flag('fireAtKey2');
  yield* waitFlag(c, 'airOnFire');
  yield* interact(c);
  yield* go(c, 12);
  yield* throughWhenKeyRunsOut(c, 'i_e');
  yield* waitFlag(c, 'airInEarths');
  yield* go(c, 15);
}
export function* airRidesFire(c) {
  yield* waitFlag(c, 'fireAtKey2');
  yield* go(c, 17);
  yield* climbAboard(c, 'fire');
  c.flag('airOnFire');
  yield* throughWhenKeyRunsOut(c, 'i_e');
  yield* go(c, 9);                                     // into Earth's home, beside her airlock
  c.flag('airInEarths');
}

// ---- Stage 4: Earth carries Air over the mud ------------------------------------------------------
export function* earthCarriesAir(c) {
  yield* waitFlag(c, 'airInEarths');
  c.flag('earthAtKeyA');
  yield* waitFlag(c, 'airOnEarth');
  yield* interact(c);
  yield* go(c, 5);                                     // into the mud doorstep
  yield* throughWhenKeyRunsOut(c, 'i_a');
  yield* waitFlag(c, 'airHome');
  yield* go(c, 9);                                     // his own door
}
export function* airRidesEarth(c) {
  yield* waitFlag(c, 'earthAtKeyA');
  yield* climbAboard(c, 'earth');
  c.flag('airOnEarth');
  yield* throughWhenKeyRunsOut(c, 'i_a');
  yield* go(c, 1);
  c.flag('airHome');
}

// ---- Stage 5: Fire goes round and home over the ice ------------------------------------------------
export function* fireGoesHome(c) {
  yield* westToEast(c);
  yield* go(c, 33);
  yield* jump(c, 0);                                   // his gem, up in the east room's corner
  yield* go(c, 32);
  yield* until(c, () => frozen(c), 0, 600, 'the water doorstep to freeze');
  yield* interact(c);
  yield* go(c, 34);                                    // onto the ice
  yield* throughWhenKeyRunsOut(c, 'i_f');
  yield* go(c, 38);
}

const fire = function* (c) { yield* fireCarriesEarth(c); yield* fireCarriesAir(c); yield* fireGoesHome(c); };
const water = function* (c) { yield* waterRidesAir(c); yield* waterFreezes(c); };
const earth = function* (c) { yield* earthRidesFire(c); yield* earthCarriesAir(c); };
const air = function* (c) { yield* airCarriesWater(c); yield* airRidesFire(c); yield* airRidesEarth(c); };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [],
  }],
  roles: {
    'fire,water,earth,air': {
      fire: 'Carries Earth, then Air, over the lava into Earth\'s home; goes home last, alone, over the ice.',
      water: 'Rides Air over the mist, then freezes Fire\'s doorstep from her home.',
      earth: 'Rides Fire into his home, then carries Air over the mud from inside it.',
      air: 'Carries Water over the mist, then rides Fire into Earth\'s home and Earth into hers.',
    },
  },
};
