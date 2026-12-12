// Solution for Signal Box. Plain scripts, sequenced with flags.
// Rows: the hub, both tunnels and both yards stand on row 16 (bottom = 512 px); the signal box
// under the hub floor stands on row 19 (bottom = 608 px): rock at x17 and x23 under the two gratings,
// Air's mist x18..22 under a rock roof, the freeze pad over x20 and the scale over x21, each a body
// above the mist. Riders get in by dropping onto the rock and out by jumping off Air's head there.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, drop, go, jump, runJump, until, wait, waitFlag } from '../../kit.mjs';
import { climbAboard, climbOnto, rideAlong } from '../_lib.mjs';

export const FLOOR = 16 * TILE, BOX = 19 * TILE;
export const on = (c, id) => c.ent(id).s.on === 1;
export const torchLit = (c) => on(c, 'torch');
export const inBox = (c, who) => c.player(who).y + 28 >= BOX - 1 && c.player(who).grounded === 1;

/** Stand still until a flag is up or a predicate holds. */
export function* waitFor(c, pred, what, max = 6000) {
  yield* until(c, pred, 0, max, what);
}

/** Into the hole over the exit cellar, then along the cellar to tile x. */
export function* intoCellar(c, x) {
  yield* waitFor(c, () => c.ent('hatch').s.open >= 128, 'the hatch to open');
  const dir = x * TILE + TILE / 2 > c.cx ? IN_RIGHT : IN_LEFT;
  yield* until(c, () => c.bottom > FLOOR + 8, dir, 600, 'falling into the cellar');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing in the cellar');
  yield* go(c, x);
}

// ---------------------------------------------------------------- Air: keeps the signal box
// Box: rock at x17 (Water's side) and x23 (Earth's side), mist x18..22, pad over x20, scale over x21.
export function* airIntoBox(c) {
  yield* go(c, 17);
  yield* drop(c); // onto the rock under the west grating
  yield* until(c, () => c.me.grounded === 1 && c.bottom === BOX, 0, 200, 'Air to land in the box');
  yield* go(c, 17);
  c.flag('airInBox');
}
/** Air stands on the rock under grating x (17 or 23); is she there? */
export const airUnder = (c, x) => c.player('air').grounded === 1 && c.player('air').y + 28 === BOX && Math.abs(c.player('air').x + 10 - (x * TILE + TILE / 2)) < 6;
/** Drop through grating x onto Air's head. */
export function* dropOntoAir(c, x) {
  yield* go(c, x - 1 + (x > 20 ? 2 : 0));
  yield* waitFor(c, () => airUnder(c, x), `Air under the grating at ${x}`);
  yield* go(c, x);
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing on Air');
  if (c.bottom !== c.player('air').y) throw new Error(`${c.me.element} missed Air (bottom ${c.bottom}, Air top ${c.player('air').y})`);
}
export function* airCarry(c, x, pred, what) {
  yield* go(c, x);
  yield* waitFor(c, pred, what);
}
const air = function* (c) {
  yield* waitFor(c, () => on(c, 'east_ice'), 'the east crossing');
  yield* go(c, 34); // her gem, just past the east crossing, while it is still ice
  yield* airIntoBox(c);
  yield* waitFlag(c, 'waterOnAir');
  yield* airCarry(c, 20, () => on(c, 'pad'), 'the pad');           // first throw: west ice
  yield* waitFlag(c, 'fireWest');
  yield* go(c, 17); c.flag('airAt18');                             // onto the rock: Water jumps out
  yield* go(c, 23); c.flag('airAt22');                             // under the east grating
  yield* waitFlag(c, 'earthOnAir');
  yield* airCarry(c, 20, () => c.ent('stall').s.open >= 32, 'the stall to open'); // the seat: Earth on the scale
  yield* go(c, 18); // Earth's gem, past the seat
  yield* go(c, 23); c.flag('airAt22b');                            // onto the rock: Earth jumps out
  yield* waitFlag(c, 'earthOut');
  yield* go(c, 17);                                                // under the west grating
  yield* waitFlag(c, 'waterOnAir2');
  yield* airCarry(c, 20, () => on(c, 'pad'), 'the pad again');     // second throw: Fire home
  yield* waitFlag(c, 'fireHome');
  yield* go(c, 17); c.flag('airAt18b');
  yield* waitFlag(c, 'waterOut2');
  yield* jump(c, 0); // up through the grating
  yield* intoCellar(c, 26);
};

