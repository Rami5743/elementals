// Touch and Go: each player's steps (see docs/SOLUTIONS.md). They record the replay `check` tests
// and play as computer partners.
import { FOREVER, IN_INTERACT, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, companionScript, go, goHome, until } from '../../kit.mjs';

const FLOOR_Y = 18 * TILE;
const G1 = 6, G2 = 18, G3 = 21, G4 = 32, FAN = 15;
const X = { 1: G1, 2: G2, 3: G3, 4: G4 };
// a gate's two doors share one column; it is passable while both bottoms are well above the floor
const bottom = (c, id) => { const e = c.ent(id); return e.def.y + e.def.h - e.s.open; };
const clear = (c, n, px = 72) => bottom(c, `g${n}A`) <= FLOOR_Y - px && bottom(c, `g${n}B`) <= FLOOR_Y - px;
const shut = (c, n) => bottom(c, `g${n}A`) > FLOOR_Y - 40 || bottom(c, `g${n}B`) > FLOOR_Y - 40;
const past = (p, col) => p.x > (col + 1) * TILE + 2;
const at = (p, col) => p.grounded === 1 && Math.abs(p.x + 11 - (col + 0.5) * TILE) < 18;
const fullyUp = (c, n) => c.ent(`g${n}A`).s.open >= 544;
// Air in the high passage over gates 3 and 4 (rows 7-8, x17 eastward: the breeze shaft is walled off at x16)
const high = (p) => p.y < 8 * TILE && p.x > 17 * TILE;

// a hopping run to tile x: the belts run west faster than anyone walks comfortably against them, and
// a jump leaves the belt's push behind
function* bound(c, x, max = 900) {
  const goal = (x + 0.5) * TILE;
  let h = 0, held = true; // the jump bit may still be held from the step before: release it first
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 24 && c.me.grounded === 1) return;
    if (c.me.grounded === 1 && !held) h = 12;
    const jumpNow = h-- > 0 && Math.abs(d) > 40;
    held = jumpNow;
    yield (d > 0 ? IN_RIGHT : IN_LEFT) | (jumpNow ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(1)})`);
}

// run right, jumping for the first `hold` ticks, until pred()
function* hopRight(c, pred, hold, max, what) {
  yield 0; // release Jump first: it is edge-triggered
  for (let t = 0; t < max; t++) {
    if (pred()) return;
    yield IN_RIGHT | (t < hold ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element}: ${what}`);
}

function* toGate(c, n, what) {
  if (c.cx < FAN * TILE && X[n] > FAN) {
    // hop the belt, but walk under the breeze: a hop there would be caught by it
    yield* bound(c, FAN - 2);
    yield* until(c, () => c.cx > (FAN + 2) * TILE, IN_RIGHT, 200, 'under the breeze');
  }
  yield* bound(c, X[n] - 1);
  yield* until(c, () => clear(c, n), 0, FOREVER, what);
}

// hop the one-tile hole under gate n, heading right, from the tile left of it
function* hopThrough(c, n, what) {
  yield* toGate(c, n, what);
  yield* hopRight(c, () => c.cx > (X[n] + 1) * TILE + 14 && c.me.grounded === 1, 10, 120, `${what}: the hop`);
}

// the same, but dropping into the pocket under the gate for the gem there and jumping out of it on the
// far side before the gate shuts again
function* dipThrough(c, n, what) {
  yield* toGate(c, n, what);
  yield* until(c, () => c.me.y > 18.5 * TILE && c.me.grounded === 1, IN_RIGHT, 60, `${what}: into the pocket`);
  yield* hopRight(c, () => c.cx > (X[n] + 1) * TILE + 14 && c.me.grounded === 1 && c.me.y < 18 * TILE, 12, 120, `${what}: out of the pocket`);
}

