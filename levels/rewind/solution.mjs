// Rewind: the gale over the lava blows only while its turbine spins, and the turbine hangs halfway
// up Air's breeze shaft, so Air winds it only in passing: rising while the breeze is held, or
// falling while nobody holds it. Its clock (2 s) is shorter than any climb, so every ride needs Air
// through the turbine at least twice: the breeze is let go and taken hold of again.
import { FOREVER, IN_LEFT, IN_RIGHT, TILE, climbOnto, go, jump, until, wait, waitFlag } from '../../kit.mjs';

export const on = (c, id) => c.ent(id).s.on === 1;
export const P = (c, el) => c.player(el);

/** Ride a wind up its column and steer out over the lip once near the roof. */
export function* rideOut(c, dir, landX, what) {
  yield* until(c, () => c.me.y < 4.6 * TILE, 0, 900, `${what}: the climb`);
  const bits = dir > 0 ? IN_RIGHT : IN_LEFT;
  yield* until(c, () => c.me.grounded === 1 && (dir > 0 ? c.tx >= landX : c.tx <= landX), bits, 300, `${what}: the landing`);
}

// ---- Air ---------------------------------------------------------------------------------------
export function* airToFoot(c) {
  yield* go(c, 33);                                       // through the crawl to the foot of the breeze
  yield* until(c, () => on(c, 'breeze'), 0, 900, 'the breeze (Earth on his post)');
}
/** A pumped ride: up through the turbine, back down through it when the breeze is let go, up again. */
export function* airPumped(c, what) {
  yield* until(c, () => c.me.y < 4.6 * TILE, 0, 600, `${what}: Air at the top`);
  yield* until(c, () => c.me.y > 13 * TILE || c.me.grounded === 1, 0, 600, `${what}: Air falling back`);
  yield* rideOut(c, -1, 31, what);
}
/** Air after her first ride: the gem, the second wind (falling), and the last, pumped ride. */
export function* airRest(c) {
  c.flag('airUp');
  yield* go(c, 29);
  yield* jump(c, 0);                                      // her gem, under the roof
  yield* go(c, 30);
  // Second wind: wait for Fire and Earth at the gale's foot and for the breeze to be let go.
  yield* until(c, () => c.has('pairReady') && !on(c, 'breeze'), 0, FOREVER, 'the pair at the foot');
  yield* go(c, 31);
  yield* jump(c, 1, { hold: 12, steerUntil: 33 });        // over the lip and down the shaft, past the turbine
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 300, 'Air landing at the foot');
  c.flag('airDown');
  yield* until(c, () => on(c, 'breeze'), 0, FOREVER, 'Water on her pad');
  yield* airPumped(c, 'Air, last ride');
  c.flag('airHome');
  yield* go(c, 26);
}
/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* airToFoot(c);
  yield* airPumped(c, 'Air, first wind');
  yield* airRest(c);
};

// ---- Earth -------------------------------------------------------------------------------------
export function* earthToPost(c) {
  yield* until(c, () => P(c, 'air').x > 22 * TILE, 0, 600, 'Air ahead');
  yield* go(c, 25);
  yield* jump(c, 0);                                      // his gem
  yield* go(c, 27);                                       // the heavy plate: the breeze blows
}
/** Let go once Air is at the top, so she falls back through the turbine, and take hold again. */
export function* earthPump(c) {
  yield* until(c, () => P(c, 'air').y < 4.6 * TILE, 0, 900, 'Air at the top');
  yield* go(c, 25);
  yield* until(c, () => P(c, 'air').y > 13 * TILE, 0, 300, 'Air back through the turbine');
  yield* go(c, 27);
}
export function* earthRest(c) {
  yield* waitFlag(c, 'airUp');
  yield* waitFlag(c, 'fireAtMouth');
  yield* go(c, 8);                                        // let the breeze go; walk to the lava tunnel
  yield* climbOnto(c, 'fire', 1);
  c.flag('earthAboard');
  yield* until(c, () => c.has('pairUp'), 0, FOREVER, 'the ride');
  yield* until(c, () => P(c, 'fire').x > 6 * TILE, 0, 600, 'Fire to carry me along');
  yield* jump(c, 1, { steerUntil: 14 });
  yield* go(c, 14);
}
/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* earthToPost(c);
  yield* earthPump(c);
  yield* earthRest(c);
};

