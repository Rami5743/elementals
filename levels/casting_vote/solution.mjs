// Casting Vote: the wind runs only while Earth's heavy plate and the plate over Water's pool are
// both held, and Earth goes up only on the rope, against more than his own weight. The crate and Fire
// weigh what Earth weighs; Air's half decides. The crate comes down as the ballast and stays down as
// Water's stand-in; Earth, once up, drops the boulder onto his own plate as his.
import { FOREVER, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, climbOnto, go, jump, leap, runJump, steerTo, until } from '../../kit.mjs';

const P = (c, el) => c.player(el);
const W = { fire: 22, water: 22, earth: 26, air: 20 };
const tileX = (c, el) => (P(c, el).x + W[el] / 2) / TILE - 0.5; // same convention as go(c, x)
const ent = (c, id) => c.ent(id).s;
// Upstairs: feet on the top floor (row 11), the ledges (row 10) or on somebody up there.
export const upstairs = (c, el) => P(c, el).grounded === 1 && P(c, el).y + 30 <= 11 * TILE + 2;
export const ropeDown = (c) => ent(c, 'rope').d >= 6 * TILE - 1;
export const crateOnRope = (c) => Math.abs(ent(c, 'crate').x - (12 * TILE + 2)) <= 6 && ent(c, 'crate').y >= 12 * TILE && ent(c, 'crate').y < 14 * TILE;
export const crateOnFloat = (c) => ent(c, 'crate').y > 19 * TILE && Math.abs(ent(c, 'crate').x - (10 * TILE + 2)) <= 8;
export const stoneDropped = (c) => ent(c, 'stone').y > 12 * TILE;
export const windOn = (c) => ent(c, 'wind').on === 1;
export const gotGem = (c, el) => c.state.gems[el] >= 1;
// The ride has happened: the rope is down, or something that only follows it has. Every step
// before the ride is done once this is true, so a partner handed back mid-level picks up after it.
export const afterRide = (c) => ropeDown(c) || stoneDropped(c) || crateOnFloat(c) || upstairs(c, 'earth');
export const earthOnD = (c) => {
  const e = P(c, 'earth');
  return e.grounded === 1 && tileX(c, 'earth') > 18.6 && tileX(c, 'earth') < 19.4 && e.y + 30 >= 19 * TILE - 2;
};
/** a stands on something whose top is at bY, around tile bX. */
const onTopOf = (c, a, bY, bX) => Math.abs(P(c, a).y + 30 - bY) < 4 && Math.abs(tileX(c, a) - bX) < 0.6;
export const fireOnCrate = (c) => crateOnRope(c) && onTopOf(c, 'fire', ent(c, 'crate').y, 12);

