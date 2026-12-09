// Clock Handover: each player's steps (see docs/SOLUTIONS.md).
// Every wind runs on a timed button standing in its keeper's own pool; a fresh press winds it
// back to full. Whoever keeps a wind cannot ride it, so somebody already across keeps the next
// wind for them. The last drop stills only while two clocks run at once, so the vault is entered
// on overlapping clocks in a fixed order: Water's and Fire's for Air, Fire's and Air's for Water,
// and Air's for Fire while he winds his own and races it.
import { FOREVER, IN_INTERACT, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, companionScript, go, goHome, jump, until } from '../../kit.mjs';

const P = (c, el) => c.player(el);
export const inCorridor = (p) => p.y + 30 <= 3 * TILE + 1 && p.x >= 15 * TILE;
export const inPool = (p) => p.y >= 4.5 * TILE && p.y < 9.5 * TILE && p.x >= 17 * TILE;
export const inFireHall = (p) => p.y >= 9.5 * TILE && p.y < 14.5 * TILE && p.x >= 17 * TILE;
export const inVault = (p) => p.y >= 14.5 * TILE && p.x >= 17.5 * TILE;
export const atTurbine = (p) => p.x < 2 * TILE && p.y >= 17 * TILE;
export const inNookPit = (p) => p.x >= 17 * TILE && p.x < 19 * TILE && p.y >= 7.5 * TILE && p.y < 9.5 * TILE;
const pastDrop2 = (p) => inFireHall(p) || inVault(p);
const pastDrop1 = (p) => inPool(p) || pastDrop2(p);
const pastLift = (p) => inCorridor(p) || pastDrop1(p);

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

/** Air to her turbine at the far left of the start hall. */
export function* toTurbine(c) {
  if (atTurbine(c.me)) return;
  yield* until(c, () => atTurbine(c.me) && c.me.grounded === 1, IN_LEFT, 600, 'at the turbine');
}

/** Out of a one-deep pit at the left-hand wall (Water's in the pool room, Air's in the vault). */
export function* outOfLeftPit(c) {
  const low = (c.me.y >= 7.6 * TILE && c.me.y < 9 * TILE) || c.me.y >= 17.6 * TILE;
  if (c.me.x >= 19.5 * TILE || !low) return;
  for (let t = 0; t < 14; t++) yield (c.me.x < 19.2 * TILE ? IN_RIGHT : 0) | (t < 12 ? IN_JUMP : 0);
  for (let t = 0; t < 160; t++) {
    if (c.me.grounded === 1 && c.me.x >= 19.2 * TILE && Math.abs(c.me.vx) < 0.3) return;
    yield c.me.x < 19.2 * TILE ? IN_RIGHT : 0;
  }
  throw new Error(`${c.me.element} could not get out of the pit`);
}

/** Rising in the lift: hands off until near the top, then right into the corridor. Returns early
 *  (false) if the wind dies under us and we fall back into the hall. */
export function* riseThenRight(c, max = 900) {
  for (let t = 0; t < max; t++) {
    if (inCorridor(c.me)) return true;
    if (c.ent('lift').s.on === 0 && c.me.y > 15 * TILE && c.me.grounded === 1) return false;
    yield c.me.y < 4 * TILE ? IN_RIGHT : 0;
  }
  throw new Error(`${c.me.element} never reached the corridor`);
}

/** Ride the lift: stand still in its column once it blows, then step off right into the corridor. */
export function* rideLift(c, x) {
  yield* until(c, () => c.ent('lift').s.on === 1, 0, FOREVER, 'the lift to blow');
  if (c.me.y > 15 * TILE) yield* go(c, x, { tol: 3 });
  yield* riseThenRight(c);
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
  yield* go(c, 27.5, { tol: 3 });
  yield* until(c, () => c.ent('drop2').s.on === 1, 0, FOREVER, 'the drop to blow again');
  for (let t = 0; t < 14; t++) yield IN_JUMP;
  yield* until(c, () => c.me.y + 30 < 8 * TILE + 4, 0, 200, 'lifted up the gale');
  yield* until(c, () => inPool(c.me) && c.me.grounded === 1 && c.me.x > 29 * TILE, IN_RIGHT, 200, 'back on the pool-room floor');
}

/** Air's sprint: off the turbine and right along the hall into the lift (its clock starts as she lets go), hands
 *  off while it lifts her, into the gem niche on the left at the very top if the gem is still there,
 *  then off into the corridor. */
