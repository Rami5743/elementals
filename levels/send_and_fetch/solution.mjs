// Send and Fetch: four keys, each hung a body high over a pocket of one element's liquid, so each is
// worked by one pair (the pocket's owner carrying the key's owner). The pairs fall into two halves:
// whoever works a key sends the other half on and waits to be fetched by them.
//   Start:  Air carries Earth to the scale (mist)  -> the door, for Water and Fire.
//           Water carries Fire to the torch (water) -> the door, for good: Air and Earth follow.
//   Middle: Earth carries Water to the pad (mud)    -> the lake, for Fire and Air to reach the gale.
//   Top:    Fire carries Air to the turbine (lava)  -> the lift, Earth's only way up.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, leap, runJump, until, wait, waitFlag } from '../../kit.mjs';
import { PHYSIQUE } from '../../kit.mjs';
import { climbOnto, rideAlong } from '../_lib.mjs';

/** A short hop onto a partner's head, low enough not to go up through the grating overhead. */
function* hopOnto(c, partner, hold = 5) {
  for (let t = 0; t < 4 || !c.me.grounded; t++) {
    const p = c.player(partner);
    const want = p.x + PHYSIQUE[partner].w / 2 - c.cx - c.me.vx * 6;
    yield (t < hold ? IN_JUMP : 0) | (Math.abs(want) < 3 ? 0 : want > 0 ? IN_RIGHT : IN_LEFT);
    if (t > 240) throw new Error(c.me.element + ' never came down onto ' + partner);
  }
  if (c.bottom !== c.player(partner).y) throw new Error(c.me.element + ' is not on ' + partner + ' (bottom=' + c.bottom + ')');
}

const T = TILE;
const H = { fire: 30, water: 30, earth: 30, air: 28 };
const P = (c, el) => c.player(el);
const feet = (c, el) => P(c, el).y + H[el];
const grounded = (c, el) => P(c, el).grounded === 1;
const onRow = (c, el, r) => grounded(c, el) && Math.abs(feet(c, el) - r * T) < 3;
const doorOpen = (c) => c.ent('door').s.open >= 90;
const lit = (c) => c.ent('torch').s.on === 1;
const frozen = (c) => c.ent('lake').s.on === 1;
const liftAt = (c, row) => Math.abs(c.ent('lift').s.y - row * T) < 1;
const F = 1000000;

/** Hop the sludge sill under the door, westwards (the door is open). */
function* hopSillWest(c) {
  if (c.me.element === 'air') {
    yield* go(c, 11.4, { tol: 2 });
    yield* jump(c, -1, { hold: 60, steerUntil: 8.6 });
  } else yield* runJump(c, 13.5, 11.3, 8.6);
  if (c.tx > 9.8) throw new Error(c.me.element + ' fell short of the sill');
}

/** Up the ladder of gratings behind the door (one every two rows) to the middle floor, then to x. */
function* climbStairs(c, x, at = 7) {
  const el = c.me.element;
  yield* go(c, at, { tol: 6 });
  for (let n = 0; n < 8 && !onRow(c, el, 11); n++) {
    const from = c.bottom;
    yield* jump(c, 0, { hold: 30 });
    yield* until(c, () => c.me.grounded === 1, 0, 120, el + ' landing on a grating');
    if (c.bottom >= from) throw new Error(el + ' did not get up a grating (feet ' + c.bottom + ')');
  }
  if (!onRow(c, el, 11)) throw new Error(el + ' could not climb the gratings');
  yield* go(c, x);
}

/** Middle floor: drop through the grating into the lake corridor and wait on the bank at x. */
function* intoCorridor(c, x) {
  yield* go(c, 22);
  yield* until(c, () => onRow(c, c.me.element, 13), IN_DOWN, 120, 'dropping into the corridor');
  yield* go(c, x);
}

/** From the corridor: walk the lake into the gale, ride it up and land in the top hall. */
function* galeUp(c) {
  if (c.me.element !== 'water') yield* until(c, () => frozen(c), 0, F, 'the lake to freeze');
  yield* until(c, () => c.bottom < 3 * T, IN_RIGHT, 600, 'the gale');
  yield* until(c, () => c.me.grounded === 1 && onRow(c, c.me.element, 4), IN_LEFT, 600, 'landing in the top hall');
}

