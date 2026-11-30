// Burning Bridges: a firewall is solid to Fire, so it is a floor he can stand on, and Water
// erases it by touching it, from above or from below. Fire starts on the roof with the crate,
// but only Water can open the roof, and she can only get under it if Fire first goes down,
// holds her door, and climbs back up the flame steps she can never touch. The crate then needs
// a second burnt floor: the players' hatch holds crates, so only a hole Water burns from
// underneath lets it down onto the plate that opens the way home.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, leap, until, wait } from '../../kit.mjs';

const crate = (c) => c.ent('crate').s;
const open = (c, id) => c.ent(id).s.open >= 90;
const gone = (c, id) => c.ent(id).s.gone === 1;

// Fire: from the roof down the shaft (the flame step catches him), across the lava, onto Water's plate.
// He starts at the far west of the roof: over the flames of T1, over the crate (not pushing it),
// over the flames of T3 and the crate stopper.
function* toTheShaft(c) {
  yield* go(c, 20.4);
  yield* jump(c, 1, { steerUntil: 24.5 });
  yield* go(c, 25.8);
  yield* jump(c, 1, { steerUntil: 29.5 });
  yield* go(c, 36.5);
}
function* holdWatersDoor(c) {
  yield* toTheShaft(c);
  yield* go(c, 27);
  yield* until(c, () => c.player('water').x < 18 * TILE, 0, 1500, 'Water to get past her door');
}
// Fire: back across the lava, up the flame steps (his gem is on the high one), onto the roof,
// over the crate stopper.
function* backOntoTheRoof(c, gem = true) {
  yield* go(c, 36.5);
  yield* leap(c, 34.5);
  if (gem) {
    yield* go(c, 34.6);
    yield* jump(c, 1, { steerUntil: 37.3 });
    yield* until(c, () => gone(c, 'gem_fire'), IN_RIGHT, 60, 'his gem');
    yield* jump(c, -1, { steerUntil: 34.5 });
  }
  yield* go(c, 34);
  yield* leap(c, 31.5);
  yield* go(c, 28.5);
  yield* jump(c, -1, { steerUntil: 25.5 });
}
// Down the players' hatch from the hall into the lower hall.
function* downTheHatch(c) {
  yield* go(c, 10);
  yield* until(c, () => c.bottom > 10 * TILE, IN_DOWN, 120, 'the hatch');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
}
// Walk toward tile x, hopping whatever low step (ledge, cradle bump, crate) stops the walk.
function* hopTo(c, x, max = 900) {
  const dir = x > c.tx ? IN_RIGHT : IN_LEFT;
  let last = c.me.x, still = 0;
  for (let t = 0; t < max; t++) {
    if (dir === IN_RIGHT ? c.tx >= x : c.tx <= x) return;
    still = c.me.grounded === 1 && Math.abs(c.me.x - last) < 0.5 ? still + 1 : 0;
    last = c.me.x;
    if (still > 3) {
      for (let k = 0; k < 14; k++) yield dir | IN_JUMP;
      still = 0;
      continue;
    }
    yield dir;
  }
  throw new Error(`${c.me.element} could not hop to x=${x} (at ${c.tx.toFixed(2)})`);
}
// East from the hatch over the ledge, the cradle and the lintel, to the lower door.
function* overTheLedge(c) {
  yield* hopTo(c, 20.5);
}
// Water: through her door while Fire holds it. The hall floor's flames go out under her feet
// and drop her into the lower hall: her gem is there, and she climbs back up through the hatch.
function* throughTheFloor(c) {
  yield* until(c, () => open(c, 'd1'), 0, 900, 'Fire to hold the door');
  yield* go(c, 15.5);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 13 * TILE - 1, 0, 120, 'the lower hall');
}
function* upTheHatch(c) {
  yield* hopTo(c, 9);
  yield* go(c, 9);
  yield* jump(c, 1, { steerUntil: 10.5 });
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 9 * TILE, 0, 120, 'the hall above the hatch');
}
// Water: burn the roof from underneath.
function* burnTheRoof(c) {
  yield* go(c, 4.5);
  while (!gone(c, 't1')) yield* jump(c, 0);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* holdWatersDoor(c);
  yield* backOntoTheRoof(c);
  yield* go(c, 23.5);
  // the roof is open once Water has burned T1: the crate goes in
  yield* until(c, () => gone(c, 't1'), 0, 1500, 'Water to burn the roof');
  yield* until(c, () => crate(c).y > 4.3 * TILE, IN_LEFT, 900, 'the crate to tip into the hole');
  yield* go(c, 10);
  // down after it, onto it, and off its west side
  yield* until(c, () => c.bottom > 6 * TILE, IN_LEFT, 300, 'the hole');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
  yield* leap(c, crate(c).x / TILE - 1.6);
  // shove it east, over the hatch (which holds it), into the hole Water burned in the hall floor
  yield* until(c, () => gone(c, 't2'), 0, 1500, 'Water to burn the hall floor');
  yield* until(c, () => crate(c).y > 9.2 * TILE, IN_RIGHT, 900, 'the crate to drop to the plate');
  yield* go(c, 13);
  yield* until(c, () => c.ent('p2').s.on === 1, 0, 120, 'the crate on the plate');
  // down the hatch, through the open door, home
  yield* downTheHatch(c);
  yield* until(c, () => c.player('water').x > 24 * TILE, 0, 600, 'Water to go ahead');
  yield* overTheLedge(c);
  yield* go(c, 31);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* throughTheFloor(c);
  // west over the ledge for her gem, back up through the hatch, and burn the roof from underneath
  yield* hopTo(c, 8.5);
  yield* go(c, 2);
  yield* jump(c, 0);
  yield* upTheHatch(c);
  yield* burnTheRoof(c);
  // down the hatch again, over the ledge, through the lintel, to wait by the lower door
  yield* downTheHatch(c);
  yield* overTheLedge(c);
  yield* until(c, () => open(c, 'de'), 0, 3000, 'the crate on the lower plate');
  yield* go(c, 35);
};