export function* airSprint(c) {
  yield* toTurbine(c);
  yield 0;
  c.flag('air-left@' + c.state.tick);
  yield* until(c, () => c.me.x + 11 >= 13.4 * TILE, IN_RIGHT, 300, 'into the lift');
  for (let t = 0; t < 600; t++) {
    if (c.me.y < 4 * TILE) break;
    if (c.ent('lift').s.on === 0 && c.me.grounded === 1) return; // too late: back down, and again
    yield 0;
  }
  if (!c.ent('gem_air').s.gone) yield* until(c, () => c.ent('gem_air').s.gone === 1, IN_LEFT, 200, 'the gem in the niche');
  yield* until(c, () => pastLift(c.me) || (c.ent('lift').s.on === 0 && c.me.y > 5 * TILE), IN_RIGHT, 600, 'the top of the lift');
  c.flag('air-top@' + c.state.tick);
}

/** Fire's race: once Air's vault clock runs, one fresh press of his own and a run through both
 *  drops (his clock stills the second alone, the last only together with Air's). */
export function* fireRace(c) {
  yield* until(c, () => c.ent('vclock').s.on === 1, 0, FOREVER, "Air's clock in the vault");
  if (inFireHall(c.me)) yield* upTheGale(c); // too late at the last drop: back up to rewind
  if (c.me.x < 36.5 * TILE) yield* go(c, 38.2, { tol: 4 });
  yield IN_INTERACT;
  yield 0;
  c.flag('fire-pressed@' + c.state.tick);
  yield* outOfPit(c);
  yield* go(c, 27.5, { tol: 3 });
  yield* until(c, () => inFireHall(c.me) || c.ent('drop2').s.on === 1, 0, 120, 'down the second drop');
  if (!inFireHall(c.me)) return;
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landed');
  yield* go(c, 35.5, { tol: 3 });
  yield* until(c, () => inVault(c.me) || c.ent('drop3').s.on === 1, 0, 300, 'down the last drop');
  if (inVault(c.me)) c.flag('fire-down@' + c.state.tick);
}

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Keeping the lift for Fire and Water at my turbine',
    done: (c) => pastLift(c.me) || (pastDrop1(P(c, 'fire')) && inPool(P(c, 'water')) && inNookPit(P(c, 'water'))),
    *run(c) {
      yield* toTurbine(c);
      yield* keep(c, () => pastDrop1(P(c, 'fire')) && inPool(P(c, 'water')) && inNookPit(P(c, 'water')));
    },
  },
  { say: 'Letting go of my turbine and racing its clock up the lift', done: (c) => pastLift(c.me), *run(c) { yield* airSprint(c); } },
  { say: 'Waiting for Water to keep the drop for me', done: (c) => pastDrop1(c.me), *run(c) { yield* takeDrop(c, 35.5, () => pastDrop1(c.me)); } },
  { say: 'Dropping on while Water keeps the wind down', done: (c) => pastDrop2(c.me), *run(c) { yield* takeDrop(c, 27.5, () => pastDrop2(c.me)); } },
  { say: 'Into the vault while Water and Fire both wind', done: (c) => inVault(c.me), *run(c) { yield* takeDrop(c, 35.5, () => inVault(c.me)); } },
  {
    say: 'Keeping my clock in the vault for Water and Fire',
    done: (c) => inVault(P(c, 'fire')),
    *run(c) {
      yield* go(c, 18.4, { tol: 4 });
      yield* keep(c, () => inVault(P(c, 'fire')));
    },
  },
  { say: 'Going home', done: (c) => c.me.inDoor === 1, *run(c) { yield* outOfLeftPit(c); yield* go(c, 21, { tol: 3 }); } },
];

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  { say: "Riding Air's lift", done: (c) => pastLift(c.me), *run(c) { yield* rideLift(c, 13); } },
  { say: 'Dropping into the pool room', done: (c) => pastDrop1(c.me), *run(c) { yield* takeDrop(c, 35.5, () => pastDrop1(c.me)); } },
  {
    say: 'Taking my gem on the way to my lava',
    done: (c) => c.ent('gem_fire').s.gone === 1 || pastDrop2(c.me),
    *run(c) { yield* go(c, 33, { tol: 3 }); yield* jump(c, 0); },
  },
  {
    say: 'Keeping my clock for Air and Water',
    done: (c) => inVault(P(c, 'water')) && inVault(P(c, 'air')),
    *run(c) {
      // not before Water is at her pool: his clock stills the drop she has to walk over
      yield* until(c, () => inNookPit(P(c, 'water')), 0, FOREVER, 'Water at her pool');
      yield* go(c, 38.2, { tol: 4 });
      for (let t = 0; ; t++) {
        if (inVault(P(c, 'water')) && inVault(P(c, 'air'))) return;
        // Water stranded below before Air is in the vault: stop, so the drop blows and lifts her back
        const stranded = inFireHall(P(c, 'water')) && !inVault(P(c, 'air'));
        yield !stranded && t % 40 === 0 ? IN_INTERACT : 0;
      }
    },
  },
  { say: 'Winding my clock and racing it through both drops while Air keeps hers', done: (c) => inVault(c.me), *run(c) { yield* fireRace(c); } },
  { say: 'Going home', done: (c) => c.me.inDoor === 1, *run(c) { yield* go(c, 29, { tol: 3 }); } },
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  { say: "Riding Air's lift", done: (c) => pastLift(c.me), *run(c) { yield* rideLift(c, 14); } },
  { say: 'Dropping into my pool room', done: (c) => pastDrop1(c.me), *run(c) { yield* takeDrop(c, 35.5, () => pastDrop1(c.me)); } },
  {
    say: 'Keeping my clock until Air is in the vault',
    done: (c) => inVault(P(c, 'air')),
    *run(c) {
      if (inFireHall(c.me)) yield* upTheGale(c); // went down too early: back up through the wind
      yield* go(c, 17.4, { tol: 4 });
      yield* keep(c, () => inVault(P(c, 'air')));
    },
  },
  { say: "Going down on Fire's clock", done: (c) => pastDrop2(c.me), *run(c) { yield* outOfLeftPit(c); yield* takeDrop(c, 27.5, () => pastDrop2(c.me)); } },
  { say: "Into the vault on Fire's and Air's clocks", done: (c) => inVault(c.me), *run(c) { yield* takeDrop(c, 35.5, () => inVault(c.me)); } },
  {
    say: 'Taking my gem in the vault while Fire races',
    done: (c) => c.ent('gem_water').s.gone === 1,
    *run(c) { yield* go(c, 31, { tol: 3 }); yield* jump(c, 0); },
  },
  goHome(25),
];

