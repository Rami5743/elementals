// Recovery proofs for Pawl: `node levels/pawl/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. Nothing in the level is spent: the scale comes back whenever its loads change, the gate
// opens again whenever someone stands on the raised pan, the inner door whenever Earth is back on
// his plate, and the lever can be pulled again. Fire and Water can never both be shut inside (see
// the shortcuts in solution.mjs). Exits non-zero if any case fails.
//
// 1. Earth steps off pan A before Fire is under the raised pan: pan B sinks with Water. Earth jumps
//    back onto A, B rises again, Fire leans in, the solution carries on.
// 2. Fire rides first: Earth lifts him, then leaves for the plate, and the pan sinks (nobody can lean
//    in under it but Fire himself). Fire steps off onto his lip and they start the right way round.
// 3. Fire walks out from under the pan before Water is in: the pan sinks with her. Earth comes back
//    from the plate to lift it, Fire leans in again, Earth goes back to the plate.
// 4. Water lingers in the gallery when Earth leaves the plate, and is shut behind the inner door.
//    Earth goes back to the plate, she comes to the door, he leaves again.
// 5. In the swap, Water lands on Fire's head instead of on pan A: two on pan B tie Earth, the pan
//    levels and the gate shuts. She walks off his head onto pan A, which tips it back, and goes on.
// 6. Earth leaves pan A for the plate before Water is at the seam: the pan sinks under Fire. Earth
//    comes back and lifts him again; Water takes her place at the seam; Earth goes.
import fs from 'node:fs';
import { Director, go, jump, until, wait, interact, TILE, IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN } from '../../kit.mjs';
import {
  bUp, bDown, level, gateOpen, LIP, hopTo, fireOntoLip, upOntoLip, leanIn, waterBoard, waterIn,
  waterOut, earthBoard, earthToPlate, earthSecond, fireToLip, fireRides,
} from './solution.mjs';

const level_ = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const SEAM = 21 * TILE;
const W = function* (c) { yield* waterBoard(c); yield* waterIn(c); yield* waterOut(c); };
const F = function* (c) { yield* fireToLip(c); yield* fireRides(c); };
const E = function* (c) { yield* earthBoard(c); yield* earthToPlate(c); yield* earthSecond(c); };
/** Water, from pan A: lean in at the seam under raised pan B, then home once Fire is in. */
function* waterSeamHome(c) {
  yield* until(c, () => c.me.x + 22 > SEAM + 3, IN_RIGHT, 120, 'the seam');
  yield* wait(c, 10);
  c.flag('seam');
  yield* until(c, () => c.has('fireIn'), 0, 4000, 'Fire in');
  yield* go(c, 18);
  yield* go(c, 12);
  yield* jump(c, 0);
  yield* go(c, 5);
}

