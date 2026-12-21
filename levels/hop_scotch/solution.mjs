// Hop Scotch: the ferry runs only while nobody aboard is standing, and its two gates open only while
// somebody stands on it at that gate's stop (Y at the near end opens the room door, X in mid-lane
// opens the far gate). So whoever opens a gate this way has parked the ferry and cannot ride to it.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, waitFlag, climbOnto } from '../../kit.mjs';

export const NEAR = 10 * TILE; // ferry x at the near end (deck over Y, x 10..12)
export const FAR = 22 * TILE; // ferry x at the far end (deck x 22..24, beside the far dock)

export const ferry = (c) => c.ent('ferry').s;
export const open = (c, id, px) => c.ent(id).s.open >= px;

/**
 * Hop on the ferry, steering every jump back over the deck (its centre plus `offset` px),
 * until `done()` is true when landing; then stand on the deck (which halts it).
 */
export function* hopRide(c, done, offset = 0, what = 'the ride') {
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
export function* steerDown(c, x, glide, max = 600) {
  const goal = x * TILE + TILE / 2;
  for (let t = 0; t < max; t++) {
    if (c.me.grounded === 1 && t > 2) return;
    const d = goal - c.cx;
    yield (glide ? IN_JUMP : 0) | (d > 4 ? IN_RIGHT : d < -4 ? IN_LEFT : 0);
  }
  throw new Error(`${c.me.element} never landed at ${x} (at ${c.tx.toFixed(2)})`);
}

/** Jump (full height) and steer to land centred on tile x; Air glides on the way down. */
export function* jumpTo(c, x, glide = false, max = 400) {
  const goal = x * TILE + TILE / 2;
  for (let t = 0; t < max; t++) {
    if (c.me.grounded === 1 && t > 3) return;
    const d = goal - c.cx;
    yield (t < 14 || (glide && t > 16) ? IN_JUMP : 0) | (d > 4 ? IN_RIGHT : d < -4 ? IN_LEFT : 0);
  }
  throw new Error(`${c.me.element} jump to ${x} never landed (at ${c.tx.toFixed(2)})`);
}

// ---- Air's phases ----------------------------------------------------------------------------

/** Out of the room (Fire holds the plate), off the lip, the gem, the crate off, the ferry to Y. */
export function* airOpening(c) {
  // 1. Fire holds the room's plate; out through the door and the slot, and off the lip.
  yield* until(c, () => open(c, 'door', 30), 0, 300, 'Fire to open the door');
  yield* go(c, 9, { noHop: true });
  c.flag('air-out');
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 60, 'Air to leave the lip');
  yield 0;
  // A glide from the lip (no jump under the lane's roof) carries her about nine tiles: onto the
  // parked deck, beside the crate that stands in for a parker.
  yield* steerDown(c, 17.5, true);
  yield* jumpTo(c, 18); // her gem, high over the parked deck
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
}

/** Through the open far gate (it must already be open) to the turbine, and hold it. */
export function* airThroughToTurbine(c) {
  yield* until(c, () => open(c, 'gate', 5 * TILE), 0, 300, 'the gate to open');
  yield* jumpTo(c, 29, true);
  yield* go(c, 31, { noHop: true, tol: 4 });
  c.flag('air-on-turbine');
}

/** The breeze lifts only Air: she carries Fire up to the loft on her head. */
export function* airFinale(c) {
  yield* waitFlag(c, 'fire-through');
  yield* go(c, 32, { noHop: true });
  c.flag('air-at-shaft');
  yield* waitFlag(c, 'fire-on-head');
  yield* until(c, () => c.tx >= 34.3, IN_RIGHT, 120, 'Air into the breeze');
  yield* until(c, () => c.bottom <= 5 * TILE - 6, 0, 400, 'the breeze to lift the pair');
  yield* steerDown(c, 31.5, false);
  c.flag('stack-up');
  yield* waitFlag(c, 'fire-off');
  yield* go(c, 37, { noHop: true });
}

