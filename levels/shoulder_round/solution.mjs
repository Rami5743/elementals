// Shoulder Round: each player's steps (docs/SOLUTIONS.md, "Computer partners").
// Every key hangs a body high over a liquid that is not its owner's, so the shoulders go round a
// ring: Water carries Earth to the scale, Fire carries Water to the pad, Earth carries Fire to the
// torch. Whoever a pair leaves free walks through what that pair opens.
import { FOREVER, IN_LEFT, TILE, climbOnto, companionScript, go, goHome, gone, leap, toFloor, until, wait } from '../../kit.mjs';

const T = TILE;
const P = (c, el) => c.player(el);
const WID = { fire: 22, water: 22, earth: 26 };
const cx = (c, el) => (P(c, el).x + WID[el] / 2) / T;
const feet = (c, el) => P(c, el).y + 30;
const grounded = (c, el) => P(c, el).grounded === 1;
const onHead = (c, top, under) => Math.abs(cx(c, top) - cx(c, under)) < 0.8 && Math.abs(feet(c, top) - P(c, under).y) < 4;
const frozen = (c) => c.ent('ford').s.on === 1;
const lit = (c) => c.ent('torch').s.on === 1;
// past the middle block: in the far hall
const far = (c, el) => cx(c, el) > 18.7;
// standing on the floor whose top is at row r
const onRow = (c, el, r) => grounded(c, el) && Math.abs(feet(c, el) - r * T) < 3;
const atTop = (c, el) => far(c, el) && feet(c, el) <= 9 * T + 2;


// in the start hall's loft (gate and exits)
const inLoft = (c, el) => feet(c, el) <= 10 * T + 2 && cx(c, el) < 13 && grounded(c, el);
// in the start hall (left of the middle block)
const home = (c, el) => cx(c, el) < 16.9;

/** Up the ledges of the start hall into the loft. */
function* climbToLoft(c) {
  const el = c.me.element;
  for (let n = 0; n < 8 && !inLoft(c, el); n++) {
    const f = feet(c, el);
    if (f > 15 * T + 2) { yield* go(c, 13.5, { tol: 4 }); yield* leap(c, 13.5); }
    else if (f > 13 * T + 2) yield* leap(c, 15.5);
    else if (f > 11 * T + 2) yield* leap(c, 13.5);
    else yield* leap(c, 11.5);
    yield* until(c, () => c.me.grounded === 1, 0, 120, el + ' landing on a ledge');
  }
  if (!inLoft(c, el)) throw new Error(el + ' could not climb to the loft');
}

/** From the ground of the far hall up onto the walkway by the mud bay (row 13). */
function* climbToWalkway(c) {
  const el = c.me.element;
  for (let n = 0; n < 4 && !onRow(c, el, 13); n++) {
    yield* go(c, 25.5, { tol: 4 });
    yield* leap(c, 25.5);
    yield* until(c, () => c.me.grounded === 1, 0, 120, el + ' landing on a ledge');
  }
  if (!onRow(c, el, 13)) throw new Error(el + ' could not climb to the walkway');
}

/** Down off the walkway at x25 to the ground of the far hall. */
function* downToGround(c) {
  if (feet(c, c.me.element) < 17 * T - 2) { yield* go(c, 25.5, { tol: 4 }); yield* toFloor(c, 17); }
}

