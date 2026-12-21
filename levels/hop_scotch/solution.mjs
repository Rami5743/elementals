// Hop Scotch: the ferry runs only while nobody aboard is standing, and its two gates open only while
// somebody stands on it at that gate's stop (Y at the near end opens the room door, X in mid-lane
// opens the far gate). So whoever opens a gate this way has parked the ferry and cannot ride to it.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, waitFlag, climbOnto } from '../../kit.mjs';

const NEAR = 10 * TILE; // ferry x at the near end (deck over Y, x 10..12)
const FAR = 22 * TILE; // ferry x at the far end (deck x 22..24, beside the far dock)

const ferry = (c) => c.ent('ferry').s;
const open = (c, id, px) => c.ent(id).s.open >= px;

/**
 * Hop on the ferry, steering every jump back over the deck (its centre plus `offset` px),
 * until `done()` is true when landing; then stand on the deck (which halts it).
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

/** While airborne, steer to land centred on tile x (holding Jump: Air glides). */
function* steerDown(c, x, glide, max = 600) {
  const goal = x * TILE + TILE / 2;
  for (let t = 0; t < max; t++) {
    if (c.me.grounded === 1 && t > 2) return;
    const d = goal - c.cx;
    yield (glide ? IN_JUMP : 0) | (d > 4 ? IN_RIGHT : d < -4 ? IN_LEFT : 0);
  }
  throw new Error(`${c.me.element} never landed at ${x} (at ${c.tx.toFixed(2)})`);
}

/** Jump (full height) and steer to land centred on tile x; Air glides on the way down. */
function* jumpTo(c, x, glide = false, max = 400) {
  const goal = x * TILE + TILE / 2;
  for (let t = 0; t < max; t++) {
    if (c.me.grounded === 1 && t > 3) return;
    const d = goal - c.cx;
    yield (t < 14 || (glide && t > 16) ? IN_JUMP : 0) | (d > 4 ? IN_RIGHT : d < -4 ? IN_LEFT : 0);
  }
  throw new Error(`${c.me.element} jump to ${x} never landed (at ${c.tx.toFixed(2)})`);
}

const air = function* (c) {
  // 1. Fire holds the room's plate; out through the door and the slot, and off the lip: a glide
  //    onto the parked ferry, beside the crate that is standing in for a parker.
  yield* until(c, () => open(c, 'door', 30), 0, 300, 'Fire to open the door');
  yield* go(c, 9, { noHop: true });
  c.flag('air-out');
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 60, 'Air to leave the lip');
  yield 0;
  // (the gem: ride the long glide right over the ferry to the far dock, then jump-glide back)
  yield* steerDown(c, 25, true);
  yield* jumpTo(c, 17.5, true);
  // 2. Push the stand-in off the deck: the far gate shuts and the ferry is free.
  for (let t = 0; c.ent('crate').s.y <= 14.5 * TILE; t++) {
    if (t > 300) throw new Error('the crate never fell');
    yield c.tx < 19.75 ? IN_RIGHT : 0;
  }
  yield* go(c, 18.5, { noHop: true });
  // 3. Hop the ferry to the near end and stand there: Y opens the room door for Fire.
  yield* hopRide(c, () => ferry(c).x <= NEAR + TILE, 16, 'to the near end');
  c.flag('ferry-at-Y');
  yield* waitFlag(c, 'fire-aboard');
  // 4. Both hop east; Fire stops at X.
  yield* hopRide(c, () => c.has('fire-parked'), 16, 'to X with Fire');
  yield* until(c, () => open(c, 'gate', 5 * TILE), 0, 300, 'the gate to open');
  // 5. Jump-glide off the parked deck through the open gate, onto the turbine.
  yield* jumpTo(c, 29, true);
  yield* go(c, 31, { noHop: true, tol: 4 });
  c.flag('air-on-turbine');
  yield* waitFlag(c, 'fire-through');
  // 6. The breeze lifts only Air: she carries Fire up to the loft on her head.
  yield* go(c, 32, { noHop: true });
  c.flag('air-at-shaft');
  yield* waitFlag(c, 'fire-on-head');
  yield* until(c, () => c.tx >= 34.3, IN_RIGHT, 120, 'Air into the breeze');
  yield* until(c, () => c.bottom <= 5 * TILE - 6, 0, 400, 'the breeze to lift the pair');
  yield* steerDown(c, 31.5, false);
  c.flag('stack-up');
  yield* waitFlag(c, 'fire-off');
  yield* go(c, 37, { noHop: true });
};

const fire = function* (c) {
  // hold the door open from inside until Air is out
  yield* go(c, 1, { noHop: true });
  yield* waitFlag(c, 'air-out');
  yield* until(c, () => c.has('ferry-at-Y') && open(c, 'door', 30), 0, 2000, 'Air to park the ferry at Y');
  yield* go(c, 9, { noHop: true });
  // drop off the lip onto the held ferry's near half
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 60, 'Fire to leave the lip');
  for (let t = 0; !(c.me.grounded === 1 && c.bottom <= 14 * TILE); t++) {
    if (t > 120 || c.bottom > 14 * TILE + 4) throw new Error('Fire missed the ferry');
    const d = ferry(c).x + 1.5 * TILE - 16 - c.cx;
    yield d > 3 ? IN_RIGHT : d < -3 ? IN_LEFT : 0;
  }
  c.flag('fire-aboard');
  // 6. Ride east and stand on X: the ferry stops and the far gate opens, for Air, not for him.
  yield* hopRide(c, () => ferry(c).x >= 15.8 * TILE && ferry(c).x <= 18.2 * TILE, -16, 'to X');
  c.flag('fire-parked');
  yield* waitFlag(c, 'air-on-turbine');
  // 7. The gate is Air's now: hop on to the far end, stand, and jump the last gap through it.
  yield* hopRide(c, () => ferry(c).x >= FAR - TILE, -16, 'to the far end');
  yield* go(c, (ferry(c).x + 2.5 * TILE) / TILE - 0.5, { noHop: true, tol: 4 });
  yield* jumpTo(c, 27.5);
  c.flag('fire-through');
  yield* jumpTo(c, 28); // the gem over the landing
  yield* waitFlag(c, 'air-at-shaft');
  yield* climbOnto(c, 'air', -1);
  c.flag('fire-on-head');
  yield* until(c, () => c.has('stack-up'), 0, 600, 'the ride up');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 5 * TILE && c.tx < 31.2, IN_LEFT, 120, 'Fire to step off');
  c.flag('fire-off');
  yield* go(c, 30, { noHop: true });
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
      fire: 'Holds the room door for Air, then parks the ferry at X by standing still, which opens the far gate he cannot reach, and hops across once Air holds it.',
      air: 'Glides out to push the crate off the ferry, parks it at the near end to let Fire out, then glides off the parked ferry through the far gate and holds it from the turbine.',
    },
  },
};