const air = function* (c) {
  yield* airOpening(c);
  // 4. Both hop east; Fire stops at X, which opens the far gate.
  yield* hopRide(c, () => c.has('fire-parked'), 16, 'to X with Fire');
  // 5. Jump-glide off the parked deck through the open gate, onto the turbine.
  yield* airThroughToTurbine(c);
  yield* airFinale(c);
};

// ---- Fire's phases ---------------------------------------------------------------------------

/** Hold the room door for Air, then out once she parks at Y, and down onto the ferry. */
export function* fireBoards(c) {
  yield* go(c, 1, { noHop: true });
  yield* waitFlag(c, 'air-out');
  yield* until(c, () => c.has('ferry-at-Y') && open(c, 'door', 30), 0, 2000, 'Air to park the ferry at Y');
  yield* go(c, 9, { noHop: true });
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 60, 'Fire to leave the lip');
  for (let t = 0; !(c.me.grounded === 1 && c.bottom <= 14 * TILE); t++) {
    if (t > 120 || c.bottom > 14 * TILE + 4) throw new Error('Fire missed the ferry');
    const d = ferry(c).x + 1.5 * TILE - 16 - c.cx;
    yield d > 3 ? IN_RIGHT : d < -3 ? IN_LEFT : 0;
  }
  c.flag('fire-aboard');
}

/** Ride east and stand on X: the ferry stops and the far gate opens, for Air, not for him. */
export function* fireParks(c) {
  yield* hopRide(c, () => ferry(c).x >= 16.5 * TILE && ferry(c).x <= 19.5 * TILE, -16, 'to X');
  c.flag('fire-parked');
}

/** Hop on to the far end, stand, and jump the last gap through the gate; then up to the loft. */
export function* fireCrosses(c) {
  yield* hopRide(c, () => ferry(c).x >= FAR - TILE, -16, 'to the far end');
  yield* go(c, (ferry(c).x + 2.5 * TILE) / TILE - 0.5, { noHop: true, tol: 4 });
  yield* jumpTo(c, 27.5);
  if (c.tx < 26.6) throw new Error('fire could not get through the far gate');
  c.flag('fire-through');
  yield* jumpTo(c, 28); // the gem over the landing
  yield* waitFlag(c, 'air-at-shaft');
  yield* climbOnto(c, 'air', -1);
  c.flag('fire-on-head');
  yield* until(c, () => c.has('stack-up'), 0, 600, 'the ride up');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 5 * TILE && c.tx < 31.2, IN_LEFT, 120, 'Fire to step off');
  c.flag('fire-off');
  yield* go(c, 30, { noHop: true });
}

const fire = function* (c) {
  yield* fireBoards(c);
  yield* fireParks(c);
  yield* waitFlag(c, 'air-on-turbine');
  yield* fireCrosses(c);
};

// ---- Shortcuts that must fail -----------------------------------------------------------------

// 1. Air is the parker: she stands on X herself and glides for the gate while Fire hops on the
//    spot. The gate starts shutting the tick she leaves the deck; she meets its foot in mid-air.
const airParksAndGlides = function* (c) {
  yield* airOpening(c);
  yield* hopRide(c, () => ferry(c).x >= 15.6 * TILE && ferry(c).x <= 19 * TILE, 16, 'Air to X');
  c.flag('air-parked');
  yield* airThroughToTurbine(c);
  if (c.tx < 27) throw new Error('air could not get through the far gate');
  yield* airFinale(c);
};
const fireHopsOnTheSpot = function* (c) {
  yield* fireBoards(c);
  yield* hopRide(c, () => c.has('air-on-turbine'), -16, 'Fire hopping while Air parks');
  yield* fireCrosses(c);
};

