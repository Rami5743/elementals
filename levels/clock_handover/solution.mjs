// Clock Handover: each player's steps (see docs/SOLUTIONS.md).
// Every wind runs on a timed button standing in its keeper's own pool; a fresh press winds it
// back to full. Whoever keeps a wind cannot ride it, so somebody already across keeps the next
// wind for them, and the clock changes hands twice.
import { FOREVER, IN_INTERACT, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, goHome, until } from '../../kit.mjs';

const P = (c, el) => c.player(el);
const inCorridor = (p) => p.y + 30 <= 5 * TILE + 1 && p.x >= 15 * TILE;
const inRoom = (p) => p.y >= 8.5 * TILE && p.y < 13.5 * TILE && p.x >= 21 * TILE;
const inHall = (p) => p.y >= 15.5 * TILE && p.x >= 17 * TILE;
const pastLift = (p) => inCorridor(p) || inRoom(p) || inHall(p);
const pastDrop1 = (p) => inRoom(p) || inHall(p);
const atWell = (p, x) => p.x >= (x - 0.5) * TILE && p.y >= (x === 1 ? 19 : 12) * TILE - 31;

/** Stand in the pit and keep the clock wound: a fresh press every 40 ticks, until `pred`. */
function* keep(c, pred, max = FOREVER) {
  for (let t = 0; t < max; t++) {
    if (pred()) return;
    yield t % 40 === 0 ? IN_INTERACT : 0;
  }
  throw new Error(`${c.me.element} kept the clock too long`);
}

/** Walk into a gale's column and ride it up, then step off to the right into the corridor. */
function* rideLift(c) {
  yield* until(c, () => c.ent('lift').s.on === 1, 0, FOREVER, 'the lift to blow');
  yield* until(c, () => inCorridor(c.me), IN_RIGHT, 900, 'the corridor at the top of the lift');
}

/** Out of a one-deep pit at the right-hand wall: a short hop to the left. */
function* outOfPit(c) {
  if (c.me.x < 36 * TILE) return;
  for (let t = 0; t < 14; t++) yield IN_LEFT | (t < 12 ? IN_JUMP : 0);
  yield* until(c, () => c.me.grounded === 1 && c.me.x < 36 * TILE, IN_LEFT, 120, 'out of the pit');
}

/** Stand over a drop until its gale stops, and fall through. */
function* takeDrop(c, x, pred) {
  yield* outOfPit(c);
  yield* go(c, x, { tol: 3 });
  yield* until(c, pred, 0, FOREVER, 'the drop to open');
}

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Keeping the lift for Fire and Water',
    done: (c) => pastLift(c.me) || (pastDrop1(P(c, 'fire')) && pastDrop1(P(c, 'water')) && atWell(P(c, 'water'), 37)),
    *run(c) {
      yield* go(c, 1.4, { tol: 4 });
      yield* keep(c, () => pastDrop1(P(c, 'fire')) && pastDrop1(P(c, 'water')) && atWell(P(c, 'water'), 37));
    },
  },
  {
    say: 'Winding my clock one last time and racing it up the lift',
    done: (c) => pastLift(c.me),
    *run(c) {
      if (c.me.x > 3 * TILE) yield* go(c, 1.4, { tol: 4 });
      yield IN_INTERACT;
      yield 0;
      c.flag('air-pressed@' + c.state.tick);
      for (let t = 0; t < 10; t++) yield IN_RIGHT | IN_JUMP;
      yield* until(c, () => pastLift(c.me), IN_RIGHT, 600, 'the top of the lift');
      c.flag('air-top@' + c.state.tick);
    },
  },
  {
    say: 'Waiting for Water to keep the drop for me',
    done: (c) => pastDrop1(c.me),
    *run(c) { yield* takeDrop(c, 28.5, () => pastDrop1(c.me)); },
  },
  {
    say: 'Dropping to the hall while Water keeps the wind down',
    done: (c) => inHall(c.me),
    *run(c) { yield* takeDrop(c, 22.5, () => inHall(c.me)); },
  },
  goHome(18),
];

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  { say: "Riding Air's lift", done: (c) => pastLift(c.me), *run(c) { yield* rideLift(c); } },
  {
    say: 'Dropping into the pool room',
    done: (c) => pastDrop1(c.me),
    *run(c) { yield* takeDrop(c, 28.5, () => pastDrop1(c.me)); },
  },
  {
    say: 'Going down first: only I can keep the last drop',
    done: (c) => inHall(c.me),
    *run(c) { yield* takeDrop(c, 22.5, () => inHall(c.me)); },
  },
  {
    say: 'Keeping the last drop for Water',
    done: (c) => inHall(P(c, 'water')),
    *run(c) {
      yield* go(c, 38.2, { tol: 4 });
      yield* keep(c, () => inHall(P(c, 'water')));
    },
  },
  { say: 'Going home', done: (c) => c.me.inDoor === 1, *run(c) { yield* outOfPit(c); yield* go(c, 27, { tol: 3 }); } },
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  { say: "Riding Air's lift", done: (c) => pastLift(c.me), *run(c) { yield* rideLift(c); } },
  {
    say: 'Dropping into my pool room',
    done: (c) => pastDrop1(c.me),
    *run(c) { yield* takeDrop(c, 28.5, () => pastDrop1(c.me)); },
  },
  {
    say: 'Keeping both drops for Air and Fire',
    done: (c) => inHall(P(c, 'air')) && inHall(P(c, 'fire')),
    *run(c) {
      yield* go(c, 38.2, { tol: 4 });
      yield* keep(c, () => inHall(P(c, 'air')) && inHall(P(c, 'fire')));
    },
  },
  {
    say: "Waiting for Fire's wind, then going down last",
    done: (c) => inHall(c.me),
    *run(c) { yield* takeDrop(c, 22.5, () => inHall(c.me)); },
  },
  goHome(20),
];

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'air'],
      companions: { fire, water, air },
    },
  ],
  roles: {
    'fire,water,air': {
      air: 'Keeps the lift for Fire and Water from her mist pit, then winds it once more and races it up.',
      water: 'Keeps the first drop for Air and the second for Air and Fire from her one pool, so she goes down last.',
      fire: 'Goes down first and keeps the last drop for Water from his lava pit.',
    },
  },
};
