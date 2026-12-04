// Tug of War: one crate sealed in a one-tile pipe between two rooms. Fire can only push it right,
// Earth only left; the marks in the pipe drive the lifts up to each player's gem and exit balcony.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, waitFlag } from '../../kit.mjs';

const FLOOR = 15 * TILE; // the rooms' floor
const crateX = (c) => c.ent('crate').s.x / TILE; // crate's left edge, in tiles

/** Climb out of the pipe through the hole above: jump straight up, then step sideways onto the floor. */
function* climbOut(c, dir) {
  for (let t = 0; t < 600; t++) {
    if (c.me.grounded === 1 && c.bottom <= FLOOR) return;
    const above = c.bottom < FLOOR - 2;
    yield (t < 20 ? IN_JUMP : 0) | (above ? (dir > 0 ? IN_RIGHT : IN_LEFT) : 0);
  }
  throw new Error(`${c.me.element} could not climb out at ${c.tx.toFixed(1)}`);
}
/** Hop onto a lift platform (one tile up) at tile x. */
function* board(c, x) {
  yield* walk(c, x + (c.tx > x ? 1 : -1));
  let h = 0;
  for (let t = 0; t < 300; t++) {
    const d = x * TILE + TILE / 2 - c.cx;
    if (Math.abs(d) < 6 && c.me.grounded === 1 && c.bottom <= 14 * TILE + 1) return;
    if (c.me.grounded === 1 && c.bottom >= FLOOR - 1 && h <= -4) h = 12;
    yield (d > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not board the lift at ${x} (at ${c.tx.toFixed(1)})`);
}
const HOLES = [8, 10, 29, 31];
/** Walk along a room floor to tile x, hopping the holes down into the pipe. */
function* walk(c, x) {
  for (let t = 0; t < 900; t++) {
    const d = x * TILE + TILE / 2 - c.cx;
    if (Math.abs(d) < 5 && c.me.grounded === 1) return;
    const dir = d > 0 ? 1 : -1;
    const ahead = Math.floor((c.cx + dir * 20) / TILE);
    const hop = c.me.grounded === 1 && HOLES.includes(ahead) && ahead !== x;
    yield (dir > 0 ? IN_RIGHT : IN_LEFT) | (hop || (c.me.grounded === 0 && c.me.vy < 0) ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not walk to ${x} (at ${c.tx.toFixed(1)})`);
}
const liftUp = (c, id) => () => c.ent(id).s.d >= 3 * TILE - 1;

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // 1. Go west of the west door and wait on the gem lift, before Earth stands on the heavy mark.
  yield* board(c, 3);
  c.flag('fireWest');
  yield* until(c, liftUp(c, 'fireGemLift'), 0, 3000, 'the gem lift to rise (crate on a, Earth on b)');
  yield* go(c, 1);
  yield* go(c, 4); // off the balcony, down to the floor
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= FLOOR - 1, IN_RIGHT, 200, 'landing');
  c.flag('fireGem');
  // 2. Earth lets the west door open; Fire drops into the pipe and sends the crate onto c.
  yield* waitFlag(c, 'earthEast');
  yield* until(c, () => c.ent('westDoor').s.open >= 8 * TILE - 1, 0, 1200, 'the west door to open');
  yield* go(c, 10, { tol: 4 });
  yield* until(c, () => c.bottom >= 17 * TILE - 1 && c.me.grounded === 1, 0, 120, 'falling into the pipe');
  yield* until(c, () => crateX(c) >= 22 - 0.05, IN_RIGHT, 1200, 'pushing the crate onto c');
  yield* go(c, 14); // stand on a: Earth's gem lift goes up
  yield* waitFlag(c, 'earthGem');
  // 3. The east door is shut while c is held: push the crate on, past c, to let Earth back in.
  yield* until(c, () => crateX(c) >= 26 - 0.05, IN_RIGHT, 1200, 'pushing the crate off c');
  yield* go(c, 10);
  yield* climbOut(c, 1);
  yield* board(c, 12);
  c.flag('fireReady');
  yield* until(c, liftUp(c, 'fireHomeLift'), 0, 3000, 'the home lift to rise (crate on a, Earth on d)');
  yield* go(c, 14);
  c.flag('fireHome');
  yield* until(c, () => false, 0, 6000, 'standing in the door');
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // 1. Send the crate all the way to Fire's end (onto a), then stand on b.
  yield* waitFlag(c, 'fireWest');
  yield* go(c, 29, { tol: 4 });
  yield* until(c, () => c.bottom >= 17 * TILE - 1 && c.me.grounded === 1, 0, 120, 'falling into the pipe');
  yield* until(c, () => crateX(c) <= 14 + 0.05, IN_LEFT, 1500, 'pushing the crate onto a');
  yield* go(c, 17);
  yield* waitFlag(c, 'fireGem');
  // 2. Get out of the pipe and east of the east door before Fire sends the crate onto c.
  yield* go(c, 29);
  yield* climbOut(c, 1);
  yield* board(c, 36);
  c.flag('earthEast');
  yield* until(c, liftUp(c, 'earthGemLift'), 0, 3000, 'the gem lift to rise (crate on c, Fire on a)');
  yield* go(c, 38);
  yield* go(c, 35);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= FLOOR - 1, IN_LEFT, 200, 'landing');
  c.flag('earthGem');
  // 3. Wait for Fire to free the east door, then send the crate back onto a and stand on d.
  yield* until(c, () => c.ent('eastDoor').s.open >= 8 * TILE - 1, 0, 1500, 'the east door to open');
  yield* waitFlag(c, 'fireReady');
  yield* go(c, 31, { tol: 4 });
  yield* until(c, () => c.bottom >= 17 * TILE - 1 && c.me.grounded === 1, 0, 120, 'falling into the pipe');
  yield* until(c, () => crateX(c) <= 14 + 0.05, IN_LEFT, 1500, 'pushing the crate back onto a');
  yield* go(c, 25);
  yield* waitFlag(c, 'fireHome');
  // 4. Home: out by the near hole and up the home lift.
  yield* go(c, 29);
  yield* climbOut(c, -1);
  yield* board(c, 27);
  yield* until(c, liftUp(c, 'earthHomeLift'), 0, 600, 'the home lift to rise');
  yield* go(c, 25);
  yield* until(c, () => false, 0, 6000, 'standing in the door');
};