// ---- Fire --------------------------------------------------------------------------------------
export function* fireToFoot(c) {
  yield* go(c, 1);                                        // wade the lava to the gale's foot
  yield* until(c, () => on(c, 'gale'), 0, FOREVER, 'the gale');
}
/** Fire after his first ride: the torch, the gem, back down the gale, and up again with Earth. */
export function* fireRest(c) {
  yield* go(c, 12);                                       // light the torch on the way: Water's pocket opens
  yield* jump(c, 0);                                      // his gem
  yield* until(c, () => !on(c, 'gale'), 0, FOREVER, 'the gale to drop');
  yield* go(c, 4);
  yield* jump(c, -1, { hold: 12, steerUntil: 2 });        // over the lip, down the shaft into the lava
  yield* until(c, () => c.me.grounded === 1, IN_LEFT, 300, 'Fire landing in the lava');
  yield* go(c, 6);                                        // out to the tunnel mouth
  c.flag('fireAtMouth');
  yield* waitFlag(c, 'earthAboard');
  yield* go(c, 1);                                        // carry Earth to the foot
  c.flag('pairReady');
  yield* until(c, () => on(c, 'gale'), 0, FOREVER, 'the second wind');
  yield* rideOut(c, 1, 7, 'Fire and Earth');
  c.flag('pairUp');
  yield* until(c, () => P(c, 'earth').x > 9 * TILE, 0, 600, 'Earth off');
  yield* go(c, 7);
}
/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* fireToFoot(c);
  yield* rideOut(c, 1, 4.4, 'Fire, first wind');
  yield* fireRest(c);
};

// ---- Water -------------------------------------------------------------------------------------
export function* waterToPocket(c) {
  yield* until(c, () => c.ent('pocket').s.open >= 30, 0, FOREVER, 'the pocket door');
  yield* until(c, () => !c.has('airUp') || P(c, 'air').y < 10 * TILE, 0, FOREVER, 'Air clear');
  yield* go(c, 37);
  yield* jump(c, 0);                                      // her gem, over the pad
}
/** Hold the breeze for Air's last ride, pumping once: let go at the top, take hold again. */
export function* waterPump(c) {
  yield* go(c, 37);                                       // on the pad: the breeze lifts Air back through
  yield* until(c, () => P(c, 'air').y < 4.6 * TILE, 0, 600, 'Air at the top');
  yield* go(c, 38);
  yield* until(c, () => P(c, 'air').y > 13 * TILE, 0, 300, 'Air back through the turbine');
  yield* go(c, 37);
  yield* waitFlag(c, 'airHome');
  yield* go(c, 38);
}
/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waterToPocket(c);
  yield* go(c, 38);                                       // wait OFF the pad
  yield* until(c, () => c.has('pairReady') && P(c, 'air').y > 13 * TILE, 0, FOREVER, 'Air through the turbine, falling');
  yield* waterPump(c);
};

// ---- Shortcuts that must fail ---------------------------------------------------------------

/** Ride whatever wind blows, as long as it blows; give up only when told. */
function* rideIfBlowing(c, dir, landX, what, max = 5000) {
  yield* until(c, () => on(c, 'gale'), 0, max, `${what}: a gale`);
  yield* until(c, () => c.me.y < 5 * TILE, 0, 600, `${what}: the top before the gale gives out`);
  const bits = dir > 0 ? IN_RIGHT : IN_LEFT;
  yield* until(c, () => c.me.grounded === 1 && c.tx >= landX, bits, 300, `${what}: the landing`);
  if (c.me.y > 7 * TILE) throw new Error(`${what}: the gale gave out and dropped them back into the lava`);
}

// 1. One pass is enough: Earth never lets go, so Air goes through the turbine once.
const airOnce = function* (c) {
  yield* go(c, 33);
  yield* until(c, () => on(c, 'breeze'), 0, 900, 'the breeze');
  yield* rideOut(c, -1, 31, 'Air');
};
const earthHoldsOn = function* (c) {
  yield* until(c, () => P(c, 'air').x > 22 * TILE, 0, 600, 'Air ahead');
  yield* go(c, 27);
};
const fireRidesOnce = function* (c) {
  yield* go(c, 1);
  yield* rideIfBlowing(c, 1, 4.4, 'Fire on one pass', 900);
  yield* go(c, 10);
};

// 2. Earth catches the first wind: he leaves the post the moment Air has wound the clock,
//    and Fire waits at the tunnel mouth to carry him straight in.
const airUpOrDown = function* (c) {
  yield* go(c, 33);
  yield* until(c, () => on(c, 'breeze'), 0, 900, 'the breeze');
  yield* wait(c, 5000);
};
const earthDashes = function* (c) {
  yield* until(c, () => P(c, 'air').x > 22 * TILE, 0, 600, 'Air ahead');
  yield* go(c, 27);
  yield* until(c, () => P(c, 'air').y < 12 * TILE, 0, 900, 'Air through the turbine');
  yield* go(c, 8);
  yield* climbOnto(c, 'fire', 1);
  c.flag('aboard');
  yield* wait(c, 5000);
};
const fireWaitsAtMouth = function* (c) {
  yield* go(c, 6);
  yield* waitFlag(c, 'aboard');
  yield* go(c, 1);
  yield* rideIfBlowing(c, 1, 4.4, 'Fire and Earth on the first wind', 600);
};

