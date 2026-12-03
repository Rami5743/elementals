// Last In First Out: the intended solution, and the shortcuts that must fail.
import { IN_RIGHT, IN_LEFT, IN_JUMP, TILE, go, jump, drop, until, wait } from '../../kit.mjs';

const M_FLOOR = 15 * TILE;  // feet of somebody standing on the main line
const U_FLOOR = 13 * TILE;  // feet of somebody standing in an upper siding
const onLine = (p) => p.y + 20 > 14 * TILE && p.y < 15 * TILE;
const upstairs = (p) => p.y + 20 < 13 * TILE;

// Walk along a one-tile tunnel (nobody can hop in here anyway).
const walk = (c, x) => go(c, x, { noHop: true, max: 1500 });

// Jump straight up through the hatch overhead and wait to be standing on the floor above.
function* hatchUp(c, floor = U_FLOOR) {
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1 && Math.abs(c.bottom - floor) < 2, 0, 120, 'landing above the hatch');
}
// Drop through the hatch underfoot and wait to land below.
function* hatchDown(c, floor) {
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && Math.abs(c.bottom - floor) < 2, 0, 120, 'landing below the hatch');
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // Earth is at the front of the party and the road over the stone is at the back of it:
  // duck into the dead end to let everybody else go by.
  yield* walk(c, 12);
  yield* hatchUp(c);
  yield* walk(c, 13);
  c.flag('earthAside');
  yield* until(c, () => c.player('fire').x > 15.5 * TILE && c.player('air').x > 19.5 * TILE
    && c.player('water').y > 15 * TILE, 0, 1500, 'the party to go by');
  // Out again (Fire's cell is the deepest, so Earth has to be gone before Fire can get in).
  yield* walk(c, 12);
  yield* hatchDown(c, M_FLOOR);
  yield* walk(c, 5);
  yield* hatchUp(c);
  yield* walk(c, 1);                  // the gem on the way
  yield* hatchDown(c, M_FLOOR);       // into the mud behind the stone: its plate unbars the stone for good
  c.flag('earthBehind');
  // Every door on the line is held by somebody standing aside.
  yield* until(c, () => c.ent('d1').s.open >= 30 && c.ent('d2').s.open >= 30 && c.ent('d3').s.open >= 30,
    0, 2500, 'all three doors to be held');
  // Push the stone the whole length of the line onto its berth over the lava.
  yield* until(c, () => c.ent('stone').s.x >= 37 * TILE - 1 || c.tx > 36.3, IN_RIGHT, 2500, 'the stone to its berth');
  yield* until(c, () => c.ent('berth').s.on === 1, 0, 120, 'the berth');
  c.flag('berthed');
  // Third home: Water and Fire are deeper, Air is shallower.
  yield* until(c, () => upstairs(c.player('fire')) && c.player('fire').x > 25 * TILE, 0, 3000, 'Fire to go up');
  yield* walk(c, 24);
  yield* hatchUp(c);
  yield* walk(c, 30);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* until(c, () => c.has('earthAside'), 0, 600, 'Earth to step aside');
  yield* until(c, () => c.player('air').x > 17 * TILE, 0, 600, 'Air to go ahead');
  yield* walk(c, 18);                 // the gem on the way
  yield* hatchDown(c, 17 * TILE);     // into the well: the plate holds the middle door
  // The deepest door is Water's: first into the gated siding, once Air has gone back past.
  yield* until(c, () => c.has('berthed') && onLine(c.player('air')) && c.player('air').x < 11.5 * TILE,
    0, 4000, 'Air to go back past');
  yield* hatchUp(c, M_FLOOR);
  yield* walk(c, 24);
  yield* hatchUp(c);
  yield* walk(c, 32);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* until(c, () => c.has('earthAside'), 0, 600, 'Earth to step aside');
  yield* walk(c, 20);
  yield* until(c, () => c.ent('d1').s.open >= 30, 0, 2500, 'the first door');
  yield* walk(c, 24);
  yield* hatchUp(c);
  yield* walk(c, 26);                 // stand in the turbine: it holds the last door
  yield* until(c, () => c.has('berthed') && c.ent('gate').s.open >= 30, 0, 4000, 'the gate');
  // The gate is open and Air is at the head of the queue, but Air's door is the shallowest:
  // give up the place, go back down and all the way past the dead end, out of everybody's road.
  yield* walk(c, 24);
  yield* hatchDown(c, M_FLOOR);
  yield* walk(c, 11);
  yield* until(c, () => upstairs(c.player('earth')) && c.player('earth').x > 25 * TILE, 0, 4000, 'Earth to go up');
  yield* walk(c, 24);
  yield* hatchUp(c);
  yield* walk(c, 29);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* until(c, () => c.has('earthAside') && c.player('water').x > 15 * TILE, 0, 900, 'the others to move up');
  yield* walk(c, 16);
  // Earth has to come out of the dead end before Fire can go in.
  yield* until(c, () => onLine(c.player('earth')) && c.player('earth').x < 10 * TILE, 0, 1500, 'Earth to leave the siding');
  yield* walk(c, 12);
  yield* hatchUp(c);
  yield* walk(c, 15);                 // stand in the lava over the plate: it holds the first door
  // Out of the dead end, but not home before Water: hers is the deepest door.
  yield* until(c, () => c.has('berthed') && upstairs(c.player('water')) && c.player('water').x > 25 * TILE,
    0, 5000, 'Water to go up');
  yield* walk(c, 12);
  yield* hatchDown(c, M_FLOOR);
  yield* walk(c, 24);                 // over Water's well
  yield* hatchUp(c);
  yield* walk(c, 31);
};

