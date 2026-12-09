// Clock Handover: each player's steps (see docs/SOLUTIONS.md).
// Every wind runs on a timed button standing in its keeper's own pool; a fresh press winds it
// back to full. Whoever keeps a wind cannot ride it, so somebody already across keeps the next
// wind for them, and the clock goes round the ring: Air, Water, Fire, Air.
import { FOREVER, IN_INTERACT, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, companionScript, go, goHome, jump, until } from '../../kit.mjs';

const P = (c, el) => c.player(el);
const inCorridor = (p) => p.y + 30 <= 3 * TILE + 1 && p.x >= 15 * TILE;
const inPool = (p) => p.y >= 4.5 * TILE && p.y < 9.5 * TILE && p.x >= 17 * TILE;
const inFireHall = (p) => p.y >= 9.5 * TILE && p.y < 14.5 * TILE && p.x >= 17 * TILE;
const inVault = (p) => p.y >= 14.5 * TILE && p.x >= 17 * TILE;
const pastDrop2 = (p) => inFireHall(p) || inVault(p);
const pastDrop1 = (p) => inPool(p) || pastDrop2(p);
const pastLift = (p) => inCorridor(p) || pastDrop1(p);
const inPit = (p) => p.x >= 36.5 * TILE;

/** Stand in the pit and keep the clock wound: a fresh press every 40 ticks, until `pred`. */
export function* keep(c, pred, max = FOREVER) {
  for (let t = 0; t < max; t++) {
    if (pred()) return;
    yield t % 40 === 0 ? IN_INTERACT : 0;
  }
  throw new Error(`${c.me.element} kept the clock too long`);
}

/** Out of a one-deep pit at the right-hand wall: a short hop to the left. */
export function* outOfPit(c) {
  if (c.me.x < 36 * TILE) return;
  for (let t = 0; t < 14; t++) yield IN_LEFT | (t < 12 ? IN_JUMP : 0);
  yield* until(c, () => c.me.grounded === 1 && c.me.x < 36 * TILE, IN_LEFT, 120, 'out of the pit');
}

/** Walk into the lift's column once it blows and ride it up, stepping off right into the corridor. */
export function* rideLift(c) {
  yield* until(c, () => c.ent('lift').s.on === 1, 0, FOREVER, 'the lift to blow');
  yield* until(c, () => inCorridor(c.me), IN_RIGHT, 900, 'the corridor at the top of the lift');
}

/** Stand over a drop until its gale stops, and fall through. */
export function* takeDrop(c, x, pred) {
  yield* outOfPit(c);
  yield* go(c, x, { tol: 3 });
  yield* until(c, pred, 0, FOREVER, 'the drop to open');
}

/** From the fire hall back up into the pool room: under drop2, wait for it to blow, jump into it,
 *  and step off onto the pool-room floor to the right at the top. */
export function* upTheGale(c) {
  yield* outOfPit(c);
  yield* go(c, 22.5, { tol: 3 });
  yield* until(c, () => c.ent('drop2').s.on === 1, 0, FOREVER, 'the drop to blow again');
  for (let t = 0; t < 14; t++) yield IN_JUMP;
  yield* until(c, () => c.me.y + 30 < 8 * TILE + 4, 0, 200, 'lifted up the gale');
  yield* until(c, () => inPool(c.me) && c.me.grounded === 1 && c.me.x > 24 * TILE, IN_RIGHT, 200, 'back on the pool-room floor');
}

