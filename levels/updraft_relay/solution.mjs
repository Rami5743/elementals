// Updraft Relay: solution scripts. See NOTES.md for the plan.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, leap, until, wait, drop, waitFlag, runJump } from '../../kit.mjs';

const onHead = (c, el) => {
  const o = c.player(el);
  return Math.abs((o.y + 0) - (c.me.y + (c.me.element === 'air' ? 28 : 30))) < 3 && Math.abs(o.x - c.me.x) < 26;
};
const row = (c) => c.bottom / TILE;
const centre = (p) => (p.x + ({ fire: 22, water: 22, earth: 26, air: 20 })[p.element] / 2) / TILE;

// Rider: stand on the carrier's head, keeping centred on it, until pred().
function* ride(c, el, pred, what) {
  yield* until(c, pred, 0, 3000, what);
}

// Carrier: walk to the foot of a shaft, ride the wind up until above `topRow`, then steer out
// towards `outX` and land.
function* rideShaft(c, footX, topRow, outX, what) {
  const dir = footX < c.tx ? IN_LEFT : IN_RIGHT;
  yield* until(c, () => Math.abs(c.tx - footX) < 0.15, dir, 900, `${what}: reach the foot`);
  yield* until(c, () => row(c) < topRow, 0, 900, `${what}: rise`);
  const out = outX > c.tx ? IN_RIGHT : IN_LEFT;
  yield* until(c, () => (out === IN_RIGHT ? c.tx >= outX : c.tx <= outX), out, 300, `${what}: steer out`);
  yield* until(c, () => c.me.grounded === 1, 0, 300, `${what}: land`);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // 1. carry Earth up the lava gale (Water holds the hall plate)
  yield* go(c, 10);
  c.flag('fireReady1');
  yield* waitFlag(c, 'earthOn');
  yield* waitFlag(c, 'galeOn');
  yield* rideShaft(c, 3, 10, 5.6, 'fire+earth up the lava');
  c.flag('fireAtM1');
  yield* waitFlag(c, 'earthOff');
  // 2. back down the chute and fetch Air the same way
  yield* go(c, 13);
  yield* drop(c);
  yield* go(c, 10);
  c.flag('fireReady2');
  yield* waitFlag(c, 'airOn');
  yield* rideShaft(c, 3, 10, 5.6, 'fire+air up the lava');
  c.flag('fireAtM2');
  yield* waitFlag(c, 'airOff');
  // 3. hold the loft plate while Air carries Earth up the mist
  yield* go(c, 7);
  c.flag('loftHeld');
  yield* waitFlag(c, 'mistDone');
  // 4. back down: the only way up from here is gone, so take the express from the hall
  yield* go(c, 13);
  yield* drop(c);
  yield* go(c, 30);
  c.flag('fireReady3');
  yield* waitFlag(c, 'airReady3');
  yield* leap(c, 31);
  c.flag('fireOnAir');
  yield* waitFlag(c, 'expressFireDone');
  yield* go(c, 30);
  c.flag('fireHome');
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'fireReady1');
  yield* go(c, 16);
  c.flag('galeOn');
  yield* waitFlag(c, 'fireAtM2');
  yield* go(c, 24);
  yield* waitFlag(c, 'fireOnAir');
  yield* until(c, () => c.player('air').y < 15 * TILE, 0, 1500, 'Air and Fire to leave the hall');
  yield* go(c, 32);
  c.flag('waterReady');
  yield* waitFlag(c, 'airReady4');
  yield* leap(c, 31);
  c.flag('waterOnAir');
  yield* waitFlag(c, 'expressWaterDone');
  yield* go(c, 31);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'fireReady1');
  yield* go(c, 11);
  yield* leap(c, 10);
  c.flag('earthOn');
  yield* waitFlag(c, 'fireAtM1');
  yield* go(c, 9);
  c.flag('earthOff');
  yield* waitFlag(c, 'airAtM');
  yield* leap(c, 11);
  c.flag('earthOnAir');
  yield* waitFlag(c, 'mistDone');
  yield* go(c, 24);
  c.flag('earthAtTop');
  yield* waitFlag(c, 'expressWaterDone');
  yield* go(c, 25);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // ride Fire up the lava gale
  yield* waitFlag(c, 'fireReady2');
  yield* go(c, 11);
  yield* leap(c, 10);
  c.flag('airOn');
  // in the gale Air lifts off Fire's head and rises beside it: get out first
  yield* until(c, () => row(c) < 10, 0, 1500, 'Air to rise up the lava gale');
  yield* until(c, () => c.tx >= 6.5, IN_RIGHT, 300, 'Air to steer out of the lava shaft');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'Air to land in the loft');
  yield* waitFlag(c, 'fireAtM2');
  yield* go(c, 11);
  c.flag('airOff');
  yield* waitFlag(c, 'loftHeld');
  c.flag('airAtM');
  yield* waitFlag(c, 'earthOnAir');
  // carry Earth up the mist thermal (Fire holds the loft plate)
  yield* rideShaft(c, 19, 4, 21.5, 'air+earth up the mist');
  c.flag('mistDone');
  yield* waitFlag(c, 'earthAtTop');
  // down the chute, fetch Fire on the express (Earth holds the top plate)
  yield* go(c, 28);
  yield* drop(c);
  yield* go(c, 31);
  yield* waitFlag(c, 'fireReady3');
  c.flag('airReady3');
  yield* waitFlag(c, 'fireOnAir');
  yield* rideShaft(c, 37, 4, 34.4, 'air+fire up the express');
  c.flag('expressFireDone');
  yield* waitFlag(c, 'fireHome');
  // and once more for Water
  yield* go(c, 28);
  yield* drop(c);
  yield* go(c, 31);
  yield* waitFlag(c, 'waterReady');
  c.flag('airReady4');
  yield* waitFlag(c, 'waterOnAir');
  yield* rideShaft(c, 37, 4, 34.4, 'air+water up the express');
  c.flag('expressWaterDone');
  yield* wait(c, 30);
  yield* go(c, 32);
};