// ---- Shortcuts that must fail ----

// Earth never goes behind the stone: once every door is held it walks the open line to the berth
// and stands on it itself. The berth is over lava.
/** @type {import('../../kit.mjs').Script} */
const earthStandsOnTheBerth = function* (c) {
  yield* walk(c, 12);
  yield* hatchUp(c);
  yield* walk(c, 13);
  c.flag('earthAside');
  yield* until(c, () => c.player('fire').x > 15.5 * TILE && c.player('air').x > 19.5 * TILE
    && c.player('water').y > 15 * TILE, 0, 1500, 'the party to go by');
  yield* walk(c, 12);
  yield* hatchDown(c, M_FLOOR);
  yield* walk(c, 9);
  yield* until(c, () => c.ent('d1').s.open >= 30 && c.ent('d2').s.open >= 30 && c.ent('d3').s.open >= 30,
    0, 2500, 'all three doors to be held');
  yield* walk(c, 37);
  yield* wait(c, 300);
};

// After the stone is berthed, everybody goes home in the order they arrive: Air, already at the
// head of the gated siding, takes the first door it comes to.
/** @type {import('../../kit.mjs').Script} */
const airKeepsItsPlace = function* (c) {
  yield* until(c, () => c.has('earthAside'), 0, 600, 'Earth to step aside');
  yield* walk(c, 20);
  yield* until(c, () => c.ent('d1').s.open >= 30, 0, 2500, 'the first door');
  yield* walk(c, 24);
  yield* hatchUp(c);
  yield* walk(c, 26);
  yield* until(c, () => c.has('berthed') && c.ent('gate').s.open >= 30, 0, 4000, 'the gate');
  yield* walk(c, 29);
};
/** @type {import('../../kit.mjs').Script} */
const waterStraightHome = function* (c) {
  yield* until(c, () => c.has('earthAside'), 0, 600, 'Earth to step aside');
  yield* until(c, () => c.player('air').x > 17 * TILE, 0, 600, 'Air to go ahead');
  yield* walk(c, 18);
  yield* hatchDown(c, 17 * TILE);
  yield* until(c, () => c.has('berthed'), 0, 4000, 'the stone');
  yield* wait(c, 120);
  yield* hatchUp(c, M_FLOOR);
  yield* walk(c, 24);
  yield* hatchUp(c);
  yield* walk(c, 32);
};

