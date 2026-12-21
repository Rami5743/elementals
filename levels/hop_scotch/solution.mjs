// Hop Scotch: the ferry runs only while nobody aboard is standing, and the gate opens only while
// somebody stands on the ferry at X. The open gate is therefore never reachable by ferry: Air glides
// to it off the parked deck, and Fire (who cannot glide) is the one who parks.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, wait, waitFlag } from '../../kit.mjs';

const NEAR = 8 * TILE; // ferry x at the near end of its run
const X = 15 * TILE; // ferry x when its deck covers the key stretch (x 15..17)
const FAR = 20 * TILE; // ferry x at the far dock

const ferry = (c) => c.ent('ferry').s;
const gateOpen = (c) => c.ent('gate').s.open >= 5 * TILE;

/**
 * Hop on the ferry, steering every jump back over the deck (its centre plus `offset` px),
 * until `done()` is true; then come down and stand on the deck.
 */
function* hopRide(c, done, offset = 0, what = 'the ride') {
  let released = true;
  for (let t = 0; t < 4000; t++) {
    const f = ferry(c);
    const target = f.x + 1.5 * TILE + offset;
    const stop = done();
    if (c.me.grounded === 1) {
      if (stop) return;
      if (released) { released = false; yield IN_JUMP; continue; }
      released = true;
      yield 0;
      continue;
    }
    const d = target - c.cx;
    let bits = 0;
    if (d > 3) bits = IN_RIGHT; else if (d < -3) bits = IN_LEFT;
    yield bits | (stop ? 0 : IN_JUMP);
  }
  throw new Error(`${c.me.element} hopRide never finished: ${what} (ferry at ${(ferry(c).x / TILE).toFixed(2)})`);
}

/** Air: glide from wherever she is airborne, steering to land centred on tile x. */
function* glideTo(c, x, max = 600) {
  const goal = x * TILE + TILE / 2;
  for (let t = 0; t < max; t++) {
    if (c.me.grounded === 1 && t > 2) return;
    const d = goal - c.cx;
    yield IN_JUMP | (d > 4 ? IN_RIGHT : d < -4 ? IN_LEFT : 0);
  }
  throw new Error(`${c.me.element} glide to ${x} never landed (at ${c.tx.toFixed(2)})`);
}

/** Jump (full height) and steer to land centred on tile x. */
function* jumpTo(c, x, max = 200) {
  const goal = x * TILE + TILE / 2;
  for (let t = 0; t < max; t++) {
    if (c.me.grounded === 1 && t > 3) return;
    const d = goal - c.cx;
    yield (t < 14 ? IN_JUMP : 0) | (d > 4 ? IN_RIGHT : d < -4 ? IN_LEFT : 0);
  }
  throw new Error(`${c.me.element} jump to ${x} never landed (at ${c.tx.toFixed(2)})`);
}

const air = function* (c) {
  // 1. Out through the slot and off the lip: a glide onto the parked ferry, beside the crate.
  yield* go(c, 7, { noHop: true });
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 60, 'Air to leave the lip');
  yield 0;
  yield* glideTo(c, 15.5);
  // 2. Push the stand-in off the deck: the gate shuts, the ferry is free.
  for (let t = 0; c.ent('crate').s.y <= 14.5 * TILE; t++) {
    if (t > 300) throw new Error('the crate never fell');
    yield c.tx < 17.75 ? IN_RIGHT : 0;
  }
  yield* go(c, 16.5, { noHop: true });
  c.flag('crate-gone');
  // 3. Hop the ferry back to the near end and stand there to hold it for Fire.
  yield* hopRide(c, () => ferry(c).x <= NEAR + TILE, 16, 'to the near end');
  c.flag('ferry-home');
  yield* waitFlag(c, 'fire-aboard');
  // 4. Both hop east; Fire stops at X.
  yield* hopRide(c, () => c.has('fire-parked'), 16, 'to X with Fire');
  yield* until(c, () => gateOpen(c), 0, 300, 'the gate to open');
  // 5. Jump-glide off the parked deck through the open gate, onto the turbine.
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT | IN_JUMP, 30, 'Air to jump');
  yield* glideTo(c, 27);
  yield* go(c, 27, { noHop: true, tol: 4 });
  c.flag('air-on-turbine');
  yield* waitFlag(c, 'fire-through');
  yield* go(c, 37, { noHop: true });
};

const fire = function* (c) {
  yield* go(c, 6, { noHop: true });
  yield* waitFlag(c, 'ferry-home');
  // drop off the lip onto the held ferry's near half
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 60, 'Fire to leave the lip');
  for (let t = 0; !(c.me.grounded === 1 && c.bottom <= 14 * TILE); t++) {
    if (t > 120 || c.bottom > 14 * TILE + 4) throw new Error('Fire missed the ferry');
    const d = ferry(c).x + 1.5 * TILE - 16 - c.cx;
    yield d > 3 ? IN_RIGHT : d < -3 ? IN_LEFT : 0;
  }
  c.flag('fire-aboard');
  yield* hopRide(c, () => ferry(c).x >= X - 1.2 * TILE && ferry(c).x <= X + 1.4 * TILE, -16, 'to X');
  c.flag('fire-parked');
  yield* waitFlag(c, 'air-on-turbine');
  // the gate is Air's now: hop on to the far dock and walk through
  yield* hopRide(c, () => ferry(c).x >= FAR - TILE, 16, 'to the far dock');
  // stand to hold the ferry near the far end, then jump the last gap through the held gate
  yield* jumpTo(c, 26);
  c.flag('fire-through');
  yield* go(c, 35, { noHop: true });
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'air'],
      scripts: { fire, air },
    },
  ],
  roles: {
    'fire,air': {
      fire: 'Parks the ferry at X by standing still, which opens the gate he cannot reach, then hops across once Air holds it.',
      air: 'Glides out to push the crate off, fetches Fire, then glides off the parked ferry through the gate and holds it from the turbine.',
    },
  },
};
