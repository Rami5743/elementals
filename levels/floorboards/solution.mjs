import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, interact, jump, until, wait, waitFlag } from '../../kit.mjs';

const ent = (c, id) => c.ent(id);
const gone = (c, id) => ent(c, id).s.gone === 1;
const dOpen = (c) => ent(c, 'D').s.open >= 30;
const stoneOnPlate = (c) => ent(c, 'stone').s.x >= 12 * TILE - 1;

/** Up the stair at the left: onto the two-tile step, then up into the gallery. */
function* climbToGallery(c) {
  yield* go(c, 3);
  yield* jump(c, -1, { hold: 30, steerUntil: 1.6 }); // onto the step
  yield* go(c, 1.6, { noHop: true });
  yield* wait(c, 4);
  let steer = false;
  for (let t = 0; t < 80; t++) {
    if (c.bottom <= 4 * TILE - 2) steer = true;
    yield (t < 22 ? IN_JUMP : 0) | (steer ? IN_RIGHT : 0);
    if (t > 4 && c.me.grounded === 1) break;
  }
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 4 * TILE + 1, IN_RIGHT, 80, 'reaching the gallery');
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
const water = function* (c) {
  yield* climbToGallery(c);
  c.flag('water-up');
  yield* intoRoom(c, 15, 20); // first in, onto her freeze pad: the ford in the siding freezes
  c.flag('water-on-pad');
  yield* waitFlag(c, 'pound');
  yield* toExits(c, 35);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* waitFlag(c, 'water-up');
  yield* climbToGallery(c);
  c.flag('air-up');
  yield* intoRoom(c, 14, 23);
  yield* jump(c, 1, { hold: 30, steerUntil: 24 }); // onto the ledge
  yield* go(c, 24);
  yield* interact(c); // the lever: X's second key
  yield* waitFlag(c, 'pound');
  yield* go(c, 22.5); // off the ledge into the hole
  yield* toExits(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* waitFlag(c, 'air-up');
  yield* climbToGallery(c);
  c.flag('fire-up'); // lights the torch on the way along the gallery
  yield* intoRoom(c, 13, 22);
  yield* waitFlag(c, 'pound');
  yield* toExits(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'fire-up');
  yield* climbToGallery(c);
  // along the gallery to the grating, and down the chute: Earth himself is the door's first key
  yield* go(c, 11, { noHop: true });
  yield* until(c, () => c.bottom >= 8 * TILE - 1 && c.me.grounded === 1, IN_DOWN, 120, 'down the chute');
  yield* go(c, 12);
  yield* waitFlag(c, 'water-on-pad');
  yield* until(c, () => ent(c, 'ford').s.on === 1, 0, 300, 'the ford to freeze');
  // back over the frozen ford to the lobby, over the stone, and push it all the way to the plate
  yield* go(c, 8.5);
  yield* go(c, 4.5);
  yield* until(c, () => stoneOnPlate(c), IN_RIGHT, 900, 'the stone onto the plate');
  // up again, and through the door the stone now holds
  yield* go(c, 3);
  yield* climbToGallery(c);
  yield* intoRoom(c, 15, 21);
  for (let t = 0; t < 120; t++) {
    yield (t < 14 ? IN_JUMP : 0) | (t >= 18 && t < 22 ? IN_DOWN : 0);
    if (gone(c, 'slab')) break;
  }
  c.flag('pound');
  yield* toExits(c, 38);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'water', 'earth', 'air'], scripts: { fire, water, earth, air } }],
  roles: {
    'fire,water,earth,air': {
      fire: "Lights the torch that is the door's second key.",
      water: 'Goes in first and freezes the ford in the siding from her pad in the room.',
      earth: 'Holds the door himself, then fetches the stone over the ice, then breaks the floor.',
      air: "Pulls the lever on the ledge in the room: the last gate's second key.",
    },
  },
};
