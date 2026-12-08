// Anchorage: each player's steps (docs/SOLUTIONS.md, "Computer partners").
import { FOREVER, IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, companionScript, go, goHome, gone, jump, until, wait, waitFlag } from '../../kit.mjs';

const T = TILE;
const rope = (c) => c.ent('rope').s;
const torchLit = (c) => c.ent('torch').s.on === 1;
const frozen = (c) => c.ent('pool').s.on === 1;
const P = (c, el) => c.player(el);
const cx = (c, el) => (P(c, el).x + (el === 'earth' ? 13 : 11)) / T;
const bottom = (c, el) => (P(c, el).y + 30) / T;
// standing in the far hall (or the cage, or the exit room): right of the pit, up on the floor
const across = (c, el) => cx(c, el) > 18 && bottom(c, el) <= 11.05;
// sitting in the cage while it is down at the floor
const inCage = (c, el) => Math.abs(cx(c, el) - 34.5) < 0.4 && bottom(c, el) > 10.9 && bottom(c, el) <= 11.05;
const cageClear = (c) => ['fire', 'water', 'earth'].every((el) => cx(c, el) < 32.6 || cx(c, el) > 35.5 || bottom(c, el) < 10);

/** Climb a one-tile shaft of one-way rungs, two rows apart, until standing on `row`. */
function* climb(c, row) {
  for (let t = 0; t < 900; t++) {
    if (c.me.grounded === 1 && c.bottom <= row * T + 1) return;
    // jump from the ground, release while falling so the next landing can jump again
    if (c.me.grounded === 1) { for (let i = 0; i < 16; i++) yield IN_JUMP; }
    else yield 0;
  }
  throw new Error(`${c.me.element} could not climb to row ${row}`);
}

/** Drop down a shaft of one-way rungs until the feet are at `row`. */
function* descend(c, row) {
  for (let t = 0; t < 600; t++) {
    if (c.me.grounded === 1 && c.bottom >= row * T - 1) return;
    yield (t % 6 < 3) ? IN_DOWN : 0;
  }
  throw new Error(`${c.me.element} could not drop to row ${row}`);
}

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Round underneath by my water crawl',
    done: (c) => across(c, 'water'),
    *run(c) {
      if (c.bottom <= 11.05 * T && c.tx < 12) {
        yield* go(c, 2, { tol: 3 });
        yield* descend(c, 19);
      }
      yield* go(c, 31, { tol: 2 });
      yield* climb(c, 11);
      yield* go(c, 30);
    },
  },
  {
    say: 'Sitting in the cage so the bridge holds Fire',
    done: (c) => across(c, 'fire'),
    *run(c) {
      yield* go(c, 34, { tol: 2 });
      if (!gone(c, 'gemWater')) yield* jump(c, 0); // up the cage shaft for the gem, and back into the seat
      yield* until(c, () => across(c, 'fire'), 0, FOREVER, 'Fire across');
    },
  },
  {
    say: 'Out of the cage and onto the freeze pad, for Earth in the pit',
    done: (c) => across(c, 'earth') || cx(c, 'earth') > 23.5,
    *run(c) {
      yield* go(c, 23);
      yield* until(c, () => across(c, 'earth') || cx(c, 'earth') > 23.5, 0, FOREVER, 'Earth over the ice');
    },
  },
  {
    say: 'Home, once the gate is open',
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      yield* until(c, () => torchLit(c) && rope(c).d === 0, 0, FOREVER, 'the cage back down');
      yield* go(c, 37);
    },
  },
];

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Across the bridge once somebody sits in the cage',
    done: (c) => across(c, 'fire'),
    *run(c) {
      yield* until(c, () => inCage(c, 'water') || inCage(c, 'earth'), 0, FOREVER, 'an anchor in the cage');
      if (!gone(c, 'gemFire')) {
        yield* go(c, 15, { tol: 4 });
        yield* jump(c, 0); // the gem hangs over the middle of the bridge
      }
      yield* go(c, 20);
    },
  },
  {
    say: 'Into the cage myself, for Earth to pull me up',
    done: (c) => torchLit(c),
    *run(c) {
      yield* until(c, () => cageClear(c) && cx(c, 'water') < 32.6, 0, FOREVER, 'the cage free');
      yield* go(c, 34, { tol: 2 });
      yield* until(c, () => torchLit(c), 0, FOREVER, 'Earth on the bridge');
    },
  },
  {
    say: 'Riding the cage back down',
    done: (c) => torchLit(c) && rope(c).d === 0 && c.me.grounded === 1,
    *run(c) {
      yield* until(c, () => rope(c).d === 0 && c.me.grounded === 1, 0, FOREVER, 'the cage down');
    },
  },
  goHome(38),
];

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Onto the bridge on purpose, once Fire sits alone in the cage',
    done: (c) => torchLit(c) || c.me.y > 13 * T,
    *run(c) {
      yield* until(c, () => inCage(c, 'fire') && !inCage(c, 'water'), 0, FOREVER, 'Fire alone in the cage');
      yield* go(c, 15);
    },
  },
  {
    say: 'Sinking with the bridge while the cage lifts Fire',
    done: (c) => c.me.x > 18 * T,
    *run(c) {
      yield* until(c, () => torchLit(c) && rope(c).d >= 190, 0, FOREVER, 'Fire at the torch');
      if (!gone(c, 'gemEarth')) yield* go(c, 13, { tol: 6 }); // the gem at the foot of the pit wall
      yield* until(c, () => frozen(c), 0, FOREVER, 'Water on the freeze pad');
      yield* until(c, () => c.me.x > 18 * T, IN_RIGHT, 200, 'off the bridge');
    },
  },
  {
    say: 'Over the ice and through the mud, up to the far hall',
    done: (c) => across(c, 'earth'),
    *run(c) {
      if (c.me.y > 13 * T) {
        yield* until(c, () => frozen(c) || c.tx > 23, 0, FOREVER, 'the pool frozen');
        yield* go(c, 29, { tol: 2 });
        yield* climb(c, 11);
      }
    },
  },
  goHome(36),
];

