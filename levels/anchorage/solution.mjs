// Anchorage: each player's steps (docs/SOLUTIONS.md, "Computer partners").
import { FOREVER, IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, companionScript, go, goHome, gone, jump, leap, until, wait, waitFlag } from '../../kit.mjs';

const T = TILE;
const rope = (c) => c.ent('rope').s;
const torchLit = (c) => c.ent('torch').s.on === 1;
const frozen = (c) => c.ent('pool').s.on === 1;
const P = (c, el) => c.player(el);
const cx = (c, el) => (P(c, el).x + (el === 'earth' ? 13 : 11)) / T;
const bottom = (c, el) => (P(c, el).y + 30) / T;
// standing in the far hall (or the cage, or the exit room): right of the pit, up on the floor
const across = (c, el) => cx(c, el) > 21.6 && bottom(c, el) <= 11.05;
// sitting in the cage while it is down at the floor
const inCage = (c, el) => Math.abs(cx(c, el) - 34.5) < 0.4 && bottom(c, el) > 10.9 && bottom(c, el) <= 11.05;
const cageClear = (c) => ['fire', 'water', 'earth'].every((el) => cx(c, el) < 32.6 || cx(c, el) > 35.5 || bottom(c, el) < 10);

const inPit = (c) => c.me.y > 12 * T && c.me.x < 18 * T;
const earthOnBridge = (c) => cx(c, 'earth') > 12.6 && cx(c, 'earth') < 18.4 && bottom(c, 'earth') <= 11.05;

/** Out of the pit by the ladder of one-way rungs at its near wall. */
function* outOfPit(c) {
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing in the pit');
  // one at a time up the ladder, Fire first, so nobody climbs onto a head
  const busy = (el) => c.playing(el) && el !== c.me.element && bottom(c, el) > 11.05 && cx(c, el) > 11.2 && cx(c, el) < 12.8;
  const fireIn = () => c.me.element === 'earth' && P(c, 'fire').y > 11.5 * T && cx(c, 'fire') < 18;
  yield* until(c, () => !busy('fire') && !busy('earth') && !fireIn(), 0, FOREVER, 'the ladder free');
  yield* go(c, 12, { tol: 2 });
  yield* climb(c, 11);
  yield* go(c, c.me.element === 'earth' ? 6 : 9);
}

/** Walk right to tile x over the bridge; if it sinks, stand still and let the step start again. */
function* crossBridge(c, x) {
  for (let t = 0; t < 600; t++) {
    if (c.bottom > 11.3 * T) { yield* until(c, () => c.me.grounded === 1 && rope(c).d >= 190 || c.me.y > 15 * T, 0, 400, 'the bridge down'); return; }
    if (c.tx >= x + 0.5) return;
    yield IN_RIGHT;
  }
}

/** Over the sludge sill under the weigh-gate (x21), in either direction. */
function* hopSill(c, dir) {
  yield* go(c, dir > 0 ? 20 : 22, { tol: 4 });
  yield* leap(c, dir > 0 ? 23 : 19);
}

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