/** Start hall: Earth rides Air to the scale, then climbs to the middle floor (x27). */
function* earthStart(c, x = 27) {
  yield* go(c, 32);
  yield* waitFlag(c, 'air_ready');
  yield* climbOnto(c, 'air');
  c.flag('earth_on_air');
  yield* rideAlong(c, 'air', () => lit(c) && P(c, 'air').x < 34 * T, F);
  yield* until(c, () => c.bottom === 19 * T, IN_LEFT, 120, 'stepping off Air');
  c.flag('earth_off_air');
  yield* waitFlag(c, 'fw_up');
  yield* until(c, () => P(c, 'air').x < 9 * T || c.has('air_stays'), 0, F, 'Air through the door');
  yield* hopSillWest(c);
  yield* climbStairs(c, x);
}

/** Middle and top: Earth carries Water into the mud bay, then rides the turbine's lift up. */
export function* earthMid(c, { slip = false } = {}) {
  c.flag('earth_ready');
  yield* waitFlag(c, 'water_on_earth');
  yield* go(c, 32);
  yield* waitFlag(c, 'fa_up');
  yield* go(c, 33);   // Earth's gem, at the dead end of his mud
  yield* go(c, 28);
  yield* waitFlag(c, 'water_off_earth');
  if (slip) {                                    // a mistake: down the grating into the lake corridor
    yield* go(c, 22);
    yield* until(c, () => onRow(c, 'earth', 13), IN_DOWN, 120, 'earth slipping into the corridor');
    yield* wait(c, 30);
    yield* jump(c, 0, { hold: 30 });             // and straight back up through it
    yield* until(c, () => onRow(c, 'earth', 11), 0, 120, 'earth back up through the grating');
  }
  yield* go(c, 14);
  c.flag('earth_on_foot');
  yield* until(c, () => liftAt(c, 3) && onRow(c, 'earth', 3), 0, F, 'the lift to the top');
  yield* until(c, () => onRow(c, 'earth', 4), IN_RIGHT, 120, 'stepping off the lift');
  c.flag('earth_top');
  yield* go(c, 22);
}

export const earth = function* (c) {
  yield* earthStart(c);
  yield* earthMid(c);
};

/** Start hall: Air carries Earth to the scale, then climbs to the middle floor (x21). */
function* airStart(c) {
  yield* go(c, 34);
  c.flag('air_ready');
  yield* waitFlag(c, 'earth_on_air');
  yield* go(c, 37);
  yield* until(c, () => lit(c), 0, F, 'the torch');
  yield* go(c, 38);   // Air's gem, at the dead end of her mist
  yield* go(c, 33);
  yield* waitFlag(c, 'earth_off_air');
  yield* hopSillWest(c);
  yield* climbStairs(c, 21);
}

/** Middle and top: Air crosses the ice into the gale, then rides Fire to the turbine. */
export function* airMid(c) {
  yield* intoCorridor(c, 23);
  yield* galeUp(c);
  c.flag('fa_up');
  // Top: onto Fire's head; he carries her into the lava bay
  yield* go(c, 9);
  yield* waitFlag(c, 'fire_ready');
  yield* climbOnto(c, 'fire');
  c.flag('air_on_fire');
  yield* rideAlong(c, 'fire', () => c.has('earth_top') && P(c, 'fire').x > 6 * T, F);
  yield* until(c, () => c.bottom === 4 * T, IN_RIGHT, 120, 'stepping off Fire');
  c.flag('air_off_fire');
  yield* go(c, 21);
}

export const air = function* (c) {
  yield* airStart(c);
  yield* airMid(c);
};

/** Start hall: Water carries Fire to the torch, then climbs to the middle floor (x29). */
export function* waterDoor(c) {
  yield* until(c, () => doorOpen(c), 0, F, 'the door');
  yield* until(c, () => P(c, 'fire').x < 9 * T && grounded(c, 'fire'), 0, F, 'Fire through the door');
  yield* hopSillWest(c);
  yield* go(c, 7);
  yield* jump(c, 0, { hold: 30 });
  yield* go(c, 6);
}
export function* waterTorch(c) {
  c.flag('water_ready');
  yield* waitFlag(c, 'fire_on_water');
  yield* go(c, 2);
  yield* until(c, () => lit(c), 0, 120, 'the torch to light');
  yield* go(c, 1);    // Water's gem, at the dead end of her pool
  yield* go(c, 5.4);
  yield* waitFlag(c, 'fire_off_water');
  yield* climbStairs(c, 29, 5.4);
  c.flag('fw_up');
}
function* waterStart(c) { yield* waterDoor(c); yield* waterTorch(c); }

/** Middle: Water rides Earth to the pad, then walks her own lake to the gale. */
export function* waterMid(c) {
  yield* waitFlag(c, 'earth_ready');
  yield* climbOnto(c, 'earth');
  c.flag('water_on_earth');
  yield* rideAlong(c, 'earth', () => c.has('fa_up') && P(c, 'earth').x < 29 * T, F);
  yield* until(c, () => c.bottom === 11 * T, IN_RIGHT, 120, 'stepping off Earth');
  c.flag('water_off_earth');
  yield* until(c, () => P(c, 'earth').x < 20 * T, 0, F, 'Earth past the grating');
  yield* intoCorridor(c, 24);
  yield* galeUp(c);
  yield* go(c, 23);
}

