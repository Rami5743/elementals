import { IN_LEFT, IN_RIGHT, TILE, go, until, wait } from '../../kit.mjs';
import { climbOnto, rideAlong } from '../_lib.mjs';

const on = (c, id) => c.ent(id).s.on === 1;
const grounded = (p) => p.grounded === 1;
const feetRow = (p) => (p.y + 30) / TILE;
const inGallery = (p) => grounded(p) && feetRow(p) <= 7.01 && (p.x + 11) / TILE > 27.5;
const inLoft = (p) => grounded(p) && feetRow(p) <= 5.01 && (p.x + 11) / TILE < 18;

/** Ride a gale up and steer right onto the ledge beside the top of the shaft. */
function* rideUpAndRight(c, landed, what) {
  yield* until(c, () => landed(c.me), IN_RIGHT, 900, what);
}

/** Fire: up on Earth's plate to light the torch, back down the chute, then carry Earth up. */
export const fire = function* (c) {
  yield* go(c, 22);                                            // onto the lava
  yield* until(c, () => on(c, 'lava_gale'), 0, 1200, 'Earth on the heavy plate');
  yield* go(c, 26.5, { noHop: true });                          // into the lava gale
  yield* until(c, () => c.me.y < 6 * TILE, 0, 600, 'the gale to lift Fire');
  yield* rideUpAndRight(c, inGallery, 'Fire into the gallery');
  yield* go(c, 31);                                            // the torch: the mud gale starts
  c.flag('torch');
  yield* go(c, 33);                                            // down the chute
  yield* until(c, () => grounded(c.me) && c.me.y > 15 * TILE, 0, 600, 'Fire down the chute');
  yield* go(c, 22);                                            // back over the lava to the west lip
  c.flag('fireAtLip');
  yield* until(c, () => c.has('earthAboard'), 0, 3000, 'Earth aboard');
  yield* until(c, () => on(c, 'lava_gale'), 0, 3000, 'Water on her plate');
  yield* go(c, 26.5, { noHop: true });
  yield* until(c, () => c.me.y < 7 * TILE, 0, 600, 'the gale to lift Fire and Earth');
  yield* rideUpAndRight(c, inGallery, 'Fire and Earth into the gallery');
  yield* go(c, 32);
  c.flag('fireUp');
  yield* until(c, () => c.has('earthHome'), 0, 1200, 'Earth home');
  yield* go(c, 35);
};

/** Water: thrown up the mud gale from Earth's head, then keeps the lava gale on from the loft. */
export const water = function* (c) {
  yield* until(c, () => c.has('earthAtMud'), 0, 3000, 'Earth at the mud');
  yield* go(c, 13);
  yield* climbOnto(c, 'earth');
  c.flag('waterAboard');
  yield* rideAlong(c, 'earth', () => !grounded(c.me) && c.me.y < 15 * TILE, 1200);
  yield* until(c, () => c.me.y < 5 * TILE, 0, 600, 'the mud gale to lift Water');
  yield* rideUpAndRight(c, inLoft, 'Water into the loft');
  c.flag('waterUp');
  yield* go(c, 12);                                            // into her pocket, on the plate
  yield* until(c, () => c.has('earthHome') && c.has('fireUp'), 0, 3000, 'Fire and Earth up');
  yield* go(c, 15);
};

/** Earth: holds Fire's wind, then throws Water, then rides up on Fire as cargo. */
export const earth = function* (c) {
  yield* go(c, 19);                                            // the heavy plate: lava gale on
  yield* until(c, () => c.has('torch'), 0, 1800, 'the torch');
  yield* go(c, 12);                                            // the east lip of the mud
  c.flag('earthAtMud');
  yield* until(c, () => c.has('waterAboard'), 0, 1200, 'Water aboard');
  yield* go(c, 7.5, { noHop: true });                           // into the mud gale
  yield* until(c, () => c.has('waterUp'), 0, 1200, 'Water up');
  yield* go(c, 21);                                            // back to the lava lip
  yield* until(c, () => c.has('fireAtLip'), 0, 3000, 'Fire at the lava lip');
  yield* climbOnto(c, 'fire');
  c.flag('earthAboard');
  yield* rideAlong(c, 'fire', () => inGallery(c.me) || (grounded(c.me) && c.me.y < 7 * TILE && c.bottom !== c.player('fire').y), 1800);
  yield* until(c, () => c.has('fireUp') || (c.me.x + 13) / TILE > 31, IN_RIGHT, 600, 'Earth into the gallery');
  yield* go(c, 37);
  c.flag('earthHome');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    { elements: ['fire', 'water', 'earth'], scripts: { fire, water, earth } },
  ],
  roles: {
    'fire,water,earth': {
      fire: 'Flies up the lava gale on Earth\'s plate to light the torch, comes back down, and carries Earth up.',
      water: 'Is thrown up the mud gale from Earth\'s head and keeps the lava gale blowing from the loft.',
      earth: 'Powers Fire\'s first flight, throws Water up the mud gale, and rides up last on Fire.',
    },
  },
};
