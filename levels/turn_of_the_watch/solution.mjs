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
import { FOREVER, IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, climbOnto, go, jump, runJump, until, wait } from '../../kit.mjs';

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
    done: (c) => inCell(c.me, 2) || inFireHome(P(c, 'water')) || inCell(P(c, 'fire'), 2) || inCell(c.me, 33),
    *run(c) { yield* dropInto(c, 2); },
  },
  {
    say: 'Waiting for Water to take the water cell, then jumping out alone',
    done: (c) => ((inFireHome(P(c, 'water')) || inCell(P(c, 'fire'), 2)) && !inFireHome(c.me)) || inCell(c.me, 33),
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
      if (inFireHome(c.me)) { // already in the pit (in the exit cell): step over into the water cell
        yield* until(c, () => inCell(c.me, 1), IN_LEFT, 300, 'Water over into the water cell');
        return;
      }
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

// ---- shortcuts that must fail -----------------------------------------------------------------
const idle = function* (c) { for (;;) yield 0; };
/** The crawl, either way (Air only). */
export function* crawl(c, dir) {
  const [from, to] = dir < 0 ? [27, 21] : [21, 27];
  yield* go(c, from);
  yield* until(c, () => feet(c.me) > 15 * TILE, IN_DOWN, 60, 'Air to drop through the grating');
  yield* until(c, () => Math.abs(c.me.vy) < 0.01 && feet(c.me) >= 17 * TILE - 1, 0, 120, 'Air on the mist');
  yield* go(c, to);
  yield* jump(c, 0);
  yield* until(c, () => onFloor(c.me), 0, 120, 'Air back on the floor');
}
/** Try to get past a door whether or not it is fully open, and give up after a while. */
function* barge(c, x, dir, max = 900) {
  const id = DOORS.find((d) => d[0] === x)[1];
  yield* go(c, x - dir * 1.2, { tol: 4 });
  yield* until(c, () => c.ent(id).s.open >= 20, 0, max, 'the door at ' + x + ' to open at all');
  yield* jump(c, dir, { hold: 14, steerUntil: x + dir * 1.6 });
  if ((c.tx - x) * dir < 0.5) throw new Error(`${c.me.element} could not get past the door at ${x}`);
}

// 1. Air keeps Fire's home only long enough to let nobody through, and comes home by the crawl
//    without waiting for Water: then nobody holds the east gate when Fire wants to go west.
const airSkipsTheHandover = function* (c) {
  yield* crawl(c, -1);
  yield* dropInto(c, 2);
  yield* wait(c, 30);
  yield* jump(c, 1, { steerUntil: 4 });
  yield* travel(c, 21); // the west gate is open: Fire keeps Air's home
  yield* crawl(c, 1);
  yield* dropInto(c, 33);
};
const fireGoesHomeAnyway = function* (c) {
  yield* dropInto(c, 34);
  yield* until(c, () => inCell(P(c, 'air'), 33), 0, 3000, 'Air to come home');
  yield* climbOut(c, 'air', -1, 31.5);
  yield* barge(c, 25, -1);
  yield* travel(c, 2);
};
const waterFollowsFire = function* (c) {
  yield* until(c, () => onFloor(P(c, 'fire')) && P(c, 'fire').x < 32 * TILE, 0, 4000, 'Fire out of the pit');
  yield* barge(c, 25, -1, 1500);
  yield* travel(c, 17);
};

// 2. Water does not keep Fire's home: she holds the east gate up on her head at the edge of its
//    sludge, so that Fire can come through it later without anyone in his home.
const waterHoldsTheGate = function* (c) {
  yield* until(c, () => inCell(P(c, 'air'), 2), 0, 3000, "Air to keep Fire's home");
  // from the east side: her left edge 4 px over the sludge, under the door
  yield* go(c, 26.6, { tol: 2 });
  for (let i = 0; i < 200 && c.me.x > 26 * TILE - 4; i++) { yield IN_LEFT; for (let k = 0; k < 8; k++) yield 0; }
  yield* idle(c);
};
const airLeavesForTheCrawl = function* (c) {
  yield* crawl(c, -1);
  yield* dropInto(c, 2);
  yield* until(c, () => P(c, 'water').x <= 26 * TILE - 3 && P(c, 'water').grounded === 1 && Math.abs(P(c, 'water').vx) < 0.01, 0, 3000, 'Water under the gate');
  yield* jump(c, 1, { steerUntil: 4 });
  yield* travel(c, 21);
  yield* crawl(c, 1);
  yield* dropInto(c, 33);
};

// 3. Fire rides on Air's head down the crawl.
const fireRidesAir = function* (c) {
  yield* runJump(c, 37, 35.3, 31.5); // over Air's home
  yield* go(c, 30);
  yield* climbOnto(c, 'air');
  yield* idle(c);
};
const airCarriesFire = function* (c) {
  yield* until(c, () => Math.abs(P(c, 'fire').y + 30 - c.me.y) < 3, 0, 900, 'Fire on her head');
  yield* crawl(c, -1);
  yield* idle(c);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'air'],
      companions,
      shortcuts: [
        { name: 'Air leaves Fire\'s home before Water takes over, and comes home by the crawl', scripts: { fire: fireGoesHomeAnyway, water: waterFollowsFire, air: airSkipsTheHandover } },
        { name: 'Water holds the east gate on her head instead of keeping Fire\'s home', scripts: { fire: fireGoesHomeAnyway, water: waterHoldsTheGate, air: airLeavesForTheCrawl } },
        { name: 'Fire rides on Air\'s head through the mist crawl', scripts: { fire: fireRidesAir, water: idle, air: airCarriesFire }, maxTicks: 1500 },
      ],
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
