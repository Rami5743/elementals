// Casting Vote: the wind runs only while Earth's heavy plate and Water's plate are both held, and
// Earth goes up only on the rope, against more than his own weight. The crate and Fire weigh what
// Earth weighs; Air's half decides. The crate comes down as the ballast and stays down as Water's
// stand-in; Earth, once up, drops the boulder onto his own plate as his.
import { FOREVER, IN_LEFT, IN_RIGHT, TILE, go, jump, leap, runJump, steerTo, until } from '../../kit.mjs';

const P = (c, el) => c.player(el);
const W = { fire: 22, water: 22, earth: 26, air: 20 };
const tileX = (c, el) => (P(c, el).x + W[el] / 2) / TILE - 0.5; // same convention as go(c, x)
const ent = (c, id) => c.ent(id).s;
// Upstairs: feet on the top floor (row 11), the raised ledge (row 10) or on somebody up there.
const upstairs = (c, el) => P(c, el).grounded === 1 && P(c, el).y + 30 <= 11 * TILE + 2;
const ropeDown = (c) => ent(c, 'rope').d >= 5 * TILE - 1;
const crateOnRope = (c) => ent(c, 'crate').x <= 12 * TILE + 6 && ent(c, 'crate').x >= 12 * TILE - 2 && ent(c, 'crate').y < 14 * TILE;
const crateOnFloat = (c) => ent(c, 'crate').y > 17 * TILE && ent(c, 'crate').x <= 5 * TILE + 6;
const stoneDropped = (c) => ent(c, 'stone').y > 12 * TILE;
const windOn = (c) => ent(c, 'wind').on === 1;
// The ride has happened: the rope is down, or something that only follows it has (Earth up, the stone
// dropped, the crate on the float). Every step before the ride is done once this is true.
const afterRide = (c) => ropeDown(c) || stoneDropped(c) || crateOnFloat(c) || upstairs(c, 'earth');
const earthOnD = (c) => {
  const e = P(c, 'earth');
  return e.grounded === 1 && tileX(c, 'earth') > 18.6 && tileX(c, 'earth') < 19.4 && e.y + 30 >= 18 * TILE - 2;
};
/** a stands on something whose top is at bY, around tile bX. */
const onTopOf = (c, a, bY, bX) => Math.abs(P(c, a).y + 30 - bY) < 4 && Math.abs(tileX(c, a) - bX) < 0.6;
const fireOnCrate = (c) => crateOnRope(c) && onTopOf(c, 'fire', ent(c, 'crate').y, 12);

