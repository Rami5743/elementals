import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until } from '../../kit.mjs';
import { climbOnto, rideAlong } from '../_lib.mjs';

export const on = (c, id) => c.ent(id).s.on === 1;
export const grounded = (p) => p.grounded === 1;
const feetRow = (p) => (p.y + 30) / TILE;
export const inGallery = (p) => grounded(p) && feetRow(p) <= 7.01 && (p.x + 11) / TILE > 27.5;
export const inLoft = (p) => grounded(p) && feetRow(p) <= 5.01 && (p.x + 11) / TILE < 19;
export const inHall = (p) => grounded(p) && p.y > 15 * TILE;

/** Ride a gale up and steer right onto the ledge beside the top of the shaft. */
export function* rideUpAndRight(c, landed, what) {
  yield* until(c, () => landed(c.me), IN_RIGHT, 900, what);
}

/** In the loft: over the one-tile chute to Water's side of it. */
export function* hopTheChute(c) {
  yield* go(c, 14);
  yield* jump(c, 1, { steerUntil: 16.4 });
}

/** Ride a partner's head until `done`, then step off towards `dir` onto the floor. */
export function* rideThenStepOff(c, partner, done, dir, what) {
  yield* rideAlong(c, partner, done, 1800);
  yield* until(c, () => grounded(c.me) && c.bottom !== c.player(partner).y, dir, 300, what);
}

/** Fire: up on Earth's plate to light the torch, back down the chute, then carry Earth up. */
export const fire = function* (c) {
  yield* until(c, () => c.has('earthAtWestLip'), 0, 600, 'Earth in the mud');
  yield* go(c, 4);
  yield* climbOnto(c, 'earth');                                // the ferry: the mud gale is still
  c.flag('fireAboard');
  yield* rideAlong(c, 'earth', () => c.player('earth').x + 13 > 14.3 * TILE, 1200);
  yield* until(c, () => grounded(c.me) && c.tx > 15.3, IN_RIGHT, 300, 'Fire off at the east lip');
  c.flag('fireOff');
  yield* go(c, 22);                                            // onto the lava
  yield* until(c, () => on(c, 'lava_gale'), 0, 1200, 'Earth on the heavy plate');
  yield* go(c, 26.5, { noHop: true });                          // into the lava gale
  yield* until(c, () => c.me.y < 6 * TILE, 0, 600, 'the gale to lift Fire');
  yield* rideUpAndRight(c, inGallery, 'Fire into the gallery');
  yield* go(c, 31);                                            // the torch: the mud gale starts
  c.flag('torch');
  yield* jump(c, 0);                                           // his gem, over the torch
  yield* go(c, 38);                                            // down the chute
  yield* until(c, () => grounded(c.me) && c.me.y > 15 * TILE, 0, 600, 'Fire down the chute');
  yield* go(c, 22);                                            // back over the lava to the west lip
  c.flag('fireAtLip');
  yield* until(c, () => c.has('earthAboard'), 0, 3000, 'Earth aboard');
  yield* until(c, () => on(c, 'lava_gale'), 0, 3000, 'Water on her plate');
  yield* go(c, 26.5, { noHop: true });
  yield* until(c, () => c.me.y < 7 * TILE, 0, 600, 'the gale to lift Fire and Earth');
  yield* rideUpAndRight(c, inGallery, 'Fire and Earth into the gallery');
  c.flag('fireUp');
  yield* until(c, () => c.has('earthHome'), 0, 1200, 'Earth home');
  yield* go(c, 33);
};

/** Water: thrown up the mud gale from Earth's head, then keeps the lava gale on from the loft. */
export const water = function* (c) {
  yield* until(c, () => c.has('earthAtMud'), 0, 3000, 'Earth at the mud');
  yield* go(c, 4);
  yield* climbOnto(c, 'earth');
  c.flag('waterAboard');
  yield* rideAlong(c, 'earth', () => !grounded(c.me) && c.me.y < 15 * TILE, 1200);
  yield* until(c, () => c.me.y < 12 * TILE, 0, 600, 'the mud gale to lift Water');
  yield* until(c, () => c.cx < 9.75 * TILE || c.me.y < 9 * TILE, IN_LEFT, 120, 'Water steering west in the gale');
  yield* until(c, () => c.me.y < 5 * TILE, 0, 600, 'the mud gale to carry Water up');
  yield* rideUpAndRight(c, inLoft, 'Water into the loft');
  c.flag('waterUp');
  yield* hopTheChute(c);
  yield* go(c, 17);                                            // into her pocket
  yield* until(c, () => c.has('earthHome') && c.has('fireUp'), 0, 3000, 'Fire and Earth up');
  yield* go(c, 19);
};

