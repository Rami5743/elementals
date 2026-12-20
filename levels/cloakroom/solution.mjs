// Cloakroom: the crate is Water's door key (on her rack upstairs) and her only way down the gale.
// Plain scripts with flags. Coordinates are tiles. Upper hall floor row 9, lower hall floor row 20,
// the gale is column 30 (off while something heavy stands on the calm plate at x 31, lower hall).
import { climbOnto, FOREVER, IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, drop, go, holdAt, jump, run, until, wait } from '../../kit.mjs';

export const T = TILE;
export const UP_FLOOR = 9 * T;
export const DOWN_FLOOR = 20 * T;
export const upstairs = (p) => p.y + 30 <= UP_FLOOR + 2 && p.y < 10 * T;
export const downstairs = (p) => p.y > 12 * T;
export const calm = (c) => c.ent('gale').s.on === 0;
export const keyed = (c) => c.ent('gate').s.open >= 90;
const crate = (c) => c.ent('crate').s;

/** From the upper hall, step into the shaft and fall to the lower hall (wind off, or Earth). */
export function* fallDown(c) {
  yield* go(c, 28.5, { tol: 4 });
  yield* until(c, () => c.tx >= 30.45 || !c.me.grounded, IN_RIGHT, 120, 'into the shaft');
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 15 * T, 0, 600, 'the foot of the shaft');
}

/** From the lower hall, walk into the wind, rise to the top and step out onto the upper floor. */
export function* rideUp(c, land = 27) {
  yield* go(c, 29, { tol: 4 });
  yield* until(c, () => c.tx >= 30.2, IN_RIGHT, 120, 'into the wind');
  yield* holdAt(c, 31, () => c.me.y < 3.4 * T, 900, 'the top of the wind');
  yield* until(c, () => c.tx < 29.3, IN_LEFT, 120, 'out of the wind');
  yield* until(c, () => c.me.grounded === 1, IN_LEFT, 240, 'landing upstairs');
  yield* go(c, land);
}

/** Stand under a grating and jump up through it: the crate on it lands on your head. */
export function* pickUp(c, x) {
  yield* go(c, x, { tol: 3 });
  yield* wait(c, 4);
  yield* jump(c, 0, { hold: 20 });
}

/** Wearing the crate, get onto a grating at tile x (two tiles up) and drop through it. */
export function* putDown(c, x, from) {
  yield* go(c, from, { tol: 3 });
  yield* jump(c, Math.sign(x - from), { hold: 24, steerUntil: x });
  yield* go(c, x, { tol: 3 });
  yield* drop(c);
}

const earth = function* (c) {
  // 1. down the wind (he falls) onto the calm plate
  yield* fallDown(c);
  yield* go(c, 32);
  c.flag('calm1');
  // 4. once Air wears the crate, step off: the wind is back
  yield* until(c, () => c.has('airHat'), 0, FOREVER, 'Air in the crate');
  yield* go(c, 33.6);
  // 7. once the crate is on Water's rack, calm again for Water and Air
  yield* until(c, () => keyed(c), 0, FOREVER, 'the crate on Water\'s rack');
  yield* go(c, 32);
  c.flag('calm2');
  yield* until(c, () => c.has('airReady') && c.has('waterHome'), 0, FOREVER, 'Water home and Air at the foot');
  // 8. onto Air's head and up
  yield* climbOnto(c, 'air', -1);
  c.flag('earthAboard');
  yield* until(c, () => upstairs(c.me) && c.me.grounded === 1 && c.player('air').y > c.me.y, 0, FOREVER, 'carried up');
  yield* until(c, () => c.has('stackLanded'), 0, FOREVER, 'landed');
  yield* jump(c, -1, { hold: 12, steerUntil: 24 });
  yield* go(c, 17, { tol: 3 });
  yield* jump(c, 0);
  yield* go(c, 15);
};

const fire = function* (c) {
  yield* until(c, () => c.has('calm1') && calm(c), 0, FOREVER, 'the first calm');
  yield* fallDown(c);
  c.flag('fireDown');
  // 3. into the lava pocket under his rack, jump up through it into the crate
  yield* go(c, 11.5);
  yield* go(c, 8, { tol: 2 });
  yield* jump(c, 0, { hold: 20 });
  if (crate(c).y > c.me.y) throw new Error('fire did not pick up the crate');
  // out of the cell and over to the plain rack, onto it and down through it
  yield* go(c, 11.6);
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 18 * T, IN_RIGHT, 120, 'down to the floor');
  yield* putDown(c, 18, 16);
  yield* go(c, 14);
  c.flag('crateOnND');
  // 5. up the wind bareheaded once Air is up
  yield* until(c, () => c.has('airUp') && !calm(c), 0, FOREVER, 'Air up');
  yield* rideUp(c, 21);
  yield* go(c, 10, { tol: 3 });
  yield* jump(c, 0);
  yield* go(c, 11);
};

const air = function* (c) {
  yield* until(c, () => c.has('fireDown') && calm(c), 0, FOREVER, 'Fire down');
  yield* fallDown(c);
  yield* go(c, 22);
  yield* until(c, () => c.has('crateOnND'), 0, FOREVER, 'the crate on the plain rack');
  yield* pickUp(c, 18);
  yield* go(c, 19, { tol: 3 });
  yield* jump(c, 0);
  yield* go(c, 21.5);
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 18 * T, IN_RIGHT, 120, 'down off the rack');
  c.flag('airHat');
  yield* until(c, () => !calm(c), 0, 600, 'the wind');
  yield* rideUp(c, 27);
  c.flag('airUp');
  // leave the crate on the plain rack upstairs
  yield* putDown(c, 24, 26.5);
  yield* go(c, 27.5);
  c.flag('crateOnNU');
  // 7. down again in the second calm, to fetch Earth
  yield* until(c, () => c.has('calm2') && calm(c) && c.has('waterDown'), 0, FOREVER, 'the second calm');
  yield* fallDown(c);
  yield* go(c, 33.2);
  c.flag('airReady');
  yield* until(c, () => c.has('earthAboard'), 0, FOREVER, 'Earth aboard');
  yield* rideUp(c, 26);
  c.flag('stackLanded');
  yield* until(c, () => c.player('earth').x < 25 * T, 0, 600, 'Earth off');
  yield* go(c, 13);
};

const water = function* (c) {
  yield* go(c, 20);
  yield* until(c, () => c.has('crateOnNU'), 0, FOREVER, 'the crate upstairs');
  yield* pickUp(c, 24);
  yield* go(c, 22);
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 7 * T, IN_LEFT, 120, 'off the rack');
  // up onto the ledge of the channel, over her water to the rack, and down through it
  yield* go(c, 8.5, { tol: 3 });
  yield* jump(c, -1, { hold: 24, steerUntil: 7 });
  yield* go(c, 2, { tol: 3 });
  yield* drop(c);
  yield* until(c, () => keyed(c), 0, 300, 'the gate');
  yield* go(c, 9);
  yield* go(c, 28.5);
  // 7. down on the second calm
  yield* until(c, () => c.has('calm2') && calm(c), 0, FOREVER, 'the second calm');
  yield* fallDown(c);
  c.flag('waterDown');
  yield* go(c, 38, { tol: 3 });
  yield* jump(c, 0);
  yield* go(c, 37);
  c.flag('waterHome');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Takes the crate off his rack over the lava, the one thing nobody else can do.',
      water: 'Puts the crate on her rack over her water: the key to her door downstairs.',
      earth: 'Stills the wind from the plate at its foot, twice, and rides up last on Air.',
      air: 'Carries the crate up the wind, comes down again and carries Earth up.',
    },
  },
};
