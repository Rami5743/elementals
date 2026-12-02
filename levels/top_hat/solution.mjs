// Top Hat: the wind lifts anybody bareheaded and nobody wearing the crate. Fire's door is in a niche
// at the foot of the windwell, so he can only walk in wearing the crate; Water's door upstairs is held
// by the plate on the well floor, which only the crate (worn, or left lying there) can press.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, drop } from '../../kit.mjs';

const standsOn = (c, row) => c.me.grounded === 1 && c.bottom === row * TILE;

/** Walk into a wind column from the side, let it lift you, and step off onto the gallery. */
function* rideUp(c, enterDir, edge, offDir, what) {
  yield* until(c, () => (enterDir === IN_RIGHT ? c.tx > edge : c.tx < edge), enterDir, 600, `${what}: walk into the wind`);
  yield* until(c, () => c.me.y < 5 * TILE, 0, 600, `${what}: the wind to lift`);
  yield* until(c, () => standsOn(c, 8), offDir, 600, `${what}: step off onto the gallery`);
}

/** Straight up out of the shaft from the step, then steer onto the hall floor beside it. */
function* climbOut(c, dir, what) {
  yield* go(c, 25, { tol: 3 });
  for (let k = 0; k < 4; k++) yield 0;
  for (let k = 0; k < 16; k++) yield IN_JUMP;
  yield* until(c, () => standsOn(c, 17), dir, 120, what);
}

