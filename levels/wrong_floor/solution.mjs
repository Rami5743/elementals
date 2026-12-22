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
export const cageUp = (c) => c.ent('rope').s.y <= 6 * T;
export const brakeShut = (c) => c.ent('brake').s.open === 0;
const caught = (c) => cageUp(c) && brakeShut(c) && c.has('airLetGo');
const stoneX = (c) => c.ent('stone').s.x;
const P = (c, e) => c.player(e);

/** Walk onto the pan and ride it to the bottom. */
export function* ride(c, x, flag) {
  yield* go(c, x, { noHop: true });
  c.flag(flag);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === LOW_FLOOR, 0, 900, 'the pan at the bottom');
}

/** Fire: stand on the bank, wait for the rider, then walk into the flue and fly up. */
export function* fireFlies(c, flag) {
  yield* go(c, 4);
  yield* until(c, () => c.has(flag), 0, 900, `${flag}`);
  yield* until(c, () => c.cx < 1.6 * T, IN_LEFT, 200, 'the flue');
  yield* until(c, () => c.me.y < 2.2 * T, 0, 400, 'the top of the flue');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === SHELF, IN_RIGHT, 400, 'the shelf');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === UP_FLOOR, IN_RIGHT, 400, 'the upper hall');
}

/** A rider: climb onto Fire on the bank and stay on him up the flue and into the upper hall. */
export function* rideFire(c, flag) {
  yield* go(c, 5);
  yield* until(c, () => Math.abs(P(c, 'fire').x / T - 4) < 0.4 && P(c, 'fire').grounded === 1, 0, 900, 'fire on the bank');
  yield* climbAboard(c, 'fire');
  c.flag(flag);
  yield* rideAlong(c, 'fire', () => P(c, 'fire').grounded === 1 && P(c, 'fire').y + 30 === UP_FLOOR, 1200);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === UP_FLOOR, IN_RIGHT, 120, 'off fire');
  c.flag(flag + 'Off');
}

/** Down from the upper hall without the rope: onto the corridor block, Down through its grating,
 *  along the corridor and Down through the grating under the plate, into the lower hall. */
export function* downThroughThePlate(c) {
  yield* go(c, 12);
  yield* jump(c, 1, { steerUntil: 14 });
  yield* go(c, 14, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= UP_FLOOR, IN_DOWN, 300, 'the corridor');
  if (c.bottom >= 19 * T) return;       // the brake was open: straight down the cage shaft instead
  yield* go(c, 16, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * T, IN_DOWN, 300, 'the lower hall');
}

/** Earth, upstairs with the stone caught on the brake: onto the block, down through its grating
 *  behind the stone, push it onto the plate, back out through the grating and home. */
export function* unloadAndHome(c) {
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
  yield* unloadAndHome(c);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // Down to Earth: not by the rope (one body against the loaded cage), but through the plate's
  // grating at the end of the corridor.
  yield* downThroughThePlate(c);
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
  yield* go(c, 19);
  yield* jump(c, 0);                    // touch the turbine: the brake lets go for two seconds
  yield* until(c, () => cageUp(c), 0, 600, 'the stone up');
  c.flag('airLetGo');
  yield* go(c, 21);
  yield* until(c, () => brakeShut(c), 0, 300, 'the brake shut');
  // Her gem lies behind the gate: once the stone holds it open, a jump in Earth's porch.
  yield* until(c, () => c.ent('gate').s.open >= 150, 0, 2400, 'the gate');
  yield* go(c, 26);
  yield* jump(c, 0);
  yield* go(c, 21);
};

// ---- shortcuts that must fail ---------------------------------------------------------------

/** Fire fetches Earth exactly as in the solution (the opening every cheat below starts from). */
function* fetchEarth(c) {
  yield* downThroughThePlate(c);
  yield* fireFlies(c, 'earthOnFire1');
}
const idle = function* (c) { yield* wait(c, 6000); };
/** Air, from her spawn by the turbine, over the corridor block to the pan's side. */
function* airToThePan(c, x) {
  yield* go(c, 18, { noHop: true });
  yield* jump(c, -1, { steerUntil: 12 });
  yield* ride(c, x, 'aOn');
}

