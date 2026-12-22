// Wrong Floor: the stone rises on the rope only while Earth rides the counterweight pan down, and
// only Earth can push it off at the top. Air's turbine opens the brake while it passes and the
// shut brake keeps it up there; Fire flies Earth back up the lava flue to unload it.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait } from '../../kit.mjs';
import { climbAboard, rideAlong } from '../_lib.mjs';

const T = TILE;
const UP_FLOOR = 6 * T;     // feet standing in the upper hall
const SHELF = 3 * T;        // feet standing on the shelf over the pan
const BLOCK_TOP = 4 * T;    // feet standing on the corridor block
const LOW_FLOOR = 20 * T;   // feet standing in the lower hall
const cageUp = (c) => c.ent('rope').s.y <= 6 * T;
const brakeShut = (c) => c.ent('brakeL').s.open === 0 && c.ent('brakeR').s.open === 0;
const caught = (c) => cageUp(c) && brakeShut(c) && c.has('airLetGo');
const stoneX = (c) => c.ent('stone').s.x;
const P = (c, e) => c.player(e);

/** Walk onto the pan and ride it to the bottom. */
function* ride(c, x, flag) {
  yield* go(c, x, { noHop: true });
  c.flag(flag);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === LOW_FLOOR, 0, 900, 'the pan at the bottom');
}

/** Fire: stand on the bank, wait for the rider, then walk into the flue and fly up. */
function* fireFlies(c, flag) {
  yield* go(c, 4);
  yield* until(c, () => c.has(flag), 0, 900, `${flag}`);
  yield* until(c, () => c.cx < 1.6 * T, IN_LEFT, 200, 'the flue');
  yield* until(c, () => c.me.y < 2.2 * T, 0, 400, 'the top of the flue');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === SHELF, IN_RIGHT, 400, 'the shelf');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === UP_FLOOR, IN_RIGHT, 400, 'the upper hall');
}

/** A rider: climb onto Fire on the bank and stay on him up the flue and into the upper hall. */
function* rideFire(c, flag) {
  yield* go(c, 5);
  yield* until(c, () => Math.abs(P(c, 'fire').x / T - 4) < 0.4 && P(c, 'fire').grounded === 1, 0, 900, 'fire on the bank');
  yield* climbAboard(c, 'fire');
  c.flag(flag);
  yield* rideAlong(c, 'fire', () => P(c, 'fire').grounded === 1 && P(c, 'fire').y + 30 === UP_FLOOR, 1200);
  c.flag(flag + 'Off');
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // He starts downstairs: Fire comes down for him and flies him up.
  yield* rideFire(c, 'earthOnFire1');
  // Earth, Fire and Water weigh the loaded cage up; Air opens the brake for it.
  yield* until(c, () => c.has('fOn') && c.has('wOn'), 0, 600, 'fire and water on the pan');
  yield* ride(c, 7, 'eOn');
  // Off only once the brake has shut under the stone.
  yield* until(c, () => caught(c), 0, 900, 'the brake under the stone');
  yield* wait(c, 20);
  // Back up on Fire.
  yield* rideFire(c, 'earthOnFire2');
  yield* wait(c, 5);
  // Up onto the corridor block, down through its grating behind the stone, push it onto the plate.
  yield* go(c, 12);
  yield* jump(c, 1, { steerUntil: 14 });
  yield* go(c, 14, { noHop: true });
  c.flag('eBlock');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === UP_FLOOR, IN_DOWN, 200, 'the corridor');
  yield* until(c, () => stoneX(c) >= 16 * T, IN_RIGHT, 600, 'the stone on the plate');
  yield* wait(c, 10);
  // Out through the grating and home.
  yield* go(c, 14, { noHop: true });
  yield* jump(c, 0, { hold: 30 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom === BLOCK_TOP, 0, 200, 'out of the corridor');
  yield* go(c, 16, { noHop: true });   // his gem, over the plate
  yield* jump(c, 0);
  yield* go(c, 18);
  yield* until(c, () => c.ent('gate').s.open >= 150, 0, 600, 'the gate');
  yield* go(c, 26);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // Down to Earth: not by the rope (one body against the loaded cage), but through the plate's
  // grating at the end of the corridor.
  yield* go(c, 12);
  yield* jump(c, 1, { steerUntil: 14 });
  yield* go(c, 14, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom === UP_FLOOR, IN_DOWN, 200, 'the corridor');
  yield* go(c, 16, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * T, IN_DOWN, 300, 'the lower hall');
  yield* go(c, 21);                     // his gem
  yield* jump(c, 0);
  yield* go(c, 18);                     // and back over the bump
  yield* jump(c, -1, { steerUntil: 15 });
  yield* fireFlies(c, 'earthOnFire1');
  // Onto the pan with Water and Earth.
  yield* until(c, () => c.has('wOn'), 0, 600, 'water on the pan');
  yield* ride(c, 6, 'fOn');
  yield* until(c, () => caught(c), 0, 900, 'the brake under the stone');
  yield* fireFlies(c, 'earthOnFire2');
  yield* until(c, () => c.has('eBlock'), 0, 900, 'earth on the block');
  yield* go(c, 12);
  yield* jump(c, 1, { steerUntil: 15 });
  yield* go(c, 19);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // Her gem, a hop to the right while the others are busy.
  yield* go(c, 12);
  yield* jump(c, 0);
  yield* go(c, 8);
  yield* until(c, () => c.has('earthOnFire1Off'), 0, 2400, 'earth upstairs');
  yield* ride(c, 5, 'wOn');
  yield* until(c, () => caught(c), 0, 900, 'the brake under the stone');
  yield* go(c, 10);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // Wait for the stone to stall under the brake, then spin the turbine until it is through.
  yield* until(c, () => c.has('eOn') && c.ent('rope').s.y < 8 * T, 0, 2400, 'the stone under the brake');
  yield* until(c, () => cageUp(c), IN_RIGHT, 600, 'the stone up');
  yield* go(c, 21);
  c.flag('airLetGo');
  yield* until(c, () => brakeShut(c), 0, 300, 'the brake shut');
  yield* jump(c, 0);                    // her gem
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
      fire: 'Weighs on the pan, and is the only one who can fly Earth back up the lava flue.',
      water: 'The third weight: Earth and Fire only tie the loaded cage, and Air is half a body on a rope.',
      earth: 'The heavy end of the counterweight that sends the stone up, and the only one who can push it off at the top.',
      air: 'Spins the turbine upstairs that opens the brake while the stone passes, and lets it shut under the stone.',
    },
  },
};