/** Ride the wind in the fan column (x7-8) up to the roof, then steer onto the top floor at x. */
export function* fly(c, x, glide = false) {
  yield* until(c, () => windOn(c), 0, FOREVER, 'the wind to blow');
  if (c.tx < 10.8 && c.me.y + 30 > 18 * TILE) yield* leap(c, 11.2); // off the crate in the pool (its top sits a lip below the dry tile)
  yield* go(c, 15.6);
  yield* until(c, () => c.me.y < 8 * TILE + 8, 0, FOREVER, 'the wind to lift me');
  yield* steerTo(c, x, glide);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  yield* go(c, x);
}
/** Water, from the bottom room into her pool at the end of the dead end left of the rope's foot. */
export function* toPool(c) {
  if (c.tx > 12.5) { yield* go(c, 13.2); yield* leap(c, 11); } // over the rope's foot onto the dry tile
  yield* go(c, 10);
}
/** Water, out of the dead end to wait right of the wind, by the rope's far end. */
export function* outOfTheDeadEnd(c) {
  if (c.tx < 10.6) yield* leap(c, 11); // up out of the pool onto the dry tile
  if (c.tx < 12.6) yield* leap(c, 13.4); // over the rope's foot
  yield* go(c, 17.6);
}
/** Along the top floor to the door at x. */
export function* home(c, x) {
  if (c.tx < 12) { yield* go(c, 11); yield* leap(c, 13.5); } // over the rope's well
  if (c.tx < 15) { yield* go(c, 14); yield* leap(c, 17.5); } // over the wind's mouth
  if (c.tx < 19) { yield* go(c, 18); yield* leap(c, 20.5); } // over the far end of the rope
  if (c.tx < 28) { yield* go(c, 27); yield* leap(c, 29.5); } // over the stone shaft
  yield* go(c, x);
  yield* until(c, () => false, 0, FOREVER, 'everyone home');
}

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Holding the plate over my pool until Fire and Air are up',
    done: (c) => (upstairs(c, 'fire') && upstairs(c, 'air')) || crateOnRope(c) || afterRide(c),
    *run(c) {
      yield* toPool(c);
      yield* until(c, () => upstairs(c, 'fire') && upstairs(c, 'air'), 0, FOREVER, 'Fire and Air to go up');
    },
  },
  {
    say: 'Jumping for my gem over the pool',
    done: (c) => gotGem(c, 'water') || crateOnFloat(c),
    *run(c) {
      yield* toPool(c);
      yield* jump(c, 0);
    },
  },
  {
    say: 'Making room on the pool for the crate',
    done: (c) => crateOnFloat(c),
    *run(c) {
      yield* outOfTheDeadEnd(c); // out of the dead end before the rope comes down, right of the wind
      yield* until(c, () => crateOnFloat(c), 0, FOREVER, 'the crate on my plate');
    },
  },
  {
    say: 'Riding the wind up',
    done: (c) => upstairs(c, 'water'),
    *run(c) {
      yield* until(c, () => windOn(c) && upstairs(c, 'air'), 0, FOREVER, 'the wind, and Air up it first');
      yield* fly(c, 17.6);
    },
  },
  {
    say: 'Going home',
    done: () => false,
    *run(c) {
      yield* until(c, () => tileX(c, 'air') > 21 || P(c, 'air').inDoor === 1, 0, FOREVER, 'Air ahead of me');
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
      yield* fly(c, 10.6, true); // glide across the crate and the rope's well
    },
  },
  {
    say: 'Casting the deciding half: onto Fire, on the crate, on the rope',
    done: (c) => afterRide(c),
    *run(c) {
      yield* until(c, () => fireOnCrate(c) && earthOnD(c), 0, FOREVER, 'crate and Fire on the rope, Earth on the other end');
      yield* go(c, 10.8);
      yield* go(c, 12); // Fire's head is just below the floor: step onto it
      yield* until(c, () => ropeDown(c), 0, 600, 'the rope to go down');
    },
  },
  {
    say: 'Getting off',
    done: (c) => (c.me.grounded === 1 && c.tx > 13.5) || upstairs(c, 'air') || crateOnFloat(c),
    *run(c) {
      yield* leap(c, 14);
    },
  },
  {
    say: 'Riding the wind up again',
    done: (c) => upstairs(c, 'air'),
    *run(c) {
      yield* until(c, () => windOn(c) && upstairs(c, 'fire'), 0, FOREVER, 'the wind, and Fire up it first');
      yield* fly(c, 18);
    },
  },
  {
    say: 'Going home',
    done: () => false,
    *run(c) {
      if (!gotGem(c, 'air')) { yield* go(c, 17.4); yield* jump(c, 0); }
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
      yield* fly(c, 14); // onto the floor right of the crate, beside the wind
    },
  },
  {
    say: 'Pushing the crate onto the rope',
    done: (c) => crateOnRope(c) || afterRide(c),
    *run(c) {
      yield* until(c, () => earthOnD(c), 0, FOREVER, 'Earth on the far end of the rope');
      yield* until(c, () => crateOnRope(c), IN_LEFT, 300, 'the crate onto the rope');
    },
  },
  {
    say: 'Climbing onto the crate: crate and I weigh what Earth weighs',
    done: (c) => fireOnCrate(c) || afterRide(c),
    *run(c) {
      yield* until(c, () => ent(c, 'crate').y >= 12 * TILE, 0, 120, 'the crate to settle on the rope');
      yield* go(c, 13.4);
      yield* go(c, 12); // down into the well onto the crate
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
      if (tileX(c, 'fire') < 12.8) yield* go(c, 13); // step down off the crate, to its right
      // along the dry tile and over the edge into the pool at the end of the dead end
      yield* until(c, () => crateOnFloat(c), IN_LEFT, 600, 'the crate into the pool');
    },
  },
  {
    say: 'Riding the wind up again',
    done: (c) => upstairs(c, 'fire'),
    *run(c) {
      yield* until(c, () => windOn(c), 0, FOREVER, 'the wind (both stand-ins)');
      yield* fly(c, 14);
    },
  },
  {
    say: 'Taking my gem on the left ledge',
    done: (c) => gotGem(c, 'fire'),
    *run(c) {
      if (c.tx > 12) { yield* go(c, 13.2); yield* leap(c, 10.8); } // back over the rope's open well
      if (c.tx > 9.5) yield* leap(c, 8.6); // up the step onto the ledge
      yield* go(c, 2);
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
      yield* go(c, 27);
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
    say: 'Jumping for my gem',
    done: (c) => gotGem(c, 'earth') || stoneDropped(c),
    *run(c) {
      yield* go(c, 20);
      yield* jump(c, 0);
    },
  },
  {
    say: 'Dropping the stone onto my plate as my stand-in',
    done: (c) => stoneDropped(c),
    *run(c) {
      yield* go(c, 21);
      yield* until(c, () => stoneDropped(c) || c.me.x + 26 >= 28 * TILE - 1, IN_RIGHT, 400, 'the stone into the shaft');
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

// ---- Shortcuts that must fail --------------------------------------------------------------
// Water holds her plate and Earth his until Fire and Air are up; then Earth stands on the far end
// of the rope, and the ballast is tried without one of its three parts.
function* holdPlate(c, x) {
  yield* go(c, x);
  yield* until(c, () => upstairs(c, 'fire') && upstairs(c, 'air'), 0, 3000, 'Fire and Air up');
}
function* waterHolds(c) { yield* toPool(c); yield* holdPlate(c, 10); yield* until(c, () => false, 0, FOREVER, 'forever'); }
function* earthWaitsOnTheRope(c) {
  yield* holdPlate(c, 27);
  yield* go(c, 19);
  yield* until(c, () => upstairs(c, 'earth'), 0, 2500, 'the rope to lift Earth');
  yield* home(c, 31);
}
/** Fire and Air both stand on the rope without the crate: 1.5 against Earth's 2. */
function* fireNoCrate(c) {
  yield* until(c, () => upstairs(c, 'air'), 0, 1200, 'Air up');
  yield* fly(c, 14);
  yield* until(c, () => earthOnD(c), 0, 1200, 'Earth on the far end');
  yield* leap(c, 12); // over the crate, down the well onto the rope itself
  yield* until(c, () => upstairs(c, 'earth'), 0, 2500, 'Earth lifted');
}
function* airOnFire(c) {
  yield* fly(c, 10.6, true);
  yield* until(c, () => onTopOf(c, 'fire', 13 * TILE, 12), 0, 2500, 'Fire on the rope');
  yield* go(c, 10.8);
  yield* go(c, 12);
  yield* until(c, () => upstairs(c, 'earth'), 0, 2500, 'Earth lifted');
}
/** Crate and Fire on the rope, but Air goes home instead of voting: 2 against 2 stands still. */
function* fireWithCrate(c) {
  yield* until(c, () => upstairs(c, 'air'), 0, 1200, 'Air up');
  yield* fly(c, 14);
  yield* until(c, () => earthOnD(c), 0, 1200, 'Earth on the far end');
  yield* until(c, () => crateOnRope(c), IN_LEFT, 300, 'the crate onto the rope');
  yield* go(c, 13.4);
  yield* go(c, 12);
  yield* until(c, () => upstairs(c, 'earth'), 0, 2500, 'Earth lifted');
}
function* airAbstains(c) { yield* fly(c, 10.6, true); yield* home(c, 37); }
/** Earth rides Air up the wind (a 2.0 draught carries Air with Earth on her head), Water holding her plate. */
function* earthOnAir(c) {
  yield* go(c, 15.6);
  yield* until(c, () => P(c, 'earth').y < 11 * TILE, 0, 1500, 'Earth carried up the wind');
}
function* earthClimbsOnAir(c) {
  yield* go(c, 18);
  yield* until(c, () => Math.abs(tileX(c, 'air') - 15.6) < 0.4 && P(c, 'air').grounded === 1, 0, 600, 'Air in the wind');
  yield* leap(c, 15.6);
  yield* until(c, () => upstairs(c, 'earth'), 0, 1500, 'Earth carried up the wind');
}
/** The wind is off (Earth is not on his plate): Fire stands in its column, Water on Fire, Earth on
 *  Water (two partners is as high as Earth can climb), and all three jump on the same tick. */
const T_BOOST = 700;
const EARTH_DELAY = 15; // Earth jumps 15 ticks after his partners: the strongest throw measured (feet 7.1 tiles up)
function* boostBase(c) { yield* go(c, 15.5); yield* until(c, () => c.state.tick >= T_BOOST, 0, FOREVER, 'the count'); yield* until(c, () => c.state.tick >= T_BOOST + 12, IN_JUMP, 30, 'jump'); yield* until(c, () => false, 0, FOREVER, 'forever'); }
function* boostMiddle(c) {
  yield* until(c, () => Math.abs(tileX(c, 'fire') - 15.5) < 0.3 && P(c, 'fire').grounded === 1, 0, 600, 'Fire in the wind');
  yield* go(c, 17); yield* leap(c, 15.5);
  yield* until(c, () => c.state.tick >= T_BOOST, 0, FOREVER, 'the count');
  yield* until(c, () => c.state.tick >= T_BOOST + 12, IN_JUMP, 30, 'jump');
  yield* until(c, () => false, 0, FOREVER, 'forever');
}
function* boostTop(c) {
  yield* until(c, () => onTopOf(c, 'water', P(c, 'fire').y, tileX(c, 'fire')), 0, 650, 'Water on Fire');
  yield* go(c, 16.6);
  yield* until(c, () => c.me.grounded === 0 && tileX(c, 'earth') <= tileX(c, 'water') + 0.1, IN_JUMP | IN_LEFT, 60, 'over Water');
  yield* until(c, () => c.me.grounded === 1, IN_JUMP, 60, 'onto Water');
  yield* until(c, () => c.state.tick >= T_BOOST + EARTH_DELAY, 0, FOREVER, 'the count');
  // straight up the hole (no rock over any part of me), sideways only once level with the top floor
  yield* until(c, () => c.me.y + 30 < 11 * TILE - 2, IN_JUMP, 60, 'Earth up level with the top floor');
  yield* until(c, () => upstairs(c, 'earth'), IN_JUMP | IN_LEFT, 120, 'Earth on the top floor');
}
function* idle(c) { yield* until(c, () => false, 0, FOREVER, 'forever'); }

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      companions: { fire, water, earth, air },
      shortcuts: [
        { name: 'Fire and Air lift Earth without the crate', scripts: { fire: fireNoCrate, air: airOnFire, water: waterHolds, earth: earthWaitsOnTheRope }, maxTicks: 4000 },
        { name: 'crate and Fire lift Earth without Air', scripts: { fire: fireWithCrate, air: airAbstains, water: waterHolds, earth: earthWaitsOnTheRope }, maxTicks: 4000 },
        { name: 'Earth is boosted up the wind hole off Water on Fire', scripts: { fire: boostBase, water: boostMiddle, earth: boostTop, air: idle }, maxTicks: 1200 },
        { name: 'Earth crosses to the wind to ride up on Air', scripts: { air: earthOnAir, earth: earthClimbsOnAir, water: waterHolds, fire: idle }, maxTicks: 2500 },
      ],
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
