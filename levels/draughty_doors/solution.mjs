import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, climbOnto, go, jump, until, wait, waitFlag } from '../../kit.mjs';

// Tiles (see level.json): the crate starts at x=11 between two fence belts (x=6..7 runs right,
// x=18..19 runs left, both faster than anyone pushes a crate); the wind plate is x=14, in a breeze;
// thermal shaft x=24..25; Air's doorstep pocket x=22..23 (door and plate at 23); the loft x=26..32
// with the drop to the bay at x=27, the lift's top stop at x=28 (a hatch across the shaft at row 9
// stops whatever rides it), Water's door at x=29, and the hatch's plate at x=30, in a pit two deep
// under a second breeze.
// The lift's top stop is row 8, its bottom stop row 19.
export const PLATE = 14, SHAFT = 24.5, DOOR_A = 23, SPARE_A = 22, DROP = 27, LIFT = 28, HATCH_PLATE = 30, DOOR_W = 29;
export const liftAt = (c, row) => Math.abs(c.ent('lift').s.y - row * TILE) < 1;
export const crateX = (c) => c.ent('crate').s.x / TILE;
export const windOn = (c) => c.ent('thermal').s.on === 1;
export const inLoft = (c) => c.me.grounded === 1 && c.bottom === 8 * TILE;
export const inBay = (c) => c.me.grounded === 1 && c.bottom === 19 * TILE;

