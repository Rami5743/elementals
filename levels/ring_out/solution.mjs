import { IN_DOWN, IN_LEFT, IN_RIGHT, IN_JUMP, TILE, climbOnto, drop, go, wait, until, waitFlag } from '../../kit.mjs';

// The near bank's floor is row 12, the landing (a row of one-tile hatches, x 21-30) row 15, the
// far plateau row 12, the pit floor row 20. The launch gate is column 14, over a lava sill. One
// key drives the gate and the hatches together: while it is on, the gate is open and the hatches
// are open (no landing); while it is off, the gate is shut and the landing is there. The key is
// on while Fire stands on the plate over his lava pocket (x 5) OR while the far turbine (x 34)
// runs down its clock.
const GATE_X = 14;
const clockLeft = (c) => c.ent('clock').s.t;
const keyOn = (c) => c.ent('clock').s.on === 1 || c.ent('key').s.on === 1;
const airP = (c) => c.player('air');
const airTx = (c) => (airP(c).x + 10) / TILE;
const onLanding = (c) => c.me.grounded === 1 && Math.abs(c.bottom - 15 * TILE) < 2 && c.tx > 20;
const inPit = (c) => c.bottom >= 20 * TILE - 1;
const airOnLanding = (c) => { const a = airP(c); return a.grounded === 1 && Math.abs(a.y + 28 - 15 * TILE) < 2; };
const airInPit = (c) => airP(c).y + 28 >= 20 * TILE - 1;

/** Run right and jump at `at`, holding Jump all the way (Air glides); returns once landed. */
function* launch(c, at) {
  yield* until(c, () => c.tx >= at, IN_RIGHT, 300, `reach x=${at} to launch`);
  for (let t = 0; ; t++) {
    yield IN_RIGHT | IN_JUMP;
    if (t > 12 && c.me.grounded === 1) return;
    if (t > 600) throw new Error(`${c.me.element} never landed`);
  }
}

/** Drop down the ladder shaft (x 11-12) to the pit floor. */
function* dropToPit(c) {
  for (let i = 0; i < 6 && !inPit(c); i++) {
    yield* drop(c);
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'land on the next ledge');
  }
}

/** Climb the one-way ladder in the shaft at x 11-12 from the pit to the near bank. */
function* climbLadder(c) {
  yield* go(c, 11.5, { noHop: true });
  for (let i = 0; i < 6 && c.bottom > 12 * TILE + 1; i++) {
    for (let t = 0; t < 14; t++) yield IN_JUMP;
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'land on a ledge');
    yield* wait(c, 2);
  }
  if (c.bottom > 12 * TILE + 1) throw new Error(`${c.me.element} could not climb the ladder`);
}

/** Jump up a three-tile step to the right (Air alone, or anyone from a partner's head). */
function* stepUp(c, hold = 30) {
  for (let t = 0; t < hold; t++) yield IN_JUMP | (t > 6 ? IN_RIGHT : 0);
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 200, 'land on the plateau');
}

/**
 * The intended solution, with optional mistakes for recovery.mjs.
 * m.holdLong   — flight 1: Fire keeps the key until Air is past the landing (she drops into the pit).
 * m.letGoEarly — flight 1: Fire lets go before Air reaches the gate (it shuts in her face).
 * m.launchEarly — flight 2: the pair launch as soon as Fire is aboard (the clock outlasts the glide).
 * m.launchLate  — flight 2: the pair wait until the clock has run out (the gate is shut).
 * m.releaseAt, m.launchAt — measuring aids: where Air is when Fire lets go, clock ticks left at launch.
 */
