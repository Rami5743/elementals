// Casting Vote: the wind runs only while Earth's heavy plate and the plate over Water's pool are
// both held, and Earth goes up only on the rope, against more than his own weight. The crate and Fire
// weigh what Earth weighs; Air's half decides. The crate comes down as the ballast and stays down as
// Water's stand-in; Earth, once up, drops the boulder onto his own plate as his.
import { FOREVER, IN_LEFT, IN_RIGHT, TILE, go, leap, steerTo, until } from '../../kit.mjs';

const P = (c, el) => c.player(el);
const W = { fire: 22, water: 22, earth: 26, air: 20 };
const tileX = (c, el) => (P(c, el).x + W[el] / 2) / TILE - 0.5; // same convention as go(c, x)
const ent = (c, id) => c.ent(id).s;
// Upstairs: feet on the top floor (row 11), the ledges (row 10) or on somebody up there.
export const upstairs = (c, el) => P(c, el).grounded === 1 && P(c, el).y + 30 <= 11 * TILE + 2;
export const ropeDown = (c) => ent(c, 'rope').d >= 4 * TILE - 1;
export const crateOnRope = (c) => Math.abs(ent(c, 'crate').x - (12 * TILE + 2)) <= 6 && ent(c, 'crate').y < 14 * TILE;
export const crateOnFloat = (c) => ent(c, 'crate').y > 17 * TILE && Math.abs(ent(c, 'crate').x - (11 * TILE + 2)) <= 8;
export const stoneDropped = (c) => ent(c, 'stone').y > 12 * TILE;
export const windOn = (c) => ent(c, 'wind').on === 1;
// The ride has happened: the rope is down, or something that only follows it has. Every step
// before the ride is done once this is true, so a partner handed back mid-level picks up after it.
export const afterRide = (c) => ropeDown(c) || stoneDropped(c) || crateOnFloat(c) || upstairs(c, 'earth');
export const earthOnD = (c) => {
  const e = P(c, 'earth');
  return e.grounded === 1 && tileX(c, 'earth') > 18.6 && tileX(c, 'earth') < 19.4 && e.y + 30 >= 17 * TILE - 2;
};
/** a stands on something whose top is at bY, around tile bX. */
const onTopOf = (c, a, bY, bX) => Math.abs(P(c, a).y + 30 - bY) < 4 && Math.abs(tileX(c, a) - bX) < 0.6;
export const fireOnCrate = (c) => crateOnRope(c) && onTopOf(c, 'fire', ent(c, 'crate').y, 12);