/** Earth: holds Fire's wind, then throws Water, then rides up on Fire as cargo. */
export const earth = function* (c) {
  yield* go(c, 5);                                             // into the mud at the west lip
  c.flag('earthAtWestLip');
  yield* until(c, () => c.has('fireAboard'), 0, 600, 'Fire aboard');
  yield* go(c, 14, { noHop: true });                            // ferry Fire under the still shaft
  yield* until(c, () => c.has('fireOff'), 0, 600, 'Fire off');
  yield* go(c, 17);
  yield* jump(c, 0);                                           // his gem
  yield* go(c, 19);                                            // the heavy plate: lava gale on
  yield* until(c, () => c.has('torch'), 0, 1800, 'the torch');
  yield* go(c, 5, { noHop: true });                             // back through the mud to the west lip
  c.flag('earthAtMud');
  yield* until(c, () => c.has('waterAboard'), 0, 1200, 'Water aboard');
  yield* go(c, 9.5, { noHop: true });                           // into the mud gale
  yield* until(c, () => c.has('waterUp'), 0, 1200, 'Water up');
  yield* go(c, 21);                                            // back to the lava lip
  yield* until(c, () => c.has('fireAtLip'), 0, 3000, 'Fire at the lava lip');
  yield* climbOnto(c, 'fire');
  c.flag('earthAboard');
  yield* rideAlong(c, 'fire', () => inGallery(c.me) || (grounded(c.me) && c.me.y < 7 * TILE && c.bottom !== c.player('fire').y), 1800);
  yield* until(c, () => c.bottom !== c.player('fire').y, IN_RIGHT, 600, 'Earth off Fire');
  yield* go(c, 35);
  c.flag('earthHome');
};

// ---- Shortcuts that must fail ----

/** Earth ferries Fire over, holds the plate, and Fire lights the torch: the common opening. */
const openFire = function* (c) {
  yield* until(c, () => c.has('earthAtWestLip'), 0, 600, 'Earth in the mud');
  yield* go(c, 4);
  yield* climbOnto(c, 'earth');
  c.flag('fireAboard');
  yield* rideThenStepOff(c, 'earth', () => c.player('earth').x + 13 > 14.3 * TILE, IN_RIGHT, 'Fire off east');
  c.flag('fireOff');
  yield* go(c, 22);
  yield* until(c, () => on(c, 'lava_gale'), 0, 1200, 'the lava gale');
  yield* go(c, 26.5, { noHop: true });
  yield* rideUpAndRight(c, inGallery, 'Fire into the gallery');
  yield* go(c, 31);
  c.flag('torch');
};
const openEarth = function* (c) {
  yield* go(c, 5);
  c.flag('earthAtWestLip');
  yield* until(c, () => c.has('fireAboard'), 0, 600, 'Fire aboard');
  yield* go(c, 14, { noHop: true });
  yield* until(c, () => c.has('fireOff'), 0, 600, 'Fire off');
  yield* go(c, 19);
  yield* until(c, () => c.has('torch'), 0, 1800, 'the torch');
};

/** Water takes a running jump off the west bank at the mud gale, with the gale blowing. */
const waterLeapsForTheGale = function* (c) {
  yield* until(c, () => c.has('torch'), 0, 3000, 'the torch');
  yield* go(c, 1);
  yield* until(c, () => c.tx > 4.6, IN_RIGHT, 200, 'Water to the lip');
  yield* until(c, () => inLoft(c.me), IN_RIGHT | IN_JUMP, 600, 'Water into the loft by herself');
};

/** Earth wades into the mud gale and hops in it, hoping it will take him. */
const earthHopsInTheMudGale = function* (c) {
  yield* openEarth(c);
  yield* go(c, 9.5, { noHop: true });
  for (let t = 0; t < 900; t++) {
    if (c.me.y < 10 * TILE) return;
    yield (t % 40 < 20 ? IN_JUMP : 0);
  }
  throw new Error('the mud gale never lifted Earth');
};

