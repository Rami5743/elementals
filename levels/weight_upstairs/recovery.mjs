// Recovery proofs for Weight Upstairs: `node levels/weight_upstairs/recovery.mjs` from the repo root.
// Each plays a plausible mistake, then hands every player back to the level's own companion steps,
// and must still win. Exits non-zero if any fails.
//
// 1. Water climbs first and steps onto the east cage before the crate is in the west one: 1 against
//    nothing, so she sinks alone and the empty west cage goes up. She steps off (0 against 0, both
//    cages stay), climbs again and drops into the empty west cage upstairs: it brings her back down
//    and sends the east cage home. The level is as it started, less the time.
// 2. The tempting plan: Earth stays sitting in the crate's cage, to be hauled up with the crate.
//    Fire and Water on the east cage are 2 against 3, and nothing moves. Earth steps out: 2 against
//    1, and the crate goes up as it should.
// 3. After the first ride both of the pair step off before Earth is aboard: the crate (1) outweighs
//    the empty east cage and drops straight back down. They climb again and ride down again; this
//    time Earth boards in time.
// 4. Earth stands up from the seat while the crate is still under the gate: the gate comes down on
//    the crate and stops there, and Fire cannot push the crate out from under it (he is too tall to
//    follow it under a gate resting at the crate's height), so the crate never drops while its cage
//    might be away. Earth sits back down and the push goes on.
import fs from 'node:fs';
import { Director, companionScript, go, until, TILE } from '../../kit.mjs';
import { solutions, bound, climb, dropAt, eastDown, eastUp, onEast, onWest, crateInCage } from './solution.mjs';

const T = TILE;
const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const P = (c, el) => c.player(el);
const normal = (el) => companionScript(set.companions[el]);
const then = (mistake, el) => function* (c) { yield* mistake(c); yield* normal(el)(c); };
const wait = (c, pred, what, max = 4000) => until(c, pred, 0, max, what);

// ---- 1 -------------------------------------------------------------------------------------
function* waterRidesAlone(c) {
  yield* go(c, 21);
  yield* wait(c, () => c.ent('strip').s.on === 1, 'the strip to freeze');
  yield* climb(c, 'water');
  yield* dropAt(c, 27); // the crate is not in the west cage yet: she sinks alone
  yield* wait(c, () => eastDown(c), 'the east cage to sink with Water alone');
  yield* bound(c, 30); // off, east: 0 against 0, the cages stay where they are
  yield* climb(c, 'water');
  yield* dropAt(c, 15); // into the empty west cage upstairs: 1 against 0 brings it down
  yield* wait(c, () => eastUp(c), 'the cages back where they started');
  yield* bound(c, 21);
}
function* earthWaitsForTheCageHome(c) {
  yield* bound(c, 22);
  yield* wait(c, () => eastDown(c), 'Water to sink alone');
  yield* wait(c, () => eastUp(c) && feet(P(c, 'water')) >= 19 * T, 'the cages home and Water off', 6000);
}
function* fireWaits(c) {
  yield* wait(c, () => eastDown(c), 'Water to sink alone');
  yield* wait(c, () => eastUp(c), 'the cages home', 6000);
}
const feet = (p) => p.y + 30;

// ---- 2 -------------------------------------------------------------------------------------
/** The companion's own steps, up to (not including) the one whose line starts with `prefix`. */
function* upTo(c, el, prefix) {
  const steps = set.companions[el];
  const idx = steps.findIndex((s) => s.say.startsWith(prefix));
  for (;;) { const s = steps.slice(0, idx).find((st) => !st.done(c)); if (!s) break; yield* s.run(c); yield 0; }
}
function* fireBoardsAnyway(c) {
  yield* upTo(c, 'fire', 'Climbing up');
  yield* climb(c, 'fire');
  yield* dropAt(c, 28);
  for (let i = 0; i < 300; i++) yield 0;
}
function* waterBoardsAnyway(c) {
  yield* upTo(c, 'water', 'Climbing up');
  yield* climb(c, 'water');
  yield* dropAt(c, 27, () => onEast(c, P(c, 'fire')));
  for (let i = 0; i < 300; i++) yield 0;
}
function* earthStaysWithTheCrate(c) {
  yield* go(c, 16, { noHop: true });
  yield* wait(c, () => onEast(c, P(c, 'fire')) && onEast(c, P(c, 'water')), 'both on the east cage', 6000);
  for (let i = 0; i < 180; i++) yield 0;
  if (!eastUp(c)) throw new Error('the east cage moved against Earth and the crate');
}