export function make(m = {}) {
  /** Where Air has to be before Fire lets go, attempt by attempt. */
  const releaseAt = (a, r) => (r === 0 && a === 0 && m.releaseAt ? m.releaseAt : r === 0 && a === 0 && m.holdLong ? 29 : r === 0 && a === 0 && m.letGoEarly ? 10.5 : GATE_X + 2.2);
  /** Clock ticks left at which the pair set off, attempt by attempt (-1: wait until it is out). */
  const launchAt = (b, r) => (r === 0 && b === 0 && m.launchAt !== undefined ? m.launchAt : r === 0 && b === 0 && m.launchEarly ? 9999 : r === 0 && b === 0 && m.launchLate ? -1 : 100);

  /** @type {import('../../kit.mjs').Script} */
  const fire = function* (c) {
    let gem = false;
    for (let round = 0; ; round++) {
      // Flight 1 (again after a late launch): hold the key while Air launches, let go while she flies.
      for (let a = 0; ; a++) {
        yield* go(c, 5);
        yield* until(c, () => airTx(c) > releaseAt(a, round) || (a > 0 || m.letGoEarly) && c.has(`stopped${round}.${a}`), 0, 3000, 'Air to clear the gate');
        yield* go(c, 7); // off to the right, so the way to the ladder never crosses the key again
        yield* until(c, () => airOnLanding(c) || c.has(`retry${round}.${a}`), 0, 3000, 'Air to land');
        if (airOnLanding(c)) break;
      }
      // While Air winds the clock and comes home: down into the pit for the gem, and back up.
      if (!gem) {
        gem = true;
        yield* go(c, 11.5);
        yield* dropToPit(c);
        yield* go(c, 16);
        yield* go(c, 12, { noHop: true });
        yield* climbLadder(c);
        yield* go(c, 6);
      }
      c.flag(`fireBack${round}`);
      // Flight 2: climb onto Air's head and ride.
      let over = false;
      for (let b = 0; ; b++) {
        yield* waitFlag(c, `airHome${round}.${b}`);
        if (c.has(`rewind${round}`)) break;
        yield* climbOnto(c, 'air');
        c.flag(`aboard${round}.${b}`);
        yield* until(c, () => c.has(`atWall${round}`) || c.has(`fell${round}.${b}`) || c.has(`shut${round}.${b}`), 0, 4000, 'the flight');
        if (c.has(`atWall${round}`)) { over = true; break; }
        // Fell into the pit together: off her head and up the ladder first.
        if (c.has(`fell${round}.${b}`)) {
          yield* until(c, () => c.me.grounded === 1, IN_LEFT, 60, 'get off Air');
          yield* go(c, 13, { noHop: true });
          yield* climbLadder(c);
          yield* go(c, 6);
          c.flag(`fireUp${round}.${b}`);
        } else {
          // The gate was shut: off her head, and back to the key for another flight 1.
          for (let t = 0; t < 14; t++) yield IN_JUMP | IN_LEFT;
          yield* until(c, () => c.me.grounded === 1, IN_LEFT, 120, 'get off Air');
          c.flag(`fireOff${round}.${b}`);
          break;
        }
      }
      if (over) break;
    }
    // Off her head onto the plateau, and home.
    yield* stepUp(c, 20);
    c.flag('fireUp');
    yield* go(c, 38);
  };

  /** @type {import('../../kit.mjs').Script} */
  const air = function* (c) {
    for (let round = 0; ; round++) {
      // Flight 1: over alone while Fire holds the key.
      for (let a = 0; ; a++) {
        yield* until(c, () => c.ent('gate').s.open >= 4 * TILE, 0, 3000, 'the gate to open');
        yield* go(c, 10);
        yield* launch(c, 12.6);
        if (onLanding(c)) break;
        if (inPit(c)) {
          yield* go(c, 13, { noHop: true });
          yield* climbLadder(c);
        } else {
          c.flag(`stopped${round}.${a}`); // the gate shut in front of her
        }
        yield* go(c, 10);
        c.flag(`retry${round}.${a}`);
      }
      // Up onto the plateau and wind the clock.
      yield* go(c, 30);
      yield* stepUp(c);
      yield* go(c, 34);
      // Home: through the ledge, down the shaft past the gem, through the pit and up the ladder.
      yield* go(c, 33);
      yield* drop(c);
      yield* until(c, () => c.me.grounded === 1 && inPit(c), 0, 300, 'fall into the pit');
      yield* go(c, 15);
      yield* waitFlag(c, `fireBack${round}`);
      yield* climbLadder(c);
      // Flight 2: with Fire aboard, launch so that the clock runs out under the pair.
      let over = false;
      for (let b = 0; ; b++) {
        yield* go(c, 8);
        if (round === 0 && b > 0 && clockLeft(c) < 160 && !keyOn(c)) { c.flag(`rewind${round}`); }
        c.flag(`airHome${round}.${b}`);
        if (c.has(`rewind${round}`)) break;
        yield* waitFlag(c, `aboard${round}.${b}`);
        const at = launchAt(b, round);
        yield* until(c, () => (at < 0 ? !keyOn(c) && c.ent('gate').s.open === 0 : clockLeft(c) <= at), 0, 3000, 'the clock to run down');
        yield* launch(c, 12.6);
        if (onLanding(c)) { over = true; break; }
        if (inPit(c)) {
          c.flag(`fell${round}.${b}`);
          yield* go(c, 15);
          yield* waitFlag(c, `fireUp${round}.${b}`);
          yield* climbLadder(c);
          // Clock still running long enough to try again from here? Otherwise rewind it.
          if (clockLeft(c) < 160) { yield* go(c, 8); c.flag(`airHome${round}.${b + 1}`); c.flag(`rewind${round}`); break; }
        } else {
          c.flag(`shut${round}.${b}`);
          yield* waitFlag(c, `fireOff${round}.${b}`);
          yield* go(c, 8);
          break;
        }
      }
      if (over) break;
    }
    // Carry Fire to the wall under the plateau; he steps up, then Air jumps up after him.
    yield* go(c, 29.6);
    c.flag('atWall0');
    c.flag('atWall1');
    c.flag('atWall2');
    yield* waitFlag(c, 'fireUp');
    yield* go(c, 29);
    yield* stepUp(c);
    yield* go(c, 37);
  };
  return { fire, air };
}

