// Sentry Box: Earth's own weight sends each light partner up the rope, one at a time. Nothing they
// can put on the pan lifts Earth, so the last ride is Earth's own doing: the pan hangs right beside
// the cage, and Earth, standing in the cage, pushes the stone out of it onto the pan.
// Written as each player's steps (see docs/SOLUTIONS.md).
import { FOREVER, IN_LEFT, IN_RIGHT, TILE, climbOnto, go, goHome, jump, until } from '../../kit.mjs';

const ROW = (r) => r * TILE;
const cageY = (c) => ROW(4) + c.ent('rope').s.d;             // the cage (first platform), px
const cageDown = (c) => cageY(c) >= ROW(12) - 1;
const cageUp = (c) => cageY(c) <= ROW(4) + 1;
const P = (c, el) => c.player(el);
const cx = (c, el) => (P(c, el).x + (el === 'earth' ? 13 : 11)) / TILE;
const feet = (c, el) => P(c, el).y + 30;
const onTop = (c, el) => feet(c, el) <= ROW(4) + 1;
const inCage = (c, el) => cx(c, el) > 21.9 && cx(c, el) < 24 && Math.abs(feet(c, el) - cageY(c)) < 3;
const inPit = (c, el) => feet(c, el) > ROW(16);
const frozen = (c) => c.ent('pool').s.on === 1;
const gem = (c, id) => c.ent(id).s.gone === 1;
const ballastOff = (c) => c.ent('ballast').s.x >= 28.5 * TILE;
const earthInHall = (c) => feet(c, 'earth') <= ROW(12) + 1 && feet(c, 'earth') > ROW(5);
const gateOpen = (c) => c.ent('gate').s.open >= 90;

/** Earth: from the pit, across the (frozen) pool and up the ledges at x 32 to the hall. */
function* outOfPit(c) {
  // stepping off the pan sends the cage down: wait until the rider has stepped out at the top
  yield* until(c, () => (!inCage(c, 'water') && !inCage(c, 'fire')) || cageDown(c), 0, FOREVER, 'the rider to step out');
  yield* until(c, () => frozen(c), 0, FOREVER, 'the pool to freeze');
  yield* go(c, 18, { tol: 3 });
  for (const row of [18, 16, 14, 12]) {
    yield* jump(c, 0, { hold: 14 });
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
    if (c.bottom > ROW(row) + 1) throw new Error(`earth did not reach the ledge at row ${row} (bottom ${c.bottom / TILE})`);
  }
}

/** Earth: from the hall west of the cage, over the partner standing in it, onto the pan. */
function* ontoPan(c) {
  yield* go(c, 20.8, { tol: 4, noHop: true });
  yield* jump(c, 1, { hold: 16, steerUntil: 23.5 });
  yield* go(c, 24.9, { tol: 4, noHop: true });
}

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Taking the old weight off the rope',
    done: (c) => ballastOff(c),
    *run(c) {
      if (!inPit(c, 'earth')) {
        // into the hole the pan left, beside the old weight
        yield* until(c, () => c.me.grounded === 1 && inPit(c, 'earth'), c.tx < 24.2 ? IN_RIGHT : 0, 300, 'the fall into the pit');
      }
      const bx = () => (c.ent('ballast').s.x + 15) / TILE;
      if (c.tx > bx() + 0.5 && c.bottom >= ROW(20) - 1) yield* jump(c, -1, { hold: 16, steerUntil: 24.2 });
      if (c.tx > bx() - 0.9) {                   // on top of it: walk off its west side
        yield* until(c, () => c.tx <= bx() - 0.95 && c.me.grounded === 1 && c.bottom >= ROW(20) - 1, IN_LEFT, 300, 'off the old weight');
      }
      yield* until(c, () => ballastOff(c), IN_RIGHT, 900, 'the stone off the pan');
    },
  },
  {
    say: 'Taking my gem from on top of the old weight',
    done: (c) => gem(c, 'gem_earth'),
    *run(c) {
      yield* jump(c, 1, { hold: 14, steerUntil: 29.4 });
      yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
    },
  },
  {
    say: 'Climbing out of the pit',
    done: (c) => earthInHall(c),
    *run(c) { yield* outOfPit(c); },
  },
  {
    say: 'Sending Water up: I am the counterweight',
    done: (c) => onTop(c, 'water') || inPit(c, 'earth'),
    *run(c) {
      yield* until(c, () => inCage(c, 'water') && cageDown(c), 0, FOREVER, 'Water in the cage');
      yield* ontoPan(c);
      yield* until(c, () => c.bottom >= ROW(20) - 1, 0, 600, 'the pan to sink');
    },
  },
  {
    say: 'Climbing out of the pit',
    done: (c) => earthInHall(c),
    *run(c) { yield* outOfPit(c); },
  },
  {
    say: 'Sending Fire up',
    done: (c) => onTop(c, 'fire') || inPit(c, 'earth'),
    *run(c) {
      yield* until(c, () => inCage(c, 'fire') && cageDown(c), 0, FOREVER, 'Fire in the cage');
      yield* ontoPan(c);
      yield* until(c, () => c.bottom >= ROW(20) - 1, 0, 600, 'the pan to sink');
    },
  },
  {
    say: 'Climbing out again',
    done: (c) => earthInHall(c),
    *run(c) { yield* outOfPit(c); },
  },
  {
    say: 'Pushing the stone out of my own cage onto the pan',
    done: (c) => onTop(c, 'earth'),
    *run(c) {
      yield* until(c, () => gateOpen(c) && cageDown(c), 0, FOREVER, 'the gate to open');
      // round behind the stone: hop it from the east
      yield* go(c, 14.2, { tol: 4 });
      yield* jump(c, -1, { hold: 16, steerUntil: 11 });
      yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
      if (c.tx > 11.6) yield* until(c, () => c.tx < 11.4 && c.me.grounded === 1, IN_LEFT, 300, 'down behind the stone');
      yield* until(c, () => c.ent('stone').s.x >= 24 * TILE || !cageDown(c), IN_RIGHT, 1200, 'the stone onto the pan');
      yield* until(c, () => onTop(c, 'earth'), 0, 600, 'the ride up');
    },
  },
  goHome(27),
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Freezing the pool for Earth from the hall',
    done: (c) => onTop(c, 'water') || (ballastOff(c) && earthInHall(c)),
    *run(c) {
      yield* go(c, 20, { tol: 4 });
      yield* until(c, () => ballastOff(c) && earthInHall(c), 0, FOREVER, 'Earth back from the pit');
    },
  },
  {
    say: 'Riding up on Earth',
    done: (c) => onTop(c, 'water'),
    *run(c) {
      yield* until(c, () => cageDown(c), 0, FOREVER, 'the cage');
      yield* go(c, 22.4, { tol: 3 });
      yield* until(c, () => cageUp(c), 0, FOREVER, 'the cage to rise');
    },
  },
  {
    say: 'Taking my gem',
    done: (c) => gem(c, 'gem_water'),
    *run(c) {
      yield* go(c, 35);
      yield* jump(c, 0, { hold: 14 });
    },
  },
  {
    say: 'Keeping the pool frozen for Earth',
    done: (c) => onTop(c, 'fire') && earthInHall(c),
    *run(c) {
      yield* go(c, 33, { tol: 4 });
      yield* until(c, () => onTop(c, 'fire') && earthInHall(c), 0, FOREVER, 'Earth out of the pit again');
    },
  },
  {
    say: 'Standing on my post so the stone can come through',
    done: (c) => onTop(c, 'earth'),
    *run(c) {
      yield* go(c, 37, { tol: 4 });
      yield* until(c, () => onTop(c, 'earth'), 0, FOREVER, 'Earth to come up');
    },
  },
  goHome(26),
];

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Waiting for the cage',
    done: (c) => onTop(c, 'fire') || (onTop(c, 'water') && cageDown(c)),
    *run(c) {
      yield* go(c, 17);
      yield* until(c, () => onTop(c, 'water') && cageDown(c), 0, FOREVER, 'the cage to come back');
    },
  },
  {
    say: 'Riding up on Earth',
    done: (c) => onTop(c, 'fire'),
    *run(c) {
      yield* go(c, 22.4, { tol: 3 });
      yield* until(c, () => cageUp(c), 0, FOREVER, 'the cage to rise');
    },
  },
  {
    say: 'Taking my gem',
    done: (c) => gem(c, 'gem_fire'),
    *run(c) {
      yield* go(c, 20, { tol: 4 });
      yield* jump(c, 0, { hold: 14 });
    },
  },
  {
    say: 'Standing on my post in the lava',
    done: (c) => onTop(c, 'earth'),
    *run(c) {
      yield* go(c, 20, { tol: 4 });
      yield* until(c, () => onTop(c, 'earth'), 0, FOREVER, 'Earth to come up');
    },
  },
  goHome(25),
];