const cases = {
  'Earth steps off pan A before Fire is under it': {
    water: W,
    earth: function* (c) {
      yield* earthBoard(c);
      yield* go(c, 12);                                         // the mistake: off to the plate at once
      yield* until(c, () => bDown(c), 0, 600, 'pan B to sink with Water');
      c.flag('r1');
      yield* earthBoard(c);
      yield* earthToPlate(c);
      yield* earthSecond(c);
    },
    fire: function* (c) {
      yield* until(c, () => c.has('r1'), 0, 3000, 'the mistake');
      yield* fireToLip(c);
      yield* fireRides(c);
    },
  },

  'Fire rides first': {
    fire: function* (c) {
      yield* fireOntoLip(c);
      yield* until(c, () => level(c), 0, 3000, 'pan B level');
      yield* hopTo(c, -1, 22);
      yield* go(c, 21.95, { tol: 2 });
      c.flag('r2fireOnB');
      yield* until(c, () => bUp(c), 0, 3000, 'Earth to lift him');
      yield* until(c, () => bDown(c), 0, 3000, 'the pan to sink again');
      yield* go(c, 23);                                         // off the pan onto his lip
      c.flag('r2off');
      yield* leanIn(c);
      c.flag('pawl');
      yield* fireRides(c);
    },
    earth: function* (c) {
      yield* earthBoard(c, 'r2fireOnB');
      yield* go(c, 4);                                          // to the plate: the pan sinks
      yield* until(c, () => c.has('r2off'), 0, 3000, 'Fire off the pan');
      yield* earthBoard(c);
      yield* earthToPlate(c);
      yield* earthSecond(c);
    },
    water: function* (c) {
      yield* until(c, () => c.has('r2off'), 0, 3000, 'Fire off the pan');
      yield* W(c);
    },
  },

  'Fire walks out from under the pan before Water is in': {
    water: W,
    fire: function* (c) {
      yield* fireToLip(c);
      yield* until(c, () => c.player('earth').x < 10 * TILE, 0, 2000, 'Earth on his way');
      yield* go(c, 25);                                         // the mistake: out from under
      yield* until(c, () => bDown(c), 0, 600, 'the pan to sink with Water');
      c.flag('r3');
      yield* upOntoLip(c);
      yield* leanIn(c);
      c.flag('pawl2');
      yield* fireRides(c);
    },
    earth: function* (c) {
      yield* earthBoard(c);
      yield* until(c, () => c.has('pawl'), 0, 4000, 'Fire under the pan');
      yield* go(c, 11);
      yield* jump(c, 0);
      yield* go(c, 4);
      yield* until(c, () => c.has('r3'), 0, 3000, 'the pan to sink');
      yield* earthBoard(c);
      yield* until(c, () => c.has('pawl2'), 0, 3000, 'Fire under the pan again');
      yield* go(c, 4);
      yield* until(c, () => c.has('waterBack'), 0, 6000, 'Water at the door');
      yield* earthSecond(c);
    },
  },

  'Water lingers past the inner door when Earth leaves the plate': {
    water: null, earth: null, fire: F,
  },

  "Water lands on Fire's head in the swap": {
    water: function* (c) {
      yield* waterBoard(c);
      yield* waterIn(c);
      yield* until(c, () => c.has('fireOnB') && bUp(c) && gateOpen(c), 0, 4000, 'Fire up on the pan');
      yield* go(c, 23.2, { tol: 2 });
      for (let t = 0; t < 80; t++) {                            // the mistake: a jump onto his head
        if (t > 3 && c.me.grounded === 1) break;
        const over = c.me.x - c.player('fire').x;
        yield (t < 14 ? IN_JUMP : 0) | (over > 2 ? IN_LEFT : over < -2 ? IN_RIGHT : 0);
      }
      if (c.bottom !== c.player('fire').y) throw new Error('water did not land on fire');
      yield* until(c, () => !bUp(c), 0, 300, 'the pan to come down');
      yield* go(c, 19.6, { tol: 3 });                           // off his head, fully onto pan A
      yield* until(c, () => bUp(c), 0, 400, 'the pan back up with Fire');
      yield* waterSeamHome(c);
    },
    fire: F, earth: E,
  },

  'Earth leaves pan A before Water is at the seam': {
    water: function* (c) {
      yield* waterBoard(c);
      yield* waterIn(c);
      yield* until(c, () => c.has('r6back'), 0, 6000, 'Earth back on pan A');
      yield* until(c, () => c.has('fireOnB') && bUp(c) && gateOpen(c), 0, 4000, 'Fire up on the pan');
      yield* go(c, 23.2, { tol: 2 });
      yield* hopTo(c, -1, 20.4);
      yield* waterSeamHome(c);
    },
    fire: F,
    earth: function* (c) {
      yield* earthBoard(c);
      yield* earthToPlate(c);
      yield* earthBoard(c, 'fireOnB');
      yield* go(c, 4);                                          // the mistake: off before the seam
      yield* until(c, () => bDown(c), 0, 600, 'the pan to sink under Fire');
      yield* earthBoard(c, 'fireOnB');
      yield* go(c, 18.6, { tol: 2 });
      c.flag('r6back');
      yield* earthToPlate(c, 'seam', 'fireIn', false);
      yield* until(c, () => c.ent('home').s.open >= 2 * TILE, 0, 6000, 'his door');
      yield* go(c, 1);
    },
  },

};

// Case 4's Water and Earth.
cases['Water lingers past the inner door when Earth leaves the plate'].water = function* (c) {
  yield* waterBoard(c);
  yield* until(c, () => bUp(c) && gateOpen(c) && c.ent('inner').s.open >= 64, 0, 4000, 'the doors');
  yield* hopTo(c, 1, 23.6);
  yield* go(c, 26);
  c.flag('waterIn');
  yield* hopTo(c, 1, 27.5);
  yield* go(c, 33);
  yield* interact(c);
  c.flag('lever');
  c.flag('waterBack');                                        // the mistake: Earth leaves now
  yield* until(c, () => c.ent('inner').s.open === 0, 0, 600, 'the inner door to shut');
  c.flag('r4shut');
  yield* until(c, () => c.has('r4plate'), 0, 3000, 'Earth back on the plate');
  yield* go(c, 27);
  yield* hopTo(c, -1, 26);
  yield* go(c, 25, { tol: 2 });
  c.flag('r4back');
  yield* waterOut(c);
};
cases['Water lingers past the inner door when Earth leaves the plate'].earth = function* (c) {
  yield* earthBoard(c);
  yield* earthToPlate(c);                                       // leaves on her false signal
  yield* go(c, 8);
  yield* until(c, () => c.has('r4shut'), 0, 600, 'the door shut on her');
  yield* until(c, () => c.has('fireOnB') && bDown(c), 0, 3000, 'Fire on B');
  // Back to the plate first: Fire's ride can wait.
  yield* go(c, 4);
  c.flag('r4plate');
  yield* until(c, () => c.has('r4back'), 0, 3000, 'Water at the door');
  yield* earthSecond(c);
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level_, ['fire', 'water', 'earth']);
  let err = null;
  const trace = process.env.TRACE && name.startsWith(process.env.TRACE) ? (t) => {
    if (t % (Number(process.env.EVERY) || 20)) return;
    const e = (id) => d.state.ents[d.world.ents.findIndex((x) => x.id === id)];
    console.log(t, d.state.players.map((p) => `${p.element[0]} ${p.x.toFixed(0)},${p.y.toFixed(0)},g${p.grounded}`).join(' '),
      'd', e('scale').d, 'gate', e('gate').open, 'inner', e('inner').open);
  } : undefined;
  try { d.run(scripts, { maxTicks: 12000, onTick: trace }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