// ---- Shortcuts that must fail. ----
const step = (say, done, run) => ({ say, done, run });
const waitUntil = (say, pred) => step(say, pred, function* (c) { yield* until(c, () => pred(c), 0, FOREVER, say); });
const swap = (steps, say, repl) => { if (!steps.some((s) => s.say === say)) throw new Error('no step ' + say); return steps.map((s) => (s.say === say ? repl : s)); };
const before = (steps, say, extra) => { const k = steps.findIndex((s) => s.say === say); if (k < 0) throw new Error('no step ' + say); return [...steps.slice(0, k), extra, ...steps.slice(k)]; };
// A. Fire and Water race the lift and corridor on a single press, already standing in the lift's
//    column when Air presses, and Air never presses again.
const inColumn = (p) => p.x >= 13 * TILE - 2 && p.x + 22 <= 15 * TILE + 6 && p.y > 15 * TILE;
const cheatA = {
  air: companionScript([
    step('One touch only, then ride with them', (c) => pastLift(c.me), function* (c) {
      // wait off the turbine until both stand in the still column, then one touch
      yield* until(c, () => inColumn(P(c, 'fire')) && inColumn(P(c, 'water')) && P(c, 'fire').grounded === 1 && P(c, 'water').grounded === 1, 0, 900, 'both in the column');
      yield* until(c, () => atTurbine(c.me), IN_LEFT, 90, 'onto the turbine');
      yield* airSprint(c);
    }),
    ...air.slice(2),
  ]),
  fire: companionScript([
    step('Into the column before the press', (c) => pastLift(c.me) || inColumn(c.me), function* (c) { yield* go(c, 13, { tol: 3 }); }),
    step('Up and along on one press', (c) => pastDrop1(c.me), function* (c) {
      yield* until(c, () => c.ent('lift').s.on === 1, 0, 900, 'the single touch');
      if (!(yield* riseThenRight(c))) throw new Error(`${c.me.element} fell back: the single touch ran out on the lift`);
      yield* until(c, () => pastDrop1(c.me), IN_RIGHT, 400, 'fire through the first drop on a single press');
    }),
    ...fire.slice(2),
  ]),
  water: companionScript([
    step('Into the column before the press', (c) => pastLift(c.me) || inColumn(c.me), function* (c) { yield* go(c, 14, { tol: 3 }); }),
    step('Up and along on one press', (c) => pastDrop1(c.me), function* (c) {
      yield* until(c, () => c.ent('lift').s.on === 1, 0, 900, 'the single touch');
      if (!(yield* riseThenRight(c))) throw new Error(`${c.me.element} fell back: the single touch ran out on the lift`);
      yield* until(c, () => pastDrop1(c.me), IN_RIGHT, 400, 'water through the first drop on a single press');
    }),
    ...water.slice(2),
  ]),
};