// ---- Shortcuts that must fail -------------------------------------------------------------------
const never = (c) => until(c, () => false, 0, FOREVER, 'nothing');
const inCageAny = (c, el) => cx(c, el) > 21.8 && cx(c, el) < 24.1 && Math.abs(feet(c, el) - cageY(c)) < 3;

// 1. Both light players in the cage at once (Fire on Water's head), Earth on the pan beside it:
//    2 against 0.5 + 1 + 1, so nothing moves.
function* bothEarth(c) {
  for (const step of earth.slice(0, 3)) if (!step.done(c)) yield* step.run(c);
  yield* until(c, () => cageDown(c), 0, FOREVER, 'the cage');
  yield* go(c, 23.6, { tol: 3 });           // the cage's east half first
  yield* until(c, () => inCageAny(c, 'water') && P(c, 'fire').grounded === 1 && Math.abs(feet(c, 'fire') - P(c, 'water').y) < 2, 0, FOREVER, 'Fire on Water in the cage');
  yield* go(c, 24.9, { tol: 4, noHop: true }); // step across onto the pan
  yield* never(c);
}
function* bothWater(c) {
  yield* water[0].run(c);
  yield* until(c, () => inCageAny(c, 'earth'), 0, FOREVER, 'Earth in the cage');
  yield* go(c, 22.4, { tol: 3 });
  yield* never(c);
}
function* bothFire(c) {
  yield* until(c, () => inCageAny(c, 'water') && cageDown(c), 0, FOREVER, 'Water in the cage');
  yield* climbOnto(c, 'water');
  yield* never(c);
}

// 2. Earth skips the light players' rides and sends himself up first with the stone.
function* stoneFirstEarth(c) {
  for (const step of earth.slice(0, 3)) if (!step.done(c)) yield* step.run(c);
  yield* go(c, 14.2, { tol: 4 });
  yield* jump(c, -1, { hold: 16, steerUntil: 11 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  yield* until(c, () => false, IN_RIGHT, FOREVER, 'pushing the stone east');
}
function* stoneFirstWater(c) {
  yield* water[0].run(c);
  yield* never(c);
}

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth'],
    companions: { fire, water, earth },
    shortcuts: [
      { name: 'Fire and Water ride up together on Earth\'s weight', scripts: { fire: bothFire, water: bothWater, earth: bothEarth } },
      { name: 'Earth sends himself up with the stone before anyone else is up', scripts: { fire: function* (c) { yield* never(c); }, water: stoneFirstWater, earth: stoneFirstEarth } },
    ],
  }],
};
