// Doldrums — the intended solution. Air climbs the gale only over Water's ice, Water comes down it
// only while Air stands on the tile that stills it, and Air's home is upstairs: so Air climbs,
// opens the west wing, comes back down her mist chute to still the wind for Water, and climbs again.
import { IN_LEFT, IN_RIGHT, TILE, climbOnto, drop, go, interact, jump, until, wait, waitFlag } from '../../kit.mjs';

export const on = (c, id) => c.ent(id).s.on === 1;
export const open = (c, id, px = 120) => c.ent(id).s.open >= px;
export const grounded = (c) => c.me.grounded === 1;
export const upstairs = (c) => grounded(c) && c.bottom === 8 * TILE;
export const downstairs = (c) => grounded(c) && c.bottom === 19 * TILE;
export const atRoof = (c) => c.bottom <= 5 * TILE + 2;
const p = (c, el) => c.player(el);

/** Into the gale from the lower hall, up to its roof, and out west into the upper hall. */
export function* rideUp(c) {
  yield* until(c, () => c.tx >= 33.9, IN_RIGHT, 300, 'into the gale');
  yield* until(c, () => atRoof(c), 0, 600, 'up to the roof of the gale');
  yield* until(c, () => upstairs(c), IN_LEFT, 300, 'out into the upper hall');
}

/** From the upper hall into the stilled gale, down into the foot pool. */
export function* dropDown(c) {
  yield* go(c, 33);
  yield* until(c, () => c.me.x >= 34 * TILE, IN_RIGHT, 300, 'into the stilled shaft');
  yield* until(c, () => downstairs(c), 0, 600, 'down to the foot');
}

/** Water: up alone for the lever, down onto Air's still air, the ice, up again for the moat, down
 *  onto Air's still air again, the ice once more, home. */
export const water = function* (c) {
  yield* go(c, 33);
  yield* rideUp(c);
  yield* go(c, 29);                                          // the lever: the niche below latches open
  yield* interact(c);
  yield* until(c, () => open(c, 'niche'), 0, 120, 'the niche door');
  yield* go(c, 32);
  yield* until(c, () => on(c, 'still'), 0, 2400, 'Air to still the wind');
  yield* dropDown(c);
  yield* go(c, 32);                                          // out of the column before the wind comes back
  c.flag('waterDown1');
  yield* waitFlag(c, 'airClear1');
  yield* go(c, 23);                                          // the pad: the foot freezes
  c.flag('ice1');
  yield* until(c, () => open(c, 'wing'), 0, 2400, 'Air to spin the turbine');
  yield* go(c, 33);
  yield* rideUp(c);
  c.flag('waterUp2');
  yield* go(c, 21);                                          // the moat freezes, for as long as anyone plays
  yield* until(c, () => on(c, 'moat'), 0, 60, 'the moat to freeze');
  c.flag('moat');
  yield* go(c, 23);                                          // her gem, under the roof of the wing
  yield* jump(c, 0);
  yield* go(c, 32);
  yield* until(c, () => on(c, 'still'), 0, 2400, 'Air to still the wind');
  yield* dropDown(c);
  yield* go(c, 32);
  c.flag('waterDown2');
  yield* waitFlag(c, 'airClear2');
  yield* go(c, 23);                                          // the pad again
  c.flag('ice2');
  yield* until(c, () => p(c, 'air').y < 12 * TILE, 0, 900, 'Air to climb again');
  yield* go(c, 20);                                          // home
};

/** Air: stills the wind for Water, climbs over the ice, the turbine, down her mist chute, stills the
 *  wind again, climbs again, home over the frozen moat. */
export const air = function* (c) {
  yield* until(c, () => open(c, 'niche'), 0, 2400, 'Water to open the niche');
  yield* go(c, 31);                                          // the tile: the wind stops
  yield* waitFlag(c, 'waterDown1');
  yield* go(c, 28);
  c.flag('airClear1');
  yield* waitFlag(c, 'ice1');
  yield* go(c, 33);
  yield* rideUp(c);
  yield* go(c, 31);                                          // the turbine: the west wing latches open
  yield* until(c, () => open(c, 'wing'), 0, 120, 'the wing door');
  yield* go(c, 30);
  yield* waitFlag(c, 'moat');
  yield* go(c, 27);                                          // the grating over her chute
  yield* drop(c);
  yield* until(c, () => grounded(c) && c.bottom === 14 * TILE, 0, 300, 'down into the mist pocket');
  yield* go(c, 25);                                          // her gem, at the far end of the mist
  yield* go(c, 29);
  yield* drop(c);
  yield* until(c, () => downstairs(c), 0, 300, 'down into the lower hall');
  yield* go(c, 31);                                          // the tile again
  yield* waitFlag(c, 'waterDown2');
  yield* go(c, 28);
  c.flag('airClear2');
  yield* waitFlag(c, 'ice2');
  yield* go(c, 33);
  yield* rideUp(c);
  yield* go(c, 13);                                          // over the frozen moat, home
};


