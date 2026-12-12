// Midstream: both bridges to the island are the two platforms of one rope (P1 between the near bank
// and the island, P2 between the island and the far bank). A bridge holds a walker only while
// somebody stands on the other one, down at the bottom of its pit.
//
// Written as each player's steps (docs/SOLUTIONS.md, "Computer partners"): every step is read from
// the game, so the same steps also pick up after a mistake (recovery.mjs uses them that way).
import { FOREVER, IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, wait, jump, drop, climbOnto, gone } from '../../kit.mjs';

export const FLOOR = 16;             // pit floors and the water tunnel (feet at row 16)
export const BANK = 4;               // the banks and the island (feet at row 4)
export const LOW = 13;               // a platform at its low stop (feet at row 13)
export const dropped = (c) => c.ent('rope').s.d;            // how far P2 has sunk, px: 288 = P2 down, P1 up
export const p2Down = (c) => dropped(c) >= 287;
export const p1Up = p2Down;
export const p2Up = (c) => dropped(c) <= 1;

const cxT = (p) => (p.x + 11) / TILE;        // Fire and Water are 22 x 30 px
const feet = (p) => (p.y + 30) / TILE;
const standing = (p, row) => p.grounded === 1 && Math.abs(feet(p) - row) < 0.05;
export const onL = (p) => standing(p, BANK) && cxT(p) < 7;
export const onI = (p) => standing(p, BANK) && cxT(p) >= 16 && cxT(p) < 24;
export const onR = (p) => standing(p, BANK) && cxT(p) >= 33;
export const onP2 = (p) => p.grounded === 1 && cxT(p) >= 24 && cxT(p) < 33 && feet(p) > BANK - 0.05 && feet(p) < LOW + 0.05;
export const onP2Low = (p) => standing(p, LOW) && cxT(p) >= 24 && cxT(p) < 33;
export const onP1Low = (p) => standing(p, LOW) && cxT(p) >= 7 && cxT(p) < 16;
export const below = (p) => feet(p) > BANK + 0.5 && (cxT(p) < 7 || cxT(p) >= 33 || (feet(p) > LOW + 0.5));  // in a ladder, the tunnels or on a pit floor
export const inLavaTunnel = (p) => cxT(p) >= 20.5 && cxT(p) < 24 && Math.abs(feet(p) - LOW) < 0.1;
export const inStairwell = (p) => cxT(p) >= 17 && cxT(p) < 21 && feet(p) > BANK + 0.5 && feet(p) <= 14.05;

// down a ladder of one-way ledges to the pit floor
export function* descend(c) {
  for (let i = 0; i < 40 && c.bottom < FLOOR * TILE; i++) {
    // somebody climbing up underneath: wait for them to come past
    const other = c.state.players.find((p) => p !== c.me && Math.abs(p.x - c.me.x) < 3 * TILE && p.y > c.me.y && p.y < c.me.y + 4 * TILE);
    if (other) { yield 0; continue; }
    yield* drop(c);
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on the next ledge');
  }
  if (c.bottom < FLOOR * TILE) throw new Error(`${c.me.element} could not get down the ladder`);
}
// along the floor below ground to tile x; a hop over a partner can land on a ladder's bottom
// ledge, so a walk that stalls up there drops back to the floor and goes on
export function* walkBelow(c, x, tol = 4) {
  for (let k = 0; k < 10; k++) {
    try { yield* go(c, x, { tol, max: 400 }); return; } catch (e) { /* stalled */ }
    if (c.me.grounded === 1 && c.bottom < FLOOR * TILE - 2 && c.bottom > (BANK + 1) * TILE) { yield* drop(c); yield* land(c); }
    else yield* wait(c, 30, 0);                            // a partner in the way: let them come past
  }
  throw new Error(`${c.me.element} could not get along to x=${x} (at ${c.tx.toFixed(2)})`);
}
// up a ladder of one-way ledges, standing at tile x, until the feet are at row `top`
export function* climb(c, x, top = BANK) {
  if (c.bottom > (BANK + 0.5) * TILE) yield* walkBelow(c, x); else yield* go(c, x, { tol: 4 });
  for (let i = 0; i < 12 && c.bottom > top * TILE; i++) {
    yield* wait(c, 2, 0);
    yield* jump(c, 0, { hold: 20 });
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on the next ledge');
  }
  if (c.bottom > top * TILE) throw new Error(`${c.me.element} could not climb to row ${top} (at ${feet(c.me).toFixed(2)})`);
}
// off a lowered platform through the side gap, down to the pit floor
export function* offToFloor(c) {
  const x = cxT(c.me) < 16 ? 5.5 : 33.5;
  yield* go(c, x);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= FLOOR * TILE, x < 16 ? IN_LEFT : IN_RIGHT, 120, 'the pit floor');
}
// from anywhere below ground (ladders, pit floors, tunnels, a lowered platform) up a ladder to a bank
export function* land(c) { yield* until(c, () => c.me.grounded === 1, 0, 300, 'something to stand on'); }
export function* roundTo(c, side) {
  yield* land(c);
  if (onP1Low(c.me) || onP2Low(c.me)) yield* offToFloor(c);
  if (onL(c.me) && side === 'R') { yield* go(c, 3, { tol: 4 }); yield* descend(c); }
  if (onR(c.me) && side === 'L') { yield* go(c, 36, { tol: 4 }); yield* descend(c); }
  yield* climb(c, side === 'L' ? 3 : 36);
}