/** Ride the wind in the fan column (x7-8) up to the roof, then steer onto the ledge at x. */
function* fly(c, x, glide = false) {
  yield* go(c, 7.6);
  yield* until(c, () => c.me.y < 8 * TILE + 8, 0, FOREVER, 'the wind to lift me');
  yield* steerTo(c, x, glide);
  yield* until(c, () => c.me.grounded === 1, x < 7 ? IN_LEFT : IN_RIGHT, 120, 'landing on the ledge');
  yield* go(c, x);
}
function* hopRight(c, what) {
  yield* jump(c, 1);
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 120, what);
}
/** From the ledge right of the fan along the top floor to the door at x. */
function* homeFromLedge(c, x) {
  if (c.tx < 12) { yield* go(c, 11); yield* leap(c, 13.5); } // over the rope's well
  if (c.tx < 17) { yield* go(c, 16); yield* leap(c, 18); } // over the step
  yield* homeFromD(c, x);
}
function* homeFromD(c, x) {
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
      yield* go(c, 5);
      yield* until(c, () => upstairs(c, 'fire') && upstairs(c, 'air'), 0, FOREVER, 'Fire and Air to go up');
    },
  },
  {
    say: 'Making room on the pool for the crate',
    done: (c) => crateOnFloat(c),
    *run(c) {
      yield* go(c, 3);
      yield* until(c, () => crateOnFloat(c), 0, FOREVER, 'the crate on my plate');
    },
  },
  {
    say: 'Riding the wind up',
    done: (c) => upstairs(c, 'water'),
    *run(c) {
      yield* until(c, () => windOn(c) && upstairs(c, 'air'), 0, FOREVER, 'the wind, and Air up it first');
      if (c.tx < 6) yield* hopRight(c, 'over the crate');
      yield* fly(c, 9.5);
    },
  },
  {
    say: 'Going home',
    done: () => false,
    *run(c) {
      yield* until(c, () => tileX(c, 'air') > 14 || P(c, 'air').inDoor === 1, 0, FOREVER, 'Air ahead of me');
      yield* homeFromLedge(c, 35);
    },
  },
];

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Riding the wind up while Earth and Water hold it',
    done: (c) => upstairs(c, 'air') || afterRide(c),
    *run(c) {
      yield* fly(c, 15, true); // glide across to the crate bay
    },
  },
  {
    say: "Waiting on the step, out of Fire's way",
    done: (c) => (tileX(c, 'air') > 16.6 && c.me.grounded === 1) || fireOnCrate(c) || afterRide(c),
    *run(c) {
      yield* leap(c, 17);
    },
  },
  {
    say: 'Casting the deciding half: onto Fire, on the crate, on the rope',
    done: (c) => afterRide(c),
    *run(c) {
      yield* until(c, () => fireOnCrate(c) && earthOnD(c), 0, FOREVER, 'crate and Fire on the rope, Earth on the other end');
      yield* go(c, 13.4);
      yield* go(c, 12); // Fire's head is just below the floor: step onto it
      yield* until(c, () => ropeDown(c), 0, 600, 'the rope to go down');
    },
  },
  {
    say: 'Getting off',
    done: (c) => (c.me.grounded === 1 && c.tx > 13.5) || upstairs(c, 'air') || crateOnFloat(c),
    *run(c) {
      yield* hopRight(c, 'off the stack');
      yield* go(c, 15.5);
    },
  },
  {
    say: 'Riding the wind up again',
    done: (c) => upstairs(c, 'air'),
    *run(c) {
      yield* until(c, () => windOn(c) && upstairs(c, 'fire'), 0, FOREVER, 'the wind, and Fire up it first');
      yield* fly(c, 9.5);
    },
  },
  {
    say: 'Going home',
    done: () => false,
    *run(c) {
      yield* until(c, () => tileX(c, 'fire') > 16 || P(c, 'fire').inDoor === 1, 0, FOREVER, 'Fire ahead of me');
      yield* homeFromLedge(c, 37);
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
      yield* fly(c, 10.5);
    },
  },
  {
    say: 'Loading the crate onto the rope',
    done: (c) => crateOnRope(c) || afterRide(c),
    *run(c) {
      yield* until(c, () => earthOnD(c), 0, FOREVER, 'Earth on the far end of the rope');
      yield* go(c, 11);
      yield* leap(c, 13); // over the rope's well
      yield* leap(c, 15.5); // over the crate
      yield* go(c, 15.6);
      yield* until(c, () => crateOnRope(c), IN_LEFT, 300, 'the crate onto the rope');
    },
  },
  {
    say: 'Climbing onto the crate: crate and I weigh what Earth weighs',
    done: (c) => fireOnCrate(c) || afterRide(c),
    *run(c) {
      yield* leap(c, 12);
    },
  },
  {
    say: 'Riding down: Air decides',
    done: (c) => afterRide(c),
    *run(c) {
      yield* until(c, () => ropeDown(c), 0, FOREVER, 'Air to tip the rope');
    },
  },
  {
    say: "Floating the crate onto Water's plate",
    done: (c) => crateOnFloat(c),
    *run(c) {
      yield* until(c, () => !onTopOf(c, 'air', P(c, 'fire').y, tileX(c, 'fire')) && P(c, 'air').grounded === 1, 0, 300, 'Air off my head');
      if (c.tx < 13) { yield* hopRight(c, 'off the crate'); }
      yield* until(c, () => crateOnFloat(c) || c.me.x <= 6 * TILE + 1, IN_LEFT, 600, 'the crate onto the pool');
    },
  },
  {
    say: 'Riding the wind up again',
    done: (c) => upstairs(c, 'fire'),
    *run(c) {
      yield* until(c, () => windOn(c), 0, FOREVER, 'the wind (both stand-ins)');
      yield* fly(c, 10.5);
    },
  },
  {
    say: 'Going home',
    done: () => false,
    *run(c) {
      yield* homeFromLedge(c, 33);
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
      yield* go(c, 19);
      yield* until(c, () => ropeDown(c), 0, FOREVER, 'the rope to lift me');
      yield* leap(c, 21); // up out of the well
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
      yield* homeFromD(c, 31);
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
      fire: "Loads the crate onto the rope and stands on it: crate and Fire weigh what Earth weighs. Floats the crate onto Water's plate at the bottom.",
      water: 'Holds the plate over her pool, the only body that can, so the wind runs; then waits for the crate to take her place.',
      earth: 'Holds the heavy plate for the wind, rides the rope up against crate, Fire and Air, and drops the boulder onto his own plate.',
      air: 'Casts the deciding half: the rope stands tied until Air climbs on top of the stack.',
    },
  },
};