// ---------------------------------------------------------------- Water: signalman and ladder
export function* waterIntoBox(c) {
  yield* dropOntoAir(c, 17);
}
/** Nudge (one tick at a time) until centred on tile x, standing on whatever is underfoot. */
export function* centreOn(c, x, max = 120) {
  const goal = x * TILE + TILE / 2;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) <= 1.5 && Math.abs(c.me.vx) < 0.5) return;
    yield t % 3 === 0 ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0;
  }
  throw new Error(`${c.me.element} could not centre on ${x} (at ${c.tx.toFixed(2)})`);
}
export function* outOfBox(c) {
  yield* centreOn(c, Math.floor(c.tx)); // under the grating
  yield* jump(c, 0); // off Air's head, up through the grating
  yield* until(c, () => c.bottom === FLOOR && c.me.grounded === 1, 0, 90, 'onto the walkway');
}
export function* waterCarriesFire(c) {
  yield* go(c, 9); // the east bank of the pond, beside Fire
  c.flag('waterAtBank');
  yield* waitFlag(c, 'fireOnWater');
  yield* go(c, 2); // across the pond, under the torch and on to the far bank (both gems)
  yield* waitFor(c, () => torchLit(c), 'the torch');
  yield* go(c, 9); // back to the bank
  c.flag('waterBack');
  yield* waitFlag(c, 'fireOff');
}
const water = function* (c) {
  yield* waterIntoBox(c);
  c.flag('waterOnAir');
  yield* waitFlag(c, 'airAt18');
  yield* outOfBox(c);
  c.flag('waterOut1');
  yield* waterCarriesFire(c);
  yield* go(c, 16); // swims home through the thawed west crossing
  yield* waitFlag(c, 'earthHome');
  yield* waterIntoBox(c);
  c.flag('waterOnAir2');
  yield* waitFlag(c, 'airAt18b');
  yield* outOfBox(c);
  c.flag('waterOut2');
  yield* intoCellar(c, 27);
};

// ---------------------------------------------------------------- Fire: the torch
export function* fireWest(c) {
  yield* waitFor(c, () => on(c, 'west_ice'), 'the west crossing to freeze');
  yield* go(c, 8);
  c.flag('fireWest');
}
export function* fireLights(c) {
  yield* waitFlag(c, 'waterAtBank');
  yield* climbAboard(c, 'water');
  c.flag('fireOnWater');
  yield* rideAlong(c, 'water', () => c.has('waterBack'));
  yield* go(c, 8); // walk off her head onto the bank
  c.flag('fireOff');
}
export function* fireHome(c) {
  yield* waitFor(c, () => on(c, 'west_ice'), 'the west crossing to freeze again');
  yield* go(c, 16);
  c.flag('fireHome');
}
const fire = function* (c) {
  yield* fireWest(c);
  yield* fireLights(c);
  yield* fireHome(c);
  yield* intoCellar(c, 28);
};

// ---------------------------------------------------------------- Earth: the scale and the stone
export function* earthScale(c) {
  yield* waitFor(c, () => torchLit(c) && c.has('airAt18') && c.has('waterOut1'), 'the torch, and the box free');
  yield* dropOntoAir(c, 23);
  c.flag('earthOnAir');
  yield* waitFlag(c, 'airAt22b');
  yield* outOfBox(c);
  c.flag('earthOut');
}
export function* earthStone(c) {
  yield* waitFor(c, () => on(c, 'east_ice'), 'the east crossing to freeze');
  yield* go(c, 35);
  yield* until(c, () => c.ent('stone').s.x >= 38 * TILE, IN_RIGHT, 600, 'the stone onto the plate');
  yield* waitFor(c, () => on(c, 'east_ice'), 'the east crossing');
  yield* intoCellar(c, 29);
  c.flag('earthHome');
}
const earth = function* (c) {
  yield* earthScale(c);
  yield* earthStone(c);
};

