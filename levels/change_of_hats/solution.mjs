// Change of Hats: Fire + Air. The crate rides the updraft up only on Air's head, and down the
// downwell only on Fire's.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, climbOnto, drop, go, jump, until, wait } from '../../kit.mjs';

export const crate = (c) => c.ent('crate').s;
export const crateTx = (c) => (crate(c).x + 14) / TILE;
export const crateTy = (c) => crate(c).y / TILE;
export const feet = (c) => c.bottom / TILE;
export const onStand = (c) => Math.abs(crateTx(c) - 23.5) < 0.3 && crateTy(c) > 13.5 && crateTy(c) < 14.5;
export const onShelf = (c) => Math.abs(crateTx(c) - 12.5) < 0.8 && crateTy(c) > 8.5 && crateTy(c) < 9.5;
export const stilled = (c) => c.ent('downwell').s.on === 0;

// Ride the updraft from the lava pocket and step off onto the balcony, then down into the hall.
export function* underTheCrate(c) {
  for (let t = 0; Math.abs(c.tx - crateTx(c)) >= 0.15; t++) {
    if (t > 400) throw new Error(`${c.me.element} could not get under the crate (at ${c.tx.toFixed(2)})`);
    yield c.tx > crateTx(c) ? IN_LEFT : IN_RIGHT;
  }
}
export function* rideUp(c) {
  yield* until(c, () => c.tx >= 25.2, IN_RIGHT, 300, 'the updraft');
  yield* until(c, () => feet(c) < 3.2, 0, 400, 'the top of the updraft');
  yield* until(c, () => c.tx <= 23.4 && c.me.grounded === 1, IN_LEFT, 200, 'the balcony');
}
export function* offBalcony(c, x, glide = false) {
  yield* until(c, () => c.tx <= 21.3, IN_LEFT, 200, 'the balcony edge');
  if (glide) yield* wait(c, 1, IN_LEFT | IN_JUMP); // off the edge already: a fresh Jump press in the air is the glide
  if (glide) yield* until(c, () => c.tx <= 14.3, IN_LEFT | IN_JUMP, 300, 'the glide past the gem');
  yield* until(c, () => c.me.grounded === 1 && feet(c) > 11.5, glide ? 0 : IN_LEFT, 400, 'the hall floor');
  yield* go(c, x);
}

// ---- Fire --------------------------------------------------------------------------------------
export function* fireSendsTheCrateDown(c) {
  // 1. Up alone: across the lava, through the passage, into the updraft.
  yield* go(c, 22);
  yield* rideUp(c);
  yield* offBalcony(c, 16.5);
  // 2. Push the crate east through the crawl and down the chute onto the stand.
  yield* until(c, () => crateTy(c) > 11.4 || c.tx >= 22.9, IN_RIGHT, 600, 'the crate to the chute');
  yield* until(c, () => onStand(c), 0, 200, 'the crate on the stand');
  // 3. Back down to the lower hall through the trapdoor in the crawl.
  yield* until(c, () => c.tx <= 21.55, IN_LEFT, 100, 'the trapdoor');
  yield* until(c, () => feet(c) > 17.5 && c.me.grounded === 1, IN_DOWN, 200, 'the lower hall');
  c.flag('fireDown');
}
export function* fireIsTheLadder(c, tag = '') {
  // 4. Be Air's ladder: stand at the bank, carry her into the lava under the stand.
  yield* go(c, 21);
  yield* until(c, () => c.has('airOn' + tag), 0, 1200, 'Air on my head');
  yield* until(c, () => c.tx >= 23.45, IN_RIGHT, 200, 'under the stand');
  yield* until(c, () => c.has('airHatted' + tag), 0, 600, 'Air to take the crate');
}
export function* fireWearsItDown(c) {
  // 5. Up after her.
  yield* wait(c, 30);
  yield* rideUp(c);
  yield* until(c, () => onShelf(c), 0, 1500, 'the crate on the shelf');
  yield* until(c, () => c.player('air').x / TILE > 14.5 && c.player('air').grounded === 1, 0, 600, 'Air out of the way');
  yield* offBalcony(c, 15);
  yield* jump(c, 0); // the gem over the hall floor
  yield* underTheCrate(c);
  yield* wait(c, 3);
  // 6. Take the crate off the shelf: jump up through it.
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1 && feet(c) < 10.1, 0, 100, 'landing on the shelf');
  // 7. West along the walkway and off its end into the downwell: the hat keeps the wind off.
  yield* until(c, () => c.tx < 7.6, IN_LEFT, 200, 'over the downwell');
  yield* until(c, () => feet(c) > 17.5 && c.me.grounded === 1, 0, 300, 'the bottom of the downwell');
  // 8. Into the crawl: the roof takes the hat off onto the plate.
  yield* until(c, () => stilled(c) && c.tx < 6, IN_LEFT, 200, 'the hat off');
  yield* go(c, 2);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* fireSendsTheCrateDown(c);
  yield* fireIsTheLadder(c);
  yield* fireWearsItDown(c);
};