const { fire, air } = make();

// ---------------------------------------------------------------- shortcuts that must fail

/** Fire on the key; Air props the shut gate on her head at the lava sill's edge, then goes. */
const propGate = {
  fire: function* (c) {
    yield* go(c, 5);
    yield* until(c, () => c.has('leaning'), 0, 900, 'Air at the sill');
    yield* go(c, 7); // let go: the gate comes down on Air's head, the landing closes
  },
  air: function* (c) {
    yield* until(c, () => c.ent('gate').s.open >= 4 * TILE, 0, 600, 'the gate to open');
    yield* go(c, 12);
    // creep right a pixel or so at a time until she overhangs the sill by 3 px
    for (let t = 0; t < 400 && c.me.x + 20 < 14 * TILE + 3; t++) yield t % 4 === 0 ? IN_RIGHT : 0;
    c.flag('leaning');
    yield* until(c, () => !keyOn(c) && c.ent('gate').s.open < 4 * TILE - 8, 0, 300, 'the gate to come down');
    yield* wait(c, 30);
    // out from under it and away over the chasm, gliding for the landing
    for (let t = 0; t < 400; t++) yield IN_RIGHT | (t > 2 ? IN_JUMP : 0);
  },
};

/** Air flies over and winds the clock (the normal start). */
function* airWindsTheClock(c) {
  yield* until(c, () => c.ent('gate').s.open >= 4 * TILE, 0, 600, 'the gate to open');
  yield* go(c, 10);
  yield* launch(c, 12.6);
  yield* go(c, 30);
  yield* stepUp(c);
  yield* go(c, 34);
}
/** Fire holds the key for Air's first flight and lets go behind her (the normal start). */
function* fireKeysFlightOne(c) {
  yield* go(c, 5);
  yield* until(c, () => airTx(c) > 16.2, 0, 600, 'Air to clear the gate');
  yield* go(c, 7);
}

/** Air winds the clock and stays over there; Fire waits in the lava sill under the open gate for
 *  the changeover and leaps for the landing the moment it closes. */
const fireWaitsInTheSill = {
  fire: function* (c) {
    yield* fireKeysFlightOne(c);
    yield* until(c, () => c.ent('clock').s.on === 1, 0, 1200, 'the clock');
    yield* until(c, () => c.cx >= 14 * TILE + 16, IN_RIGHT, 300, 'into the sill');
    yield* until(c, () => !keyOn(c), 0, 2000, 'the clock to run out');
    for (let t = 0; t < 200; t++) yield IN_RIGHT | (t > 1 && t < 25 ? IN_JUMP : 0);
    yield* go(c, 26);
  },
  air: function* (c) {
    yield* airWindsTheClock(c);
    yield* go(c, 36);
    yield* until(c, () => c.player('fire').y + 30 >= 15 * TILE - 2 && c.player('fire').x > 20 * TILE, 0, 3000, 'Fire to reach the landing');
  },
};