/** Fire carries Water into the lava bay and holds her on her pad until Earth is over the ford. */
function* fireCarries(c, crossed) {
  if (!onHead(c, 'water', 'fire')) {
    if (feet(c, 'fire') < 17 * T - 2) { yield* go(c, 29); yield* toFloor(c, 17); }
    yield* go(c, 29);
    yield* until(c, () => onHead(c, 'water', 'fire') && grounded(c, 'water'), 0, FOREVER, 'Water to climb on');
  }
  yield* go(c, 32);
  yield* until(c, () => frozen(c), 0, 120, 'the ford to freeze');
  if (!gone(c, 'gem_fire')) { yield* go(c, 34); yield* go(c, 32); }   // Fire's gem, at the dead end of his lava
  yield* until(c, () => crossed(c), 0, FOREVER, 'Earth over the ford');
  yield* go(c, 29);
  yield* until(c, () => !onHead(c, 'water', 'fire'), 0, FOREVER, 'Water to step off');
}
/** Water rides Fire to the pad and steps off when he is back out of the lava. */
function* waterRides(c, crossed) {
  if (!onHead(c, 'water', 'fire')) {
    if (feet(c, 'water') < 17 * T - 2) yield* toFloor(c, 17);
    if (cx(c, 'water') < 26.5) yield* go(c, 27);
    yield* until(c, () => onRow(c, 'fire', 17) && Math.abs(cx(c, 'fire') - 29.5) < 0.6 && Math.abs(P(c, 'fire').vx) < 0.05, 0, FOREVER, 'Fire at the lava bay');
    yield* climbOnto(c, 'fire', -1);
  }
  yield* until(c, () => crossed(c), 0, FOREVER, 'Earth over the ford');
  yield* until(c, () => grounded(c, 'fire') && cx(c, 'fire') < 29.9, 0, FOREVER, 'Fire back out of the lava');
  yield* until(c, () => !onHead(c, 'water', 'fire') && c.me.grounded === 1, IN_LEFT, 120, 'off Fire');
}
const earthOver = (c) => far(c, 'earth') || lit(c);   // first crossing: Earth into the far hall
const earthBack = (c) => home(c, 'earth');            // second crossing: Earth home
const offFire = (c, el) => !onHead(c, 'water', 'fire') && cx(c, el) < 29.9 && grounded(c, el);
/** Water carries Earth into her pond under the scale until Fire is through the door. */
function* waterHolds(c, through) {
  if (!onHead(c, 'earth', 'water')) {
    yield* go(c, 7);
    yield* until(c, () => onHead(c, 'earth', 'water') && grounded(c, 'earth'), 0, FOREVER, 'Earth to climb on');
  }
  yield* go(c, 2);
  yield* until(c, () => through(c), 0, FOREVER, 'Fire through the door');
}
function* earthRides(c, through) {
  if (!onHead(c, 'earth', 'water')) {
    if (Math.abs(cx(c, 'earth') - 6.5) > 0.3 && cx(c, 'water') > 7) yield* go(c, 6);
    // Water standing still out of the pond, by the bank
    const ready = () => grounded(c, 'water') && Math.abs(P(c, 'water').vx) < 0.05 && cx(c, 'water') > 6.8 && cx(c, 'water') < 9;
    yield* until(c, () => ready() && ready(), 0, FOREVER, 'Water by her pond');
    yield* wait(c, 6);
    yield* climbOnto(c, 'water', cx(c, 'earth') < cx(c, 'water') ? -1 : 1);
  }
  yield* until(c, () => through(c), 0, FOREVER, 'Fire through the door');
}
const fireOut = (c) => cx(c, 'fire') > 17.7;   // first time: Fire into the lava road
const fireBack = (c) => home(c, 'fire');       // second time: Fire back into the start hall

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Up by the lava road, waiting for the door',
    done: (c) => far(c, 'fire') || lit(c),
    *run(c) {
      if (feet(c, 'fire') > 15 * T + 2) { yield* go(c, 12); yield* leap(c, 13.5); }
      if (feet(c, 'fire') > 13 * T + 2) { yield* leap(c, 15.5); }
      yield* until(c, () => c.ent('door').s.open >= 30, 0, FOREVER, 'the scale to open the door');
      yield* go(c, 23.5);
    },
  },
  {
    say: 'Carrying Water through the lava to her freeze pad',
    done: (c) => earthOver(c) && offFire(c, 'fire'),
    *run(c) {
      if (feet(c, 'fire') < 17 * T - 2) { yield* go(c, 25.5); yield* toFloor(c, 17); }
      yield* fireCarries(c, earthOver);
    },
  },
  {
    say: 'Riding Earth through the mud to my torch',
    done: (c) => lit(c) && !onHead(c, 'fire', 'earth') && grounded(c, 'fire') && cx(c, 'fire') < 29.9,
    *run(c) {
      if (!onHead(c, 'fire', 'earth')) {
        yield* until(c, () => onRow(c, 'earth', 13) && cx(c, 'earth') > 28.8, 0, FOREVER, 'Earth at the mud bay');
        yield* climbToWalkway(c);
        yield* climbOnto(c, 'earth', -1);
      }
      yield* until(c, () => lit(c), 0, FOREVER, 'the torch');
      yield* until(c, () => grounded(c, 'earth') && cx(c, 'earth') < 29.9, 0, FOREVER, 'Earth back out of the mud');
      yield* until(c, () => !onHead(c, 'fire', 'earth') && c.me.grounded === 1, IN_LEFT, 120, 'off Earth');
    },
  },
  {
    say: 'Carrying Water to her pad again, so Earth can go back',
    done: (c) => earthBack(c) && offFire(c, 'fire'),
    *run(c) {
      yield* until(c, () => feet(c, 'earth') > 13 * T + 2 || cx(c, 'earth') < 26.5, 0, FOREVER, 'Earth off the walkway');
      yield* fireCarries(c, earthBack);
    },
  },
  {
    say: 'In the lava road, waiting for the door home',
    done: (c) => home(c, 'fire'),
    *run(c) {
      yield* until(c, () => !onHead(c, 'water', 'fire'), 0, FOREVER, 'Water to step off');
      if (!onRow(c, 'fire', 13)) yield* climbToWalkway(c);
      yield* go(c, 18.5);
      yield* until(c, () => c.ent('door').s.open >= 30, 0, FOREVER, 'the scale to open the door');
      yield* go(c, 15.5);
    },
  },
  {
    say: 'Up to the loft',
    done: (c) => inLoft(c, 'fire'),
    *run(c) { yield* climbToLoft(c); },
  },
  goHome(2),
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Carrying Earth into my pond, under the scale',
    done: (c) => fireOut(c) || lit(c),
    *run(c) { yield* waterHolds(c, fireOut); },
  },
  {
    say: 'Setting Earth down on the ledge',
    done: (c) => far(c, 'water') || lit(c) || (!onHead(c, 'earth', 'water') && cx(c, 'water') > 4.9),
    *run(c) {
      yield* go(c, 11);
      yield* until(c, () => !onHead(c, 'earth', 'water'), 0, FOREVER, 'Earth to step off');
    },
  },
  {
    say: 'Through the flooded tunnel to the far hall',
    done: (c) => far(c, 'water') || lit(c),
    *run(c) { yield* go(c, 24); },
  },
  {
    say: 'My gem, on the step up',
    done: (c) => gone(c, 'gem_water') || lit(c),
    *run(c) {
      // up onto the step at x25 and straight back down
      yield* go(c, 25.5, { tol: 4 });
      yield* leap(c, 25.5);
      yield* toFloor(c, 17);
    },
  },
  {
    say: 'Riding Fire into the lava, over my freeze pad',
    done: (c) => earthOver(c) && offFire(c, 'water'),
    *run(c) { yield* waterRides(c, earthOver); },
  },
  {
    say: 'Out of the way, waiting for the torch',
    done: (c) => lit(c),
    *run(c) {
      // on the ground right of the ledges (x25-26), where Fire and Earth climb
      // on the right end of the step (x27), clear of the column at x25-26 where Fire and Earth climb
      if (!(onRow(c, 'water', 15) && cx(c, 'water') > 26.8)) {
        if (feet(c, 'water') < 17 * T - 2) yield* toFloor(c, 17);
        yield* go(c, 28);
        yield* leap(c, 27);
      }
      yield* until(c, () => lit(c), 0, FOREVER, 'the torch');
    },
  },
  {
    say: 'Riding Fire to my pad again, so Earth can go back',
    done: (c) => earthBack(c) && offFire(c, 'water'),
    *run(c) { yield* waterRides(c, earthBack); },
  },
  {
    say: 'Back through the flooded tunnel',
    done: (c) => home(c, 'water'),
    *run(c) {
      yield* until(c, () => !far(c, 'earth') && cx(c, 'earth') < 16, 0, FOREVER, 'Earth through the ford');
      yield* go(c, 8);
    },
  },
  {
    say: 'Carrying Earth to the scale again, for Fire',
    done: (c) => fireBack(c),
    *run(c) { yield* waterHolds(c, fireBack); },
  },
  {
    say: 'Setting Earth down',
    done: (c) => !onHead(c, 'earth', 'water') && cx(c, 'water') > 4.9,
    *run(c) {
      yield* go(c, 9);
      yield* until(c, () => !onHead(c, 'earth', 'water'), 0, FOREVER, 'Earth to step off');
    },
  },
  {
    say: 'Up to the loft',
    done: (c) => inLoft(c, 'water'),
    *run(c) {
      yield* until(c, () => inLoft(c, 'fire') || cx(c, 'fire') < 12.5, 0, FOREVER, 'Fire up first');
      yield* climbToLoft(c);
    },
  },
  goHome(3),
];

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'On Water\'s head in her pond, weighing the scale',
    done: (c) => fireOut(c) || lit(c),
    *run(c) { yield* earthRides(c, fireOut); },
  },
  {
    say: 'Off Water, onto the ledge out of her way',
    done: (c) => far(c, 'earth') || lit(c) || (onRow(c, 'earth', 15) && cx(c, 'earth') > 12.5),
    *run(c) {
      yield* until(c, () => grounded(c, 'water') && Math.abs(cx(c, 'water') - 11.5) < 0.3, 0, FOREVER, 'Water out of the pond');
      yield* leap(c, 13.5);
      yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on the ledge');
    },
  },
  {
    say: 'Over the frozen ford to the far hall',
    done: (c) => far(c, 'earth') || lit(c),
    *run(c) {
      yield* until(c, () => frozen(c) && !far(c, 'water') === false, 0, FOREVER, 'the ford to freeze');
      if (feet(c, 'earth') < 17 * T - 2) yield* toFloor(c, 17);
      yield* go(c, 23.5);
    },
  },
  {
    say: 'Carrying Fire through my mud to his torch',
    done: (c) => lit(c) && !onHead(c, 'fire', 'earth') && cx(c, 'earth') < 29.9,
    *run(c) {
      if (!onHead(c, 'fire', 'earth')) {
        if (!onRow(c, 'earth', 13)) yield* climbToWalkway(c);
        if (!gone(c, 'gem_earth')) yield* go(c, 23.5);   // Earth's gem, where the lava road comes out
        yield* go(c, 29);
        yield* until(c, () => onHead(c, 'fire', 'earth') && grounded(c, 'fire'), 0, FOREVER, 'Fire to climb on');
      }
      yield* go(c, 32);
      yield* until(c, () => lit(c), 0, 120, 'the torch');
      yield* go(c, 29);
      yield* until(c, () => !onHead(c, 'fire', 'earth'), 0, FOREVER, 'Fire to step off');
    },
  },
  {
    say: 'Back over the ford when Water freezes it again',
    done: (c) => !far(c, 'earth'),
    *run(c) {
      yield* until(c, () => !onRow(c, 'fire', 13) || cx(c, 'fire') > 28, 0, FOREVER, 'Fire off the walkway steps');
      // wait on the step at x25, clear of the ground where Water and Fire pass
      if (feet(c, 'earth') < 15 * T - 2) { yield* go(c, 25.5, { tol: 4 }); yield* toFloor(c, 15); }
      yield* until(c, () => frozen(c), 0, FOREVER, 'the ford to freeze');
      yield* toFloor(c, 17);
      yield* go(c, 6);
    },
  },
  {
    say: 'On Water\'s head at the scale again, to let Fire home',
    done: (c) => fireBack(c),
    *run(c) { yield* earthRides(c, fireBack); },
  },
  {
    say: 'Off Water',
    done: (c) => !onHead(c, 'earth', 'water') && grounded(c, 'earth') && cx(c, 'earth') > 4.9,
    *run(c) {
      yield* until(c, () => grounded(c, 'water') && Math.abs(cx(c, 'water') - 9.5) < 0.3, 0, FOREVER, 'Water out of the pond');
      yield* leap(c, 7.5);
      yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
    },
  },
  {
    say: 'Up to the loft',
    done: (c) => inLoft(c, 'earth'),
    *run(c) {
      yield* until(c, () => inLoft(c, 'water'), 0, FOREVER, 'Water up first');
      yield* climbToLoft(c);
    },
  },
  goHome(4),
];

