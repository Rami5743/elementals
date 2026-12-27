// Turn of the Watch: every home is a pit three tiles deep, and two of them have a plate across
// the bottom that holds a gate open. Nobody but Air jumps out of a pit alone: you leave one only by
// climbing onto the head of whoever drops in beside you, and they keep the post. So each home is
// first kept by the wrong player and handed over to its owner when the owner comes home.
//
//   Fire's home  (west hall, cols 1-2):  water cell 1, exit cell 2   -> holds the EAST gate (col 25)
//   Water's home (middle hall, 17-18):   dry, under a grating        -> holds nothing
//   Air's home   (east hall, cols 33-34): exit on mist 33, lava cell 34 -> holds the WEST gate (col 13)
//   Air's crawl: gratings at 27 (east hall) and 21 (middle hall), mist floor under the east gate.
//
// Written as each player's steps (companions): every step reads the game, so the same steps play
// as computer partners and pick up after any mistake (recovery.mjs uses that).
import { FOREVER, IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait } from '../../kit.mjs';

const SIZE = { fire: [22, 30], water: [22, 30], air: [20, 28], earth: [26, 30] };
export const P = (c, el) => c.player(el);
export const tileOf = (p) => (p.x + SIZE[p.element][0] / 2) / TILE;
const feet = (p) => p.y + SIZE[p.element][1];
/** Settled at the bottom of a pit, in column x. */
export const inCell = (p, x) => feet(p) >= 17 * TILE - 1 && Math.floor(tileOf(p)) === x && Math.abs(p.vy) < 0.01 && !p.dead;
/** Standing on the hall floor. */
export const onFloor = (p) => feet(p) <= 14 * TILE + 1 && p.grounded === 1;
export const inFireHome = (p) => tileOf(p) < 3 && feet(p) > 14 * TILE + 4;
export const inAirHome = (p) => tileOf(p) >= 33 && tileOf(p) < 35 && feet(p) > 14 * TILE + 4;
const inCrawl = (p) => feet(p) > 14 * TILE + 4 && tileOf(p) >= 21 && tileOf(p) < 28;
const DOORS = [[13, 'gate_west'], [25, 'gate_east']];
const isOpen = (c, id) => c.ent(id).s.open >= 120;
const gem = (c, el) => c.ent('gem_' + el).s.gone === 1;

/** Hop a door's sludge sill (waits for the door to open). */
export function* sill(c, x, dir) {
  const id = DOORS.find((d) => d[0] === x)[1];
  yield* until(c, () => isOpen(c, id), 0, FOREVER, 'the door at ' + x);
  yield* go(c, x - dir * 1.2, { tol: 4 });
  yield* until(c, () => isOpen(c, id), 0, FOREVER, 'the door at ' + x);
  yield* jump(c, dir, { hold: 14, steerUntil: x + dir * 1.6 });
}

/** Walk along the hall to tile x, hopping the sill of every door in between. */
export function* travel(c, x) {
  for (;;) {
    const here = c.tx;
    const door = DOORS.map((d) => d[0]).filter((d) => (here < d) !== (x < d)).sort((a, b) => Math.abs(a - here) - Math.abs(b - here))[0];
    if (door === undefined) break;
    yield* sill(c, door, x > here ? 1 : -1);
  }
  yield* go(c, x);
}

/** Climb onto the partner in the pit beside you and jump out towards dir, steering to x. */
export function* climbOut(c, partner, dir, x) {
  const p = () => P(c, partner);
  const px = () => p().x + SIZE[p().element][0] / 2;
  yield 0; yield 0;
  for (let t = 0; t < 90; t++) {
    const above = c.bottom < p().y - 2;
    const d = px() - c.cx;
    yield (t < 30 ? IN_JUMP : 0) | (above && Math.abs(d) > 2 ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0);
    if (t > 5 && c.me.grounded === 1) break;
  }
  if (Math.abs(c.bottom - p().y) > 3) throw new Error(`${c.me.element} did not get onto ${partner}'s head`);
  yield 0; yield 0;
  yield* jump(c, dir, { steerUntil: x });
}