// ---- Air ---------------------------------------------------------------------------------------
export function* airTakesTheCrateOffTheStand(c, tag = '') {
  yield* go(c, 16);
  yield* until(c, () => c.has('fireDown' + tag), 0, 3000, 'Fire back down');
  yield* until(c, () => c.player('fire').grounded === 1 && Math.abs(c.player('fire').x / TILE - 21.0) < 0.45, 0, 600, 'Fire at the bank');
  yield* climbOnto(c, 'fire');
  c.flag('airOn' + tag);
  yield* until(c, () => c.player('fire').x / TILE >= 23.1, 0, 300, 'under the stand');
  // Jump off Fire's head up through the stand: the crate lands on my head and I land on the stand.
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1 && feet(c) < 15.2, 0, 100, 'the stand');
  c.flag('airHatted' + tag);
}
export function* airFliesItUpAndFollows(c) {
  yield* rideUp(c);
  yield* offBalcony(c, 14, true);
  // Up through the shelf, and drop back through it: the crate stays on the shelf.
  yield* go(c, 12, { tol: 0.05 });
  yield* jump(c, 0);
  yield* until(c, () => feet(c) < 10.2 && c.me.grounded === 1, 0, 60, 'the shelf');
  yield* until(c, () => Math.abs(feet(c) - 10) < 0.02 && c.me.grounded === 1, 0, 60, 'standing on the shelf');
  yield* drop(c);
  yield* go(c, 18);
  // Wait for Fire to still the downwell from below, then follow him down.
  yield* until(c, () => stilled(c), 0, 3000, 'the downwell stilled');
  yield* go(c, 13);
  yield* jump(c, -1, { steerUntil: 10.5 });
  yield* until(c, () => c.tx < 7.6, IN_LEFT, 200, 'over the downwell');
  yield* until(c, () => feet(c) > 16.5 && c.me.grounded === 1, 0, 300, 'the crate at the bottom');
  yield* jump(c, -1, { steerUntil: 5.5 });
  yield* go(c, 5);
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* airTakesTheCrateOffTheStand(c);
  yield* airFliesItUpAndFollows(c);
};

// ---- Shortcuts that must fail ------------------------------------------------------------------
const hatted = (c) => Math.abs(crateTx(c) - c.tx) < 0.6 && crate(c).y + 28 <= c.me.y + 2 && crate(c).y + 28 >= c.me.y - 4;
const bothHome = function* (c, x) { yield* go(c, x); };

// 1. Air jumps from the bank under the stand herself: the low roof over the bank kills the jump.
const fireWaitsForAirAlone = function* (c) {
  yield* fireSendsTheCrateDown(c);
  yield* go(c, 15);
  yield* until(c, () => c.has('airHatted'), 0, 3000, 'Air to take the crate alone');
  yield* go(c, 22);
  yield* fireWearsItDown(c);
};
const airJumpsForTheStand = function* (c) {
  yield* go(c, 18);
  yield* until(c, () => c.has('fireDown'), 0, 3000, 'Fire back down');
  for (let i = 0; i < 3 && !hatted(c); i++) {
    yield* go(c, 18);
    yield* until(c, () => c.tx >= 22.3, IN_RIGHT, 200, 'the bank edge');
    for (let t = 0; t < 30; t++) yield IN_RIGHT | IN_JUMP;
    yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 200, 'landing');
  }
  if (!hatted(c)) yield* until(c, () => false, 0, 6000, 'a way onto the stand');
  c.flag('airHatted');
  yield* airFliesItUpAndFollows(c);
};

// 2. Push the crate west along the hall into the downwell, so it lands on the plate by itself.
const firePushesTheCrateWest = function* (c) {
  yield* go(c, 22);
  yield* rideUp(c);
  yield* offBalcony(c, 16);
  for (let t = 0; t < 20; t++) yield IN_RIGHT | IN_JUMP;          // hop over the crate
  yield* until(c, () => c.me.grounded === 1 && c.tx > 19.3, IN_RIGHT, 200, 'east of the crate');
  yield* wait(c, 400, IN_LEFT);                                   // it stops against the walkway's foot
  yield* until(c, () => stilled(c), IN_LEFT, 3000, 'the crate to fall into the downwell');
  yield* go(c, 13); yield* jump(c, -1, { steerUntil: 10.5 });
  yield* until(c, () => c.tx < 7.6, IN_LEFT, 200, 'over the downwell');
  yield* until(c, () => feet(c) > 17.5 && c.me.grounded === 1, 0, 300, 'the bottom');
  yield* go(c, 2);
};
const airWaits = function* (c) { yield* until(c, () => false, 0, 6000, 'nothing'); };