export const water = function* (c) {
  yield* waterStart(c);
  yield* waterMid(c);
};

/** Start hall: Fire rides Water to the torch, then climbs to the middle floor (x21). */
export function* fireDoor(c) {
  yield* until(c, () => doorOpen(c), 0, F, 'the door');
  yield* hopSillWest(c);
  yield* go(c, 8);
  yield* jump(c, 0, { hold: 30 });
  yield* go(c, 4.5);
}
export function* fireTorch(c) {
  yield* waitFlag(c, 'water_ready');
  yield* hopOnto(c, 'water');
  c.flag('fire_on_water');
  yield* rideAlong(c, 'water', () => lit(c) && P(c, 'water').x > 5 * T, F);
  yield* until(c, () => onRow(c, 'fire', 17), IN_RIGHT, 120, 'stepping off Water');
  yield* go(c, 8);
  c.flag('fire_off_water');
  yield* until(c, () => onRow(c, 'water', 11), 0, F, 'Water up the stair');
  yield* climbStairs(c, 21, 8);
}
function* fireStart(c) { yield* fireDoor(c); yield* fireTorch(c); }

/** Middle and top: Fire crosses the ice into the gale, then carries Air to the turbine. */
export function* fireMid(c, { early = false } = {}) {
  yield* intoCorridor(c, 26);
  yield* galeUp(c);
  // Top: carry Air into the lava bay to the turbine
  yield* go(c, 7);
  c.flag('fire_ready');
  yield* waitFlag(c, 'air_on_fire');
  if (early) {                                   // a mistake: the turbine before Earth is at the lift
    yield* go(c, 2);
    yield* until(c, () => liftAt(c, 3), 0, 600, 'the empty lift at the top');
    yield* go(c, 7);
    yield* until(c, () => liftAt(c, 12), 0, 600, 'the empty lift back down');
  }
  yield* waitFlag(c, 'earth_on_foot');
  yield* go(c, 2);
  yield* waitFlag(c, 'earth_top');
  yield* go(c, 1);    // Fire's gem, at the dead end of his lava
  yield* go(c, 7);
  yield* waitFlag(c, 'air_off_fire');
  yield* go(c, 20);
}

export const fire = function* (c) {
  yield* fireStart(c);
  yield* fireMid(c);
};

export { climbStairs, intoCorridor, galeUp, earthStart, airStart, onRow, frozen, lit };

// ---- shortcuts that must fail ------------------------------------------------------------------

const idle = function* (c) { yield* wait(c, 6000); };
const reachTop = (c, what) => until(c, () => onRow(c, c.me.element, 4), IN_RIGHT, 2400, what);

/** Fire and Air walk the lake with nobody on the pad. */
const fireNoIce = function* (c) {
  yield* fireStart(c);
  yield* intoCorridor(c, 26);
  yield* reachTop(c, 'fire reaching the top hall without the ice');
};
const airNoIce = function* (c) {
  yield* airStart(c);
  yield* intoCorridor(c, 23);
  yield* reachTop(c, 'air reaching the top hall without the ice');
};
const earthStays = function* (c) { yield* earthStart(c); yield* idle(c); };
const waterStays = function* (c) { yield* waterStart(c); yield* idle(c); };

/** Water carries a rider down the grating and along her own lake into the gale. */
function* waterFerries(c, rider) {
  yield* waterStart(c);
  yield* go(c, 23.5);
  c.flag('ferry_ready');
  yield* until(c, () => P(c, rider).y + H[rider] === P(c, 'water').y, 0, 2400, rider + ' on Water');
  yield* wait(c, 30);
  yield* go(c, 22);   // back onto the grating into the corridor, rider and all
  yield* until(c, () => onRow(c, 'water', 13), IN_DOWN, 240, 'dropping into the corridor');
  yield* reachTop(c, 'water carrying ' + rider + ' up the gale');
}
const waterFerriesFire = function* (c) { yield* waterFerries(c, 'fire'); };
const waterFerriesEarth = function* (c) { yield* waterFerries(c, 'earth'); };
const fireRidesWater = function* (c) {
  yield* fireStart(c);
  yield* waitFlag(c, 'ferry_ready');
  yield* climbOnto(c, 'water');
  yield* until(c, () => onRow(c, 'fire', 4), 0, 2400, 'fire riding Water up the gale');
};
const fireOutOfTheWay = function* (c) { yield* fireStart(c); yield* go(c, 18); yield* idle(c); };
const earthRidesWater = function* (c) {
  yield* earthStart(c, 21);
  yield* waitFlag(c, 'ferry_ready');
  yield* climbOnto(c, 'water');
  yield* until(c, () => onRow(c, 'earth', 4), 0, 2400, 'earth riding Water up the gale');
};
const airStays = function* (c) { yield* airStart(c); yield* idle(c); };
/** Air carries Earth to the scale as intended, then stays in the start hall. */
const airStaysBelow = function* (c) {
  yield* go(c, 34);
  c.flag('air_ready');
  yield* waitFlag(c, 'earth_on_air');
  yield* go(c, 37);
  yield* until(c, () => lit(c), 0, F, 'the torch');
  yield* go(c, 33);
  yield* waitFlag(c, 'earth_off_air');
  yield* go(c, 37);
  c.flag('air_stays');
  yield* idle(c);
};

