// Burning Bridges: a firewall is solid to Fire, so it is a floor he can stand on, and Water
// erases it by touching it, from above or from below. Fire starts on the roof with the crate,
// but the only one who can open the roof is Water, and she can only get under it if Fire first
// goes down, holds her door, and climbs back up the flame step she can never touch.
import { IN_LEFT, IN_RIGHT, TILE, go, jump, leap, until, wait } from '../../kit.mjs';

const crate = (c) => c.ent('crate').s;
const open = (c, id) => c.ent(id).s.open >= 90;

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // 1. down the shaft (the flame step catches him), under the step, across the lava to Water's plate
  yield* go(c, 36.5);
  yield* go(c, 27);
  c.flag('holding');
  yield* until(c, () => c.player('water').x < 18 * TILE, 0, 1500, 'Water to get past her door');
  // 2. back across the lava and up the flame step onto the roof
  yield* go(c, 36.5);
  yield* leap(c, 34.5);
  yield* leap(c, 31.5);
  // over the crate stopper, past his gem, to the far side of the crate
  yield* go(c, 28.5);
  yield* jump(c, -1, { steerUntil: 25.5 });
  yield* go(c, 17.5);
  // 3. wait for Water to burn the roof open, then push the crate into the hole
  yield* until(c, () => c.ent('t1').s.gone === 1, 0, 1500, 'Water to burn the roof');
  yield* until(c, () => crate(c).y > 6 * TILE, IN_LEFT, 600, 'the crate to fall');
  // 4. follow it down
  yield* wait(c, 20);
  yield* until(c, () => c.bottom > 6 * TILE, IN_LEFT, 300, 'the hole');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
  // 5. get east of the crate and shove it west under the lintel and into the well
  yield* leap(c, crate(c).x / TILE + 2.2);
  yield* until(c, () => crate(c).y > 9 * TILE, IN_LEFT, 600, 'the crate to drop into the well');
  yield* wait(c, 20);
  // jump over it into the well, then push it east off the step onto the plate
  yield* until(c, () => c.tx < 4.6 && c.me.grounded === 1 && c.bottom >= 11 * TILE - 1, IN_LEFT, 300, 'the well behind the crate');
  yield* until(c, () => crate(c).y > 10.6 * TILE, IN_RIGHT, 600, 'the crate off the step');
  yield* until(c, () => c.ent('p2').s.on === 1, 0, 120, 'the crate onto the plate');
  yield* until(c, () => open(c, 'de'), 0, 300, 'the lower door');
  // 6. home, behind Water
  yield* until(c, () => c.player('water').x > 33 * TILE, 0, 600, 'Water to go ahead');
  yield* go(c, 31);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // 1. through her door while Fire holds it
  yield* until(c, () => open(c, 'd1'), 0, 900, 'Fire to hold the door');
  yield* go(c, 12.5);
  // 2. burn the roof from underneath
  yield* go(c, 10.5);
  while (c.ent('t1').s.gone !== 1) yield* jump(c, 0);
  // 3. under the lintel, down the well for her gem, out into the lower hall to wait by the door
  yield* go(c, 7.5);
  yield* go(c, 3);
  yield* jump(c, 0);
  yield* go(c, 13);
  yield* until(c, () => open(c, 'de'), 0, 2400, 'the crate on the lower plate');
  yield* go(c, 35);
};

// --- shortcuts that must fail ---------------------------------------------------------------

// Water holds her own door for Fire instead: Fire gets into the west hall, but nobody can
// burn the roof from there, and the crate never comes down.
/** @type {import('../../kit.mjs').Script} */
const waterHoldsForFire = function* (c) {
  yield* go(c, 27);
  yield* wait(c, 5000);
};
/** @type {import('../../kit.mjs').Script} */
const fireWalksThrough = function* (c) {
  yield* go(c, 36.5);
  yield* go(c, 28.5);
  yield* until(c, () => open(c, 'd1'), 0, 900, 'the door');
  yield* go(c, 12.5);
  yield* go(c, 7.5);
  yield* go(c, 3);
  yield* go(c, 13);
  yield* go(c, 31);
};

// Nobody fetches the crate: one holds the lower plate while the other goes home.
/** @type {import('../../kit.mjs').Script} */
const fireHoldsLowerPlate = function* (c) {
  yield* go(c, 36.5);
  yield* go(c, 27);
  yield* until(c, () => c.player('water').x < 18 * TILE, 0, 1500, 'Water past');
  yield* until(c, () => c.player('water').x < 14 * TILE, 0, 3000, 'Water to go on');
  // follow Water? D1 is shut now. Fire stays.
  yield* wait(c, 4000);
};
/** @type {import('../../kit.mjs').Script} */
const waterGoesAlone = function* (c) {
  yield* until(c, () => open(c, 'd1'), 0, 900, 'the door');
  yield* go(c, 12.5);
  yield* go(c, 7.5);
  yield* go(c, 3);
  yield* go(c, 9);
  yield* wait(c, 30);
  yield* go(c, 35);
};

// Water tries to reach the roof herself: from the hall floor the hole is a tile out of reach.
/** @type {import('../../kit.mjs').Script} */
const waterClimbsTheHole = function* (c) {
  yield* until(c, () => open(c, 'd1'), 0, 900, 'the door');
  yield* go(c, 12.5);
  yield* go(c, 10.5);
  while (c.ent('t1').s.gone !== 1) yield* jump(c, 0);
  for (let i = 0; i < 4; i++) yield* jump(c, 0);
  if (c.bottom > 5 * TILE) throw new Error('water could not reach the roof through the hole');
  yield* go(c, 17);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire, water },
      shortcuts: [
        { name: 'Water holds her door and Fire walks through instead', scripts: { fire: fireWalksThrough, water: waterHoldsForFire } },
        { name: 'the crate stays on the roof and someone holds the lower plate', scripts: { fire: fireHoldsLowerPlate, water: waterGoesAlone } },
        { name: 'Water climbs onto the roof through the hole she burned', scripts: { fire: fireHoldsLowerPlate, water: waterClimbsTheHole } },
      ],
    },
  ],
  roles: {
    'fire,water': {
      fire: 'Walks on the flames: leaves the crate on the roof to hold Water\'s door, climbs back up the flame step, and drops the crate (and himself) through the hole Water burns.',
      water: 'Burns the roof open from underneath, so the crate and Fire can come down, and waits by the lower door for the crate.',
    },
  },
};