// 2. Both go as one: Fire stands on Air's head while she parks on X, and she glides off with him.
const fireRidesAirsHead = function* (c) {
  yield* fireBoards(c);
  yield* fireParks(c);
  yield* climbOnto(c, 'air', -1);
  c.flag('fire-on-head');
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 9 * TILE, 0, 600, 'the stack to land past the gate');
  if (c.tx < 27) throw new Error('the stack never got through the far gate');
  c.flag('fire-through');
  yield* go(c, 30, { noHop: true });
};
const airGlidesWithFireAboard = function* (c) {
  yield* airOpening(c);
  yield* hopRide(c, () => c.has('fire-parked'), 16, 'to X with Fire');
  yield* until(c, () => c.has('fire-on-head') && c.player('fire').grounded === 1, 0, 600, 'Fire on her head');
  yield* jumpTo(c, 29, true);
  if (c.tx < 27) throw new Error('air (carrying fire) could not get through the far gate');
  yield* go(c, 31, { noHop: true });
};

// 3. The room door held on Air's head: Fire lets go of the plate and tries to file out after her.
const airPropsTheRoomDoor = function* (c) {
  yield* until(c, () => open(c, 'door', 30), 0, 300, 'Fire to open the door');
  yield* go(c, 6, { noHop: true, tol: 3 });
  c.flag('air-under-door');
  yield* until(c, () => c.player('fire').x / TILE > 4.5, 0, 600, 'Fire to come up behind her');
  yield* go(c, 8, { noHop: true });
  c.flag('air-out');
  yield* wait3(c);
};
const fireFilesOut = function* (c) {
  yield* go(c, 1, { noHop: true });
  yield* waitFlag(c, 'air-under-door');
  yield* go(c, 8, { noHop: true });
  yield* go(c, 9, { noHop: true });
};
function* wait3(c) { for (let t = 0; t < 600; t++) yield 0; }

// 4. Nobody holds the far gate: Air glides through and goes straight for the breeze.
const airSkipsTheTurbine = function* (c) {
  yield* airOpening(c);
  yield* hopRide(c, () => c.has('fire-parked'), 16, 'to X with Fire');
  yield* until(c, () => open(c, 'gate', 5 * TILE), 0, 300, 'the gate to open');
  yield* jumpTo(c, 29, true);
  c.flag('air-on-turbine'); // a lie: she is not on it
  yield* go(c, 33, { noHop: true });
  yield* go(c, 32, { noHop: true });
  yield* airFinale(c);
};

// 5. Air props the far gate on her head instead of working the turbine.
const airPropsTheGate = function* (c) {
  yield* airOpening(c);
  yield* hopRide(c, () => c.has('fire-parked'), 16, 'to X with Fire');
  yield* until(c, () => open(c, 'gate', 5 * TILE), 0, 300, 'the gate to open');
  yield* jumpTo(c, 28, true);
  yield* go(c, 26, { noHop: true, tol: 3 });
  c.flag('air-on-turbine'); // standing in the gateway instead
  yield* until(c, () => c.player('fire').x / TILE > 25.5 || c.state.tick > 4000, 0, 4000, 'Fire at the gate');
  yield* go(c, 32, { noHop: true });
  yield* airFinale(c);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'air'],
      scripts: { fire, air },
      shortcuts: [
        { name: 'Air parks on X herself and glides for the gate', scripts: { fire: fireHopsOnTheSpot, air: airParksAndGlides } },
        { name: 'Fire rides on Air\'s head as she glides off X', scripts: { fire: fireRidesAirsHead, air: airGlidesWithFireAboard } },
        { name: 'Air props the room door on her head for Fire', scripts: { fire: fireFilesOut, air: airPropsTheRoomDoor } },
        { name: 'Nobody holds the far gate from the turbine', scripts: { fire, air: airSkipsTheTurbine } },
        { name: 'Air props the far gate on her head', scripts: { fire, air: airPropsTheGate } },
      ],
    },
  ],
  roles: {
    'fire,air': {
      fire: 'Holds the room door for Air, then parks the ferry at X by standing still, which opens the far gate he cannot reach, and hops across once Air holds it.',
      air: 'Glides out to push the crate off the ferry, parks it at the near end to let Fire out, then glides off the parked ferry through the far gate and holds it from the turbine.',
    },
  },
};