/** A tower at the turbine lift's foot, to boost Earth up its shaft. */
const fireUnderEarth = function* (c) {
  yield* fireStart(c);
  yield* until(c, () => onRow(c, 'earth', 11), 0, F, 'Earth on the middle floor');
  yield* go(c, 14);
  c.flag('base_ready');
  yield* idle(c);
};
const earthOnFire = function* (c) {
  yield* earthStart(c, 12.4);
  yield* waitFlag(c, 'base_ready');
  yield* climbOnto(c, 'fire');
  yield* until(c, () => onRow(c, 'earth', 4), IN_JUMP, 600, 'earth boosted up the lift shaft');
};

/** No torch: Water props the door with her head over the sludge sill for Air and Earth. */
const waterProps = function* (c) {
  yield* until(c, () => doorOpen(c), 0, F, 'the door');
  yield* go(c, 11.6, { tol: 2 });
  for (let t = 0; t < 120 && c.me.x >= 351; t++) { yield IN_LEFT; yield* wait(c, 6); }
  c.flag('propped');
  yield* idle(c);
};
const airLeavesTheScale = function* (c) {
  yield* go(c, 34);
  c.flag('air_ready');
  yield* waitFlag(c, 'earth_on_air');
  yield* go(c, 37);
  yield* waitFlag(c, 'propped');
  yield* wait(c, 60);
  yield* go(c, 33);
  c.flag('air_left');
  yield* waitFlag(c, 'earth_stepped_off');
  yield* go(c, 14);
  yield* until(c, () => c.cx < 9 * T, IN_LEFT | IN_JUMP, 600, 'air past the propped door');
};
const earthThroughProp = function* (c) {
  yield* go(c, 32);
  yield* waitFlag(c, 'air_ready');
  yield* climbOnto(c, 'air');
  c.flag('earth_on_air');
  yield* rideAlong(c, 'air', () => c.has('air_left') && P(c, 'air').x < 34 * T, F);
  yield* until(c, () => c.bottom === 19 * T, IN_LEFT, 120, 'stepping off Air');
  c.flag('earth_stepped_off');
  yield* go(c, 15);
  yield* until(c, () => c.cx < 9 * T, IN_LEFT | IN_JUMP, 900, 'earth past the propped door');
};
const fireGoesOn = function* (c) {
  yield* until(c, () => doorOpen(c), 0, F, 'the door');
  yield* hopSillWest(c);
  yield* climbStairs(c, 24, 8);
  yield* idle(c);
};

export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Fire and Air walk the lake with nobody on the pad', scripts: { fire: fireNoIce, air: airNoIce, earth: earthStays, water: waterStays } },
        { name: 'Water carries Fire along her lake into the gale', scripts: { fire: fireRidesWater, water: waterFerriesFire, earth: earthStays, air: airStaysBelow } },
        { name: 'Water carries Earth along her lake into the gale', scripts: { earth: earthRidesWater, water: waterFerriesEarth, fire: fireOutOfTheWay, air: airStaysBelow } },
        { name: 'Earth is boosted up the turbine lift\'s shaft from Fire\'s head', scripts: { fire: fireUnderEarth, earth: earthOnFire, water: waterStays, air: airStaysBelow } },
        { name: 'No torch: Water props the door over the sludge sill for Air and Earth', scripts: { water: waterProps, air: airLeavesTheScale, earth: earthThroughProp, fire: fireGoesOn } },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Rides Water to the torch, then carries Air to the turbine.',
      water: 'Carries Fire to the torch, then rides Earth to the freeze pad.',
      earth: 'Rides Air to the scale, then carries Water to the freeze pad.',
      air: 'Carries Earth to the scale, then rides Fire to the turbine.',
    },
  },
};