/** Air's sprint: one fresh press, out of the pit, into the lift and up before the clock runs down. */
export function* airSprint(c) {
  if (c.me.x > 3 * TILE) yield* go(c, 1.4, { tol: 4 });
  yield IN_INTERACT;
  yield 0;
  c.flag('air-pressed@' + c.state.tick);
  for (let t = 0; t < 10; t++) yield IN_RIGHT | IN_JUMP;
  if (!c.ent('gem_air').s.gone) {
    // up the lift against its right wall, then into the gem niche on the left at the very top
    yield* until(c, () => c.me.y < 4 * TILE, IN_RIGHT, 400, 'near the top of the lift');
    yield* until(c, () => c.ent('gem_air').s.gone === 1, IN_LEFT, 200, 'the gem in the niche');
  }
  yield* until(c, () => pastLift(c.me), IN_RIGHT, 600, 'the top of the lift');
  c.flag('air-top@' + c.state.tick);
}

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Keeping the lift for Fire and Water',
    done: (c) => pastLift(c.me) || (pastDrop1(P(c, 'fire')) && inPool(P(c, 'water')) && inPit(P(c, 'water'))),
    *run(c) {
      yield* go(c, 1.4, { tol: 4 });
      yield* keep(c, () => pastDrop1(P(c, 'fire')) && inPool(P(c, 'water')) && inPit(P(c, 'water')));
    },
  },
  { say: 'Winding my clock one last time and racing it up the lift', done: (c) => pastLift(c.me), *run(c) { yield* airSprint(c); } },
  { say: 'Waiting for Water to keep the drop for me', done: (c) => pastDrop1(c.me), *run(c) { yield* takeDrop(c, 35.5, () => pastDrop1(c.me)); } },
  { say: 'Dropping on while Water keeps the wind down', done: (c) => pastDrop2(c.me), *run(c) { yield* takeDrop(c, 22.5, () => pastDrop2(c.me)); } },
  { say: "Dropping into the vault on Fire's clock", done: (c) => inVault(c.me), *run(c) { yield* takeDrop(c, 18.5, () => inVault(c.me)); } },
  {
    say: 'Keeping the last drop for Fire',
    done: (c) => inVault(P(c, 'fire')),
    *run(c) {
      yield* go(c, 38.2, { tol: 4 });
      yield* keep(c, () => inVault(P(c, 'fire')));
    },
  },
  { say: 'Going home', done: (c) => c.me.inDoor === 1, *run(c) { yield* outOfPit(c); yield* go(c, 30, { tol: 3 }); } },
];

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  { say: "Riding Air's lift", done: (c) => pastLift(c.me), *run(c) { yield* rideLift(c); } },
  { say: 'Dropping into the pool room', done: (c) => pastDrop1(c.me), *run(c) { yield* takeDrop(c, 35.5, () => pastDrop1(c.me)); } },
  {
    say: 'Taking my gem on the way',
    done: (c) => c.ent('gem_fire').s.gone === 1 || pastDrop2(c.me),
    *run(c) { yield* go(c, 30, { tol: 3 }); yield* jump(c, 0); },
  },
  { say: 'Dropping on while Water keeps the wind down', done: (c) => pastDrop2(c.me), *run(c) { yield* takeDrop(c, 22.5, () => pastDrop2(c.me)); } },
  {
    say: 'Keeping both drops for Water and Air',
    done: (c) => inVault(P(c, 'water')) && inVault(P(c, 'air')),
    *run(c) {
      yield* go(c, 38.2, { tol: 4 });
      yield* keep(c, () => inVault(P(c, 'water')) && inVault(P(c, 'air')));
    },
  },
  { say: "Waiting for Air's wind, then going down last", done: (c) => inVault(c.me), *run(c) { yield* takeDrop(c, 18.5, () => inVault(c.me)); } },
  { say: 'Going home', done: (c) => c.me.inDoor === 1, *run(c) { yield* go(c, 21, { tol: 3 }); } },
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  { say: "Riding Air's lift", done: (c) => pastLift(c.me), *run(c) { yield* rideLift(c); } },
  { say: 'Dropping into my pool room', done: (c) => pastDrop1(c.me), *run(c) { yield* takeDrop(c, 35.5, () => pastDrop1(c.me)); } },
  {
    say: 'Keeping both drops for Air and Fire',
    done: (c) => pastDrop2(P(c, 'air')) && pastDrop2(P(c, 'fire')),
    *run(c) {
      if (inFireHall(c.me)) yield* upTheGale(c); // went down too early: back up through the wind
      yield* go(c, 38.2, { tol: 4 });
      yield* keep(c, () => pastDrop2(P(c, 'air')) && pastDrop2(P(c, 'fire')));
    },
  },
  { say: "Going down on Fire's clock", done: (c) => pastDrop2(c.me), *run(c) { yield* takeDrop(c, 22.5, () => pastDrop2(c.me)); } },
  {
    say: 'Taking my gem in the fire hall',
    done: (c) => c.ent('gem_water').s.gone === 1 || inVault(c.me),
    *run(c) { yield* go(c, 33, { tol: 3 }); yield* jump(c, 0); },
  },
  { say: "Into the vault on Fire's clock", done: (c) => inVault(c.me), *run(c) { yield* takeDrop(c, 18.5, () => inVault(c.me)); } },
  goHome(25),
];