// 3. Air stands on the crate on Fire's head and rides down the downwell with him.
const fireCarriesAir = function* (c) {
  yield* fireSendsTheCrateDown(c);
  yield* fireIsTheLadder(c);
  yield* wait(c, 30);
  yield* rideUp(c);
  yield* until(c, () => onShelf(c), 0, 1500, 'the crate on the shelf');
  yield* until(c, () => c.player('air').x / TILE > 14.5 && c.player('air').grounded === 1, 0, 600, 'Air out of the way');
  yield* offBalcony(c, 15);
  yield* underTheCrate(c);
  yield* wait(c, 3);
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1 && feet(c) < 10.1, 0, 100, 'landing on the shelf');
  yield* go(c, 14);                                                // down to the floor, where Air can climb on
  c.flag('fireOnShelf');
  yield* until(c, () => c.has('airOnHat'), 0, 600, 'Air on the hat');
  yield* jump(c, -1, { steerUntil: 12.3 });                       // back onto the shelf with Air on top
  yield* until(c, () => c.tx < 7.6, IN_LEFT, 200, 'over the downwell');
  yield* until(c, () => feet(c) > 17.5 && c.me.grounded === 1, 0, 300, 'the bottom of the downwell');
  yield* until(c, () => stilled(c) && c.tx < 6, IN_LEFT, 200, 'the hat off');
  yield* go(c, 2);
};
const airRidesOnTheHat = function* (c) {
  yield* airTakesTheCrateOffTheStand(c);
  yield* rideUp(c);
  yield* offBalcony(c, 14, true);
  yield* go(c, 12, { tol: 0.05 });
  yield* jump(c, 0);
  yield* until(c, () => Math.abs(feet(c) - 10) < 0.02 && c.me.grounded === 1, 0, 120, 'standing on the shelf');
  yield* drop(c);
  yield* go(c, 18);
  yield* until(c, () => c.has('fireOnShelf') && c.player('fire').grounded === 1, 0, 3000, 'Fire on the floor in the hat');
  yield* go(c, 15);
  yield* jump(c, -1, { steerUntil: 14.5 });
  yield* until(c, () => c.me.grounded === 1, 0, 100, 'landing');
  if (feet(c) > 10.5) throw new Error('air could not get onto the hat');
  c.flag('airOnHat');
  yield* until(c, () => feet(c) > 16.5 && c.me.grounded === 1, 0, 1500, 'the bottom of the downwell');
  yield* jump(c, -1, { steerUntil: 5.5 });
  yield* go(c, 5);
};

// 4. Air keeps the crate and walks it into the downwell herself.
const fireWaitsBelow = function* (c) {
  yield* fireSendsTheCrateDown(c);
  yield* fireIsTheLadder(c);
  yield* wait(c, 30);
  yield* rideUp(c);
  yield* offBalcony(c, 18);
  yield* until(c, () => stilled(c), 0, 3000, 'the downwell stilled');
  yield* go(c, 13); yield* jump(c, -1, { steerUntil: 10.5 });
  yield* until(c, () => c.tx < 7.6, IN_LEFT, 200, 'over the downwell');
  yield* until(c, () => feet(c) > 16.5 && c.me.grounded === 1, 0, 300, 'the bottom');
  yield* jump(c, -1, { steerUntil: 5.5 });
  yield* go(c, 4);
};
const airSinksInTheHat = function* (c) {
  yield* airTakesTheCrateOffTheStand(c);
  yield* rideUp(c);
  yield* offBalcony(c, 14, true);
  yield* go(c, 12, { tol: 0.05 });
  yield* jump(c, 0);
  yield* until(c, () => Math.abs(feet(c) - 10) < 0.02 && c.me.grounded === 1, 0, 120, 'standing on the shelf');
  yield* until(c, () => c.tx < 7.6, IN_LEFT, 200, 'over the downwell');
  yield* until(c, () => feet(c) > 16.5 && c.me.grounded === 1, 0, 600, 'the bottom of the downwell');
  yield* until(c, () => stilled(c), IN_LEFT, 200, 'the hat off');
  yield* until(c, () => c.tx > 7.2, IN_RIGHT, 100, 'back out');
  yield* jump(c, -1, { steerUntil: 5.5 });
  yield* go(c, 5);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'air'],
      scripts: { fire, air },
      shortcuts: [
        { name: 'Air jumps from the bank under the stand without Fire', scripts: { fire: fireWaitsForAirAlone, air: airJumpsForTheStand } },
        { name: 'The crate is pushed west into the downwell', scripts: { fire: firePushesTheCrateWest, air: airWaits } },
        { name: 'Air rides down the downwell on the crate on Fire', scripts: { fire: fireCarriesAir, air: airRidesOnTheHat } },
        { name: 'Air wears the crate down the downwell herself', scripts: { fire: fireWaitsBelow, air: airSinksInTheHat } },
      ],
    },
  ],
  roles: {
    'fire,air': {
      fire: 'Fetches the crate down to the hat stand, is the ladder over the lava, and wears the crate down the downwell.',
      air: 'Takes the crate from the stand and flies it up, then leaves it on the shelf and follows Fire down once the wind is stilled.',
    },
  },
};