// ---------------------------------------------------------------- shortcuts that must fail
const idle = function* (c) { yield* wait(c, 6000); };
/** Air and Water throw the points once and stay on the pad for good. */
const airHolds = function* (c) {
  yield* airIntoBox(c);
  yield* waitFlag(c, 'waterOnAir');
  yield* airCarry(c, 20, () => on(c, 'pad'), 'the pad');
  yield* wait(c, 6000);
};
const waterHolds = function* (c) {
  yield* waterIntoBox(c);
  c.flag('waterOnAir');
  yield* wait(c, 6000);
};
/** Fire, across the west crossing, goes for the torch from the bank with a running leap. */
const fireLeapsForTheTorch = function* (c) {
  yield* fireWest(c);
  yield* go(c, 9);
  yield* runJump(c, 9, 8, 5);
  yield* wait(c, 600);
};
/** Water tries to work the pad from the rock beside the mist, hopping at it and steering back. */
const waterHopsAtThePad = function* (c) {
  yield* go(c, 17);
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'Water to land in the box');
  for (let out = 4; out <= 40; out += 4) {
    for (let t = 0; t < 40; t++) yield (t < 16 ? IN_JUMP : 0) | (t < out ? IN_RIGHT : IN_LEFT);
    yield* until(c, () => c.me.grounded === 1, IN_LEFT, 120, 'landing');
    yield* go(c, 17);
  }
  yield* wait(c, 6000);
};
const fireWaitsToCross = function* (c) {
  yield* fireWest(c);
  yield* wait(c, 6000);
};
/** After the torch, nobody goes back into the box: Fire walks home over the crossing. */
const waterStaysOut = function* (c) {
  yield* waterIntoBox(c);
  c.flag('waterOnAir');
  yield* waitFlag(c, 'airAt18');
  yield* outOfBox(c);
  c.flag('waterOut1');
  yield* waterCarriesFire(c);
  yield* go(c, 16);
  yield* wait(c, 6000);
};
const fireWalksHome = function* (c) {
  yield* fireWest(c);
  yield* fireLights(c);
  yield* go(c, 16);
  yield* intoCellar(c, 28);
};
const airOnce = function* (c) {
  yield* airIntoBox(c);
  yield* waitFlag(c, 'waterOnAir');
  yield* airCarry(c, 20, () => on(c, 'pad'), 'the pad');
  yield* waitFlag(c, 'fireWest');
  yield* go(c, 17); c.flag('airAt18');
  yield* wait(c, 6000);
};
/** No throw at all: Fire rides Water's head into the west crossing. */
const waterFerries = function* (c) {
  yield* go(c, 17);
  c.flag('ferry');
  yield* waitFlag(c, 'fireOnWater');
  yield* go(c, 8);
  yield* wait(c, 600);
};
const fireRidesWater = function* (c) {
  yield* waitFlag(c, 'ferry');
  yield* climbAboard(c, 'water');
  c.flag('fireOnWater');
  yield* rideAlong(c, 'water', () => false, 900);
};
/** Earth goes straight for the hatch's plate past the stone. */
const earthToThePlate = function* (c) {
  yield* waitFor(c, () => on(c, 'east_ice'), 'the east crossing');
  yield* go(c, 38);
};
/** Earth works the scale first, before the torch, then pushes. */
const airScaleFirst = function* (c) {
  yield* airIntoBox(c);
  yield* waitFlag(c, 'waterOnAir');
  yield* airCarry(c, 20, () => on(c, 'pad'), 'the pad');
  yield* waitFlag(c, 'fireWest');
  yield* go(c, 17); c.flag('airAt18');
  yield* go(c, 23); c.flag('airAt22');                             // under the east grating
  yield* waitFlag(c, 'earthOnAir');
  yield* go(c, 20);                                                // the scale, before the torch
  yield* waitFor(c, () => on(c, 'scale'), 'the scale');
  yield* wait(c, 30);
  yield* go(c, 23); c.flag('airAt22b');                            // onto the rock: Earth jumps out
  yield* waitFlag(c, 'earthOut');
  yield* go(c, 17);
  yield* waitFlag(c, 'waterOnAir2');
  yield* airCarry(c, 20, () => on(c, 'pad'), 'the pad again');
  yield* waitFlag(c, 'fireHome');
  yield* go(c, 17); c.flag('airAt18b');
  yield* waitFlag(c, 'waterOut2');
  yield* jump(c, 0);
  yield* intoCellar(c, 26);
};
const waterAfterTheScale = function* (c) {
  yield* waterIntoBox(c);
  c.flag('waterOnAir');
  yield* waitFlag(c, 'airAt18');
  yield* outOfBox(c);
  c.flag('waterOut1');
  yield* waitFlag(c, 'earthOut'); // the scale has been pressed and let go before she sets off
  if (torchLit(c)) throw new Error('the torch is lit already: this shortcut tests the scale first');
  yield* waterCarriesFire(c);
  yield* go(c, 16);
  yield* waitFlag(c, 'earthHome');
  yield* waterIntoBox(c);
  c.flag('waterOnAir2');
  yield* waitFlag(c, 'airAt18b');
  yield* outOfBox(c);
  c.flag('waterOut2');
  yield* intoCellar(c, 27);
};
const earthScaleFirst = function* (c) {
  yield* waitFor(c, () => c.has('airAt18') && c.has('waterOut1'), 'the box free');
  yield* dropOntoAir(c, 23);
  c.flag('earthOnAir');
  yield* waitFlag(c, 'airAt22b');
  yield* outOfBox(c);
  c.flag('earthOut');
  yield* earthStone(c);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Fire leaps for the torch from the bank, with no ladder', scripts: { air: airHolds, water: waterHolds, fire: fireLeapsForTheTorch, earth: idle } },
        { name: 'Water works the pad by hopping at it from the rock, without Air', scripts: { air: idle, water: waterHopsAtThePad, fire: fireWaitsToCross, earth: idle } },
        { name: 'Nobody goes back into the box: Fire walks home after the torch', scripts: { air: airOnce, water: waterStaysOut, fire: fireWalksHome, earth: idle } },
        { name: 'Fire rides Water through the west crossing, with no throw at all', scripts: { air: idle, water: waterFerries, fire: fireRidesWater, earth: idle } },
        { name: 'Earth goes straight for the hatch plate past the stone', scripts: { air: idle, water: idle, fire: idle, earth: earthToThePlate } },
        { name: 'Earth works the scale before the torch is lit', scripts: { air: airScaleFirst, water: waterAfterTheScale, fire, earth: earthScaleFirst } },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      air: 'Keeps the signal box: only Air stands in the mist under the pad, and Water presses it from her head.',
      water: 'The signalman and the only ladder: throws the points from Air, then leaves the box to carry Fire to his torch, and goes back to bring him home.',
      fire: 'Crosses while the points are thrown, lights the torch from Water\'s head in the pond, and waits for the second throw.',
      earth: 'Crosses the other way while the box is empty and pushes the stone onto the plate under the exit hatch.',
    },
  },
};