// ---- shortcuts that must fail ----
const idle = function* (c) { yield* wait(c, 10); };
const holdHallPlate = function* (c) { yield* go(c, 16); yield* wait(c, 5000); };

// 1. Air skips Fire: a running jump and a long glide over the lava moat into the gale.
const airGlidesOverLava = function* (c) {
  yield* waitFlag(c, 'plateHeld');
  for (let attempt = 0; attempt < 3; attempt++) {
    yield* go(c, 12);
    yield* until(c, () => c.tx <= 9.2, IN_LEFT, 300, 'run-up');
    for (let k = 0; k < 160 && c.me.grounded !== 1 || k < 4; k++) yield IN_LEFT | IN_JUMP;
    yield* until(c, () => c.me.grounded === 1, IN_LEFT, 300, 'land');
  }
};
const waterHoldsForAir = function* (c) { yield* go(c, 16); c.flag('plateHeld'); yield* wait(c, 5000); };

// 2. Water skips Air: ferried to the loft by Fire, it jumps the mist moat into the thermal.
const fireFerriesWater = function* (c) {
  yield* go(c, 10);
  c.flag('fireReady');
  yield* waitFlag(c, 'waterOn');
  yield* waitFlag(c, 'plateHeld');
  yield* rideShaft(c, 3, 10, 5.6, 'fire+water up the lava');
  c.flag('fireUp');
  yield* waitFlag(c, 'waterOff');
  yield* go(c, 7);           // hold the loft plate: the mist thermal is on
  c.flag('loftHeld');
  yield* wait(c, 4000);
};
const waterJumpsMist = function* (c) {
  yield* waitFlag(c, 'fireReady');
  yield* go(c, 11);
  yield* leap(c, 10);
  c.flag('waterOn');
  yield* until(c, () => row(c) < 10, 0, 1500, 'Water to rise up the lava gale');
  yield* until(c, () => c.tx >= 6.5, IN_RIGHT, 300, 'Water to steer out');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'Water to land');
  yield* waitFlag(c, 'fireUp');
  yield* go(c, 10);
  c.flag('waterOff');
  yield* waitFlag(c, 'loftHeld');
  yield* runJump(c, 8, 13, 19);
  yield* until(c, () => c.bottom < 5 * TILE, IN_RIGHT, 600, 'Water to reach the top');
};
const airHoldsHallPlate = function* (c) {
  yield* waitFlag(c, 'fireReady');
  yield* go(c, 16);
  c.flag('plateHeld');
  yield* wait(c, 5000);
};

