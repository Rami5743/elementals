// Holdfast: each lift carries a plate at its own top stop, so whatever it brings up holds it there.
// The hoist holds only for Earth riding the stone; the cage rises only when the hoist arrives held,
// then stays up while anything stands on it (and holds the hoist too). Air starts the hoist from a
// turbine it reaches only on two partners standing on the cage.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, wait } from '../../kit.mjs';
import { climbAboard } from '../_lib.mjs';

const RU = 5 * TILE; // loft / vault floor
const DAIS = 18 * TILE; // top of the dais round the cage
const cageUp = (c) => c.ent('cage').s.y <= RU + 1;
const hoistUp = (c) => c.ent('hoist').s.y <= RU + 1;

/** jump from the hall floor onto the dais and walk to tile x on it */
function* mountDais(c, x) {
  yield* go(c, 23.6);
  yield* climbTo(c, 22.5, DAIS, 'getting up on the dais');
  yield* go(c, x);
}

/** jump straight up, steer toward tile x once above \`top\`, land with feet at \`top\` */
function* climbTo(c, x, top, what) {
  const goal = x * TILE;
  for (let t = 0; t < 180; t++) {
    const above = c.bottom < top - 2;
    const d = goal - c.cx;
    const dir = above && Math.abs(d) > 4 ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0;
    yield (t < 14 ? IN_JUMP : 0) | dir;
    if (t > 4 && c.me.grounded === 1) {
      if (c.bottom === top) return;
      throw new Error(`${c.me.element} landed at bottom=${c.bottom}, not ${top} (${what})`);
    }
  }
  throw new Error(`${c.me.element}: ${what} took too long`);
}

/** from somebody's head (or the cage) at the top, step off left and walk to tile x */
function* stepOffTo(c, x) {
  yield* until(c, () => c.me.grounded === 1 && c.bottom === RU && c.tx < 19.6, IN_LEFT, 240, 'stepping off the cage');
  yield* go(c, x);
}

const fire = function* (c) {
  yield* mountDais(c, 20); // onto the cage's one-way floor
  c.flag('fire-on-cage');
  yield* until(c, () => cageUp(c), 0, 3000, 'the cage to rise');
  // the last one on the cage holds it (and the hoist, and half the vault door) until Earth is through
  yield* until(c, () => c.player('earth').inDoor === 1, 0, 3000, 'Earth to reach the vault');
  yield* stepOffTo(c, 18);
};

const water = function* (c) {
  yield* until(c, () => c.has('fire-on-cage'), 0, 1200, 'Fire on the cage');
  yield* mountDais(c, 21);
  yield* climbAboard(c, 'fire');
  c.flag('water-on-fire');
  yield* until(c, () => cageUp(c), 0, 3000, 'the cage to rise');
  yield* until(c, () => c.player('air').inDoor === 1, 0, 3000, 'Air off the tower');
  yield* stepOffTo(c, 17);
};

const air = function* (c) {
  yield* until(c, () => c.has('water-on-fire') && c.has('earth-aboard'), 0, 2400, 'the tower, and Earth on the hoist');
  yield* mountDais(c, 21);
  yield* climbAboard(c, 'water'); // up here Air touches the turbine: the hoist sets off
  yield* until(c, () => cageUp(c), 0, 3000, 'the cage to rise');
  yield* wait(c, 10);
  yield* stepOffTo(c, 16);
};

const earth = function* (c) {
  // the stone is up in the loft: ride the hoist up alone, held only while Air keeps the turbine turning
  yield* go(c, 8.5);
  c.flag('earth-aboard');
  yield* until(c, () => hoistUp(c), 0, 3000, 'the hoist at the top');
  // step off onto the loft, hop over the stone, and push it back onto the hoist
  yield* until(c, () => c.me.grounded === 1 && c.bottom === RU && c.tx > 9.2, IN_RIGHT, 120, 'stepping off the hoist');
  yield* jump(c, 1, { steerUntil: 11.4 });
  yield* go(c, 11.5);
  yield* until(c, () => c.ent('stone').s.x <= 8 * TILE + 1, IN_LEFT, 600, 'the stone onto the hoist');
  // sit on it: only Earth on the stone holds the hoist, and its arrival sends the cage up
  yield* climbTo(c, 8.5, 4 * TILE + 2, 'getting onto the stone');
  yield* until(c, () => cageUp(c), 0, 3000, 'the cage at the top');
  // off the stone to the right, then throw it down the hole onto the key plate in the hall
  yield* until(c, () => c.me.grounded === 1 && c.bottom === RU && c.tx > 9.2, IN_RIGHT, 120, 'stepping off the stone');
  yield* until(c, () => c.tx <= 8.4 || c.ent('stone').s.y > 4 * TILE + 8, IN_LEFT, 600, 'the stone into the hole');
  yield* until(c, () => c.ent('key').s.on === 1, 0, 600, 'the stone on the key plate');
  yield* until(c, () => c.ent('vault').s.open >= 90, 0, 600, 'the vault door');
  yield* go(c, 12.4);
  yield* jump(c, 1, { steerUntil: 14.6 }); // over the second hole and through the door
  yield* go(c, 15);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Foot of the tower on the cage; last off, holding the cage, the hoist and the vault door for Earth.',
      water: 'Middle of the tower, so Air on top reaches the turbine.',
      earth: 'Rides the stone up the hoist (only that holds it), then throws the stone back down the chute onto the key.',
      air: 'Top of the tower: the only one who can turn the turbine that starts the hoist.',
    },
  },
};