/** Jump straight up out of a notch, then steer over the post beside it until standing on row. */
function* hopOut(c, dir, row, what) {
  for (let k = 0; k < 4; k++) yield 0;
  for (let k = 0; k < 12; k++) yield IN_JUMP;
  yield* until(c, () => standsOn(c, row), dir, 150, what);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // 1. Bareheaded up the well, off to the east, to the gallery plate: the crawlway door opens.
  yield* rideUp(c, IN_RIGHT, 16.7, IN_RIGHT, 'Fire up the well');
  yield* go(c, 27);
  c.flag('fire-on-pu');
  // 3. Water has dropped the hat on the well floor, come out of the crawlway and up the chimney.
  //    Give her the plate, and go down the hole into the east hall.
  yield* until(c, () => c.has('water-waiting'), 0, 4000, 'Water to come back with her gem');
  yield* until(c, () => standsOn(c, 8) && c.tx > 31.3, IN_RIGHT, 600, 'Fire to cross the top of the chimney');
  yield* go(c, 37);
  yield* until(c, () => standsOn(c, 17), 0, 200, 'Fire to drop into the east hall');
  yield* until(c, () => standsOn(c, 17) && c.tx < 28.3, IN_LEFT, 600, 'Fire to cross the foot of the chimney');
  // 4. Down the hole in the hall floor and west along the crawlway (Water holds its door) to the
  //    cell under the well floor.
  yield* go(c, 25);
  yield* until(c, () => standsOn(c, 19), 0, 120, 'Fire to get down into the crawlway');
  yield* until(c, () => c.ent('dp').s.open >= 32, 0, 1200, 'the crawlway door');
  yield* go(c, 18);
  // 5. Up under the crate: Fire wears it, standing on the well floor, and the wind cannot take him.
  yield* jump(c, 0);
  yield* until(c, () => standsOn(c, 17), 0, 120, 'Fire to come up onto the well floor');
  c.flag('fire-on-pg');
  // 6. Stay on the plate until Water is through her door; then into the niche, hat and all.
  yield* until(c, () => c.player('water').inDoor === 1, 0, 3000, 'Water to get home');
  yield* go(c, 21);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // 1. Bareheaded up the well behind Fire, off to the west.
  yield* until(c, () => c.player('fire').y < 11 * TILE, 0, 600, 'Fire to go up the well');
  yield* rideUp(c, IN_RIGHT, 16.7, IN_LEFT, 'Water up the well');
  // 2. Into the pool in the gallery floor, under the grating, and up through it: she wears the crate.
  yield* go(c, 10);
  yield* jump(c, 0);
  yield* until(c, () => standsOn(c, 6), 0, 120, 'Water to land on the hat stand');
  yield* hopOut(c, IN_RIGHT, 8, 'Water to hop out of the stand');
  // 3. Into the well wearing it: the wind cannot hold her, and she falls to the well floor.
  yield* until(c, () => c.has('fire-on-pu'), 0, 3000, 'Fire to hold the crawlway door');
  yield* until(c, () => c.tx > 16.6, IN_RIGHT, 300, 'Water to walk into the well');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 16 * TILE, 0, 300, 'Water to fall to the well floor');
  yield* until(c, () => c.me.grounded === 1 && c.bottom > 16.5 * TILE && c.tx > 17.9, IN_RIGHT, 120, 'Water to step down into the notch');
  yield* go(c, 18, { tol: 4 });
  // 4. Drop through the grating: the crate stays on the plate. Out along the crawlway.
  yield* drop(c);
  yield* until(c, () => standsOn(c, 19), 0, 120, 'Water to land under the well floor');
  yield* climbOut(c, IN_RIGHT, 'Water to climb into the east hall');
  // 5. Bareheaded up the chimney, off to the east of it.
  yield* rideUp(c, IN_RIGHT, 28.8, IN_RIGHT, 'Water up the chimney');
  c.flag('water-up');
  // 6. While Fire holds the crawlway, her gem at the east end, then over his head to wait.
  yield* go(c, 35);
  yield* until(c, () => standsOn(c, 8) && c.tx < 28.4, IN_LEFT, 600, 'Water to cross the top of the chimney');
  yield* go(c, 28.6);
  yield* jump(c, -1, { steerUntil: 25.4 });
  yield* go(c, 25);
  c.flag('water-waiting');
  // 7. Fire goes down the hole: take the plate, so that he can get into the crawlway.
  yield* until(c, () => c.player('fire').y > 9 * TILE, 0, 900, 'Fire to drop down the hole');
  yield* go(c, 27);
  // 8. Fire wears the hat on the well floor plate: her door is open. West over the well, home.
  yield* until(c, () => c.has('fire-on-pg'), 0, 3000, 'Fire to hold the well plate');
  yield* go(c, 21.2);
  yield* until(c, () => standsOn(c, 8) && c.tx < 15.3, IN_LEFT, 600, 'Water to cross the top of the well');
  yield* until(c, () => c.ent('dw').s.open >= 128, 0, 600, 'her door');
  yield* go(c, 1);
};

// ---- Shortcuts that must fail -------------------------------------------------------------------

const idle = function* (c) { for (;;) yield 0; };
// Fire rides up and stands aside at the east end of the gallery, off the plate.
const fireAside = function* (c) {
  yield* rideUp(c, IN_RIGHT, 16.7, IN_RIGHT, 'Fire up the well');
  yield* go(c, 33);
  yield* idle(c);
};

// 1. Fire walks straight into his niche bareheaded: the wind takes him up the well first.
/** @type {import('../../kit.mjs').Script} */
const fireHomeBareheaded = function* (c) {
  yield* until(c, () => c.tx > 20.9 && standsOn(c, 17), IN_RIGHT, 900, 'Fire to walk into his niche bareheaded');
};

// 2. Fire takes the hat from Water's stand by jumping in from beside the pool.
/** @type {import('../../kit.mjs').Script} */
const fireRaidsTheStand = function* (c) {
  yield* rideUp(c, IN_RIGHT, 16.7, IN_LEFT, 'Fire up the well');
  yield* go(c, 7);
  yield* jump(c, 1, { steerUntil: 10.2 });
  yield* until(c, () => standsOn(c, 6), IN_RIGHT, 300, 'Fire to come up onto the hat stand');
};

