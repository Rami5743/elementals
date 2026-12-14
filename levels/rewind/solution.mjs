// Rewind: the gale over the lava blows only while its turbine spins, and the turbine hangs halfway
// up Air's breeze shaft, so Air winds it only in passing: rising while the breeze is held, or
// falling while nobody holds it.
import { FOREVER, IN_LEFT, IN_RIGHT, IN_JUMP, TILE, climbOnto, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const on = (c, id) => c.ent(id).s.on === 1;
const P = (c, el) => c.player(el);
const tileX = (p) => (p.x + (p.element === 'earth' ? 13 : p.element === 'air' ? 10 : 11)) / TILE;

/** Ride a wind up its column and steer out over the lip once near the roof. */
function* rideOut(c, dir, landX, what) {
  yield* until(c, () => c.me.y < 4.6 * TILE, 0, 900, `${what}: the climb`);
  const bits = dir > 0 ? IN_RIGHT : IN_LEFT;
  yield* until(c, () => c.me.grounded === 1 && (dir > 0 ? c.tx >= landX : c.tx <= landX), bits, 300, `${what}: the landing`);
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 33);                                       // through the crawl to the foot of the breeze
  yield* until(c, () => on(c, 'breeze'), 0, 900, 'the breeze (Earth on his post)');
  // Pass 1, rising: the gale starts. Earth lets go at the top, she falls back through the turbine
  // (pass 2), he takes hold again and she rises through it a third time and steps out.
  yield* until(c, () => c.me.y < 4.6 * TILE, 0, 600, 'Air at the top');
  yield* until(c, () => c.me.y > 13 * TILE || c.me.grounded === 1, 0, 600, 'Air falling back');
  yield* rideOut(c, -1, 31, 'Air, first wind');
  c.flag('airUp');
  yield* go(c, 30);
  // Second wind: wait for Fire and Earth at the gale's foot and for the breeze to be let go.
  yield* until(c, () => c.has('pairReady') && !on(c, 'breeze'), 0, FOREVER, 'the pair at the foot');
  yield* go(c, 31);
  yield* jump(c, 1, { hold: 12, steerUntil: 33 });        // over the lip and down the shaft, past the turbine
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 300, 'Air landing at the foot');
  c.flag('airDown');
  yield* until(c, () => on(c, 'breeze'), 0, FOREVER, 'Water on her pad');
  yield* rideOut(c, -1, 31, 'Air, last ride');
  c.flag('airHome');
  yield* go(c, 26);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* until(c, () => P(c, 'air').x > 22 * TILE, 0, 600, 'Air ahead');
  yield* go(c, 27);                                       // the heavy plate: the breeze blows
  // Pump: let go once Air is at the top, so she falls back through the turbine, and take hold again.
  yield* until(c, () => P(c, 'air').y < 4.6 * TILE, 0, 900, 'Air at the top');
  yield* go(c, 25);
  yield* until(c, () => P(c, 'air').y > 13 * TILE, 0, 300, 'Air back through the turbine');
  yield* go(c, 27);
  yield* waitFlag(c, 'airUp');
  yield* waitFlag(c, 'fireAtMouth');
  yield* go(c, 8);                                        // let the breeze go; walk to the lava tunnel
  yield* climbOnto(c, 'fire', 1);
  c.flag('earthAboard');
  yield* until(c, () => c.has('pairUp'), 0, FOREVER, 'the ride');
  yield* until(c, () => P(c, 'fire').x > 6 * TILE, 0, 600, 'Fire to carry me along');
  yield* jump(c, 1, { steerUntil: 14 });
  yield* go(c, 14);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 1);                                        // wade the lava to the gale's foot
  yield* until(c, () => on(c, 'gale'), 0, FOREVER, 'the gale');
  yield* rideOut(c, 1, 4.4, 'Fire, first wind');
  yield* go(c, 10);                                       // light the torch: Water's pocket opens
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
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* until(c, () => c.ent('pocket').s.open >= 30, 0, FOREVER, 'the pocket door');
  yield* until(c, () => !c.has('airUp') || P(c, 'air').y < 10 * TILE, 0, FOREVER, 'Air clear');
  yield* go(c, 38);                                       // into the pocket: wait OFF the pad
  yield* until(c, () => c.has('pairReady') && P(c, 'air').y > 13 * TILE, 0, FOREVER, 'Air through the turbine, falling');
  yield* go(c, 37);                                       // on the pad: the breeze lifts Air home
  yield* waitFlag(c, 'airHome');
  yield* go(c, 38);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [],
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