// --- shortcuts that must fail -------------------------------------------------------------
const W = companionScript(water);
const F = companionScript(fire);

/** Fire walks onto the bridge with nobody in the cage, and on through the pit. */
const fireAlone = function* (c) {
  yield* go(c, 15);
  yield* wait(c, 150);
  yield* until(c, () => c.tx >= 30, IN_RIGHT, 600, 'through the pit');
};
/** Walk right over the bridge, and give up the moment it sinks under you. */
function* overTheBridge(c, x) {
  for (let t = 0; t < 600 && c.tx < x; t++) {
    if (c.bottom > 11.5 * T) throw new Error(`${c.me.element} sank with the bridge`);
    yield IN_RIGHT;
  }
}
/** Earth walks the bridge while Water sits in the cage (Fire stays at the start). */
const earthOnWater = function* (c) {
  yield* until(c, () => inCage(c, 'water'), 0, FOREVER, 'Water in the cage');
  yield* overTheBridge(c, 20);
  yield* go(c, 36);
};
const fireStays = function* (c) { yield* go(c, 1); yield* wait(c, 3000); };
/** Fire tries to add his weight in the cage: into the alcove behind Water, jumping for her head. */
const fireStacks = function* (c) {
  yield* until(c, () => inCage(c, 'water'), 0, FOREVER, 'Water in the cage');
  yield* go(c, 20);
  yield* until(c, () => c.tx >= 33.2, IN_RIGHT, 300, 'into the alcove');
  c.flag('stacked');
  for (let t = 0; t < 2000; t++) yield (t % 20 < 10 ? IN_JUMP : 0) | IN_RIGHT;
};
const earthAfterStack = function* (c) {
  yield* waitFlag(c, 'stacked');
  yield* wait(c, 60);
  yield* overTheBridge(c, 20);
  yield* go(c, 36);
};
/** Fire lights the torch by jumping from the cage instead of being hoisted. */
const fireJumpsForTorch = function* (c) {
  yield* until(c, () => inCage(c, 'water'), 0, FOREVER, 'Water in the cage');
  yield* go(c, 20);
  yield* until(c, () => cageClear(c) && cx(c, 'water') < 32.6, 0, FOREVER, 'the cage free');
  yield* go(c, 34, { tol: 2 });
  for (let t = 0; t < 600 && !torchLit(c); t++) yield t % 30 < 20 ? IN_JUMP : 0;
  if (!torchLit(c)) throw new Error('fire could not reach the torch from the cage');
  yield* go(c, 38);
};
/** Earth goes round by the pit on Water's ice, never stepping on the bridge. */
const earthByThePit = function* (c) {
  yield* go(c, 12, { tol: 3 });
  yield* descend(c, 17);
  yield* until(c, () => frozen(c), 0, FOREVER, 'the pool frozen');
  yield* go(c, 29, { tol: 2 });
  yield* climb(c, 11);
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      companions: { fire, water, earth },
      shortcuts: [
        { name: 'Fire crosses with nobody in the cage', scripts: { fire: fireAlone, water: W, earth: companionScript(earth) }, maxTicks: 2400 },
        { name: 'Earth crosses the bridge on Water in the cage', scripts: { fire: fireStays, water: W, earth: earthOnWater }, maxTicks: 3000 },
        { name: 'Fire adds his weight on Water\'s head so Earth can cross', scripts: { fire: fireStacks, water: W, earth: earthAfterStack }, maxTicks: 3000 },
        { name: 'Fire jumps for the torch from the cage; Earth goes round by the pit', scripts: { fire: fireJumpsForTorch, water: W, earth: earthByThePit }, maxTicks: 4000 },
      ],
    },
  ],
  roles: {
    'fire,water,earth': {
      fire: 'Crosses on Water\'s weight, then sits in the cage himself and is hoisted to the torch that opens the exit gate.',
      water: 'The only one with a road round underneath: she is the first anchor in the cage, then freezes the pool in the pit for Earth.',
      earth: 'Too heavy for any one-seat anchor, so he can never cross the bridge: he steps onto it to sink, which lifts Fire, and walks out of the pit over Water\'s ice and his own mud.',
    },
  },
};
