import { IN_INTERACT, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, interact } from '../../kit.mjs';
import { climbAboard } from '../_lib.mjs';

const T = TILE;
const stoneTx = (c) => (c.ent('stone').s.x + 15) / T;
const onA = (c) => c.ent('onA').s.on === 1;
const frozen = (c) => c.ent('pool').s.on === 1;

/** Fire: rides pan B up on the first fall of the stone, then releases it for Earth. */
const fire = function* (c) {
  yield* go(c, 31);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * T, IN_RIGHT, 120, 'down the drop onto pan B');
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 13 * T, 0, 2400, 'pan B to reach the top');
  yield* jump(c, 1, { steerUntil: 35 });                       // over the stone's wall, down into his room
  yield* go(c, 34);                                            // the fire gem, in the corner under the wall
  yield* go(c, 36);
  yield* until(c, () => c.has('earth_aboard'), 0, 6000, 'Earth to stand on pan A');
  yield* interact(c);                                          // door B: the stone rolls onto pan B
  yield* go(c, 38);
};

/** Water: slips through the sluice while Earth sits in the hoist's seat, and freezes the pool for him. */
const water = function* (c) {
  yield* until(c, () => c.ent('sluice').s.open >= 60, 0, 1200, 'the sluice to open');
  yield* go(c, 6);
  yield* jump(c, -1, { steerUntil: 3.5 });                     // up into the sluice, over the water underfoot
  yield* go(c, 2);                                             // the freeze pad
  yield* until(c, () => frozen(c), 0, 60, 'the pool to freeze');
  yield* wait(c, 10);
  yield* go(c, 1);
  yield* jump(c, 0);                                           // the water gem, over her door
};

/** Earth: sits in the hoist's mud seat to let Water in, crosses her ice to send the stone down for Fire,
 *  hauls it from pan A up to hill B, and rides the pan it emptied. */
const earth = function* (c) {
  yield* go(c, 13);                                            // the mud under the raised pan: his weight keys the sluice
  yield* until(c, () => frozen(c), 0, 1500, 'Water to freeze the pool');
  yield* go(c, 17);                                            // over the ice to the hill's heavy plate
  yield* until(c, () => c.ent('onB').s.on === 1, 0, 1200, 'Fire on pan B');
  yield* until(c, () => c.ent('stone').s.x < 17 * T, 0, 300, 'the stone through door A');
  yield* until(c, () => onA(c), 0, 600, 'the stone down on pan A');
  // back through the low passage over the ice: the stone on the pan is in the way, and there is no
  // room to hop it, so Earth shoves it the wrong way first, off the pan into the hall...
  yield* until(c, () => c.tx <= 12.6, IN_LEFT, 600, 'the stone shoved west off pan A');
  yield* jump(c, -1, { steerUntil: 10 });                      // ...hops over it where the roof is high...
  yield* go(c, 10);                                            // ...and gets behind it
  yield* until(c, () => stoneTx(c) >= 26.5, IN_RIGHT, 1800, 'the stone up the ramp and over the shelf');
  yield* until(c, () => stoneTx(c) >= 26.5 && Math.abs(c.ent('stone').s.vx) < 0.01, 0, 300, 'the stone to rest against door B');
  yield* go(c, 13);
  yield* until(c, () => onA(c), 0, 300, 'standing on pan A');
  c.flag('earth_aboard');
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 9 * T, 0, 1200, 'pan A to reach the top');
  yield* jump(c, -1, { steerUntil: 11 });
  yield* go(c, 11);
  yield* jump(c, 0);                                           // the earth gem, under his roof
  yield* go(c, 9);
};


// ---- cheats that must not work -----------------------------------------------------------------
// 1. Water ferries Earth over her unfrozen pool on her head, so nobody needs the sluice or the ice.
//    The pan's seat between the hall and the pool is mud, which kills her, and the pool is roofed
//    one tile high, which has no room for a rider anyway.
const waterFerries = function* (c) {
  yield* go(c, 12);
  yield* until(c, () => c.player('earth').y + 30 <= c.me.y + 1 && c.player('earth').grounded === 1, 0, 600, 'Earth on her head');
  yield* until(c, () => c.tx > 18, IN_RIGHT, 600, 'across the pool with Earth aboard');
};
const earthRidesWater = function* (c) {
  yield* go(c, 10.5);
  yield* until(c, () => c.player('water').grounded === 1 && Math.abs(c.player('water').x / T - 11.66) < 0.3, 0, 600, 'Water in place');
  yield* climbAboard(c, 'water');
  yield* until(c, () => c.tx > 18, 0, 900, 'carried over the pool');
  yield* go(c, 17);                                            // the hill plate, without any ice
};
// 2. Earth jumps the pool without waiting for the ice: under its one-tile roof there is no jumping.
const earthJumpsThePool = function* (c) {
  yield* go(c, 13);
  for (let t = 0; t < 600; t++) yield IN_RIGHT | (c.me.grounded && t % 20 < 10 ? IN_JUMP : 0);
};
const waterStaysOut = function* (c) { yield* wait(c, 600); };
// 3. Instead of hauling the stone round to hill B for the second fall, Water boosts Earth up pan A's
//    empty shaft into his room. The only column open overhead is the pan's own, and its seat is mud.
const waterBoosts = function* (c) {
  yield* go(c, 13);                                            // the carrier has to stand on the pan's seat
  yield* until(c, () => c.player('earth').y + 30 <= c.me.y + 1 && c.player('earth').grounded === 1, 0, 600, 'Earth on her head');
  yield* jump(c, 0);
};
const earthBoosted = function* (c) {
  yield* go(c, 11.4);
  yield* until(c, () => Math.abs(c.player('water').x / T - 12.66) < 0.3 && c.player('water').grounded === 1, 0, 600, 'Water on the seat');
  yield* climbAboard(c, 'water');
  yield* until(c, () => !c.player('water').grounded, 0, 300, 'Water to jump');
  yield* wait(c, 14);
  yield* jump(c, -1, { steerUntil: 11 });
  yield* go(c, 9);
};
const fireWaits = function* (c) { yield* go(c, 26); yield* wait(c, 600); };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth'],
    scripts: { fire, water, earth },
    shortcuts: [
      { name: 'Water ferries Earth over the unfrozen pool', scripts: { fire, water: waterFerries, earth: earthRidesWater } },
      { name: 'Earth jumps the pool without the ice', scripts: { fire, water: waterStaysOut, earth: earthJumpsThePool } },
      { name: 'Water boosts Earth up pan A\'s shaft instead of the second fall', scripts: { fire: fireWaits, water: waterBoosts, earth: earthBoosted } },
    ],
  }],
  roles: {
    'fire,water,earth': {
      fire: 'Rides pan B up on the stone\'s first fall, then releases the stone for Earth from his room.',
      water: 'Slips through the sluice while Earth sits in the hoist\'s seat, and freezes the pool for him.',
      earth: 'Keys the sluice from the hoist\'s seat, sends the stone down for Fire, hauls it to hill B, rides the pan it emptied.',
    },
  },
};
