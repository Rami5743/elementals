// Recovery proofs for Hop to It: `node levels/hop_to_it/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, then the level's own steps (or the way back to them), and must
// still win. Exits non-zero if any fails.
//
// 1. Air goes up the first breeze alone, before Earth is on her head. She cannot come back down
//    it, but the gale shaft is a plain drop while nobody stands on the scale: she drops into the
//    hall and goes round through the mist crawl again.
// 2. Earth steps off Air's head into the well instead of sitting on her. He lands at its foot,
//    where nobody can get him up (Air cannot come down without him), and leaves by the grating
//    and the mud crawl under the passage, the one way out only Earth can walk. Air drops down the
//    gale shaft, and the two of them climb the first breeze again.
// 3. Air and Earth go down the well before Fire has been ferried over: the rotor does nothing
//    without Fire on his plate. Earth hops them back up, Air ferries Fire, and they go down again.
import fs from 'node:fs';
import { Director, companionScript, go, leap, until, IN_LEFT, IN_RIGHT, IN_DOWN, TILE, FOREVER } from '../../kit.mjs';
import { solutions, P, mid, bot, jumpOnto, rideOut, climbOn, hopUp, centre, sitOnAir, earthOnAir, inGallery, atFoot, inWell } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const ELS = ['fire', 'water', 'earth', 'air'];
const normal = (el) => companionScript(set.companions[el]);

/** Play the companion's steps, in order, until the step whose `say` starts with `stop` is reached. */
function* stepsUntil(c, el, stop) {
  const steps = set.companions[el];
  const idx = steps.findIndex((s) => s.say.startsWith(stop));
  if (idx < 0) throw new Error(`no step "${stop}"`);
  for (;;) {
    const s = steps.slice(0, idx).find((st) => !st.done(c));
    if (!s) return;
    yield* s.run(c);
    yield 0;
  }
}
const then = (mistake, el) => function* (c) { yield* mistake(c); yield* normal(el)(c); };

/** Air: from the hall, up the step, through the mist crawl, to the foot of the first breeze. */
function* airToTheFoot(c) {
  yield* go(c, 15.2, { tol: 4 });
  yield* jumpOnto(c, 16);
  yield* until(c, () => c.tx <= 9.3, IN_LEFT, 300, 'the mist crawl');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE - 1, 0, 200, 'the foot of the breeze');
}
/** Air: west along the gallery and down the gale shaft, which is a drop while the gale is off. */
function* airDownTheDrop(c) {
  const dir = c.tx < 18.5 ? IN_RIGHT : IN_LEFT;
  yield* until(c, () => c.bottom > 13 * TILE, dir, 600, 'the drop');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'the hall');
  yield* until(c, () => c.bottom >= 19 * TILE - 1, IN_LEFT, 120, 'the hall floor'); // off a head, if I landed on one
}

// ---- 1 -------------------------------------------------------------------------------------
function* airGoesUpAlone(c) {
  yield* airToTheFoot(c);
  yield* until(c, () => c.tx <= 7.9, IN_LEFT, 200, 'the breeze');
  yield* rideOut(c, 9.6, 7); // up alone: and there is no way back down this shaft
  yield* airDownTheDrop(c);
  c.flag('airBack');
}
function* earthWaitsForAir(c) {
  yield* until(c, () => c.has('airBack'), 0, 3000, 'Air back in the hall');
}

