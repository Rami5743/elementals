import { IN_INTERACT, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, interact } from '../../kit.mjs';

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

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'water', 'earth'], scripts: { fire, water, earth } }],
  roles: {
    'fire,water,earth': {
      fire: 'Rides pan B up on the stone\'s first fall, then releases the stone for Earth from his room.',
      water: 'Slips through the sluice while Earth sits in the hoist\'s seat, and freezes the pool for him.',
      earth: 'Keys the sluice from the hoist\'s seat, sends the stone down for Fire, hauls it to hill B, rides the pan it emptied.',
    },
  },
};
