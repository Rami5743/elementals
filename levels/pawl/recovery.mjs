// Recovery proofs for Pawl: `node levels/pawl/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. Nothing in the level is spent: the scale always comes back when its weights change, the
// gate opens again whenever someone stands on the raised pan, the levers can be pulled again, and
// Fire can always drop back out of the gallery through the grating. No mistake below costs more
// than the time to do the step again. Exits non-zero if any case fails.
//
// 1. Earth steps off pan A before Fire is under the raised pan: pan B sinks with Water on it. Earth
//    jumps back onto A, B rises again, Fire leans in, and the solution carries on.
// 2. Fire rides first: he gets onto pan B, Earth lifts him, then leaves for the plate, and the pan
//    sinks (nobody can lean in under it but Fire himself). Fire steps off onto his lip, and the
//    party starts again the right way round.
// 3. In the swap at the top, Water lands on Fire's head instead of beside him: two on pan B tie
//    Earth, the pan levels and the gate shuts. Water walks off Fire's head onto pan A, which tips
//    the scale back (Earth and Water against Fire), the gate opens, and Fire goes in.
// 4. Fire walks out from under the pan before Water is in: the pan sinks with Water. Earth comes
//    back from the plate to lift it again, Fire leans in again, Earth goes back to the plate.
import fs from 'node:fs';
import { Director, go, jump, until, wait, interact, TILE, IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN } from '../../kit.mjs';
import {
  bUp, bDown, level, gateOpen, hopTo, fireOntoLip, upOntoLip, waterBoard, waterIn, waterOut, earthBoard,
  earthToPlate, earthSecond, fireToLip, fireRides,
} from './solution.mjs';

const level_ = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const LIP = 25;
const N = { water: function* (c) { yield* waterBoard(c); yield* waterIn(c); yield* waterOut(c); } };

