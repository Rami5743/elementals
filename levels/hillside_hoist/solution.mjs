import { IN_INTERACT, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, interact } from '../../kit.mjs';

const T = TILE;
const stoneTx = (c) => (c.ent('stone').s.x + 15) / T;
const onA = (c) => c.ent('onA').s.on === 1;
const frozen = (c) => c.ent('pool').s.on === 1;

/** Fire: rides pan B up on the first fall of the stone, then releases it for Earth. */
const fire = function* (c) {
  yield* go(c, 32);                                            // onto pan B (it calls the stone)
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 13 * T, 0, 2400, 'pan B to reach the top');
  yield* jump(c, 1, { steerUntil: 35 });                       // over the stone's wall, down into his room
  yield* go(c, 36);
  yield* until(c, () => c.has('earth_aboard'), 0, 6000, 'Earth to stand on pan A');
  yield* interact(c);                                          // door B: the stone rolls onto pan B
  yield* go(c, 38);
};

/** Water: slips through the sluice while the stone is down on pan A, and freezes the pool for Earth. */
const water = function* (c) {
  yield* until(c, () => onA(c) && c.ent('sluice').s.open >= 30, 0, 1200, 'the stone down on pan A');
  yield* go(c, 6);
  yield* jump(c, -1, { hold: 14, steerUntil: 3.5 });          // up the lip, through the sluice, over the water
  yield* go(c, 2);                                             // the freeze pad
  yield* until(c, () => frozen(c), 0, 60, 'the pool to freeze');
  yield* wait(c, 10);
  yield* go(c, 1);
};

/** Earth: hauls the stone from pan A over the ice and up to hill B, then stands on the emptied pan. */
const earth = function* (c) {
  yield* go(c, 8);                                             // the heavy plate on the hill: Earth's weight
  yield* until(c, () => c.ent('onB').s.on === 1, 0, 1200, 'Fire on pan B');
  yield* until(c, () => c.ent('stone').s.x < 17 * T, 0, 300, 'the stone through door A');
  yield* until(c, () => onA(c) && frozen(c), 0, 3000, 'the stone on pan A and the pool frozen');
  yield* go(c, 12);
  yield* until(c, () => stoneTx(c) >= 26.5, IN_RIGHT, 1800, 'the stone up the ramp and over the shelf');
  yield* until(c, () => stoneTx(c) >= 26.5 && Math.abs(c.ent('stone').s.vx) < 0.01, 0, 300, 'the stone to rest against door B');
  yield* go(c, 13);
  yield* until(c, () => onA(c), 0, 300, 'standing on pan A');
  c.flag('earth_aboard');
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 9 * T, 0, 1200, 'pan A to reach the top');
  yield* jump(c, -1, { steerUntil: 11 });
  yield* go(c, 9);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'water', 'earth'], scripts: { fire, water, earth } }],
  roles: {
    'fire,water,earth': {
      fire: 'Rides pan B up on the stone\'s first fall, then releases the stone for Earth from his room.',
      water: 'Slips through the sluice while the stone is down on pan A and freezes the pool for Earth.',
      earth: 'Lets the stone go for Fire with his weight, hauls it over the ice to hill B, rides the pan it emptied.',
    },
  },
};
