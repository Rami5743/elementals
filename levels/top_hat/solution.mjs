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

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // 1. Bareheaded up the well; the gem at the west end of the gallery.
  yield* rideUp(c, IN_RIGHT, 16.7, IN_LEFT, 'Fire up the well');
  yield* go(c, 2);
  // 2. Back east over the top of the well to the gallery plate: the crawlway door opens.
  yield* go(c, 15);
  yield* until(c, () => standsOn(c, 8) && c.tx > 21.5, IN_RIGHT, 600, 'Fire to cross the top of the well');
  yield* go(c, 22.6);
  yield* jump(c, 1, { steerUntil: 25.6 });
  yield* go(c, 27);
  c.flag('fire-on-pu');
  // 3. Water has dropped the hat on the well floor, come out of the crawlway and up the chimney.
  //    Give her the plate, and go down the hole into the east hall.
  yield* until(c, () => c.has('water-up'), 0, 4000, 'Water to come up the chimney');
  yield* go(c, 24);
  yield* until(c, () => standsOn(c, 17), IN_LEFT, 200, 'Fire to drop into the east hall');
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
  // 1. Into the pool, under the grating, and up through it: Water is wearing the crate.
  yield* go(c, 5);
  yield* jump(c, 0);
  yield* until(c, () => standsOn(c, 15), 0, 120, 'Water to land on the hat stand');
  yield* until(c, () => standsOn(c, 17), IN_RIGHT, 120, 'Water to come down off the stand');
  // 2. Out onto the floor of the well: the hat keeps her on the ground.
  yield* until(c, () => c.has('fire-on-pu'), 0, 3000, 'Fire to hold the crawlway door');
  yield* go(c, 18);
  // 3. Drop through the grating: the crate stays on the plate. Out along the crawlway.
  yield* drop(c);
  yield* until(c, () => standsOn(c, 19), 0, 120, 'Water to land under the well floor');
  yield* climbOut(c, IN_RIGHT, 'Water to climb into the east hall');
  // 4. Bareheaded up the chimney, off to the east of it.
  yield* rideUp(c, IN_RIGHT, 28.8, IN_RIGHT, 'Water up the chimney');
  yield* go(c, 33);
  c.flag('water-up');
  // 5. Fire goes down the hole: take the plate, so that he can get into the crawlway.
  yield* until(c, () => c.player('fire').y > 9 * TILE, 0, 600, 'Fire to drop down the hole');
  yield* go(c, 31);
  yield* until(c, () => standsOn(c, 8) && c.tx < 28.3, IN_LEFT, 600, 'Water to cross the top of the chimney');
  yield* go(c, 27);
  // 6. Fire wears the hat on the well floor plate: her door is open. Back over the chimney, home.
  yield* until(c, () => c.has('fire-on-pg') && c.ent('dw').s.open >= 128, 0, 3000, 'Fire to hold the well plate');
  yield* until(c, () => standsOn(c, 8) && c.tx > 31.5, IN_RIGHT, 600, 'Water to cross the chimney again');
  yield* go(c, 38);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire, water },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water': {
      fire: 'rides the wind up to open the crawlway, fetches the hat from under the well floor, holds the plate in it, and goes home in it',
      water: 'puts the hat on in her pool, leaves it on the well floor plate, then holds the crawlway door so Fire can fetch it',
    },
  },
};
