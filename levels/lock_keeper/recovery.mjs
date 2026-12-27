// Recovery proofs for Lock Keeper: `node levels/lock_keeper/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, then hands the players back to the level's own steps, and the
// level must still be won. Exits non-zero if any fails.
//
// 1. Water throws lever 1 back while the lift is resting on Earth's head: it goes back up empty.
//    She throws it again; Earth, already off the plate, boards when it lands.
// 2. Water calls lift 1 back down while Earth is riding it up: he is carried back to the hall,
//    still aboard, and she sends him up again.
// 3. Water steps off the plate in her pool as soon as hatch 2 starts to open, before Earth is
//    through: it shuts again before he drops. She steps back on.
// 4. Earth throws lever 2 back the moment lift 2 lands, before Water is aboard: it goes back up
//    empty. He calls it down again (it stops on Water's head if she is back on the plate, and she
//    steps off again).
// Nothing in the level is spent: every lever can be thrown again, every lift comes back, and the
// only one-way moves (the drops into the two gardens and down the chute) are on the solution's
// own path. So no mistake costs more than time.
import fs from 'node:fs';
import { Director, companionScript, go, interact, jump, until, wait } from '../../kit.mjs';
import {
  solutions, earthSteps, waterSteps, P, lift, landed, atTop, stalled, onLift, leverOn,
  L1_TOP, L1_LAND, L2_TOP, L2_LAND,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const T = 32;

/** Play the level's own steps until `pred` holds. */
function* stepsUntil(c, steps, pred) {
  while (!pred(c)) {
    const s = steps.find((st) => !st.done(c));
    if (!s) return;
    const g = s.run(c);
    for (;;) {
      if (pred(c)) return;
      const r = g.next();
      if (r.done) break;
      yield r.value;
    }
    yield 0;
  }
}
/** The mistake, then the level's own steps from wherever that left the player. */
const then = (mistake, steps) => function* (c) { yield* mistake(c); yield* companionScript(steps)(c); };
const normal = (steps) => companionScript(steps);

// 1 ----------------------------------------------------------------------------------------------
function* waterUnthrowsTooSoon(c) {
  yield* stepsUntil(c, waterSteps, (cc) => leverOn(cc, 'lever1'));
  yield* until(c, () => stalled(c, 'lift1', L1_TOP, L1_LAND), 0, 900, 'lift 1 on Earth\'s head');
  yield* wait(c, 30);
  yield* interact(c); // back up it goes, empty
  yield* until(c, () => atTop(c, 'lift1', L1_TOP), 0, 900, 'lift 1 back at the top');
}

// 2 ----------------------------------------------------------------------------------------------
const earthRidingUp = (c) => onLift(c, P(c, 'earth'), 'lift1', 8) && lift(c, 'lift1').y < L1_LAND - 2 * T;
function* waterCallsEarthBack(c) {
  yield* stepsUntil(c, waterSteps, earthRidingUp);
  yield* interact(c); // the lift turns round and brings Earth back down
  yield* until(c, () => landed(c, 'lift1', L1_LAND), 0, 900, 'lift 1 back in the hall');
}

// 3 ----------------------------------------------------------------------------------------------
function* waterLetsGoTooSoon(c) {
  yield* stepsUntil(c, waterSteps, (cc) => P(cc, 'earth').x >= 29.5 * T && P(cc, 'earth').y + 30 >= 17 * T - 1 && P(cc, 'earth').grounded === 1);
  yield* go(c, 26);
  yield* until(c, () => c.ent('door2').s.open >= 8, 0, 300, 'hatch 2 to start opening');
  yield* go(c, 24.6); // off again: hatch 2 shuts before it has opened under Earth
  yield* until(c, () => c.ent('door2').s.open === 0, 0, 300, 'hatch 2 shut');
  yield* wait(c, 60);
}

// 4 ----------------------------------------------------------------------------------------------
function* earthUnthrowsTooSoon(c) {
  yield* stepsUntil(c, earthSteps, (cc) => leverOn(cc, 'lever2') && landed(cc, 'lift2', L2_LAND));
  yield* interact(c); // back up, empty
  yield* until(c, () => atTop(c, 'lift2', L2_TOP), 0, 900, 'lift 2 back at the top');
}

const traps = {
  'Water throws lever 1 back while the lift rests on Earth': { earth: normal(earthSteps), water: then(waterUnthrowsTooSoon, waterSteps) },
  'Water calls lift 1 back down while Earth rides it up': { earth: normal(earthSteps), water: then(waterCallsEarthBack, waterSteps) },
  'Water lets go of the plate in her pool before hatch 2 has opened under Earth': { earth: normal(earthSteps), water: then(waterLetsGoTooSoon, waterSteps) },
  'Earth sends lift 2 back up before Water is aboard': { earth: then(earthUnthrowsTooSoon, earthSteps), water: normal(waterSteps) },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, set.elements);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