// Water has been hoisted to the loft at the top of the cage shaft (where the freeze pad is)
const waterUp = (c) => P(c, 'water').y < 6 * T;
// Earth is through the pit corridor, past the pool
const earthPastPool = (c) => across(c, 'earth') || (cx(c, 'earth') > 23.5 && P(c, 'earth').y > 14 * T);

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Round underneath by my water crawl',
    done: (c) => across(c, 'water') || waterUp(c),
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
    say: 'Out of the cage: Fire goes up first',
    done: (c) => torchLit(c) && rope(c).d === 0 && cx(c, 'fire') > 35.3,
    *run(c) {
      yield* go(c, 26);
      yield* until(c, () => torchLit(c) && rope(c).d === 0 && cx(c, 'fire') > 35.3, 0, FOREVER, 'Fire up and down again');
    },
  },
  {
    say: 'In the cage myself, for Earth to pull me up to the freeze pad',
    done: (c) => (cx(c, 'water') < 32.9 && waterUp(c)) || across(c, 'earth'),
    *run(c) {
      yield* go(c, 34, { tol: 2 });
      yield* until(c, () => waterUp(c) && c.me.grounded === 1 && c.ent('loftdoor').s.open >= 32, 0, FOREVER, 'Earth on the bridge');
      yield* go(c, 32, { tol: 4 });
    },
  },
  {
    say: 'On the freeze pad until Earth is across',
    done: (c) => across(c, 'earth'),
    *run(c) {
      yield* until(c, () => across(c, 'earth'), 0, FOREVER, 'Earth across');
    },
  },
  {
    say: 'Down the shaft onto the cage, once it is back at the bottom',
    done: (c) => c.me.y > 9 * T && c.me.grounded === 1,
    *run(c) {
      yield* until(c, () => rope(c).d === 0, 0, FOREVER, 'the cage at the bottom');
      yield* until(c, () => c.me.y > 9 * T && c.me.grounded === 1, IN_RIGHT, 300, 'down the shaft');
    },
  },
  goHome(37),
];

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Across the bridge once somebody sits in the cage',
    done: (c) => across(c, 'fire'),
    *run(c) {
      if (inPit(c)) yield* outOfPit(c);
      yield* until(c, () => (inCage(c, 'water') || inCage(c, 'earth')) && rope(c).d === 0 && !earthOnBridge(c), 0, FOREVER, 'an anchor in the cage');
      yield* crossBridge(c, 19);
      if (c.bottom > 11.3 * T) return;
      yield* hopSill(c, 1);
    },
  },
  {
    say: 'Into the cage myself, for Earth to pull me up to the torch',
    done: (c) => torchLit(c),
    *run(c) {
      yield* until(c, () => cageClear(c) && (cx(c, 'water') < 26.6 || !across(c, 'water')), 0, FOREVER, 'the cage free');
      yield* go(c, 34, { tol: 2 });
      yield* until(c, () => torchLit(c), 0, FOREVER, 'Earth on the bridge');
    },
  },
  {
    say: 'The torch opened the loft: in for my gem, then back down the shaft',
    done: (c) => torchLit(c) && c.me.grounded === 1 && c.me.y > 9 * T,
    *run(c) {
      if (c.me.y < 6 * T && !gone(c, 'gemFire')) {
        yield* until(c, () => c.me.grounded === 1 && c.ent('loftdoor').s.open >= 32, 0, 300, 'the loft door open');
        yield* until(c, () => gone(c, 'gemFire'), IN_LEFT, 200, 'the gem in the loft');
      }
      yield* until(c, () => c.me.y > 9 * T && c.me.grounded === 1, IN_RIGHT, FOREVER, 'down the shaft');
    },
  },
  goHome(38),
];

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Onto the bridge on purpose, once Fire sits alone in the cage',
    done: (c) => torchLit(c) || across(c, 'earth'),
    *run(c) {
      // sunk without Fire in the cage (or fallen in): wait for the cage to come down, climb out, try again
      if (inPit(c)) yield* outOfPit(c);
      yield* until(c, () => inCage(c, 'fire') && !inCage(c, 'water') && rope(c).d === 0, 0, FOREVER, 'Fire alone in the cage');
      yield* go(c, 15);
      yield* until(c, () => torchLit(c) || rope(c).d >= 190, 0, 400, 'the bridge down');
    },
  },
  {
    say: 'Fire is up: off the bridge and out of the pit by the ladder',
    done: (c) => across(c, 'earth') || waterUp(c) || (c.me.y < 11 * T && c.me.x < 12 * T),
    *run(c) {
      yield* until(c, () => rope(c).d >= 190, 0, 300, 'the bottom');
      yield* outOfPit(c);
    },
  },
  {
    say: 'Onto the bridge again, once Water sits alone in the cage',
    done: (c) => across(c, 'earth') || (waterUp(c) && c.me.y > 13 * T),
    *run(c) {
      if (inPit(c)) yield* outOfPit(c);
      yield* until(c, () => inCage(c, 'water') && !inCage(c, 'fire') && rope(c).d === 0, 0, FOREVER, 'Water alone in the cage');
      yield* go(c, 15);
      yield* until(c, () => waterUp(c) || rope(c).d >= 190, 0, 400, 'the bridge down');
    },
  },
  {
    say: 'Over the ice and through the mud, up to the far hall',
    done: (c) => across(c, 'earth'),
    *run(c) {
      if (c.me.y > 13 * T) {
        yield* until(c, () => frozen(c), 0, FOREVER, 'the pool frozen');
        yield* go(c, 29, { tol: 2 });
        yield* climb(c, 11);
      }
    },
  },
  {
    say: 'The gem over the far hall',
    done: (c) => gone(c, 'gemEarth'),
    *run(c) {
      yield* go(c, 28, { tol: 4 });
      yield* jump(c, 0);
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
  yield* overTheBridge(c, 19);
  yield* hopSill(c, 1);
  yield* go(c, 36);
};
const fireStays = function* (c) { yield* go(c, 1); yield* wait(c, 3000); };
/** Fire tries to add his weight in the cage: into the alcove behind Water, jumping for her head. */
const fireStacks = function* (c) {
  yield* until(c, () => inCage(c, 'water'), 0, FOREVER, 'Water in the cage');
  yield* crossBridge(c, 19);
  yield* hopSill(c, 1);
  yield* until(c, () => c.tx >= 33.2, IN_RIGHT, 300, 'into the alcove');
  c.flag('stacked');
  for (let t = 0; t < 2000; t++) yield (t % 20 < 10 ? IN_JUMP : 0) | IN_RIGHT;
};
const earthAfterStack = function* (c) {
  yield* waitFlag(c, 'stacked');
  yield* wait(c, 60);
  yield* overTheBridge(c, 19);
  yield* hopSill(c, 1);
  yield* go(c, 36);
};
/** Fire tries to light the torch by jumping from the cage instead of being hoisted. */
const fireJumpsForTorch = function* (c) {
  yield* until(c, () => inCage(c, 'water'), 0, FOREVER, 'Water in the cage');
  yield* crossBridge(c, 19);
  yield* hopSill(c, 1);
  yield* until(c, () => cageClear(c) && (cx(c, 'water') < 26.6 || !across(c, 'water')), 0, FOREVER, 'the cage free');
  yield* go(c, 34, { tol: 2 });
  for (let t = 0; t < 600 && !torchLit(c); t++) yield t % 30 < 20 ? IN_JUMP : 0;
  if (!torchLit(c)) throw new Error('fire could not reach the torch from the cage');
  yield* go(c, 38);
};
const earthStays = function* (c) { yield* go(c, 3); yield* wait(c, 4000); };
/** Water goes up first, before the torch is lit, and tries to get into the loft to the pad. */
const waterUpFirst = function* (c) {
  yield* go(c, 2, { tol: 3 });
  yield* descend(c, 19);
  yield* go(c, 31, { tol: 2 });
  yield* climb(c, 11);
  yield* go(c, 34, { tol: 2 });
  yield* until(c, () => waterUp(c) && rope(c).d >= 190 && c.me.grounded === 1, 0, FOREVER, 'lifted');
  for (let t = 0; t < 300 && !frozen(c); t++) yield IN_LEFT;
  if (!frozen(c)) throw new Error('water could not get into the loft: its door opens on the torch');
};
const earthSinksForWater = function* (c) {
  yield* until(c, () => inCage(c, 'water'), 0, FOREVER, 'Water in the cage');
  yield* go(c, 15);
  yield* until(c, () => frozen(c), 0, FOREVER, 'the ice');
  yield* until(c, () => c.me.x > 19 * T, IN_RIGHT, 300, 'off the bridge');
  yield* go(c, 29, { tol: 2 });
  yield* climb(c, 11);
  yield* go(c, 36);
};
/** Water goes round and sits in the cage, and stays there. */
const waterSitsOn = function* (c) {
  yield* go(c, 2, { tol: 3 });
  yield* descend(c, 19);
  yield* go(c, 31, { tol: 2 });
  yield* climb(c, 11);
  yield* go(c, 34, { tol: 2 });
  yield* wait(c, 4000);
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
        { name: 'Fire adds his weight on Water\'s head so Earth can cross', scripts: { fire: fireStacks, water: waterSitsOn, earth: earthAfterStack }, maxTicks: 3000 },
        { name: 'Fire jumps for the torch from the cage', scripts: { fire: fireJumpsForTorch, water: W, earth: earthStays }, maxTicks: 3000 },
        { name: 'Water goes up to the freeze pad before Fire has lit the torch', scripts: { fire: fireStays, water: waterUpFirst, earth: earthSinksForWater }, maxTicks: 3000 },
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

// Shared with levels/anchorage/probe.mjs (the recovery probes); the kit reads only `solutions`.
export const helpers = { rope, torchLit, frozen, cx, across, inCage, waterUp, crossBridge, hopSill, climb, descend, outOfPit };