/** 1. Earth holds the plate himself while Fire holds the gate open with his head. */
const holdEarth = function* (c) {
  yield* rideFire(c, 'earthOnFire1');
  yield* go(c, 12);
  yield* jump(c, 1, { steerUntil: 14 });
  yield* go(c, 14, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom === UP_FLOOR, IN_DOWN, 200, 'the corridor');
  yield* go(c, 16, { noHop: true });                       // on the plate: the gate opens
  yield* until(c, () => c.has('fireUnderGate'), 0, 900, 'fire under the gate');
  yield* go(c, 14, { noHop: true });                       // off it: the gate comes down on Fire
  yield* jump(c, 0, { hold: 30 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom === BLOCK_TOP, 0, 200, 'out of the corridor');
  yield* go(c, 26);                                        // and through behind him
};
const holdFire = function* (c) {
  yield* fetchEarth(c);
  yield* until(c, () => c.ent('gate').s.open >= 150, 0, 900, 'the gate open');
  yield* go(c, 12);
  yield* jump(c, 1, { steerUntil: 18 });
  yield* go(c, 23);                                        // stand on the gate's grating
  c.flag('fireUnderGate');
  yield* wait(c, 900);
  yield* go(c, 19);
};
const holdAir = function* (c) { yield* until(c, () => c.has('fireUnderGate'), 0, 2000, 'fire'); yield* go(c, 21); };
const holdWater = function* (c) { yield* until(c, () => c.has('fireUnderGate'), 0, 2000, 'fire'); yield* downThroughThePlate(c); yield* go(c, 10); };

/** 2. Leave Earth downstairs: Fire, Water and Air (2 1/2) try to lift the loaded cage (3 1/2). */
const noEarthFire = function* (c) { yield* ride(c, 6, 'fOn'); };
const noEarthWater = function* (c) { yield* ride(c, 5, 'wOn'); };
const noEarthAir = function* (c) { yield* airToThePan(c, 7); };

/** 3. Earth, Fire and Air on the pan (3 1/2): Air is half a body on a rope, so it is a tie. */
const tieEarth = function* (c) {
  yield* rideFire(c, 'earthOnFire1');
  yield* until(c, () => c.has('fOn') && c.has('aOn'), 0, 900, 'fire and air on the pan');
  yield* ride(c, 7, 'eOn');
};
const tieFire = function* (c) {
  yield* fetchEarth(c);
  yield* ride(c, 5, 'fOn');
};
const tieWater = function* (c) { yield* go(c, 3); yield* wait(c, 6000); };   // out of the way, past the pan
const tieAir = function* (c) {
  yield* until(c, () => c.has('fOn'), 0, 2400, 'fire on the pan');
  yield* airToThePan(c, 6);
};

/** 4. Water flies Earth up instead of Fire: her only way into the flue is through the lava. */
const waterFliesWater = function* (c) {
  yield* downThroughThePlate(c);
  yield* go(c, 4);
  yield* until(c, () => c.has('earthOnWater'), 0, 900, 'earth aboard');
  yield* until(c, () => c.cx < 1.6 * T, IN_LEFT, 300, 'the flue');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === UP_FLOOR, IN_RIGHT, 600, 'the upper hall');
};
const waterFliesEarth = function* (c) {
  yield* go(c, 5);
  yield* until(c, () => Math.abs(P(c, 'water').x / T - 4) < 0.4 && P(c, 'water').grounded === 1, 0, 900, 'water on the bank');
  yield* climbAboard(c, 'water');
  c.flag('earthOnWater');
  yield* rideAlong(c, 'water', () => P(c, 'water').grounded === 1 && P(c, 'water').y + 30 === UP_FLOOR, 1200);
};

/** 5. Earth rides the cage up standing on the stone, against everyone else on the pan. */
const cageEarth = function* (c) {
  yield* go(c, 14, { noHop: true });
  yield* jump(c, 1, { hold: 14, steerUntil: 15 });
  if (c.bottom > 19 * T + 10) throw new Error('earth is not on the stone');
  c.flag('eCage');
  yield* until(c, () => cageUp(c), 0, 1500, 'the cage up');
};
const cageFire = function* (c) { yield* until(c, () => c.has('eCage'), 0, 900, 'earth'); yield* ride(c, 6, 'fOn'); };
const cageWater = function* (c) { yield* until(c, () => c.has('eCage'), 0, 900, 'earth'); yield* ride(c, 5, 'wOn'); };
const cageAir = function* (c) {
  yield* until(c, () => c.has('eCage'), 0, 900, 'earth');
  yield* airToThePan(c, 7);
};

/** @type {import('../../kit.mjs').Solutions} */
export { earth, fire, water, air };

export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Earth stands on the plate and Fire holds the gate with his head',
          scripts: { earth: holdEarth, fire: holdFire, water: holdWater, air: holdAir } },
        { name: 'Fire, Water and Air lift the stone without Earth',
          scripts: { earth: idle, fire: noEarthFire, water: noEarthWater, air: noEarthAir } },
        { name: 'Earth, Fire and Air on the pan (Air is half a body)',
          scripts: { earth: tieEarth, fire: tieFire, water: tieWater, air: tieAir } },
        { name: 'Water flies Earth up the flue instead of Fire',
          scripts: { earth: waterFliesEarth, fire: idle, water: waterFliesWater, air: idle } },
        { name: 'Earth rides the cage up standing on the stone',
          scripts: { earth: cageEarth, fire: cageFire, water: cageWater, air: cageAir } },
      ],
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
