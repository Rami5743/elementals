import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, interact, jump, leap, until, wait, waitFlag } from '../../kit.mjs';

const ent = (c, id) => c.ent(id);
const gone = (c, id) => ent(c, id).s.gone === 1;
const dOpen = (c) => ent(c, 'D').s.open >= 30;

/** Up the stair at the left: onto the step, then up into the gallery. */
function* climbToGallery(c) {
  yield* go(c, 3);
  yield* leap(c, 2, 14); // onto the one-tile step
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'landing on the step');
  yield* go(c, 1.6, { noHop: true });
  yield* wait(c, 4);
  // jump straight up the shaft and steer right onto the gallery floor
  let steer = false;
  for (let t = 0; t < 80; t++) {
    if (c.bottom <= 5 * TILE - 2) steer = true;
    yield (t < 22 ? IN_JUMP : 0) | (steer ? IN_RIGHT : 0);
    if (t > 4 && c.me.grounded === 1) break;
  }
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 5 * TILE + 1, IN_RIGHT, 80, 'reaching the gallery');
}

/** Through the door into the room, then down onto its floor. */
function* intoRoom(c, wait, x) {
  yield* go(c, wait);
  yield* until(c, () => dOpen(c), 0, 3000, 'the door to open');
  yield* until(c, () => c.tx >= 18.4, IN_RIGHT, 300, 'through the door');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing in the room');
  if (x) yield* go(c, x);
}

function* toExits(c, x) {
  yield* until(c, () => c.me.grounded === 1 && c.bottom > 9 * TILE, 0, 400, 'landing in the hall');
  yield* until(c, () => ent(c, 'X').s.open >= 90, 0, 600, 'gate X');
  yield* go(c, x);
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* waitFlag(c, 'water-up');
  yield* climbToGallery(c);
  c.flag('air-up');
  yield* intoRoom(c, 14, 23);
  yield* jump(c, 1, { hold: 30, steerUntil: 24 }); // onto the pillar
  yield* go(c, 24);
  yield* interact(c); // the lever: X's second key
  yield* waitFlag(c, 'pound');
  yield* go(c, 22.5); // off the pillar into the hole
  yield* toExits(c, 29);
  yield* leap(c, 35, 30);
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* climbToGallery(c);
  c.flag('water-up');
  yield* intoRoom(c, 15, 0);
  yield* go(c, 18.3);
  yield* jump(c, 1, { hold: 30, steerUntil: 19 }); // onto the ledge, onto the pad
  yield* go(c, 19);
  c.flag('water-on-pad');
  yield* waitFlag(c, 'earth-across');
  yield* go(c, 25.2); // walk off the ledge into the hole
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE - 1, IN_LEFT, 400, 'landing in the hall');
  yield* go(c, 35);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* waitFlag(c, 'air-up');
  yield* climbToGallery(c);
  c.flag('fire-up');
  yield* intoRoom(c, 13, 22); // passes the torch on the way
  yield* waitFlag(c, 'pound');
  yield* toExits(c, 29);
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // the stone into the siding, onto the plate at its end
  yield* until(c, () => ent(c, 'stone').s.x >= 12 * TILE - 1, IN_RIGHT, 600, 'the stone onto the plate');
  yield* waitFlag(c, 'fire-up');
  yield* climbToGallery(c);
  yield* intoRoom(c, 12, 20.5);
  yield* waitFlag(c, 'water-on-pad');
  // pound: jump, then Down in the air
  for (let t = 0; t < 120; t++) {
    yield (t < 14 ? IN_JUMP : 0) | (t >= 18 && t < 22 ? IN_DOWN : 0);
    if (gone(c, 'slab')) break;
  }
  c.flag('pound');
  yield* toExits(c, 29);
  yield* go(c, 38);
  c.flag('earth-across');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'water', 'earth', 'air'], scripts: { fire, water, earth, air } }],
  roles: {
    'fire,water,earth,air': {
      fire: 'Lights the torch that is the door\'s second key.',
      water: 'Stays up on the ledge to freeze the pool below, and comes down last.',
      earth: 'Puts the stone on the plate in the siding and breaks the floor from the room.',
      air: 'TBD',
    },
  },
};