// ---- shortcuts that must fail ----
/** Fire stands on his parked home lift and jumps for the balcony, again and again. */
const fireJumpsForTheBalcony = function* (c) {
  yield* board(c, 12);
  for (let i = 0; i < 20; i++) {
    for (let t = 0; t < 14; t++) yield IN_JUMP | (c.bottom < 11 * TILE + 4 ? IN_RIGHT : 0);
    yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 200, 'landing');
    if (c.bottom <= 11 * TILE + 1) break;
  }
  yield* until(c, () => c.me.inDoor === 1, IN_RIGHT, 60, 'reaching the exit by jumping');
};
/** Earth holds the heavy mark d without ever sending the crate onto a. */
const earthOnlyOnD = function* (c) {
  yield* go(c, 29, { tol: 4 });
  yield* until(c, () => c.bottom >= 17 * TILE - 1 && c.me.grounded === 1, 0, 120, 'falling into the pipe');
  yield* go(c, 25);
  yield* until(c, () => false, 0, 3000, 'holding d');
};
const fireWaitsOnHomeLift = function* (c) {
  yield* board(c, 12);
  yield* until(c, liftUp(c, 'fireHomeLift'), 0, 2400, 'the home lift to rise without the crate on a');
  yield* go(c, 14);
};
/** Fire tries to get past the crate in the pipe by jumping at it from the hole. */
const fireHopsTheCrate = function* (c) {
  yield* go(c, 10, { tol: 4 });
  yield* until(c, () => c.bottom >= 17 * TILE - 1 && c.me.grounded === 1, 0, 120, 'falling into the pipe');
  yield* until(c, () => c.tx >= 17.6, IN_RIGHT, 600, 'reaching the crate');
  for (let i = 0; i < 40; i++) {
    for (let t = 0; t < 14; t++) yield IN_JUMP | IN_RIGHT;
    yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 200, 'landing');
  }
  yield* until(c, () => c.tx > crateX(c) + 1, IN_RIGHT | IN_JUMP, 60, 'getting past the crate');
};
const earthIdle = function* (c) {
  yield* until(c, () => false, 0, 3000, 'idling');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'earth'],
      scripts: { fire, earth },
      shortcuts: [
        { name: 'Fire jumps from his parked lift to the exit balcony', scripts: { fire: fireJumpsForTheBalcony, earth: earthIdle }, maxTicks: 2400 },
        { name: 'Earth holds d but never sends the crate onto a', scripts: { fire: fireWaitsOnHomeLift, earth: earthOnlyOnD }, maxTicks: 2400 },
        { name: 'Fire hops over the crate in the pipe', scripts: { fire: fireHopsTheCrate, earth: earthIdle }, maxTicks: 2400 },
      ],
    },
  ],
  roles: {
    'fire,earth': {
      fire: 'Pushes the crate right: onto the mark for Earth\'s gem, then past it to let Earth back in; holds the light mark for Earth.',
      earth: 'Pushes the crate left onto Fire\'s mark, and stands on the heavy marks that send Fire up to the gem and home.',
    },
  },
};