// a key turned for a partner waiting at gate n: wait until the portcullis is right up and the partner
// is at the gate, then change the key (step from `from` to `to`), and wait until they are through or
// it has shut again
function* turnKeyFor(c, partner, n, from, to) {
  yield* go(c, from);
  yield* until(c, () => fullyUp(c, n) && at(c.player(partner), X[n] - 1), 0, FOREVER, `${partner} at gate ${n}`);
  yield* go(c, to);
  yield* until(c, () => past(c.player(partner), X[n]) || shut(c, n), 0, FOREVER, `${partner} through gate ${n}`);
}

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Sitting on the lava key while Air goes through',
    done: (c) => past(c.player('air'), G1),
    *run(c) { yield* turnKeyFor(c, 'air', 1, 3, 1); },
  },
  {
    say: 'Waiting at the first gate for Air to touch the turbine',
    done: (c) => past(c.me, G1),
    *run(c) { yield* hopThrough(c, 1, 'gate 1 to open'); },
  },
  {
    say: 'Hopping against the belt to the second gate before the turbine runs down, gem on the way',
    done: (c) => past(c.me, G2) && c.me.y < 18 * TILE,
    *run(c) { yield* dipThrough(c, 2, 'gate 2 to open'); },
  },
  {
    say: 'Waiting at the third gate for Air to come round again',
    done: (c) => past(c.me, G3),
    *run(c) { yield* hopThrough(c, 3, 'gate 3 to open'); },
  },
  {
    say: 'Hopping against the belt to the last gate before the turbine runs down',
    done: (c) => past(c.me, G4),
    *run(c) { yield* hopThrough(c, 4, 'gate 4 to open'); },
  },
  {
    say: 'Pressing the timed button: when it runs out, gate 2 opens for Air',
    done: (c) => past(c.player('air'), G2) || high(c.player('air')),
    *run(c) {
      yield* go(c, 38);
      yield* until(c, () => c.ent('B').s.on === 0 && !fullyUp(c, 2) && at(c.player('air'), G2 - 1), 0, FOREVER, 'Air at gate 2');
      yield 0; yield IN_INTERACT; yield 0; // one press
      yield* until(c, () => c.ent('B').s.on === 0, 0, FOREVER, 'the button to run out');
      yield* until(c, () => past(c.player('air'), G2) || bottom(c, 'g2A') > FLOOR_Y - 40, 0, FOREVER, 'Air through gate 2');
    },
  },
  {
    say: 'Pressing it again: gate 3 opens now, gate 4 when it runs out. Run, Air!',
    done: (c) => past(c.player('air'), G4) || high(c.player('air')),
    *run(c) {
      yield* go(c, 38);
      yield* until(c, () => c.ent('B').s.on === 0 && fullyUp(c, 3) && !fullyUp(c, 4) && at(c.player('air'), G3 - 1), 0, FOREVER, 'Air at gate 3');
      yield 0; yield IN_INTERACT; yield 0; // one press
      yield* until(c, () => c.ent('B').s.on === 0, 0, FOREVER, 'the button to run out');
      yield* until(c, () => past(c.player('air'), G4) || bottom(c, 'g4A') > FLOOR_Y - 40, 0, FOREVER, 'Air through gate 4');
    },
  },
  {
    say: 'Pressing it a third time for Air up in the high passage: up there gate 4 opens on the press, gate 3 on the run-down',
    done: (c) => c.player('air').x < G3 * TILE - 4 && high(c.player('air')),
    *run(c) {
      yield* go(c, 38);
      yield* until(c, () => c.ent('B').s.on === 0 && fullyUp(c, 3) && closedHigh(c, 4) && atHigh(c.player('air'), G4 + 1), 0, FOREVER, 'Air up at the high slot of gate 4');
      yield 0; yield IN_INTERACT; yield 0; // one press
      yield* until(c, () => c.player('air').x < G3 * TILE - 4 || (c.ent('B').s.on === 0 && fullyUp(c, 3)), 0, FOREVER, 'Air over both slots');
    },
  },
  {
    say: 'And once more: the press lifts gate 2 out of her way up there',
    done: (c) => c.player('air').x < G2 * TILE - 4 && high(c.player('air')),
    *run(c) {
      yield* go(c, 38);
      yield* until(c, () => c.ent('B').s.on === 0 && closedHigh(c, 2) && atHigh(c.player('air'), G2 + 1), 0, FOREVER, 'Air up at the high slot of gate 2');
      yield 0; yield IN_INTERACT; yield 0; // one press
      yield* until(c, () => c.player('air').x < G2 * TILE - 4 || (c.ent('B').s.on === 0 && closedHigh(c, 2)), 0, FOREVER, 'Air over the last slot');
    },
  },
  goHome(36),
];