// ---- 3 -------------------------------------------------------------------------------------
/** Climb again and ride the east cage down again: the first ride, redone. */
function* rideAgain(c, el, x) {
  yield* climb(c, el);
  yield* dropAt(c, el === 'fire' ? 31 : 27);
  yield* wait(c, () => crateInCage(c) && eastUp(c), 'the crate back in its cage, down below');
  yield* go(c, x, { noHop: true });
  yield* wait(c, () => eastDown(c), 'the second try at the first ride');
}
function* fireStepsOffEarly(c) {
  yield* upTo(c, 'fire', 'Making room');
  yield* bound(c, 29.2); // straight off the east end, onto the dais
  yield* wait(c, () => !onEast(c, P(c, 'water')) && eastUp(c), 'the crate to drop back and the empty cage to go home');
  yield* wait(c, () => feet(P(c, 'water')) < 15 * T, 'Water up the gale first');
  yield* rideAgain(c, 'fire', 28);
}
function* waterStepsOffEarly(c) {
  yield* upTo(c, 'water', 'Holding the cage down');
  yield* wait(c, () => !onEast(c, P(c, 'fire')), 'Fire off');
  yield* bound(c, 30); // off too, before Earth is aboard
  yield* wait(c, () => eastUp(c), 'the crate to sink back down and the east cage to go home');
  yield* rideAgain(c, 'water', 27);
}
function* earthTooLate(c) {
  yield* upTo(c, 'earth', 'Boarding');
  yield* wait(c, () => eastUp(c), 'the east cage gone home without me');
}

// ---- 4 -------------------------------------------------------------------------------------
function* earthStandsUpTooSoon(c) {
  yield* go(c, 16, { noHop: true });
  yield* wait(c, () => c.ent('crate').s.x >= 13 * T - 6, 'the crate under the gate');
  yield* bound(c, 19); // off the seat: the gate comes down
  const y0 = c.ent('crate').s.y;
  for (let i = 0; i < 240; i++) {
    if (c.ent('crate').s.y > y0 + 4) throw new Error('the crate dropped with nobody on the seat');
    yield 0;
  }
  yield* go(c, 16, { noHop: true }); // sit back down
}
function* firePushesOn(c) {
  yield* upTo(c, 'fire', 'Pushing the crate off'); // over the ice to the gate, open
  yield* until(c, () => c.ent('crate').s.x >= 13 * T - 6, 2, 300, 'the crate under the gate'); // IN_RIGHT
  // Earth stands up now; keep pushing while the gate rests on the crate: nothing gets through
  for (let i = 0; i < 260; i++) yield 2;
}

const traps = {
  'Water rides down alone before the crate is loaded': { fire: then(fireWaits, 'fire'), water: then(waterRidesAlone, 'water'), earth: then(earthWaitsForTheCageHome, 'earth') },
  'Earth stays in the crate\'s cage to be hauled up with it': { fire: then(fireBoardsAnyway, 'fire'), water: then(waterBoardsAnyway, 'water'), earth: then(earthStaysWithTheCrate, 'earth') },
  'Both step off the east cage before Earth is aboard': { fire: then(fireStepsOffEarly, 'fire'), water: then(waterStepsOffEarly, 'water'), earth: then(earthTooLate, 'earth') },
  'Earth stands up from the seat while the crate is under the gate': { fire: then(firePushesOn, 'fire'), water: normal('water'), earth: then(earthStandsUpTooSoon, 'earth') },
};

const only = process.argv[2];
let failed = 0;
for (let [name, scripts] of Object.entries(traps)) {
  if (only && !name.startsWith(only)) continue;
  const d = new Director(level, ['fire', 'water', 'earth']);
  let err = null;
  const log = [];
  if (process.env.TRACE) {
    const inner = scripts.earth;
    scripts = { ...scripts, earth: function* (c) {
      const g = inner(c);
      for (;;) {
        if (c.state.tick % 150 === 0) log.push(`t${c.state.tick} d=${c.ent('rope').s.d} ` + ['fire', 'water', 'earth'].map((e) => { const p = c.player(e); return `${e[0]}(${(p.x / T).toFixed(1)},${((p.y + 30) / T).toFixed(1)})`; }).join(' '));
        const r = g.next(); if (r.done) return; yield r.value;
      }
    } };
  }
  try { d.run(scripts, { maxTicks: 15000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
  if (log.length) console.log(log.join('\n'));
}
process.exit(failed ? 1 : 0);