/** Fire takes a running leap from the bank, timed so the clock runs out while he is in the air. */
const fireLeapsAsTheClockEnds = {
  fire: function* (c) {
    yield* fireKeysFlightOne(c);
    yield* go(c, 8);
    yield* until(c, () => c.ent('clock').s.on === 1 && clockLeft(c) <= 60, 0, 2000, 'the clock to run down');
    for (let t = 0; t < 200; t++) yield IN_RIGHT | (c.cx > 13.5 * TILE && t < 160 ? IN_JUMP : 0);
    yield* go(c, 26);
  },
  air: fireWaitsInTheSill.air,
};

/** With the clock running (the hatches open), both are in the pit and boost for the plateau
 *  from the foot of its wall: Air jumps off Fire's jump at the best delay (16 ticks; a sweep of
 *  every delay from 0 to 30, both ways up, tops out with the jumper's feet at row 12.63, and the
 *  plateau is row 12). */
const boostOutOfThePit = {
  fire: function* (c) {
    yield* fireKeysFlightOne(c);
    yield* go(c, 11.5);
    yield* dropToPit(c);
    yield* go(c, 29.9, { noHop: true, tol: 2 }); // under the plateau's lip, the last open column
    c.flag('fireUnder');
    for (let k = 0; k < 1; k++) {
      yield* waitFlag(c, `ready${k}`);
      for (let t = 0; t < 20; t++) yield IN_JUMP;
      yield* until(c, () => c.me.grounded === 1, 0, 300, 'land');
      yield* go(c, 29.9, { noHop: true, tol: 2 });
      yield* waitFlag(c, `landed${k}`);
    }
  },
  air: function* (c) {
    yield* airWindsTheClock(c);
    yield* waitFlag(c, 'fireUnder');
    yield* until(c, () => c.tx < 30.9, IN_LEFT, 200, 'walk off the plateau');
    yield* until(c, () => c.me.grounded === 1, 0, 300, 'fall through the open hatches');
    if (inPit(c)) yield* go(c, 28, { noHop: true });
    for (let k = 0; k < 1; k++) {
      if (inPit(c)) yield* climbOnto(c, 'fire');
      c.flag(`ready${k}`);
      yield* wait(c, 16); // off his head this many ticks into his jump (the best)
      for (let t = 0; t < 30; t++) yield IN_JUMP | (t > 14 ? IN_RIGHT : 0);
      for (let t = 0; t < 200 && c.me.grounded !== 1; t++) yield IN_RIGHT | IN_JUMP;
      if (c.bottom <= 12 * TILE + 1) { yield* go(c, 37); return; }
      yield* go(c, 28, { noHop: true });
      c.flag(`landed${k}`);
    }
  },
};

/** Fire never lets go: Air tries to glide straight to the plateau over the open hatches. */
const glideToThePlateau = {
  fire: function* (c) { yield* go(c, 5); },
  air: function* (c) {
    yield* until(c, () => c.ent('gate').s.open >= 4 * TILE, 0, 600, 'the gate to open');
    yield* go(c, 10);
    yield* launch(c, 12.6);
    yield* go(c, 37);
  },
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'air'],
      scripts: { fire, air },
      shortcuts: [
        { name: 'Air props the gate on her head at the sill and glides out to the landing', scripts: propGate },
        { name: 'Fire waits in the lava sill through the changeover and steps out onto the landing', scripts: fireWaitsInTheSill },
        { name: 'Fire leaps from the bank as the clock runs out', scripts: fireLeapsAsTheClockEnds },
        { name: 'The pair fall into the pit with the clock running and boost for the plateau', scripts: boostOutOfThePit, maxTicks: 4000 },
        { name: 'Fire never lets go; Air glides for the plateau', scripts: glideToThePlateau },
      ],
    },
  ],
  roles: {
    'fire,air': {
      fire: 'Holds the key over his lava pocket and lets go while Air is in the air; later rides her over.',
      air: 'Flies over, winds the far clock, comes home through the pit and flies Fire over as it runs out.',
    },
  },
};