// ---- the high passage: rows 7-8, floor row 9, over the portcullis slots of gates 4, 3 and 2 ----
const HIGH_FLOOR = 8 * TILE;
// up there only the portcullis is in the way, and its slot is a one-tile hole down to the gate's
// pocket: it can be hopped while the portcullis is up against the passage's roof
const openHigh = (c, n) => bottom(c, `g${n}A`) <= HIGH_FLOOR - 64;
const closedHigh = (c, n) => bottom(c, `g${n}A`) > HIGH_FLOOR - 4;
const atHigh = (p, col) => p.grounded === 1 && p.y < HIGH_FLOOR && Math.abs(p.x + 11 - (col + 0.5) * TILE) < 18;
const UPDRAFT = 36;

// the breeze shaft is one tile wide: jump into it and keep to its middle until past the turbine and up
const steer = (c) => (c.cx > (FAN + 0.5) * TILE + 2 ? IN_LEFT : c.cx < (FAN + 0.5) * TILE - 2 ? IN_RIGHT : 0);
function* chimney(c) {
  for (let t = 0; c.ent('T').s.on !== 1; t++) {
    if (t > 400) throw new Error('air: the turbine');
    yield IN_JUMP | steer(c);
  }
  for (let t = 0; c.me.y >= 4.4 * TILE; t++) {
    if (t > 400) throw new Error('air: the top of the breeze');
    yield steer(c);
  }
}

// Air: from the breeze or the loft, west along the loft and down the chute into the first middle room
function* getDown(c) {
  if (c.me.y < 13 * TILE) yield* until(c, () => c.me.y > 13 * TILE && c.me.grounded === 1, IN_LEFT, 900, 'the chute');
}

// one trip round: jump into the breeze (past the turbine) when ready(), then back down the chute
function* rideToTurbine(c, ready, what) {
  // restart-safe: wherever Air is, finish the loop she is on before starting a new one
  yield* until(c, () => c.me.grounded === 1 || c.me.y < 13 * TILE, 0, 300, 'landing');
  if (c.me.y < 13 * TILE) { yield* getDown(c); return; }
  // hop only as far as the belt goes: a hop under the breeze would be caught by it
  if (c.cx < (FAN - 2) * TILE) yield* bound(c, FAN - 2);
  yield* go(c, FAN + 0.5, { tol: 4 });
  yield* until(c, () => ready(c) && c.ent('T').s.on === 0, 0, FOREVER, what);
  yield 0;
  yield* chimney(c);
  yield* getDown(c);
}

const fireAt = (c, n) => at(c.player('fire'), X[n] - 1);
const inHall = (c) => (c.me.grounded === 1 && c.me.y > 13 * TILE) || c.me.x > (G2 + 1) * TILE;

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Waiting at the first gate while Fire sits on the lava key',
    done: (c) => past(c.me, G1) || high(c.me),
    *run(c) { yield* hopThrough(c, 1, 'gate 1 to open'); },
  },
  {
    say: 'Riding the breeze past the turbine once Fire is at the first gate',
    done: (c) => past(c.player('fire'), G1) && inHall(c),
    *run(c) { yield* rideToTurbine(c, (c) => fireAt(c, 1) && fullyUp(c, 1), 'Fire at gate 1'); },
  },
  {
    say: 'Coming round again to touch the turbine for Fire',
    done: (c) => past(c.player('fire'), G4) && inHall(c),
    *run(c) {
      yield* rideToTurbine(c, (c) =>
        (fireAt(c, 2) && !fullyUp(c, 2)) || (fireAt(c, 3) && fullyUp(c, 3)) || (fireAt(c, 4) && !fullyUp(c, 4)),
      'Fire at a gate');
    },
  },
  {
    say: 'Waiting at gate 2 for Fire to let the plate go',
    done: (c) => past(c.me, G2) || high(c.me),
    *run(c) {
      yield* getDown(c);
      yield* hopThrough(c, 2, 'gate 2 to open');
    },
  },
  {
    say: 'Waiting at gate 3 for Fire to press the button, then the gem under it',
    done: (c) => (past(c.me, G3) && c.me.y < 18 * TILE) || high(c.me),
    *run(c) { yield* dipThrough(c, 3, 'gate 3 to open'); },
  },
  {
    say: 'Hopping against the belt to the last gate before the button runs out',
    done: (c) => past(c.me, G4) || high(c.me),
    *run(c) { yield* hopThrough(c, 4, 'gate 4 to open'); },
  },
  {
    say: 'Riding the updraft to the high passage and waiting at its first gate',
    done: (c) => high(c.me) && c.me.grounded === 1,
    *run(c) { yield* upToHigh(c); },
  },
  {
    say: 'West along the high passage: gate 4 opens up here while the button is on, gate 3 after it runs out',
    done: () => false,
    *run(c) { yield* highRun(c); },
  },
];