// 3. Water leaves the hat on the plate with nobody holding the crawlway door: she cannot get out
//    except back up through the grating, which puts the hat straight back on her head.
/** @type {import('../../kit.mjs').Script} */
const waterAlone = function* (c) {
  yield* until(c, () => c.player('fire').y < 11 * TILE, 0, 600, 'Fire to go up the well');
  yield* rideUp(c, IN_RIGHT, 16.7, IN_LEFT, 'Water up the well');
  yield* go(c, 10);
  yield* jump(c, 0);
  yield* until(c, () => standsOn(c, 6), 0, 120, 'Water to land on the hat stand');
  yield* hopOut(c, IN_RIGHT, 8, 'Water to hop out of the stand');
  yield* until(c, () => c.tx > 16.6, IN_RIGHT, 300, 'Water to walk into the well');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 16 * TILE, 0, 300, 'Water to fall to the well floor');
  yield* until(c, () => c.me.grounded === 1 && c.bottom > 16.5 * TILE && c.tx > 17.9, IN_RIGHT, 120, 'Water to step down into the notch');
  yield* go(c, 18, { tol: 4 });
  yield* drop(c);
  yield* until(c, () => standsOn(c, 19), 0, 120, 'Water to land under the well floor');
  yield* go(c, 25);
};

// 4. Water goes home as soon as the crate lies on the plate (her door is open): then nobody is left
//    to hold the crawlway door for Fire, and the hat stays out of his reach.
/** @type {import('../../kit.mjs').Script} */
const waterHomeFirst = function* (c) {
  const it = water(c);
  for (;;) {
    if (c.has('water-up')) break;
    const r = it.next();
    if (r.done) return;
    yield r.value;
  }
  yield* go(c, 28.6);
  yield* jump(c, -1, { steerUntil: 25.4 });
  yield* go(c, 21.2);
  yield* until(c, () => standsOn(c, 8) && c.tx < 15.3, IN_LEFT, 600, 'Water to cross the top of the well');
  yield* go(c, 1);
};
/** @type {import('../../kit.mjs').Script} */
const fireAfterWater = function* (c) {
  yield* rideUp(c, IN_RIGHT, 16.7, IN_RIGHT, 'Fire up the well');
  yield* go(c, 27);
  c.flag('fire-on-pu');
  yield* until(c, () => c.player('water').inDoor === 1, 0, 4000, 'Water to get home');
  yield* until(c, () => standsOn(c, 8) && c.tx > 31.3, IN_RIGHT, 600, 'Fire to cross the top of the chimney');
  yield* go(c, 37);
  yield* until(c, () => standsOn(c, 17), 0, 200, 'Fire to drop into the east hall');
  yield* until(c, () => standsOn(c, 17) && c.tx < 28.3, IN_LEFT, 600, 'Fire to cross the foot of the chimney');
  yield* go(c, 25);
  yield* until(c, () => standsOn(c, 19), 0, 120, 'Fire to get down into the crawlway');
  yield* go(c, 18);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire, water },
      shortcuts: [
        { name: 'Fire walks into his niche bareheaded', scripts: { fire: fireHomeBareheaded, water: idle }, maxTicks: 1500 },
        { name: "Fire takes the hat from Water's stand", scripts: { fire: fireRaidsTheStand, water: idle }, maxTicks: 1500 },
        { name: 'Water leaves the hat on the plate with nobody on the gallery plate', scripts: { fire: fireAside, water: waterAlone }, maxTicks: 2000 },
        { name: 'Water goes home while the crate holds her door', scripts: { fire: fireAfterWater, water: waterHomeFirst } },
      ],
    },
  ],
  roles: {
    'fire,water': {
      fire: 'rides the wind up to open the crawlway, fetches the hat from under the well floor, holds the plate in it, and goes home in it',
      water: 'puts the hat on in her pool upstairs, rides it down the well, leaves it on the well floor plate, then holds the crawlway door so Fire can fetch it',
    },
  },
};