export function* pushRight(c, x) {
  yield* until(c, () => crateX(c) >= x, IN_RIGHT, 900, `the crate to x=${x}`);
}
export function* pushLeft(c, x) {
  yield* until(c, () => crateX(c) <= x, IN_LEFT, 900, `the crate to x=${x}`);
}
/** Steer to stay centred on Air's head until pred() holds. */
export function* stayOnAir(c, pred, max = 900, what = 'riding Air') {
  for (let t = 0; !pred(); t++) {
    if (t > max) throw new Error(`water timed out ${what}`);
    const air = c.player('air'), d = (air.x + 10) - c.cx;
    yield Math.abs(d) < 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
}

// ---- Water -----------------------------------------------------------------------------------
export function* waterCrateOn(c) {                     // the crate holds the wind on
  yield* pushRight(c, PLATE + 0.06);
  yield* until(c, () => windOn(c), 0, 60, 'the wind');
  yield* jump(c, 1, { steerUntil: PLATE + 2 });         // over the crate
}
export function* waterRideUp(c) {
  yield* go(c, 21.5);
  yield* waitFlag(c, 'air_ready');
  yield* climbOnto(c, 'air');
  c.flag('on_head');
  yield* stayOnAir(c, () => c.me.y < 4 * TILE, 900, 'riding up the thermal');
  c.flag('at_top');
  // stay aboard while Air carries her out over the loft: her gem hangs up under the roof
  const airLanded = () => c.player('air').grounded === 1 && c.player('air').y + 28 === 8 * TILE;
  yield* stayOnAir(c, () => c.ent('gem_water').s.gone && airLanded(), 600, 'for her gem');
  yield* until(c, () => c.me.grounded === 1 && c.cx < 31 * TILE, IN_LEFT, 120, 'stepping off Air into the pit');
  c.flag('water_in_loft');
}
export function* waterHatch(c) {                       // the plate in the pit under the loft's breeze
  yield* go(c, HATCH_PLATE, { noHop: true });
  yield* until(c, () => c.ent('hatch').s.open >= 32, 0, 120, 'the hatch to open');
  yield* jump(c, -1, { steerUntil: HATCH_PLATE - 1.2 }); // out of the pit
}
export function* waterDrop(c) {                        // down the hole to the bay
  yield* go(c, DROP);
  yield* until(c, () => inBay(c), 0, 300, 'the bay floor');
  c.flag('water_down');
}
export function* waterCrateOff(c) {                    // the wind stops
  yield* go(c, PLATE + 1.5);
  yield* pushLeft(c, PLATE - 2.6);
  yield* until(c, () => !windOn(c), 0, 60, 'the wind to stop');
  yield* go(c, PLATE - 1.1);
  yield* jump(c, 1, { hold: 10, steerUntil: PLATE + 1.6 }); // hop over the plate, not onto it
}
export function* waterLiftHome(c) {
  yield* until(c, () => liftAt(c, 19), 0, 1500, 'the lift to come down');
  yield* go(c, LIFT);
  c.flag('aboard');
  yield* until(c, () => liftAt(c, 8), 0, 1500, 'the lift to reach the loft');
  yield* go(c, DOOR_W);
  c.flag('water_off');
}

/** @type {import('../../kit.mjs').Script} */
export const water = function* (c) {
  yield* waterCrateOn(c);
  yield* waterRideUp(c);
  yield* waterHatch(c);
  yield* waterDrop(c);
  yield* waitFlag(c, 'air_in_pocket');
  yield* waterCrateOff(c);
  yield* waterLiftHome(c);
};

// ---- Air -------------------------------------------------------------------------------------
export function* airCarry(c) {
  yield* go(c, 23);                                    // wait beside the thermal
  c.flag('air_ready');
  yield* waitFlag(c, 'on_head');
  yield* until(c, () => c.cx > (SHAFT - 0.1) * TILE, IN_RIGHT, 300, 'into the thermal');
  yield* until(c, () => c.cx >= SHAFT * TILE + 6, IN_RIGHT, 60, 'the middle of the shaft');
  yield* waitFlag(c, 'at_top');
  // carry Water out over the loft (her gem), then land past the drop
  yield* until(c, () => c.ent('gem_water').s.gone && c.cx > 31.3 * TILE, IN_RIGHT | IN_JUMP, 300, "water's gem");
  yield* until(c, () => inLoft(c), 0, 300, 'landing in the loft');
}
export function* airGem(c) {                           // her own, at the top of the loft's breeze
  yield* waitFlag(c, 'water_down');
  yield* go(c, HATCH_PLATE);                           // into the breeze: it takes her up to her gem
  yield* until(c, () => c.ent('gem_air').s.gone, 0, 300, 'her gem');
}
export function* airBackUp(c) {                        // back into the wind, over her doorstep
  yield* go(c, LIFT);                                  // the lift's roof, beside the drop
  yield* until(c, () => c.cx < SHAFT * TILE, IN_LEFT | IN_JUMP, 300, 'back into the thermal');
  yield* until(c, () => c.me.y < 4 * TILE, 0, 300, 'the top of the thermal');
  yield* until(c, () => c.cx < (SPARE_A + 0.6) * TILE, IN_LEFT, 300, 'into the doorstep pocket');
  c.flag('air_in_pocket');
}
export function* airLand(c) {                          // home, and the lift comes down
  yield* until(c, () => c.me.grounded === 1, 0, 3000, 'landing on the doorstep');
  yield* go(c, DOOR_A);
}
export function* airSendLift(c) {
  yield* waitFlag(c, 'aboard');
  yield* go(c, SPARE_A);                               // out of her own door: the lift goes up
  yield* waitFlag(c, 'water_off');
  yield* go(c, DOOR_A);
}

/** @type {import('../../kit.mjs').Script} */
export const air = function* (c) {
  yield* airCarry(c);
  yield* airGem(c);
  yield* airBackUp(c);
  yield* airLand(c);
  yield* airSendLift(c);
};

// ---- Shortcuts that must fail ------------------------------------------------------------------

// Water holds the wind on herself and the crate is never used: Air rides up alone and lands, the
// lift comes down for Water, but the hatch across its shaft stops her under the loft: only a body
// standing on the plate in the loft's breeze opens it, and that body can only be Water.
const waterHoldsTheWind = function* (c) {
  yield* jump(c, 1, { steerUntil: 12.6 });             // over the crate, leaving it be
  yield* go(c, PLATE);
  c.flag('wind');
  yield* waitFlag(c, 'air_in_pocket');
  yield* go(c, PLATE + 2);
  yield* until(c, () => liftAt(c, 19), 0, 1500, 'the lift to come down');
  yield* go(c, LIFT);
  c.flag('aboard');
  yield* until(c, () => liftAt(c, 8) && c.me.y < 9 * TILE, 0, 2000, 'the lift to carry her up');
  yield* go(c, DOOR_W);
};
function* airUpAlone(c, tryPlate) {
  yield* waitFlag(c, 'wind');
  yield* go(c, SHAFT, { noHop: true });
  yield* until(c, () => c.me.y < 4 * TILE, 0, 600, 'the top of the thermal');
  if (tryPlate) {                                      // over to the hatch plate, pressing down in its breeze
    yield* until(c, () => c.cx > (HATCH_PLATE + 0.3) * TILE, IN_RIGHT, 300, 'the loft breeze');
    yield* wait(c, 240, 8);
    if (c.ent('hatch_plate').s.on) throw new Error('air held the hatch plate');
    yield* until(c, () => c.cx < SHAFT * TILE, IN_LEFT, 300, 'back to the thermal');
    yield* until(c, () => c.me.y < 4 * TILE, 0, 300, 'the top again');
  }
  yield* until(c, () => c.cx < (SPARE_A + 0.6) * TILE, IN_LEFT, 300, 'into the doorstep pocket');
  c.flag('air_in_pocket');
  yield* airLand(c);
  yield* waitFlag(c, 'aboard');
  yield* go(c, SPARE_A);                               // send the lift up
}
const airAlone = function* (c) { yield* airUpAlone(c, false); };
const airTriesTheHatchPlate = function* (c) { yield* airUpAlone(c, true); };

// Both ride up with the crate holding the wind, and Water goes home from the loft: the crate keeps
// the wind blowing over Air's door, and there is nobody left below to take it off.
const waterStaysUp = function* (c) {
  yield* waterCrateOn(c);
  yield* waterRideUp(c);
  yield* waterHatch(c);
  yield* go(c, DOOR_W);
};
const airWaitsToLand = function* (c) {
  yield* airCarry(c);
  yield* airBackUp(c);
  yield* until(c, () => c.me.grounded === 1 && c.cx < 24 * TILE, 0, 5000, 'landing on her doorstep');
  yield* go(c, DOOR_A);
};

// Air waits at home for the lift to bring Water up: while she stands in her door the lift stays
// down, so Water on it never leaves the bay.
const airStaysHome = function* (c) {
  yield* airCarry(c);
  yield* airGem(c);
  yield* airBackUp(c);
  yield* airLand(c);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['water', 'air'],
    scripts: { water, air },
    shortcuts: [
      { name: 'Water holds the wind on herself and Air goes up alone', scripts: { water: waterHoldsTheWind, air: airAlone } },
      { name: 'Air tries to hold the hatch plate in the loft breeze', scripts: { water: waterHoldsTheWind, air: airTriesTheHatchPlate } },
      { name: 'Both ride up on the crate\'s wind and Water stays up', scripts: { water: waterStaysUp, air: airWaitsToLand } },
      { name: 'Air stays in her door waiting for the lift to bring Water', scripts: { water, air: airStaysHome } },
    ],
  }],
  roles: {
    'water,air': {
      water: 'The only one who keeps her feet in a breeze: puts the crate on the wind plate so she can ride up on Air, opens the lift hatch from the plate in the loft breeze, drops back down and takes the crate off again so Air can land.',
      air: 'The only one the thermal lifts: carries Water up, waits in the wind over her own door until it stops, then steps out of her door again to send the lift up for Water.',
    },
  },
};