// --- shortcuts that must fail ---------------------------------------------------------------

function* waterBurnsTheRoof(c) {
  yield* throughTheFloor(c);
  yield* upTheHatch(c);
  yield* burnTheRoof(c);
}

// Water holds her own door for Fire instead: Fire gets into the west hall, but nobody can
// burn the roof from there, and the crate never comes down.
/** @type {import('../../kit.mjs').Script} */
const waterHoldsForFire = function* (c) {
  yield* go(c, 27);
  yield* wait(c, 5000);
};
/** @type {import('../../kit.mjs').Script} */
const fireWalksThrough = function* (c) {
  yield* toTheShaft(c);
  yield* go(c, 28.5);
  yield* until(c, () => open(c, 'd1'), 0, 900, 'the door');
  yield* downTheHatch(c);
  yield* overTheLedge(c);
  yield* go(c, 31);
};

// The crate stays on the roof; Fire comes down and holds the lower plate himself.
/** @type {import('../../kit.mjs').Script} */
const fireHoldsLowerPlate = function* (c) {
  yield* holdWatersDoor(c);
  yield* backOntoTheRoof(c, false);
  yield* until(c, () => gone(c, 't1'), 0, 1500, 'the hole');
  yield* go(c, 23.8);
  yield* jump(c, -1, { steerUntil: 19.5 });
  yield* go(c, 7);
  yield* until(c, () => c.bottom > 6 * TILE, IN_LEFT, 300, 'the hole');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
  yield* downTheHatch(c);
  yield* hopTo(c, 13.4);
  yield* jump(c, 1, { steerUntil: 15.5 });
  yield* go(c, 15.6);
  yield* until(c, () => c.player('water').inDoor === 1, 0, 3000, 'Water home');
  yield* overTheLedge(c);
  yield* go(c, 31);
};
/** @type {import('../../kit.mjs').Script} */
const waterGoesHomeFirst = function* (c) {
  yield* waterBurnsTheRoof(c);
  yield* downTheHatch(c);
  yield* overTheLedge(c);
  yield* until(c, () => open(c, 'de'), 0, 5000, 'the lower door');
  yield* go(c, 35);
};

// The crate is pushed down the players' hatch instead of a burnt hole: the hatch holds it.
/** @type {import('../../kit.mjs').Script} */
const fireUsesTheHatch = function* (c) {
  yield* holdWatersDoor(c);
  yield* backOntoTheRoof(c, false);
  yield* go(c, 23.5);
  yield* until(c, () => gone(c, 't1'), 0, 1500, 'the hole');
  yield* until(c, () => crate(c).y > 4.3 * TILE, IN_LEFT, 900, 'the crate to fall');
  yield* go(c, 10);
  yield* until(c, () => c.bottom > 6 * TILE, IN_LEFT, 300, 'the hole');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
  yield* leap(c, crate(c).x / TILE - 1.6);
  yield* until(c, () => crate(c).x > 9.5 * TILE, IN_RIGHT, 300, 'the crate onto the hatch');
  yield* wait(c, 120);
  if (crate(c).y < 9 * TILE) throw new Error('the hatch holds the crate');
};
/** @type {import('../../kit.mjs').Script} */
const waterLeavesT2 = function* (c) {
  yield* waterBurnsTheRoof(c);
  yield* go(c, 13);
  yield* wait(c, 5000);
};

// Water tries to reach the roof herself: from the hall floor the hole is a tile out of reach.
/** @type {import('../../kit.mjs').Script} */
const waterClimbsTheHole = function* (c) {
  yield* waterBurnsTheRoof(c);
  for (let i = 0; i < 4; i++) yield* jump(c, 0);
  if (c.bottom > 5 * TILE) throw new Error('water could not reach the roof through the hole');
};
/** @type {import('../../kit.mjs').Script} */
const fireWaits = function* (c) {
  yield* holdWatersDoor(c);
  yield* wait(c, 5000);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire, water },
      shortcuts: [
        { name: 'Water holds her door and Fire walks through instead', scripts: { fire: fireWalksThrough, water: waterHoldsForFire } },
        { name: 'the crate stays on the roof and Fire holds the lower plate', scripts: { fire: fireHoldsLowerPlate, water: waterGoesHomeFirst } },
        { name: 'the crate goes down the players\' hatch', scripts: { fire: fireUsesTheHatch, water: waterLeavesT2 } },
        { name: 'Water climbs onto the roof through the hole she burned', scripts: { fire: fireWaits, water: waterClimbsTheHole } },
      ],
    },
  ],
  roles: {
    'fire,water': {
      fire: 'Walks on the flames: leaves the roof to hold Water\'s door, climbs back up the flame steps only he can stand on, and drops the crate (and himself) through the hole Water burns, then rolls it over the hatch to the second one.',
      water: 'Burns the roof open from underneath, then the hall floor from underneath, so the crate can come down onto the plate that opens the way home.',
    },
  },
};