/** Drop into a pit cell from the floor beside it (walking onto it from the side you are on). */
export function* dropInto(c, x, bits = 0) {
  yield* travel(c, x);
  yield* until(c, () => inCell(c.me, x), bits, 300, `${c.me.element} to settle in cell ${x}`);
}

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: "Keeping Air's home from its lava cell",
    done: (c) => inCell(c.me, 34) || inCell(P(c, 'air'), 33),
    *run(c) { yield* dropInto(c, 34); },
  },
  {
    say: 'Waiting for Air to come home, then climbing out over her',
    done: (c) => inCell(P(c, 'air'), 33) && !inAirHome(c.me),
    *run(c) {
      yield* until(c, () => inCell(P(c, 'air'), 33), 0, FOREVER, 'Air to come home');
      yield* climbOut(c, 'air', -1, 31.5);
    },
  },
  {
    say: 'Taking my gem over the crawl',
    done: (c) => gem(c, 'fire'),
    *run(c) { yield* travel(c, 20); yield* jump(c, 0); },
  },
  {
    say: 'Going home: Water keeps the east gate, Air the west one',
    done: (c) => inCell(c.me, 2),
    *run(c) { yield* dropInto(c, 2); },
  },
];

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Taking the mist crawl under the east gate',
    done: (c) => (c.tx < 25 && !inCrawl(c.me)) || isOpen(c, 'gate_east'),
    *run(c) {
      yield* go(c, 27);
      yield* until(c, () => feet(c.me) > 15 * TILE, IN_DOWN, 60, 'Air to drop through the grating');
      yield* until(c, () => Math.abs(c.me.vy) < 0.01 && feet(c.me) >= 17 * TILE - 1, 0, 120, 'Air to land on the mist');
      yield* go(c, 21);
      yield* jump(c, 0);
      yield* until(c, () => onFloor(c.me), 0, 120, 'Air back on the floor');
    },
  },
  {
    say: 'Taking my gem',
    done: (c) => gem(c, 'air'),
    *run(c) { yield* travel(c, 8); yield* jump(c, 0); },
  },
  {
    say: "Keeping Fire's home from its exit cell",
    done: (c) => inCell(c.me, 2) || inCell(P(c, 'water'), 1) || inCell(P(c, 'fire'), 2) || inCell(c.me, 33),
    *run(c) { yield* dropInto(c, 2); },
  },
  {
    say: 'Waiting for Water to take the water cell, then jumping out alone',
    done: (c) => ((inCell(P(c, 'water'), 1) || inCell(P(c, 'fire'), 2)) && !inFireHome(c.me)) || inCell(c.me, 33),
    *run(c) {
      yield* until(c, () => inCell(P(c, 'water'), 1), 0, FOREVER, 'Water in the water cell');
      yield* wait(c, 10);
      yield* jump(c, 1, { steerUntil: 4 });
    },
  },
  {
    say: "Going home: Fire's lava cell keeps the west gate, Water the east one",
    done: (c) => inCell(c.me, 33),
    *run(c) { yield* dropInto(c, 33); },
  },
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: "Relieving Air in Fire's home, from its water cell",
    done: (c) => inCell(c.me, 1) || inCell(P(c, 'fire'), 2),
    *run(c) {
      yield* until(c, () => inCell(P(c, 'air'), 2), 0, FOREVER, "Air to keep Fire's home");
      yield* dropInto(c, 1);
    },
  },
  {
    say: 'Waiting for Fire to come home, then climbing out over him',
    done: (c) => inCell(P(c, 'fire'), 2) && !inFireHome(c.me),
    *run(c) {
      yield* until(c, () => inCell(P(c, 'fire'), 2), 0, FOREVER, 'Fire to come home');
      yield* climbOut(c, 'fire', 1, 4);
    },
  },
  {
    say: 'Taking my gem',
    done: (c) => gem(c, 'water'),
    *run(c) { yield* travel(c, 10); yield* jump(c, 0); },
  },
  {
    say: 'Going home, down through the grating',
    done: (c) => inCell(c.me, 17),
    *run(c) { yield* dropInto(c, 17, IN_DOWN); },
  },
];

export const companions = { fire, water, air };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'air'],
      companions,
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,air': {
      fire: "Keeps Air's home from its lava cell, the only cell of it anyone but Air survives in, until she comes home.",
      water: "Relieves Air in Fire's home from its water cell, so the exit cell stays free for Fire, and leaves over his head.",
      air: "Takes the mist crawl ahead, keeps Fire's home, and jumps out alone once Water has taken over.",
    },
  },
};