// ---- Shortcuts that must fail: each skips one handover by having a keeper beat its own clock. ----
const step = (say, done, run) => ({ say, done, run });
const waitUntil = (say, pred) => step(say, pred, function* (c) { yield* until(c, () => pred(c), 0, FOREVER, say); });
const swap = (steps, say, repl) => steps.map((s) => (s.say === say ? repl : s));
/** One fresh press of the clock under me, then out of the pit and straight for a drop, no partner keeping it. */
const raceOwnClock = (x, pred, what) => function* (c) {
  yield* go(c, 38.2, { tol: 4 });
  yield IN_INTERACT;
  yield 0;
  yield* outOfPit(c);
  yield* go(c, x, { tol: 3, max: 400 });
  yield* until(c, () => pred(c), 0, 240, what);
};

// A. Air beats her own clock past the first drop: she keeps the lift for Fire and Water as usual,
//    but Water does not wind the drop for Air until Air is through (so she never does).
const cheatA = {
  air: companionScript([
    step('Keeping the lift', (c) => pastLift(c.me) || (pastDrop1(P(c, 'fire')) && pastDrop1(P(c, 'water'))), function* (c) {
      yield* go(c, 1.4, { tol: 4 });
      yield* keep(c, () => pastDrop1(P(c, 'fire')) && pastDrop1(P(c, 'water')));
    }),
    step('One press, then race', (c) => pastLift(c.me), function* (c) { yield* airSprint(c); }),
    step('Straight through the first drop', (c) => pastDrop1(c.me), function* (c) {
      yield* go(c, 35.5, { tol: 3 });
      yield* until(c, () => pastDrop1(c.me), 0, 240, 'air through the first drop on her own clock');
    }),
    ...air.filter((st) => ['Dropping on while Water keeps the wind down', "Dropping into the vault on Fire's clock", 'Keeping the last drop for Fire', 'Going home'].includes(st.say)),
  ]),
  fire: companionScript(fire),
  water: companionScript((() => {
    const k = water.findIndex((st) => st.say === 'Keeping both drops for Air and Fire');
    return [...water.slice(0, k), waitUntil('Not winding for Air', (c) => pastDrop1(P(c, 'air'))), ...water.slice(k)];
  })()),
};

// B. Water winds her own drop and runs for it, so Fire need not be below first to keep it for her.
const cheatB = {
  air: companionScript(air),
  fire: companionScript(swap(fire, 'Keeping both drops for Water and Air',
    step('Keeping only once Water is down by herself', (c) => inVault(P(c, 'water')) && inVault(P(c, 'air')), function* (c) {
      yield* until(c, () => pastDrop2(P(c, 'water')), 0, FOREVER, 'Water down by herself');
      yield* go(c, 38.2, { tol: 4 });
      yield* keep(c, () => inVault(P(c, 'water')) && inVault(P(c, 'air')));
    }))),
  water: companionScript(swap(water, "Going down on Fire's clock",
    step('Down on my own clock', (c) => pastDrop2(c.me), raceOwnClock(22.5, (c) => pastDrop2(c.me), 'water down the second drop on her own clock')))),
};

// C. Fire winds the last drop himself, so Air need not be first into the vault to keep it for him.
const cheatC = {
  air: companionScript(swap(air, 'Keeping the last drop for Fire', waitUntil('Not keeping for Fire', (c) => inVault(P(c, 'fire'))))),
  fire: companionScript(swap(fire, "Waiting for Air's wind, then going down last",
    step('Down on my own clock', (c) => inVault(c.me), raceOwnClock(18.5, (c) => inVault(c.me), 'fire down the last drop on his own clock')))),
  water: companionScript(water),
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'air'],
      companions: { fire, water, air },
      shortcuts: [
        { name: 'Air beats her own clock past the first drop, nobody keeping it for her', scripts: cheatA, maxTicks: 4000 },
        { name: 'Water winds her own way down the second drop', scripts: cheatB, maxTicks: 4000 },
        { name: 'Fire winds his own way down the last drop', scripts: cheatC, maxTicks: 5000 },
      ],
    },
  ],
  roles: {
    'fire,water,air': {
      air: 'Keeps the lift for Fire and Water, winds it once more and races it up; first into the vault, keeps the last drop for Fire.',
      water: 'Keeps the first two drops for Air and Fire from her pool, so she goes down after them.',
      fire: 'Keeps the second and third drops for Water and Air from his lava, so he goes down last.',
    },
  },
};