export const home = (p) => p.inDoor === 1;
export const fireOver = (c) => cxT(c.player('fire')) >= 16;   // anywhere beyond pit 1: he has crossed P1
export const waterOver = (c) => { const w = c.player('water'); return onI(w) || home(w); };
export const fireHolds = (c) => p1Up(c) && onP2Low(c.player('fire'));

/** @type {import('../../kit.mjs').Companion} */
export const water = [
  {
    say: 'Wading round under the island to the far bank',
    done: (c) => onR(c.me) || onP2(c.me) || fireOver(c),
    *run(c) { yield* roundTo(c, 'R'); },
  },
  {
    say: 'Hopping for my gem at the end of the far bank',
    done: (c) => gone(c, 'gem_water') || !onR(c.me),
    *run(c) {
      yield* go(c, 37.5);
      yield* jump(c, 0, { hold: 8 });
    },
  },
  {
    say: 'Stepping onto the far bridge to sink it: that lifts yours',
    undoable: true,
    done: (c) => (p2Down(c) && onP2Low(c.me)) || fireOver(c),
    *run(c) {
      yield* land(c);
      if (!onR(c.me) && !onP2(c.me)) yield* roundTo(c, 'R');
      yield* go(c, 29);
      yield* until(c, () => p2Down(c) || fireOver(c), 0, FOREVER, 'P2 to sink');
    },
  },
  {
    say: 'Holding the far bridge down: cross, then come back down here to hold it for me',
    done: (c) => onP2Low(c.player('fire')) || !onP2(c.me),
    *run(c) { yield* until(c, () => onP2Low(c.player('fire')), 0, FOREVER, 'Fire on P2'); },
  },
  {
    say: 'Going round again, to the near bank',
    done: (c) => onL(c.me) || onI(c.me) || home(c.me),
    *run(c) { yield* roundTo(c, 'L'); },
  },
  {
    say: 'Crossing the near bridge while you hold it up',
    done: (c) => home(c.me),
    *run(c) {
      for (let k = 0; k < 8; k++) {
        yield* land(c);
        if (onI(c.me)) { yield* go(c, 22); return; }
        if (!onL(c.me)) yield* roundTo(c, 'L');
        yield* until(c, () => fireHolds(c), 0, FOREVER, 'Fire to hold P1 up');
        // walk over; if the bridge sinks under her (nobody on P2 after all), she rides it down and goes round again
        yield* until(c, () => onI(c.me) || c.bottom > (BANK + 1) * TILE, IN_RIGHT, 300, 'the island');
      }
    },
  },
];

/** @type {import('../../kit.mjs').Companion} */
export const fire = [
  {
    say: 'Waiting for the near bridge to come up, then crossing',
    done: (c) => onI(c.me) || onP2(c.me) || inStairwell(c.me) || home(c.me),
    *run(c) {
      yield* land(c);
      if (!onL(c.me)) yield* roundTo(c, 'L');
      yield* go(c, 6);
      yield* until(c, () => p1Up(c), 0, FOREVER, 'P1 to rise');
      if (!gone(c, 'gem_fire')) { yield* go(c, 10.4, { tol: 4 }); yield* jump(c, 0); }   // my gem, high over the bridge
      yield* until(c, () => onI(c.me) || c.bottom > (BANK + 1) * TILE, IN_RIGHT, 300, 'the island');
      if (onI(c.me)) yield* go(c, 18);
    },
  },
  {
    say: 'Dropping back onto the far bridge, to hold the near one up for you',
    undoable: true,
    done: (c) => onP2Low(c.me) || waterOver(c),
    *run(c) {
      yield* land(c);
      if (inStairwell(c.me)) yield* climb(c, 19);
      if (!onI(c.me) && !onP2(c.me)) return;              // fell somewhere: step 1 takes him back to the island
      if (p2Down(c)) {                                     // drop off the island onto it
        yield* go(c, 23.4);
        yield* until(c, () => c.me.x > 24 * TILE, IN_RIGHT, 60, 'over the edge');
        yield* until(c, () => c.me.grounded === 1 && c.bottom >= LOW * TILE - 1, 0, 200, 'landing on P2');
        yield* go(c, 25);
      } else {                                             // walk onto it: it sinks with him as soon as P1 is empty
        yield* go(c, 26);
        yield* until(c, () => onP2Low(c.me), 0, FOREVER, 'P2 to sink with him');
      }
    },
  },
  {
    say: 'Holding the far bridge down while you cross',
    done: (c) => waterOver(c),
    *run(c) { yield* until(c, () => waterOver(c) || !onP2(c.me), 0, FOREVER, 'Water on the island'); },
  },
  {
    say: 'Home through the lava',
    done: (c) => home(c.me),
    *run(c) {
      yield* land(c);
      // off P2 (or out of the lava tunnel) into the stairwell, and up it
      if (onP2Low(c.me) || inLavaTunnel(c.me)) { yield* go(c, 19); yield* land(c); }
      if (inStairwell(c.me)) yield* climb(c, 19);
      yield* go(c, 21);
    },
  },
];

