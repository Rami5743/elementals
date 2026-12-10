// Held Aloft: each player's steps (see docs/SOLUTIONS.md). The same steps record the replay and
// play as computer partners.
import { FOREVER, IN_LEFT, IN_RIGHT, IN_JUMP, TILE, companionScript, go, goHome, gone, jump, leap, until, wait, drop } from '../../kit.mjs';

const HALF = { fire: 11, water: 11, earth: 13, air: 10 };
const on = (c, id) => c.ent(id).s.on === 1;
const pcx = (c, el) => c.player(el).x + HALF[el];
const ptx = (c, el) => pcx(c, el) / TILE;
const pty = (c, el) => c.player(el).y / TILE;
const stoneHome = (c) => c.ent('stone').s.x / TILE >= 28.8;
const upTop = (c, el) => pty(c, el) < 4; // in the loft, or riding into it
const onBank = (c, el) => pty(c, el) < 4 && ptx(c, el) < 36.8 && c.player(el).grounded === 1;
const inExitRoom = (c, el) => pty(c, el) < 4 && ptx(c, el) < 26.6;
const onAir = (c, el) => {
  const r = c.player(el), a = c.player('air');
  return Math.abs(r.y + 30 - a.y) < 4 && Math.abs(pcx(c, el) - pcx(c, 'air')) < 16;
};
const allThrough = (c) => ptx(c, 'air') > 15 && ptx(c, 'fire') > 16 && ptx(c, 'earth') > 16;
const airBoarding = (c) => Math.abs(pcx(c, 'air') - 36.5 * TILE) < 8 && c.player('air').grounded === 1 && pty(c, 'air') > 15
  && !['fire', 'water', 'earth'].some((el) => onAir(c, el));

// The gems: one each, a short detour off the route.
const gemStep = (id, say, run) => ({ say, done: (c) => gone(c, id), run });

// ---------------------------------------------------------------- Air
// Up the updraft with a rider: wait at the doorway for them to climb on, walk in together, jump.
function* ferry(c, rider) {
  if (c.me.y < 5 * TILE) yield* downTheChute(c);
  yield* go(c, 36);
  yield* until(c, () => onAir(c, rider), 0, FOREVER, `${rider} to climb on`);
  yield* wait(c, 6);
  yield* until(c, () => c.cx > 38.4 * TILE, IN_RIGHT, 120, 'the foot of the updraft');
  yield* wait(c, 8);
  yield* until(c, () => c.me.y < 14 * TILE, IN_JUMP, 120, 'the updraft');
}
function* downTheChute(c) {
  if (c.tx > 36.7) yield* until(c, () => c.tx < 36.6, IN_LEFT, 200, 'the loft');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
  yield* go(c, 34);
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 15 * TILE, 0, 200, 'the floor');
}
// Out at the top, back down the trapdoor chute to fetch the next one.
const backDown = (rider) => ({
  say: 'Going back down for the next one',
  done: (c) => pty(c, 'air') > 15,
  *run(c) {
    yield* until(c, () => ptx(c, rider) < 34.6, 0, FOREVER, `${rider} to walk clear`);
    yield* until(c, () => c.tx < 36.6, IN_LEFT, 200, 'the loft');
    yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
    yield* go(c, 34);
    yield* drop(c);
    yield* until(c, () => c.me.grounded === 1 && c.me.y > 15 * TILE, 0, 200, 'the floor');
  },
});

/** @type {import('../../kit.mjs').Companion} */
const air = [
  gemStep('gem_air', 'Jumping for my gem', function* (c) {
    yield* go(c, 5);
    yield* jump(c, 0);
  }),
  {
    say: 'Spinning the turbine for the wind',
    done: (c) => c.tx > 15,
    *run(c) {
      yield* go(c, 3);
      // keep the wind up until the lake is frozen and the others are through the gate
      yield* until(c, () => on(c, 'lake') && ptx(c, 'fire') > 16 && ptx(c, 'earth') > 16, 0, FOREVER, 'the others to get through');
      // then run for the gate before the turbine runs down
      yield* until(c, () => c.tx > 15, IN_RIGHT, 400, 'the gate');
    },
  },
  {
    say: 'Crossing the ice',
    done: (c) => c.tx > 24.5,
    *run(c) {
      yield* until(c, () => c.tx > 24.5, IN_RIGHT, 400, 'the far bank');
    },
  },
  {
    say: 'Carrying Fire up to light the way',
    done: (c) => onBank(c, 'fire'),
    *run(c) {
      yield* until(c, () => on(c, 'updraft'), 0, FOREVER, 'the stone on the plate');
      yield* ferry(c, 'fire');
      yield* until(c, () => onBank(c, 'fire'), 0, 600, 'Fire to step off');
    },
  },
  backDown('fire'),
  {
    say: 'Carrying Earth up',
    done: (c) => onBank(c, 'earth'),
    *run(c) {
      yield* ferry(c, 'earth');
      yield* until(c, () => onBank(c, 'earth'), 0, 600, 'Earth to step off');
    },
  },
  backDown('earth'),
  {
    say: 'Holding Water up against the pad',
    done: (c) => inExitRoom(c, 'fire') && inExitRoom(c, 'earth'),
    *run(c) {
      yield* ferry(c, 'water');
      yield* until(c, () => inExitRoom(c, 'fire') && inExitRoom(c, 'earth'), 0, FOREVER, 'Fire and Earth to cross the moat');
    },
  },
  {
    say: 'Crossing the moat before it thaws',
    done: (c) => inExitRoom(c, 'air'),
    *run(c) {
      yield* until(c, () => c.tx < 36.6, IN_LEFT, 200, 'the loft');
      yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
      yield* until(c, () => inExitRoom(c, 'air'), IN_LEFT, 300, 'the exit room');
    },
  },
  goHome(23),
];