// ---- shortcuts that must fail ----
/** Play a companion's steps until `stop` holds, then return. */
function* stepsUntil(c, steps, stop) {
  const g = companionScript(steps)(c);
  for (;;) {
    if (stop(c)) return;
    const r = g.next();
    if (r.done) return;
    yield r.value;
  }
}
const without = (steps, ...says) => steps.filter((s) => !says.some((t) => s.say && s.say.startsWith(t)));

// 1. Water ferries Earth through the flooded tunnel on her head, instead of anyone freezing it.
//    The tunnel is one tile high: there is no room for a rider.
const waterFerries = function* (c) {
  yield* stepsUntil(c, water, (c) => fireOut(c));
  yield* go(c, 12);
  yield* until(c, () => onHead(c, 'earth', 'water') && grounded(c, 'earth'), 0, 600, 'Earth back on her head');
  yield* go(c, 24, { max: 600 });
  yield* companionScript(water)(c);
};
const earthRidesThrough = function* (c) {
  yield* stepsUntil(c, earth, (c) => fireOut(c));
  yield* until(c, () => onHead(c, 'earth', 'water') && !fireOut(c) === false && Math.abs(cx(c, 'water') - 12.5) < 0.3 && grounded(c, 'water'), 0, 600, 'Water at the tunnel');
  if (!onHead(c, 'earth', 'water')) yield* climbOnto(c, 'water', -1);
  yield* until(c, () => far(c, 'earth'), 0, 900, 'Earth carried through the flooded tunnel');
  yield* companionScript(earth)(c);
};