// 3. Air winds the gale by falling through the turbine and then rides Fire up the gale herself,
//    so nobody has to hold the breeze for her at the end (Water stays in her door).
const airNeverAsksWater = function* (c) {
  yield* go(c, 33);
  yield* until(c, () => on(c, 'breeze'), 0, 900, 'the breeze');
  yield* until(c, () => c.me.y < 4.6 * TILE, 0, 600, 'Air at the top');
  yield* until(c, () => c.me.y > 13 * TILE || c.me.grounded === 1, 0, 600, 'Air falling back');
  yield* rideOut(c, -1, 31, 'Air');
  c.flag('airUp');
  yield* until(c, () => c.has('pairReady') && !on(c, 'breeze'), 0, FOREVER, 'the pair');
  yield* go(c, 31);
  yield* jump(c, 1, { hold: 12, steerUntil: 33 });
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 300, 'Air landing at the foot');
  yield* go(c, 9);                                        // run for the lava tunnel and Fire's head
  yield* until(c, () => P(c, 'fire').x > 5.5 * TILE && P(c, 'fire').x < 7 * TILE && P(c, 'fire').y > 17 * TILE, 0, 3000, 'Fire back down');
  yield* climbOnto(c, 'fire', 1);
  c.flag('airAboard');
  yield* wait(c, 3000);
};
const fireComesBackForAir = function* (c) {
  yield* go(c, 1);
  yield* until(c, () => on(c, 'gale'), 0, FOREVER, 'the gale');
  yield* rideOut(c, 1, 4.4, 'Fire');
  yield* go(c, 10);
  yield* until(c, () => !on(c, 'gale'), 0, FOREVER, 'the gale to drop');
  yield* go(c, 4);
  yield* jump(c, -1, { hold: 12, steerUntil: 2 });
  yield* until(c, () => c.me.grounded === 1, IN_LEFT, 300, 'Fire in the lava');
  yield* go(c, 6);
  c.flag('fireAtMouth');
  yield* waitFlag(c, 'earthAboard');
  yield* go(c, 1);
  c.flag('pairReady');
  yield* until(c, () => on(c, 'gale'), 0, FOREVER, 'the second wind');
  yield* rideOut(c, 1, 7, 'Fire and Earth');
  c.flag('pairUp');
  yield* until(c, () => P(c, 'earth').x > 9 * TILE, 0, 600, 'Earth off');
  yield* until(c, () => !on(c, 'gale'), 0, FOREVER, 'the gale to drop');
  yield* go(c, 4);
  yield* jump(c, -1, { hold: 12, steerUntil: 2 });        // a third trip down, for Air
  yield* until(c, () => c.me.grounded === 1, IN_LEFT, 300, 'Fire in the lava');
  yield* go(c, 6);
  yield* waitFlag(c, 'airAboard');
  yield* go(c, 1);
  yield* rideIfBlowing(c, 1, 7, 'Fire carrying Air', 1500);
};

// 4. Reach the turbine without the breeze: Air jumps in her shaft while Fire waits in the gale.
const airJumpsForTheTurbine = function* (c) {
  yield* go(c, 33);
  for (let i = 0; i < 20; i++) { yield* jump(c, 0); yield* wait(c, 5); }
};
const fireWaitsInTheGale = function* (c) {
  yield* go(c, 1);
  yield* rideIfBlowing(c, 1, 4.4, 'Fire', 3000);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'One pass through the turbine is enough (nobody lets the breeze go)',
          scripts: { air: airOnce, earth: earthHoldsOn, fire: fireRidesOnce } },
        { name: 'Earth leaves his post as soon as the clock is wound and rides the first wind',
          scripts: { air: airUpOrDown, earth: earthDashes, fire: fireWaitsAtMouth } },
        { name: 'Water stays home: Air winds the second wind with one fall, then means to ride up on Fire',
          scripts: { air: airNeverAsksWater, earth, fire: fireComesBackForAir } },
        { name: 'Air jumps for the turbine with no breeze',
          scripts: { air: airJumpsForTheTurbine, fire: fireWaitsInTheGale } },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Rides the gale up alone, lights the torch, comes back down the gale and carries Earth up.',
      water: 'Holds the breeze from her pool at the end, so Air can come up last.',
      earth: 'Holds the breeze with his weight for the first wind.',
      air: 'Winds the gale twice: rising through its turbine, then falling through it.',
    },
  },
};