// ---- cheats that must not work ------------------------------------------------------------------
const idle = function* (c) { yield* wait(c, 5000); };

// 1. Air rides up on Water's head and never needs the ice. The mouth of the shaft (the one pool
//    tile at its foot) has a roof one tile above the floor, so nobody carries a rider into it.
const waterCarriesAir = function* (c) {
  yield* go(c, 32);
  yield* waitFlag(c, 'airOn');
  yield* until(c, () => c.me.x >= 34 * TILE, IN_RIGHT, 300, 'into the gale with Air on her head');
  yield* until(c, () => upstairs(c), IN_LEFT, 900, 'up');
};
const airRidesWater = function* (c) {
  yield* until(c, () => c.player('water').x >= 31.5 * TILE && c.player('water').grounded === 1, 0, 600, 'Water at the mouth');
  yield* climbOnto(c, 'water', -1);
  c.flag('airOn');
  yield* until(c, () => upstairs(c), 0, 900, 'up the gale on Water\'s head');
};

// 2. Air walks over the foot of the shaft while it is water.
const airWadesIn = function* (c) {
  yield* go(c, 32);
  yield* until(c, () => c.me.x >= 34 * TILE, IN_RIGHT, 300, 'over the water into the gale');
  yield* until(c, () => upstairs(c), IN_LEFT, 900, 'up');
};

// 3. Water rides down Air's mist chute on her head, instead of waiting for Air to still the wind.
//    The grating keeps whoever stands on the one who drops through it.
function* waterToMoat(c) {
  yield* go(c, 33); yield* rideUp(c);
  yield* go(c, 29); yield* interact(c);
  yield* until(c, () => open(c, 'niche'), 0, 120, 'the niche door');
  yield* go(c, 32);
  yield* until(c, () => on(c, 'still'), 0, 2400, 'Air to still the wind');
  yield* dropDown(c); yield* go(c, 32);
  c.flag('waterDown1');
  yield* waitFlag(c, 'airClear1');
  yield* go(c, 23); c.flag('ice1');
  yield* until(c, () => open(c, 'wing'), 0, 2400, 'Air to spin the turbine');
  yield* go(c, 33); yield* rideUp(c);
  yield* go(c, 21);
  yield* until(c, () => on(c, 'moat'), 0, 60, 'the moat to freeze');
}
function* airToMoat(c) {
  yield* until(c, () => open(c, 'niche'), 0, 2400, 'Water to open the niche');
  yield* go(c, 31);
  yield* waitFlag(c, 'waterDown1');
  yield* go(c, 28); c.flag('airClear1');
  yield* waitFlag(c, 'ice1');
  yield* go(c, 33); yield* rideUp(c);
  yield* go(c, 31);
  yield* until(c, () => open(c, 'wing'), 0, 120, 'the wing door');
}
const waterRidesTheChute = function* (c) {
  yield* waterToMoat(c);
  yield* until(c, () => c.has('airOnGrating'), 0, 600, 'Air on the grating');
  yield* climbOnto(c, 'air', -1);
  c.flag('waterOn');
  yield* until(c, () => c.bottom >= 13 * TILE, 0, 300, 'down the chute on Air\'s head');
  yield* until(c, () => downstairs(c), 0, 600, 'out into the lower hall');
};
const airCarriesWaterDown = function* (c) {
  yield* airToMoat(c);
  yield* go(c, 27);
  c.flag('airOnGrating');
  yield* waitFlag(c, 'waterOn');
  yield* wait(c, 10);
  yield* drop(c);
  yield* until(c, () => grounded(c) && c.bottom === 14 * TILE, 0, 300, 'down into the mist pocket');
  yield* go(c, 29);
  yield* drop(c);
  yield* until(c, () => downstairs(c), 0, 300, 'down into the lower hall');
};

// 4. Water drops down the mist chute alone and steers for the grating at its foot.
const waterDropsTheChute = function* (c) {
  yield* waterToMoat(c);
  yield* go(c, 27);
  yield* drop(c);
  yield* until(c, () => downstairs(c), IN_RIGHT, 600, 'through the pocket into the lower hall');
};

export const solutions = {
  sets: [{
    elements: ['water', 'air'],
    scripts: { water, air },
    shortcuts: [
      { name: 'Air rides up on Water\'s head', scripts: { water: waterCarriesAir, air: airRidesWater } },
      { name: 'Air walks over the foot while it is water', scripts: { water: idle, air: airWadesIn } },
      { name: 'Water rides down Air\'s mist chute on her head', scripts: { water: waterRidesTheChute, air: airCarriesWaterDown } },
      { name: 'Water drops down the mist chute alone', scripts: { water: waterDropsTheChute, air: airToMoat } },
    ],
  }],
  roles: {
    'water,air': {
      water: 'Freezes the foot of the gale for Air, rides it up, freezes Air\'s moat, and comes down onto the still air Air makes.',
      air: 'Climbs over the ice, spins the turbine, comes down her own mist chute to still the wind for Water, and climbs again.',
    },
  },
};