const cases = {
  'Earth steps off pan A before Fire is under it': {
    water: N.water,
    earth: function* (c) {
      yield* earthBoard(c);
      yield* go(c, 12);                                         // the mistake: off to the plate at once
      yield* until(c, () => bDown(c), 0, 600, 'pan B to sink with Water');
      c.flag('r1');
      yield* earthBoard(c);                                     // back onto A: B rises again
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
      yield* hopTo(c, -1, 23.3);
      c.flag('r2fireOnB');
      yield* until(c, () => bUp(c), 0, 3000, 'Earth to lift him');
      yield* until(c, () => bDown(c), 0, 3000, 'the pan to sink again');
      yield* go(c, 25);                                         // off the pan onto his lip
      c.flag('r2off');
      yield* go(c, 26);                                         // and down into his corridor
      yield* until(c, () => bUp(c), 0, 4000, 'pan B up with Water');
      yield* upOntoLip(c);
      yield* until(c, () => c.me.x < LIP * TILE - 4, IN_LEFT, 200, 'the lip');
      yield* wait(c, 10);
      c.flag('pawl');
      yield* fireRides(c);
    },
    earth: function* (c) {
      yield* go(c, 19);
      yield* until(c, () => c.has('r2fireOnB') && bDown(c), 0, 3000, 'Fire on B');
      yield* go(c, 20);
      yield* hopTo(c, 1, 21.6);
      yield* until(c, () => bUp(c), 0, 400, 'A down');
      yield* go(c, 4);                                          // to the plate: the pan sinks
      yield* until(c, () => c.has('r2off'), 0, 3000, 'Fire off the pan');
      yield* earthBoard(c);
      yield* earthToPlate(c);
      yield* earthSecond(c);
    },
    water: function* (c) {
      yield* until(c, () => c.has('r2off'), 0, 3000, 'Fire off the pan');
      yield* N.water(c);
    },
  },

  "Water lands on Fire's head in the swap": {
    water: function* (c) {
      yield* waterBoard(c);
      yield* waterIn(c);
      yield* go(c, 28);
      yield* hopTo(c, -1, 27);
      yield* go(c, 25.4);
      yield* until(c, () => c.has('fireOnB') && bUp(c) && gateOpen(c), 0, 4000, 'Fire up on the pan');
      yield* go(c, 25.2, { tol: 2 });
      for (let t = 0; t < 80; t++) {                            // the mistake: a jump onto his head
        if (t > 3 && c.me.grounded === 1) break;
        const over = c.me.x - c.player('fire').x;
        yield (t < 14 ? IN_JUMP : 0) | (over > 2 ? IN_LEFT : over < -2 ? IN_RIGHT : 0);
      }
      if (c.bottom !== c.player('fire').y) throw new Error('water did not land on fire');
      yield* until(c, () => level(c), 0, 300, 'the pan to level');
      yield* go(c, 22);                                         // off his head onto pan A
      yield* until(c, () => bUp(c), 0, 400, 'the pan back up with Fire');
      c.flag('waterOut');
      yield* until(c, () => c.has('fireIn'), 0, 3000, 'Fire in');
      yield* until(c, () => c.player('earth').x < 20 * TILE, 0, 3000, 'Earth off the pan');
      yield* go(c, 20);
      yield* go(c, 12);
      yield* jump(c, 0);
      yield* go(c, 5);
    },
    fire: function* (c) { yield* fireToLip(c); yield* fireRides(c); },
    earth: function* (c) { yield* earthBoard(c); yield* earthToPlate(c); yield* earthSecond(c); },
  },

  'Fire walks out from under the pan before Water is in': {
    water: N.water,
    fire: function* (c) {
      yield* fireToLip(c);
      yield* until(c, () => c.player('earth').x < 10 * TILE, 0, 2000, 'Earth on his way');
      yield* go(c, 27);                                         // the mistake: out from under
      yield* until(c, () => bDown(c), 0, 600, 'the pan to sink with Water');
      c.flag('r4');
      yield* until(c, () => bUp(c), 0, 4000, 'Earth to lift it again');
      yield* upOntoLip(c);
      yield* until(c, () => c.me.x < LIP * TILE - 4, IN_LEFT, 200, 'the lip');
      yield* wait(c, 10);
      c.flag('pawl2');
      yield* fireRides(c);
    },
    earth: function* (c) {
      yield* earthBoard(c);
      yield* until(c, () => c.has('pawl'), 0, 4000, 'Fire under the pan');
      yield* go(c, 11);
      yield* jump(c, 0);
      yield* go(c, 4);
      yield* until(c, () => c.has('r4'), 0, 3000, 'the pan to sink');
      yield* earthBoard(c);                                     // back onto A
      yield* until(c, () => c.has('pawl2'), 0, 3000, 'Fire under the pan again');
      yield* go(c, 4);
      yield* until(c, () => c.has('waterIn'), 0, 6000, 'Water in');
      yield* earthSecond(c);
    },
  },

  'Fire goes in before Water has come out, and drops back out through his grating': {
    water: function* (c) {
      yield* waterBoard(c);
      yield* waterIn(c);
      yield* until(c, () => c.has('r5out'), 0, 6000, 'Fire to drop back out');
      yield* go(c, 28);
      yield* hopTo(c, -1, 27);
      yield* go(c, 25.4);
      yield* until(c, () => c.has('r5onB') && bUp(c) && gateOpen(c), 0, 4000, 'Fire up on the pan again');
      yield* hopTo(c, -1, 24.5);
      c.flag('waterOut');
      yield* until(c, () => bDown(c), 0, 4000, 'Earth to let the pan down');
      yield* hopTo(c, -1, 22.2);
      yield* go(c, 20);
      yield* go(c, 12);
      yield* jump(c, 0);
      yield* go(c, 5);
    },
    fire: function* (c) {
      yield* fireToLip(c);
      yield* until(c, () => c.has('lever'), 0, 4000, 'the lever');
      yield* go(c, LIP);
      yield* until(c, () => level(c), 0, 600, 'the pan to level');
      yield* hopTo(c, -1, 23.3);
      c.flag('fireOnB');
      yield* until(c, () => bUp(c) && gateOpen(c) && c.ent('inner').s.open >= 64, 0, 4000, 'both doors');
      yield* hopTo(c, 1, 25.6);                                 // the mistake: in, with Water still inside
      yield* go(c, 31);
      yield* interact(c);                                       // his lever: Earth's door opens
      // Now both are shut in, and nobody outside can stand on the raised pan. Fire drops out
      // through the grating under his lever, down into his corridor.
      yield* until(c, () => c.bottom === 18 * TILE, IN_DOWN, 60, 'the drop through the grating');
      c.flag('r5out');
      yield* go(c, 26);
      yield* until(c, () => level(c), 0, 600, 'the pan to level');
      yield* upOntoLip(c);
      yield* hopTo(c, -1, 23.3);
      yield* go(c, 23.3, { tol: 2 });
      c.flag('r5onB');
      yield* until(c, () => c.has('waterOut') && bUp(c) && gateOpen(c), 0, 4000, 'Water out');
      yield* hopTo(c, 1, 25.6);
      yield* go(c, 27);
      c.flag('fireIn');
    },
    earth: function* (c) {
      yield* earthBoard(c);
      yield* earthToPlate(c);
      yield* earthBoard(c, 'fireOnB');
      yield* until(c, () => c.has('r5out'), 0, 6000, 'Fire out again');
      yield* go(c, 20);                                         // off A, so the pan levels for Fire
      yield* until(c, () => c.has('r5onB') && bDown(c), 0, 3000, 'Fire back on B');
      yield* go(c, 20);
      yield* hopTo(c, 1, 21.6);
      yield* until(c, () => c.has('fireIn') && c.has('waterOut'), 0, 6000, 'Fire in and Water out');
      yield* go(c, 20);
      yield* go(c, 1);
    },
  },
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