/** The obvious plan: Earth ferries both over and holds his plate, Fire flies Water up the lava gale. */
const earthFerriesBoth = function* (c) {
  yield* go(c, 5);
  c.flag('earthAtWestLip');
  yield* until(c, () => c.has('fireAboard'), 0, 600, 'Fire aboard');
  yield* go(c, 14, { noHop: true });
  yield* until(c, () => c.has('fireOff'), 0, 600, 'Fire off');
  yield* go(c, 5, { noHop: true });
  c.flag('earthBack');
  yield* until(c, () => c.has('waterAboard'), 0, 600, 'Water aboard');
  yield* go(c, 14, { noHop: true });
  yield* until(c, () => c.has('waterOff'), 0, 600, 'Water off');
  yield* go(c, 19);                                            // lava gale on
  yield* until(c, () => c.has('torch'), 0, 3000, 'the torch');
  yield* go(c, 21);                                            // and now he wants a ride too
  yield* until(c, () => c.has('fireAtLip'), 0, 3000, 'Fire back at the lip');
  yield* climbOnto(c, 'fire');
  c.flag('earthAboard');
};
const fireFliesWaterUp = function* (c) {
  yield* until(c, () => c.has('earthAtWestLip'), 0, 600, 'Earth in the mud');
  yield* go(c, 4);
  yield* climbOnto(c, 'earth');
  c.flag('fireAboard');
  yield* rideThenStepOff(c, 'earth', () => c.player('earth').x + 13 > 14.3 * TILE, IN_RIGHT, 'Fire off east');
  c.flag('fireOff');
  yield* go(c, 22);
  c.flag('fireWaiting');
  yield* until(c, () => c.has('waterOnFire') && on(c, 'lava_gale'), 0, 3000, 'Water aboard and the wind');
  yield* go(c, 26.5, { noHop: true });
  yield* rideUpAndRight(c, inGallery, 'Fire and Water into the gallery');
  yield* go(c, 31);
  c.flag('torch');
  yield* go(c, 38);
  yield* until(c, () => inHall(c.me), 0, 600, 'Fire down the chute');
  yield* go(c, 22);
  c.flag('fireAtLip');
  yield* until(c, () => c.has('earthAboard'), 0, 3000, 'Earth aboard');
  yield* go(c, 26.5, { noHop: true });
  yield* until(c, () => c.me.y < 12 * TILE, 0, 900, 'a wind to lift Fire and Earth (Earth is off his plate, Water is not in the loft)');
  yield* rideUpAndRight(c, inGallery, 'Fire and Earth into the gallery');
};
const waterRidesFire = function* (c) {
  yield* until(c, () => c.has('earthBack'), 0, 1200, 'Earth back for her');
  yield* go(c, 4);
  yield* climbOnto(c, 'earth');
  c.flag('waterAboard');
  yield* rideThenStepOff(c, 'earth', () => c.player('earth').x + 13 > 14.3 * TILE, IN_RIGHT, 'Water off east');
  c.flag('waterOff');
  yield* go(c, 21);
  yield* until(c, () => c.has('fireWaiting'), 0, 1200, 'Fire in the lava');
  yield* climbOnto(c, 'fire');
  c.flag('waterOnFire');
  yield* rideThenStepOff(c, 'fire', () => inGallery(c.player('fire')), IN_RIGHT, 'Water into the gallery');
  // The loft (her plate) is out of reach from the gallery: she can only wait here.
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [
        { name: 'Water jumps off the west bank into the mud gale', scripts: { fire: openFire, earth: openEarth, water: waterLeapsForTheGale } },
        { name: 'Earth hops in the mud gale to be lifted', scripts: { fire: openFire, earth: earthHopsInTheMudGale } },
        { name: 'Fire flies Water up the lava gale on Earth\'s plate, then fetches Earth', scripts: { fire: fireFliesWaterUp, earth: earthFerriesBoth, water: waterRidesFire } },
      ],
    },
  ],
  roles: {
    'fire,water,earth': {
      fire: 'Flies up the lava gale on Earth\'s plate to light the torch, comes back down, and carries Earth up.',
      water: 'Is thrown up the mud gale from Earth\'s head and keeps the lava gale blowing from the loft.',
      earth: 'Powers Fire\'s first flight, throws Water up the mud gale, and rides up last on Fire.',
    },
  },
};