// 3. The express before the top plate: Air carries Earth straight up from the hall.
const airCarriesEarthEarly = function* (c) {
  yield* go(c, 31);
  c.flag('airReady');
  yield* waitFlag(c, 'earthOnAir');
  yield* until(c, () => c.tx >= 36.8, IN_RIGHT, 300, 'Air to reach the express');
  yield* until(c, () => c.bottom < 10 * TILE, 0, 900, 'Air and Earth to rise up the express');
};
const earthMountsEarly = function* (c) {
  yield* go(c, 30);
  yield* waitFlag(c, 'airReady');
  yield* leap(c, 31);
  c.flag('earthOnAir');
  yield* wait(c, 3000);
};

// 4. No loft plate at all: Air stands in the mist with Fire on its head and springs it up the
//    shaft (Fire jumps off Air's head while Air jumps; the best timing measured). It falls short
//    of the lip at the top by more than half a tile.
const fireBoostedUpMist = function* (c) {
  yield* go(c, 10);
  c.flag('fireReady');
  yield* waitFlag(c, 'airOn');
  yield* waitFlag(c, 'plateHeld');
  yield* rideShaft(c, 3, 10, 5.6, 'fire+air up the lava');
  yield* waitFlag(c, 'airWaits');
  yield* go(c, 10);
  yield* leap(c, 11);
  c.flag('fireOnAir');
  yield* waitFlag(c, 'airJumped');
  yield* wait(c, 20);
  for (let k = 0; k < 30; k++) yield IN_JUMP | IN_RIGHT;
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 300, 'Fire to land');
  yield* until(c, () => c.bottom <= 5 * TILE && c.tx > 20.5, IN_RIGHT, 300, 'Fire to reach the top');
};
const airSpringsFire = function* (c) {
  yield* waitFlag(c, 'fireReady');
  yield* go(c, 11);
  yield* leap(c, 10);
  c.flag('airOn');
  yield* until(c, () => row(c) < 10, 0, 1500, 'Air to rise up the lava gale');
  yield* until(c, () => c.tx >= 6.5, IN_RIGHT, 300, 'Air to steer out');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'Air to land');
  yield* go(c, 11);
  c.flag('airWaits');
  yield* waitFlag(c, 'fireOnAir');
  yield* until(c, () => Math.abs(c.tx - 19) < 0.15, IN_RIGHT, 600, 'Air to reach the foot of the mist shaft');
  yield* wait(c, 20);
  c.flag('airJumped');
  for (let k = 0; k < 20; k++) yield IN_JUMP;
  yield* wait(c, 200);
};
const waterHoldsHall = function* (c) { yield* waitFlag(c, 'fireReady'); yield* go(c, 16); c.flag('plateHeld'); yield* wait(c, 5000); };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Air glides over the lava moat into the gale by itself', scripts: { fire: idle, water: waterHoldsForAir, earth: idle, air: airGlidesOverLava } },
        { name: 'Water jumps the mist moat into the thermal', scripts: { fire: fireFerriesWater, water: waterJumpsMist, earth: idle, air: airHoldsHallPlate } },
        { name: 'Air springs Fire up the mist shaft with the thermal off', scripts: { fire: fireBoostedUpMist, water: waterHoldsHall, earth: idle, air: airSpringsFire } },
        { name: 'Air carries Earth up the express before anyone holds the top plate', scripts: { fire: idle, water: idle, earth: earthMountsEarly, air: airCarriesEarthEarly } },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'The only one who can stand in the lava: carries Earth, then Air, up the gale; holds the loft plate; rides the express last but one.',
      water: 'Holds the hall plate that drives the lava gale while Fire ferries, then rides the express last.',
      earth: 'Lifted twice by others, then holds the heavy plate at the top that switches on the express for everyone else.',
      air: 'The only one who can stand in the mist: carries Earth to the top, then shuttles Fire and Water up the express.',
    },
  },
};