// walk under the updraft and jump into it; float to the top and step off west onto the high passage
function* upToHigh(c) {
  if (c.me.y > HIGH_FLOOR) {
    yield* go(c, UPDRAFT + 0.5, { tol: 4 });
    yield 0;
    yield* until(c, () => c.me.y < HIGH_FLOOR - 8, IN_JUMP, 400, 'the top of the updraft');
  }
  yield* until(c, () => c.me.grounded === 1 && c.me.y < HIGH_FLOOR && c.cx < (UPDRAFT - 1) * TILE, IN_LEFT, 300, 'the high passage');
  yield* go(c, G4 + 1.5, { tol: 4 });
}
// hop the slot of gate n westward, from the tile east of it, once its portcullis is up
function* hopHigh(c, n) {
  yield* until(c, () => c.me.x < (X[n] + 1) * TILE + 3, IN_LEFT, 120, `the edge of gate ${n}'s slot`);
  yield* until(c, () => openHigh(c, n), 0, FOREVER, `gate ${n} open up high`);
  yield* hopLeft(c, () => c.cx < X[n] * TILE - 8 && c.me.grounded === 1, 10, 120, `the hop over gate ${n} up high`);
}
function* hopLeft(c, pred, hold, max, what) {
  yield 0;
  for (let t = 0; t < max; t++) {
    if (pred()) return;
    yield IN_LEFT | (t < hold ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element}: ${what}`);
}
function* highRun(c) {
  yield* go(c, G4 + 1.5, { tol: 4 });
  yield* hopHigh(c, 4);
  yield* go(c, G3 + 1.5, { tol: 4 });
  yield* hopHigh(c, 3);
  yield* hopHigh(c, 2);
  yield* until(c, () => c.cx < 17.7 * TILE, IN_LEFT, 120, 'the eyrie exit');
  yield* until(c, () => false, 0, FOREVER, 'home');
}

// ---- shortcuts that must fail ----

// Fire presses his own lava key and runs for gate 1 himself: a press-type gate shuts the moment its
// key is let go, so stepping off the seat closes it behind him.
function* fireSelfServes(c) {
  yield* go(c, 1);
  yield* until(c, () => fullyUp(c, 1) === false && clear(c, 1), 0, 300, 'gate 1 to open');
  yield* bound(c, G1 - 1);
  yield* until(c, () => clear(c, 1), IN_RIGHT, 30, 'gate 1 still open when Fire got there');
  yield* hopRight(c, () => past(c.me, G1) && c.me.grounded === 1, 10, 120, 'the hop');
  yield* until(c, () => false, 0, FOREVER, 'nothing more');
}
function* airWaits(c) { yield* until(c, () => false, 0, FOREVER, 'nothing'); }

// Air touches the turbine and races its run-down to gate 2 herself (loft, chute, the belt): the loop is
// too long for the window, so she never gets a gate Fire has not opened for her.
function* airRacesHerOwnTurbine(c) {
  yield* hopThrough(c, 1, 'gate 1 to open');
  yield* go(c, FAN + 0.5, { tol: 4 });
  yield 0;
  yield* chimney(c);
  yield* getDown(c);
  yield* bound(c, FAN - 2); // hop the belt, walk under the breeze
  yield* go(c, G2 - 1, { tol: 3 });
  yield* until(c, () => clear(c, 2), IN_RIGHT, 20, 'gate 2 to be open when Air got there');
  yield* hopRight(c, () => past(c.me, G2) && c.me.grounded === 1, 10, 120, 'the hop');
  yield* until(c, () => false, 0, FOREVER, 'nothing more');
}
function* fireHoldsTheSeat(c) {
  yield* go(c, 1);
  yield* until(c, () => false, 0, FOREVER, 'nothing');
}

// Air works the button for herself up in the high passage: she can press it and still reach gate 4's
// slot inside its window, and the run-down lets her over gate 3's, but gate 2's slot wants another
// press, and the button is behind her. Fire never presses again.
function* airAloneUpHigh(c) {
  yield* until(c, () => c.cx > 37.6 * TILE && c.me.grounded === 1, IN_RIGHT, 200, 'the button');
  yield 0; yield IN_INTERACT; yield 0;
  // into the updraft from the button side (Fire is standing at his exit under it)
  yield* until(c, () => c.cx < 37.1 * TILE, IN_LEFT, 60, 'the updraft');
  yield 0;
  for (let t = 0; c.me.y >= HIGH_FLOOR - 8; t++) {
    if (t > 300) throw new Error('air: the top of the updraft');
    yield IN_JUMP | (c.cx > 37 * TILE ? IN_LEFT : c.cx < 36.8 * TILE ? IN_RIGHT : 0);
  }
  yield* upToHigh(c);
  yield* hopHigh(c, 4);
  yield* go(c, G3 + 1.5, { tol: 4 });
  yield* hopHigh(c, 3);
  yield* until(c, () => c.me.x < (G2 + 1) * TILE + 3, IN_LEFT, 120, "the edge of gate 2's slot");
  yield* until(c, () => openHigh(c, 2), 0, FOREVER, 'gate 2 to open up high with nobody at the button');
  yield* hopLeft(c, () => c.cx < G2 * TILE - 8 && c.me.grounded === 1, 10, 120, 'the hop over gate 2 up high');
  yield* until(c, () => c.cx < 17.7 * TILE, IN_LEFT, 120, 'the eyrie exit');
  yield* until(c, () => false, 0, FOREVER, 'home');
}
const fireLeavesAfterTheFloor = companionScript([...fire.slice(0, 7), { say: 'Waiting by the door, never pressing again', done: () => false, *run(c) { yield* go(c, 34); yield* until(c, () => false, 0, FOREVER, 'nothing'); } }]);
const airAlone = companionScript([...air.slice(0, 6), { say: 'Air works the button herself', done: () => false, *run(c) { yield* airAloneUpHigh(c); } }]);

export const solutions = {
  sets: [
    {
      elements: ['fire', 'air'],
      companions: { fire, air },
      shortcuts: [
        { name: 'Fire steps off his own lava key and runs for gate 1', scripts: { fire: fireSelfServes, air: airWaits }, maxTicks: 1200 },
        { name: 'Air touches the turbine and races it to gate 2 herself', scripts: { fire: fireHoldsTheSeat, air: airRacesHerOwnTurbine }, maxTicks: 1500 },
        { name: 'Air works the button herself and runs the high passage alone', scripts: { fire: fireLeavesAfterTheFloor, air: airAlone }, maxTicks: 3500 },
      ],
    },
  ],
};

// shared with recovery.mjs
export { chimney, upToHigh, hopHigh, hopLeft, openHigh, closedHigh, atHigh, high, HIGH_FLOOR, FLOOR_Y, G1, G2, G3, G4, X, bottom, clear, past, at, fullyUp, bound, hopRight, hopThrough, dipThrough, turnKeyFor, rideToTurbine, getDown };