// ---------------------------------------------------------------- riders
// Climb onto Air at the doorway, walk in with her, ride up, step out at the top.
function* rideAir(c, ready) {
  yield* until(c, () => ready(c) && airBoarding(c), 0, FOREVER, 'my turn with Air');
  yield* go(c, 35.2);
  yield* leap(c, 36.5);
  yield* until(c, () => onAir(c, c.me.element), 0, 60, 'Air\'s head');
  // walk along with her, keeping over her head
  for (let t = 0; t < 200; t++) {
    if (c.me.y < 15 * TILE) break;
    const d = pcx(c, 'air') - c.cx;
    yield d > 3 ? IN_RIGHT : d < -3 ? IN_LEFT : 0;
  }
  yield* until(c, () => c.me.y < 2.5 * TILE, 0, 400, 'the top');
}
function* stepOut(c, x) {
  yield* until(c, () => c.tx < 36.6, IN_LEFT, 200, 'the loft');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
  yield* go(c, x);
}
const waitMoat = (x) => ({
  say: 'Waiting for Water to freeze the moat',
  done: (c) => c.tx < 26.6,
  *run(c) {
    yield* go(c, x);
    yield* until(c, () => on(c, 'moat') && c.ent('crawlgate').s.open >= 30, 0, FOREVER, 'the moat to freeze and the crawl gate to open');
    yield* until(c, () => c.tx < 26.6, IN_LEFT, 300, 'the far side of the moat');
  },
});

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Riding the wind up to the freeze pad',
    done: (c) => allThrough(c) && !on(c, 'gale'),
    *run(c) {
      yield* until(c, () => on(c, 'gale'), 0, FOREVER, 'the wind');
      yield* until(c, () => c.tx < 1.6, IN_LEFT, 300, 'the shaft');
      yield* until(c, () => allThrough(c) && !on(c, 'gale'), 0, FOREVER, 'everyone to get through and the wind to drop');
    },
  },
  {
    say: 'Following by my canal',
    done: (c) => c.tx > 24,
    *run(c) {
      yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
      yield* go(c, 8);
      yield* leap(c, 9.5);
      yield* leap(c, 12.5, 14);
      yield* until(c, () => c.tx > 24, IN_RIGHT, 400, 'the end of the canal');
    },
  },
  {
    say: 'Riding up last, on Air, to the second pad',
    done: (c) => inExitRoom(c, 'fire') && inExitRoom(c, 'earth'),
    *run(c) {
      if (!gone(c, 'gem_water')) {
        yield* go(c, 32);
        yield* jump(c, 0);
      }
      yield* go(c, 31);
      yield* rideAir(c, (c) => onBank(c, 'fire') && onBank(c, 'earth'));
      yield* until(c, () => inExitRoom(c, 'fire') && inExitRoom(c, 'earth'), 0, FOREVER, 'Fire and Earth to cross');
    },
  },
  {
    say: 'Following over my own water',
    done: (c) => c.tx < 26.6 && c.bottom <= 4 * TILE,
    *run(c) {
      yield* until(c, () => ptx(c, 'air') < 36.8, 0, 300, 'Air to step out');
      yield* until(c, () => c.tx < 36.6, IN_LEFT, 200, 'the loft');
      yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
      yield* until(c, () => c.tx < 26.6, IN_LEFT, 300, 'the crawl');
    },
  },
  goHome(24),
];

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  gemStep('gem_fire', 'Up the step for my gem', function* (c) {
    yield* go(c, 11);
    yield* leap(c, 9.5);
    yield* jump(c, 0);
    yield* go(c, 11);
  }),
  {
    say: 'Crossing the ice',
    done: (c) => c.tx > 25,
    *run(c) {
      yield* until(c, () => on(c, 'lake') && c.ent('gate').s.open >= 30, 0, FOREVER, 'the lake to freeze');
      yield* until(c, () => c.tx > 25, IN_RIGHT, 400, 'the far bank');
    },
  },
  {
    say: 'Riding up on Air, past the torch',
    done: (c) => onBank(c, 'fire'),
    *run(c) {
      yield* go(c, 33);
      yield* rideAir(c, (c) => on(c, 'updraft'));
      yield* stepOut(c, 32);
    },
  },
  waitMoat(32),
  goHome(21),
];

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Pushing the stone over the ice to the plate',
    done: (c) => stoneHome(c),
    *run(c) {
      yield* until(c, () => on(c, 'lake') && c.ent('gate').s.open >= 30 && ptx(c, 'fire') > 16, 0, FOREVER, 'the lake to freeze');
      yield* until(c, () => stoneHome(c), IN_RIGHT, 900, 'the stone to reach the plate');
    },
  },
  {
    say: 'Riding up on Air',
    done: (c) => onBank(c, 'earth'),
    *run(c) {
      if (!gone(c, 'gem_earth')) {
        yield* go(c, 26);
        yield* jump(c, 0);
      }
      yield* go(c, 28);
      yield* rideAir(c, (c) => onBank(c, 'fire'));
      yield* stepOut(c, 33);
    },
  },
  waitMoat(33),
  goHome(22),
];