// B. Air beats her own clock past the first drop: Water does not wind it for her.
const cheatB = {
  air: companionScript([
    step('Keeping the lift until both are over the first drop', (c) => pastLift(c.me) || (pastDrop1(P(c, 'fire')) && pastDrop1(P(c, 'water'))), function* (c) {
      yield* toTurbine(c);
      yield* keep(c, () => pastDrop1(P(c, 'fire')) && pastDrop1(P(c, 'water')));
    }),
    ...air.slice(1),
  ]),
  fire: companionScript(fire),
  water: companionScript(before(water, 'Keeping my clock until Air is in the vault', waitUntil('Not winding for Air', (c) => pastDrop1(P(c, 'air'))))),
};

// C. One clock is enough for the last drop: Water stops winding once Air is past the second drop,
//    so Air tries the vault on Fire's clock alone.
const cheatC = {
  air: companionScript(air),
  fire: companionScript(fire),
  water: companionScript(swap(water, 'Keeping my clock until Air is in the vault',
    step('Keeping only until Air is past the second drop', (c) => pastDrop2(P(c, 'air')), function* (c) {
      yield* go(c, 17.4, { tol: 4 });
      yield* keep(c, () => pastDrop2(P(c, 'air')));
    }))),
};

// D. Water winds her own way down the second drop, so Fire need not be below first to keep it.
const cheatD = {
  air: companionScript(air),
  fire: companionScript(swap(fire, 'Keeping my clock for Air and Water',
    step('Keeping only once Water is down by herself', (c) => inVault(P(c, 'water')) && inVault(P(c, 'air')), function* (c) {
      yield* until(c, () => pastDrop2(P(c, 'water')), 0, FOREVER, 'Water down by herself');
      yield* go(c, 38.2, { tol: 4 });
      yield* keep(c, () => inVault(P(c, 'water')) && inVault(P(c, 'air')));
    }))),
  water: companionScript(swap(water, "Going down on Fire's clock",
    step('Down on my own clock', (c) => pastDrop2(c.me), function* (c) {
      if (!inNookPit(c.me)) yield* go(c, 17.4, { tol: 4 });
      yield IN_INTERACT;
      yield 0;
      yield* outOfLeftPit(c);
      yield* go(c, 27.5, { tol: 3, max: 400 });
      yield* until(c, () => pastDrop2(c.me), 0, 240, 'water down the second drop on her own clock');
    }))),
};

// E. Fire races his own clock to the last drop with nobody keeping a second one (Air goes home).
const cheatE = {
  air: companionScript(swap(air, 'Keeping my clock in the vault for Water and Fire',
    step('Keeping only for Water, not for Fire', (c) => inVault(P(c, 'fire')), function* (c) {
      yield* go(c, 18.4, { tol: 4 });
      yield* keep(c, () => inVault(P(c, 'water')));
      yield* outOfLeftPit(c);
      yield* until(c, () => inVault(P(c, 'fire')), 0, FOREVER, 'Fire on his own clock');
    }))),
  fire: companionScript(swap(fire, 'Winding my clock and racing it through both drops while Air keeps hers',
    step('Down on my own clock', (c) => inVault(c.me), function* (c) {
      if (c.me.x < 36.5 * TILE) yield* go(c, 38.2, { tol: 4 });
      yield IN_INTERACT;
      yield 0;
      yield* outOfPit(c);
      yield* go(c, 27.5, { tol: 3 });
      yield* until(c, () => inFireHall(c.me), 0, 120, 'down the second drop');
      yield* until(c, () => c.me.grounded === 1, 0, 120, 'landed');
      yield* go(c, 35.5, { tol: 3 });
      yield* until(c, () => inVault(c.me), 0, 240, 'fire down the last drop on his own clock');
    }))),
  water: companionScript(water),
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'air'],
      companions: { fire, water, air },
      shortcuts: [
        { name: 'Fire and Water race the lift and corridor on a single press of Air\'s clock', scripts: cheatA, maxTicks: 3000 },
        { name: 'Air beats her own clock past the first drop, nobody keeping it for her', scripts: cheatB, maxTicks: 4000 },
        { name: 'One clock is enough for the last drop (Air tries it on Fire\'s alone)', scripts: cheatC, maxTicks: 5000 },
        { name: 'Water winds her own way down the second drop', scripts: cheatD, maxTicks: 5000 },
        { name: 'Fire races his own clock to the last drop with nobody keeping a second', scripts: cheatE, maxTicks: 6000 },
      ],
    },
  ],
  roles: {
    'fire,water,air': {
      air: 'Keeps the lift for Fire and Water, winds it once more and races it up; first into the vault on two partners\' clocks, keeps hers there for Water and Fire.',
      water: 'Keeps the first drops for Air and Fire from her pool, and with Fire sends Air into the vault, so she goes down after them.',
      fire: 'Keeps his clock for Air and Water from his lava, then winds it once more and races it to the last drop while Air keeps hers.',
    },
  },
};
