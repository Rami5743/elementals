import { IN_LEFT, IN_RIGHT, TILE, climbOnto, go, until, wait } from '../../kit.mjs';

const X = (p) => (p.x + 11) / TILE;        // rough centre column of a player
const on = (c, id) => c.ent(id).s.on === 1;
const grounded = (p) => p.grounded === 1;

/** Air's centre column. */
const airX = (c) => X(c.player('air'));

/** Earth: make the wind, give it up for the turbine door, then ride Air over on the turbine. */
export const earth = function* (c) {
  yield* go(c, 9);                                            // onto the heavy plate: the gale blows
  yield* until(c, () => c.has('fireHolds') && c.has('airAtDoor'), 0, 3000, 'Fire on the hold and Air at the turbine door');
  yield* go(c, 7.6);                                          // let go: the gale dies, the turbine door opens
  yield* until(c, () => c.has('airBack'), 0, 3000, 'Air to come back for him');
  yield* climbOnto(c, 'air');
  c.flag('aboard');
  yield* until(c, () => c.has('landed'), 0, 1200, 'Air to land on the east bank');
  yield* go(c, 28);                                           // off her head and into his door
};

/** Fire: cross on Earth's wind and hold the nook's inner door while Air is in there. */
export const fire = function* (c) {
  yield* until(c, () => on(c, 'gale') && c.has('airOver'), 0, 3000, 'the gale and Air ahead');
  yield* go(c, 10.4);                                         // hop over Earth on his plate
  yield* until(c, () => grounded(c.me) && X(c.me) > 27.3, IN_RIGHT, 900, 'Fire across the chasm');
  yield* go(c, 29);                                           // the hold plate
  c.flag('fireHolds');
  yield* until(c, () => c.has('airOut'), 0, 3000, 'Air out of the nook');
  yield* go(c, 30);
};

/** Air: over on Earth's wind, wind the far turbine, fly back on it and carry Earth over. */
export const air = function* (c) {
  yield* until(c, () => on(c, 'gale'), 0, 900, 'the gale');
  yield* go(c, 10.4);                                         // hop over Earth on his plate
  yield* until(c, () => grounded(c.me) && X(c.me) > 27.3, IN_RIGHT, 900, 'Air across the chasm');
  c.flag('airOver');
  yield* go(c, 32);
  c.flag('airAtDoor');
  yield* until(c, () => c.ent('door_out').s.open >= 90 && c.ent('door_in').s.open >= 90, 0, 1200, 'both nook doors');
  yield* go(c, 37);                                           // the turbine
  yield* go(c, 32.5);
  c.flag('airOut');
  yield* go(c, 27.3);                                         // hop over Fire
  yield* until(c, () => X(c.me) < 10.35, IN_LEFT, 900, 'Air back over the west bank');
  yield* until(c, () => grounded(c.me) && c.me.y > 13 * TILE, 0, 300, 'Air to land beside the plate');
  c.flag('airBack');
  yield* until(c, () => c.has('aboard'), 0, 600, 'Earth aboard');
  yield* until(c, () => X(c.me) > 27.6, IN_RIGHT, 900, 'Air and Earth over the chasm');
  yield* until(c, () => grounded(c.me), 0, 200, 'Air to land');
  c.flag('landed');
  yield* until(c, () => X(c.player('earth')) > 27.9 && grounded(c.player('earth')), 0, 300, 'Earth off her head');
  yield* go(c, 27);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'earth', 'air'],
    scripts: { fire, earth, air },
  }],
  roles: {
    'fire,earth,air': {
      earth: 'Makes the wind on his plate, lets go of it to open the turbine door, rides over on Air.',
      fire: 'Crosses on the wind and holds the inner turbine door for Air.',
      air: 'Crosses, winds the far turbine, flies back on it and carries Earth over before it runs down.',
    },
  },
};