// ---- shortcuts that must fail ---------------------------------------------------------------

/** Play this player's own steps that come before the one named `say`, until `ready`. */
export function* ownStepsUntil(c, list, say, ready) {
  const idx = list.findIndex((st) => st.say.startsWith(say));
  if (idx < 0) throw new Error(`no step "${say}"`);
  for (let g = 0; g < 20000 && !ready(c); g++) {
    if (c.me.grounded !== 1) { yield 0; continue; }       // steps change only with feet on something
    const st = list.slice(0, idx).find((x) => !x.done(c));
    if (st) yield* st.run(c); else yield 0;
  }
}

/** Fire crosses to the island and stays home: nobody will ever stand on P2 again. */
const fireStaysHome = function* (c) {
  yield* ownStepsUntil(c, fire, 'Dropping back', (x) => onI(x.me));
  yield* go(c, 21);
  yield* wait(c, 6000);
};
/** Water comes round to the near bank and sprints over P1 alone, with the jumps that got her
 *  across a slow rope (1.5 px a tick): onto the bridge from the bank, and off its far end as it sinks.
 *  A probe of every pair of take-off ticks found no crossing at this rope's speed. */
const waterSprintsOverP1 = function* (c) {
  yield* ownStepsUntil(c, water, 'Holding the far bridge down', (x) => p2Down(x) && onP2Low(x.me));
  yield* until(c, () => onI(c.player('fire')) || c.player('fire').inDoor === 1, 0, 3000, 'Fire home');
  yield* roundTo(c, 'L');
  yield* go(c, 1.5, { tol: 4 });
  for (let t = 0; t < 260; t++) {
    yield IN_RIGHT | ((t >= 43 && t < 63) || (t >= 121 && t < 141) ? IN_JUMP : 0);
    if (onI(c.me)) break;
  }
  if (!onI(c.me)) throw new Error('water could not sprint over P1: it sank under her with nobody on P2');
  yield* go(c, 22);
};

/** Fire drops onto P2 as meant, and Water, instead of going round, boosts off his head to the island. */
const fireIsTheSpringboard = function* (c) {
  yield* ownStepsUntil(c, fire, 'Holding the far bridge down', (x) => onP2Low(x.me));
  yield* go(c, 27, { noHop: true });   // away from the lava mouth, so the trial is about height alone
  for (let k = 0; k < 4; k++) {
    yield* until(c, () => c.player('water').grounded === 1 && c.player('water').y < c.me.y - 20, 0, 600, 'Water on his head');
    yield* wait(c, 10, 0);
    yield* jump(c, 0, { hold: 20 });
    yield* wait(c, 30, 0);
  }
  yield* wait(c, 6000);
};
const waterBoostsToTheIsland = function* (c) {
  yield* ownStepsUntil(c, water, 'Going round again', (x) => onP2Low(x.player('fire')));
  let best = 99;
  for (let k = 0; k < 4; k++) {       // four tries, jumping 2, 5, 8 and 11 ticks after he leaves the plank
    yield* until(c, () => Math.abs(c.player('fire').x + 11 - 27.5 * TILE) < 12 && c.player('fire').grounded === 1 && c.player('fire').vx === 0, 0, 300, 'Fire in place');
    yield* wait(c, 10, 0);
    yield* climbOnto(c, 'fire', c.me.x < c.player('fire').x ? -1 : 1);
    yield* until(c, () => c.player('fire').vy < 0, 0, 120, 'Fire to jump');
    yield* wait(c, 2 + 3 * k, 0);
    // straight up, steering for the island only once clear of the lava mouth beside the low stop
    for (let t = 0; t < 120 && !(t > 3 && c.me.grounded === 1); t++) { best = Math.min(best, (c.me.y + 30) / TILE); yield (t < 20 ? IN_JUMP : 0) | (c.me.y < 10 * TILE ? IN_LEFT : 0); }
    yield* until(c, () => c.me.grounded === 1, c.me.y < 10 * TILE ? IN_LEFT : 0, 200, 'landing');
    if (onI(c.me)) break;
  }
  if (!onI(c.me)) throw new Error(`water could not boost off Fire's head to the island, nine tiles up: her feet got no higher than row ${best.toFixed(1)}, the island is row ${BANK}`);
  yield* go(c, 22);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water'],
    companions: { fire, water },
    shortcuts: [
      { name: 'Fire stays home and Water sprints over the near bridge alone', scripts: { fire: fireStaysHome, water: waterSprintsOverP1 } },
      { name: 'Water boosts off Fire\'s head from the lowered far bridge to the island', scripts: { fire: fireIsTheSpringboard, water: waterBoostsToTheIsland } },
    ],
  }],
  roles: { 'fire,water': { fire: 'Crosses first, then drops back onto the far bridge to hold the near one up, and walks home through the lava.', water: 'Wades round under the island to sink the far bridge, then goes round again and crosses last.' } },
};