/** Ride the wind in the fan column (x7-8) up to the roof, then steer onto the top floor at x. */
export function* fly(c, x, glide = false) {
  yield* go(c, 7.6);
  yield* until(c, () => c.me.y < 8 * TILE + 8, 0, FOREVER, 'the wind to lift me');
  yield* steerTo(c, x, glide);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  yield* go(c, x);
}
/** From the bottom of the rope (or anywhere right of the pool) to the foot of the wind. */
export function* toTheWind(c) {
  if (c.tx > 11) { yield* go(c, 12.3); yield* leap(c, 9); } // over Water's pool
}
/** Along the top floor to the door at x. */
export function* home(c, x) {
  if (c.tx < 12) { yield* go(c, 11); yield* leap(c, 13.5); } // over the rope's well
  if (c.tx < 20) { yield* go(c, 18); yield* leap(c, 20.5); } // over the far end of the rope
  if (c.tx < 25) { yield* go(c, 24); yield* leap(c, 26.5); } // over the stone shaft
  yield* go(c, x);
  yield* until(c, () => false, 0, FOREVER, 'everyone home');
}

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Holding the plate over my pool until Fire and Air are up',
    done: (c) => (upstairs(c, 'fire') && upstairs(c, 'air')) || crateOnRope(c) || afterRide(c),
    *run(c) {
      yield* go(c, 11);
      yield* until(c, () => upstairs(c, 'fire') && upstairs(c, 'air'), 0, FOREVER, 'Fire and Air to go up');
    },
  },
  {
    say: 'Making room on the pool for the crate',
    done: (c) => crateOnFloat(c),
    *run(c) {
      yield* go(c, 10);
      yield* until(c, () => crateOnFloat(c), 0, FOREVER, 'the crate on my plate');
    },
  },
  {
    say: 'Riding the wind up',
    done: (c) => upstairs(c, 'water'),
    *run(c) {
      yield* until(c, () => windOn(c) && upstairs(c, 'air'), 0, FOREVER, 'the wind, and Air up it first');
      yield* fly(c, 10);
    },
  },
  {
    say: 'Going home',
    done: () => false,
    *run(c) {
      yield* until(c, () => tileX(c, 'air') > 14 || P(c, 'air').inDoor === 1, 0, FOREVER, 'Air ahead of me');
      yield* home(c, 35);
    },
  },
];

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Riding the wind up while Earth and Water hold it',
    done: (c) => upstairs(c, 'air') || afterRide(c),
    *run(c) {
      yield* fly(c, 14, true); // glide across the rope's well
    },
  },
  {
    say: 'Casting the deciding half: onto Fire, on the crate, on the rope',
    done: (c) => afterRide(c),
    *run(c) {
      yield* until(c, () => fireOnCrate(c) && earthOnD(c), 0, FOREVER, 'crate and Fire on the rope, Earth on the other end');
      yield* go(c, 13.2);
      yield* go(c, 12); // Fire's head is just below the floor: step onto it
      yield* until(c, () => ropeDown(c), 0, 600, 'the rope to go down');
    },
  },
  {
    say: 'Getting off',
    done: (c) => (c.me.grounded === 1 && c.tx > 13.5) || upstairs(c, 'air') || crateOnFloat(c),
    *run(c) {
      yield* leap(c, 15);
    },
  },
  {
    say: 'Riding the wind up again',
    done: (c) => upstairs(c, 'air'),
    *run(c) {
      yield* until(c, () => windOn(c) && upstairs(c, 'fire'), 0, FOREVER, 'the wind, and Fire up it first');
      yield* toTheWind(c);
      yield* fly(c, 10);
    },
  },
  {
    say: 'Going home',
    done: () => false,
    *run(c) {
      yield* until(c, () => tileX(c, 'fire') > 16 || P(c, 'fire').inDoor === 1, 0, FOREVER, 'Fire ahead of me');
      yield* home(c, 37);
    },
  },
];

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Riding the wind up while Earth and Water hold it',
    done: (c) => upstairs(c, 'fire') || crateOnRope(c) || afterRide(c),
    *run(c) {
      yield* until(c, () => upstairs(c, 'air'), 0, FOREVER, 'Air up the wind first');
      yield* fly(c, 9); // onto the ledge, left of the crate
    },
  },
  {
    say: 'Pushing the crate onto the rope',
    done: (c) => crateOnRope(c) || afterRide(c),
    *run(c) {
      yield* until(c, () => earthOnD(c), 0, FOREVER, 'Earth on the far end of the rope');
      if (c.me.y + 30 < 11 * TILE - 4 || c.tx > 10.4) yield* go(c, 10); // down beside the crate, on its left
      yield* until(c, () => crateOnRope(c), IN_RIGHT, 300, 'the crate onto the rope');
    },
  },
  {
    say: 'Climbing onto the crate: crate and I weigh what Earth weighs',
    done: (c) => fireOnCrate(c) || afterRide(c),
    *run(c) {
      yield* go(c, 11);
      yield* leap(c, 12);
    },
  },
  {
    say: 'Riding down: Air decides',
    done: (c) => afterRide(c),
    *run(c) {
      yield* until(c, () => afterRide(c), 0, FOREVER, 'Air to tip the rope');
    },
  },
  {
    say: "Pushing the crate off into Water's pool",
    done: (c) => crateOnFloat(c),
    *run(c) {
      yield* until(c, () => P(c, 'air').grounded === 1 && tileX(c, 'air') > 13.6, 0, 600, 'Air off my head and clear');
      if (tileX(c, 'fire') < 12.8) yield* go(c, 13.4); // step down off the crate, to its right
      yield* until(c, () => crateOnFloat(c) || ent(c, 'crate').y > 17 * TILE || tileX(c, 'fire') < 11.9, IN_LEFT, 600, 'the crate into the pool');
    },
  },
  {
    say: 'Riding the wind up again',
    done: (c) => upstairs(c, 'fire'),
    *run(c) {
      yield* until(c, () => windOn(c), 0, FOREVER, 'the wind (both stand-ins)');
      yield* toTheWind(c);
      yield* fly(c, 10);
    },
  },
  {
    say: 'Going home',
    done: () => false,
    *run(c) {
      yield* home(c, 33);
    },
  },
];

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Holding the heavy plate for the wind until Fire and Air are up',
    done: (c) => (upstairs(c, 'fire') && upstairs(c, 'air')) || earthOnD(c) || afterRide(c),
    *run(c) {
      yield* go(c, 24);
      yield* until(c, () => upstairs(c, 'fire') && upstairs(c, 'air'), 0, FOREVER, 'Fire and Air to go up');
    },
  },
  {
    say: 'Riding the rope up against the crate, Fire and Air',
    done: (c) => upstairs(c, 'earth') || stoneDropped(c),
    *run(c) {
      if (!ropeDown(c)) yield* go(c, 19);
      yield* until(c, () => ropeDown(c), 0, FOREVER, 'the rope to lift me');
      yield* leap(c, 20.5); // up out of the well
    },
  },
  {
    say: 'Dropping the stone onto my plate as my stand-in',
    done: (c) => stoneDropped(c),
    *run(c) {
      yield* go(c, 23);
      yield* until(c, () => stoneDropped(c) || c.me.x + 26 >= 25 * TILE - 1, IN_RIGHT, 400, 'the stone into the shaft');
      yield* until(c, () => stoneDropped(c), 0, 120, 'the stone to fall');
    },
  },
  {
    say: 'Going home',
    done: () => false,
    *run(c) {
      yield* home(c, 31);
    },
  },
];

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      companions: { fire, water, earth, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: "Pushes the crate onto the rope and stands on it: crate and Fire weigh what Earth weighs. At the bottom pushes the crate off into Water's pool.",
      water: 'Holds the plate over her pool, the only body that can, so the wind runs; then makes room for the crate to take her place.',
      earth: 'Holds the heavy plate for the wind, rides the rope up against crate, Fire and Air, and drops the boulder onto his own plate.',
      air: 'Casts the deciding half: the rope stands tied until Air steps onto the stack.',
    },
  },
};