// Fire comes out of the dead end as soon as the stone is berthed and goes home before Water.
/** @type {import('../../kit.mjs').Script} */
const fireFirstHome = function* (c) {
  yield* until(c, () => c.has('earthAside') && c.player('water').x > 15 * TILE, 0, 900, 'the others to move up');
  yield* walk(c, 16);
  yield* until(c, () => onLine(c.player('earth')) && c.player('earth').x < 10 * TILE, 0, 1500, 'Earth to leave the siding');
  yield* walk(c, 12);
  yield* hatchUp(c);
  yield* walk(c, 15);
  yield* until(c, () => c.has('berthed') && onLine(c.player('air')) && c.player('air').x < 11.5 * TILE,
    0, 4000, 'the stone, and Air out of the way');
  yield* walk(c, 12);
  yield* hatchDown(c, M_FLOOR);
  yield* walk(c, 24);
  yield* hatchUp(c);
  yield* walk(c, 31);
};
/** @type {import('../../kit.mjs').Script} */
const waterAfterFire = function* (c) {
  yield* until(c, () => c.has('earthAside'), 0, 600, 'Earth to step aside');
  yield* until(c, () => c.player('air').x > 17 * TILE, 0, 600, 'Air to go ahead');
  yield* walk(c, 18);
  yield* hatchDown(c, 17 * TILE);
  yield* until(c, () => c.has('berthed') && upstairs(c.player('fire')) && c.player('fire').x > 25 * TILE
    && onLine(c.player('air')) && c.player('air').x < 11.5 * TILE, 0, 5000, 'Fire to go up');
  yield* hatchUp(c, M_FLOOR);
  yield* walk(c, 24);
  yield* hatchUp(c);
  yield* walk(c, 32);
};
/** @type {import('../../kit.mjs').Script} */
const earthAfterFire = function* (c) {
  // the intended Earth, but it goes up as soon as Fire is up (Water is still below)
  yield* walk(c, 12);
  yield* hatchUp(c);
  yield* walk(c, 13);
  c.flag('earthAside');
  yield* until(c, () => c.player('fire').x > 15.5 * TILE && c.player('air').x > 19.5 * TILE
    && c.player('water').y > 15 * TILE, 0, 1500, 'the party to go by');
  yield* walk(c, 12);
  yield* hatchDown(c, M_FLOOR);
  yield* walk(c, 5);
  yield* hatchUp(c);
  yield* walk(c, 1);
  yield* hatchDown(c, M_FLOOR);
  yield* until(c, () => c.ent('d1').s.open >= 30 && c.ent('d2').s.open >= 30 && c.ent('d3').s.open >= 30,
    0, 2500, 'all three doors to be held');
  yield* until(c, () => c.ent('stone').s.x >= 37 * TILE - 1 || c.tx > 36.3, IN_RIGHT, 2500, 'the stone to its berth');
  yield* until(c, () => c.ent('berth').s.on === 1, 0, 120, 'the berth');
  c.flag('berthed');
  yield* until(c, () => upstairs(c.player('water')) && c.player('water').x > 25 * TILE, 0, 3000, 'Water to go up');
  yield* walk(c, 24);
  yield* hatchUp(c);
  yield* walk(c, 30);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Earth stands on the berth itself instead of fetching the stone',
          scripts: { fire, water, air, earth: earthStandsOnTheBerth } },
        { name: 'Air keeps its place at the head of the gated siding and goes home first',
          scripts: { fire, earth, air: airKeepsItsPlace, water: waterStraightHome } },
        { name: 'Fire comes out of the dead end and goes home before Water',
          scripts: { fire: fireFirstHome, water: waterAfterFire, earth: earthAfterFire, air } },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      earth: 'Steps aside into the dead end, climbs back over the stone and pushes it the length of the line.',
      fire: 'Goes into the dead end only once Earth is out of it, and holds the first door from the lava at its bottom.',
      water: 'Holds the middle door from the well under the line, and waits there while Fire goes home first.',
      air: 'Holds the last door from the turbine in the gated siding, and is first through the gate.',
    },
  },
};