// ---------------------------------------------------------------- shortcuts that must fail
const STEPS = { fire, water, earth, air };
const normal = (el) => companionScript(STEPS[el]);
/** Play an element's own steps until `stop` holds. */
function* stepsUntil(c, el, stop) {
  const g = companionScript(STEPS[el])(c);
  for (;;) {
    if (stop(c)) return;
    const r = g.next();
    if (r.done) return;
    yield r.value;
  }
}
// Walk along with whoever I stand on until we are rising.
function* walkAlong(c, under) {
  for (let t = 0; t < 200; t++) {
    if (c.me.y < 14 * TILE) return;
    const d = pcx(c, under) - c.cx;
    yield d > 3 ? IN_RIGHT : d < -3 ? IN_LEFT : 0;
  }
}

// 1. Fire walks into the updraft and jumps without Air: at 1.54 it lifts only Air (and whoever
//    rides her), so he comes straight back down and the torch is never lit.
const fireRidesAlone = {
  name: 'Fire rides the updraft without Air',
  scripts: {
    water: normal('water'),
    earth: normal('earth'),
    air: normal('air'),
    fire: function* (c) {
      yield* stepsUntil(c, 'fire', (c) => on(c, 'updraft') && pty(c, 'fire') > 15 && c.tx > 25);
      yield* go(c, 38);
      yield* until(c, () => c.me.y < 2.5 * TILE, IN_JUMP, 300, 'the top of the updraft');
      yield* stepOut(c, 32);
      yield* companionScript([waitMoat(32), goHome(21)])(c);
    },
  },
  maxTicks: 6000,
};

// 2. Two riders at once: Fire climbs on Air and Earth on Fire, and Air walks them into the
//    updraft. The doorway into its column is two tiles high, so the top rider is scraped off.
const twoRidersAtOnce = {
  name: 'Air carries Fire and Earth up together',
  scripts: {
    water: normal('water'),
    fire: function* (c) {
      yield* stepsUntil(c, 'fire', (c) => on(c, 'updraft') && pty(c, 'fire') > 15);
      yield* go(c, 33);
      yield* rideAir(c, () => true);
      yield* stepOut(c, 32);
      yield* companionScript([waitMoat(32), goHome(21)])(c);
    },
    earth: function* (c) {
      yield* stepsUntil(c, 'earth', (c) => stoneHome(c));
      yield* go(c, 28);
      yield* until(c, () => onAir(c, 'fire'), 0, 3000, 'Fire on Air');
      yield* go(c, 35.2);
      yield* leap(c, 36.5); // onto Fire's head
      yield* walkAlong(c, 'fire');
      yield* until(c, () => c.me.y < 2.5 * TILE, 0, 400, 'the top');
      yield* stepOut(c, 33);
      yield* companionScript([waitMoat(33), goHome(22)])(c);
    },
    air: function* (c) {
      yield* stepsUntil(c, 'air', (c) => on(c, 'updraft') && pty(c, 'air') > 15 && c.tx > 24.5);
      yield* go(c, 36);
      yield* until(c, () => onAir(c, 'fire') && Math.abs(c.player('earth').y + 30 - c.player('fire').y) < 4, 0, 3000, 'both to climb on');
      yield* wait(c, 6);
      yield* until(c, () => c.cx > 38.4 * TILE, IN_RIGHT, 120, 'the foot of the updraft');
      yield* wait(c, 8);
      yield* until(c, () => c.me.y < 14 * TILE, IN_JUMP, 120, 'the updraft');
      yield* until(c, () => onBank(c, 'fire') && onBank(c, 'earth'), 0, 600, 'both riders to step off at the top');
      yield* companionScript(air.slice(-5))(c); // back down, then fetch Water as usual
    },
  },
  maxTicks: 6000,
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      companions: { fire, water, earth, air },
      shortcuts: [fireRidesAlone, twoRidersAtOnce],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Rides up on Air and lights the torch in the updraft shaft, which opens the gate in the loft crawl.',
      water: 'Rides the wind to the freeze pad under the roof and holds the lake frozen; at the end Air holds her up against the second pad while the others cross the moat.',
      earth: 'Pushes the stone over the ice onto the plate that powers the updraft.',
      air: 'Spins the turbine that makes the wind, leaves it last and beats its run-down to the gate; then carries everyone up the updraft one at a time and holds Water up.',
    },
  },
};