// ---- 2 -------------------------------------------------------------------------------------
function* earthJumpsInAlone(c) {
  yield* stepsUntil(c, 'earth', 'Sitting still');
  yield* until(c, () => mid(c, 'air') >= 33.2 && P(c, 'air').grounded === 1, 0, 900, 'Air at the far side of the mist');
  yield* until(c, () => c.bottom > 7 * TILE, IN_RIGHT, 120, 'off her head into the well');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE - 1, 0, 900, 'the foot of the well');
  // out: Down through the grating, west along the mud, up through the grating into the hall
  yield* go(c, 33, { tol: 3 });
  yield* until(c, () => c.bottom > 20 * TILE, IN_DOWN, 120, 'into the mud crawl');
  yield* until(c, () => c.tx <= 26.6, IN_LEFT, 600, 'the far end of the mud crawl');
  yield* jumpOnto(c, 19);
  c.flag('earthOut');
  // and the first climb again
  yield* go(c, 12.4, { tol: 4 });
  yield* until(c, () => atFoot(c, 'air') && P(c, 'air').grounded === 1 && mid(c, 'air') < 9.6, 0, 3000, 'Air at the foot');
  yield* go(c, 9.6, { tol: 3 });
  yield* climbOn(c, 'air');
  yield* hopUp(c, 7);
  yield* until(c, () => c.me.grounded === 1 && c.tx >= 8.4, IN_RIGHT, 200, 'the gallery floor');
}
function* airLosesEarth(c) {
  yield* stepsUntil(c, 'air', 'Walking the mist');
  yield* until(c, () => c.tx >= 33.25, IN_RIGHT, 300, 'the far side of the mist');
  yield* until(c, () => bot(c, 'earth') > 8, 0, 600, 'Earth to step off');
  yield* go(c, 26.6, { tol: 3 });
  yield* airDownTheDrop(c);
  yield* until(c, () => c.has('earthOut'), 0, 3000, 'Earth out of the mud crawl');
  yield* airToTheFoot(c);
  yield* go(c, 8.8, { tol: 3 });
  yield* until(c, () => earthOnAir(c), 0, 3000, 'Earth on my head');
  yield* until(c, () => c.tx <= 7.9, IN_LEFT, 200, 'the breeze');
  yield* centre(c, 7);
  yield* until(c, () => inGallery(c, 'earth'), 0, 3000, 'Earth up');
  yield* rideOut(c, 9.6, 7);
}

// ---- 3 -------------------------------------------------------------------------------------
function* airSinksFirst(c) {
  yield* stepsUntil(c, 'air', 'Waiting at the mist to ferry Fire');
  yield* go(c, 26.6, { tol: 3 });
  yield* until(c, () => earthOnAir(c), 0, 3000, 'Earth on my head');
  yield* until(c, () => c.tx >= 34.35, IN_RIGHT, 300, 'the well');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE - 1, 0, 1500, 'the foot of the well');
  yield* go(c, 37, { tol: 4 }); // the rotor turns, and nothing opens: Fire is not on his plate
  yield* go(c, 34, { tol: 3 });
  yield* centre(c, 34);
  yield* until(c, () => bot(c, 'air') < 4.5 && P(c, 'earth').grounded === 1 && earthOnAir(c), 0, 3000, 'Earth to hop us up');
  yield* until(c, () => c.tx <= 33.4, IN_LEFT, 300, 'the mist');
  yield* go(c, 26.6, { tol: 3 });
  yield* until(c, () => !earthOnAir(c), 0, 600, 'Earth off');
  c.flag('backUp');
}
function* earthSinksFirst(c) {
  yield* stepsUntil(c, 'earth', 'Over the drop');
  yield* go(c, 16.9, { tol: 3 });
  yield* leap(c, 19.2);
  yield* go(c, 25.2, { tol: 3 });
  yield* until(c, () => mid(c, 'air') > 26 && mid(c, 'air') < 27.6 && P(c, 'air').grounded === 1, 0, 3000, 'Air at the mist');
  yield* climbOn(c, 'air');
  yield* sitOnAir(c, () => inWell(c, 'earth') && P(c, 'air').grounded === 1 && mid(c, 'air') > 36, 'the rotor');
  yield* sitOnAir(c, () => Math.abs(mid(c, 'air') - 34.5) < 0.2 && P(c, 'air').grounded === 1, 'back under the well');
  yield* hopUp(c, 34, true);
  yield* sitOnAir(c, () => mid(c, 'air') < 27.7 && P(c, 'air').grounded === 1, 'off the mist');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 5 * TILE - 1 && c.tx < 26.5, IN_LEFT, 200, 'off Air');
  yield* go(c, 24.4, { tol: 3 });
}
function* fireWaitsHisTurn(c) {
  yield* stepsUntil(c, 'fire', 'Onto Air at the mist');
  yield* go(c, 23.6, { tol: 3 });
  yield* until(c, () => c.has('backUp'), 0, FOREVER, 'Air and Earth back from the well');
}

const traps = {
  'Air goes up the first breeze alone': { fire: normal('fire'), water: normal('water'), earth: then(earthWaitsForAir, 'earth'), air: then(airGoesUpAlone, 'air') },
  'Earth steps off Air into the well on his own': { fire: normal('fire'), water: normal('water'), earth: then(earthJumpsInAlone, 'earth'), air: then(airLosesEarth, 'air') },
  'Air and Earth go down the well before Fire': { fire: then(fireWaitsHisTurn, 'fire'), water: normal('water'), earth: then(earthSinksFirst, 'earth'), air: then(airSinksFirst, 'air') },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ELS);
  let err = null;
  try { d.run(scripts, { maxTicks: 15000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