// 2. Nobody freezes the ford a second time: Earth walks home on the ice of the first freeze.
//    It lasts five seconds after Water leaves the pad, and the torch takes longer than that.
const earthOnOldIce = [
  ...earth.filter((s) => !s.say || !s.say.startsWith('Back over the ford')).slice(0, 4),
  {
    say: 'Home over the old ice',
    done: (c) => !far(c, 'earth'),
    *run(c) {
      yield* downToGround(c);
      yield* go(c, 6);
    },
  },
  ...earth.slice(5),
];

export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      companions: { fire, water, earth },
      shortcuts: [
        { name: 'Water carries Earth through the flooded tunnel on her head', scripts: { fire: companionScript(fire), water: waterFerries, earth: earthRidesThrough } },
        {
          name: 'Earth walks home on the first freeze, nobody goes to the pad again',
          scripts: {
            fire: companionScript(without(fire, 'Carrying Water to her pad again')),
            water: companionScript(without(water, 'Riding Fire to my pad again')),
            earth: companionScript(earthOnOldIce),
          },
        },
      ],
    },
  ],
  roles: {
    'fire,water,earth': {
      water: 'Carries Earth to the scale in her pond (twice), and rides Fire to her own freeze pad (twice).',
      earth: 'Weighs the scale from Water\'s head, crosses the frozen ford both ways, and carries Fire to the torch.',
      fire: 'Goes through the door the others hold (both ways), carries Water to the pad, and rides Earth to the torch.',
    },
  },
};
