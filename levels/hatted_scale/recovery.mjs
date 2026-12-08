// Recovery proofs for Hatted Scale: `node levels/hatted_scale/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, brings everyone back to where the level's own companion steps
// can pick up, and must still win. Exits non-zero if any fails.
//
// 1. The obvious plan, before the stone: Earth rides Water out over the trapdoor to the scale.
//    The gate opens and nobody is free; Earth jumps off, drops through the trapdoor into the pit
//    and climbs out on the gate side, where he cannot get back (the trapdoor drops him every
//    time). Water fetches him: she hops over the hole, he climbs onto her head, she walks him
//    back over the trapdoor (it reads only her), and he goes up the ladder as usual.
// 2. Earth goes where only Water can: out over the trapdoor to stand under the scale himself.
//    It drops him into the pit, and he climbs out by the gate, where he has to be anyway.
// 3. Water, wearing the stone, presses Down on the pit's grating by the gate: she drops into the
//    pit and the stone stays on the grating. She jumps up under it from the step and wears it
//    again.
import fs from 'node:fs';
import { Director, companionScript, go, jump, until, wait, TILE } from '../../kit.mjs';
import { solutions, climbUp, earthToTheGate, hatted, hopTo, inPit, onGallery, outOfTheWell } from './solution.mjs';

const T = TILE;
const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const normal = (el) => companionScript(set.companions[el]);
/** The mistake, then the level's own steps from wherever that left the player. */
const then = (mistake, el) => function* (c) { yield* mistake(c); yield* normal(el)(c); };
const gateOpen = (c) => c.ent('gate').s.open;

// ---- 1 -------------------------------------------------------------------------------------
function* waterCarriesEarthThenFerriesHimBack(c) {
  yield* go(c, 15, { tol: 4 });
  yield* outOfTheWell(c);
  yield* go(c, 17, { tol: 3 });
  yield* until(c, () => c.has('aboard'), 0, 1500, 'Earth aboard');
  yield* go(c, 19.5, { tol: 3 });
  yield* until(c, () => c.has('jumped'), 0, 900, 'Earth to jump off');
  yield* until(c, () => c.player('earth').x > 22.8 * T && c.player('earth').grounded === 1 && !inPit({ bottom: c.player('earth').y + 30, tx: c.player('earth').x / T }), 0, 1500, 'Earth out of the pit');
  yield* go(c, 23.2, { tol: 3 }); // over the trapdoor and the pit's grating, to fetch him
  yield* until(c, () => c.has('ferry'), 0, 900, 'Earth on her head');
  yield* wait(c, 10);
  yield* go(c, 15.2, { tol: 4 }); // back over the trapdoor and down into the well with Earth aboard
  yield* until(c, () => c.player('earth').x < 14 * T, 0, 600, 'Earth to get off');
}
function* earthRidesThenIsFerried(c) {
  yield* until(c, () => c.player('water').x > 16.8 * T && c.player('water').grounded === 1, 0, 1500, 'Water beside the trapdoor');
  yield* go(c, 16.1, { tol: 3 });
  yield* climbUp(c, 17.45, 16);
  c.flag('aboard');
  yield* until(c, () => gateOpen(c) > 180, 0, 900, 'the gate to open');
  c.flag('jumped');
  yield* hopTo(c, 24, 1); // off her head, onto the trapdoor
  yield* earthToTheGate(c);
  yield* go(c, 24.2, { tol: 4 });
  yield* until(c, () => c.player('water').x > 22.8 * T && c.player('water').grounded === 1, 0, 1500, 'Water to fetch him');
  yield* climbUp(c, 23.7, 16); // onto her head
  c.flag('ferry');
  yield* until(c, () => c.player('water').x < 16.5 * T && c.player('water').y > 16.6 * T && c.player('water').grounded === 1, 0, 900, 'the ferry down into the well');
  for (let i = 0; i < 90; i++) { // a little hop off her head onto the rim under the attic
    yield 1 | (i < 4 ? 16 : 0);
    if (i > 4 && c.me.grounded === 1 && c.tx < 13.7) break;
  }
}

// ---- 2 -------------------------------------------------------------------------------------
function* earthWalksOutUnderTheScale(c) {
  const steps = set.companions.earth;
  for (const s of steps.slice(0, 2)) if (!s.done(c)) yield* s.run(c);
  yield* until(c, () => c.bottom > 14 * T + 8, 2, 600, 'Earth to step off the attic');
  yield* until(c, () => c.me.grounded === 1, 2, 90);
  yield* outOfTheWell(c);
  yield* go(c, 19.5); // out under the scale himself: the trapdoor drops him
}

// ---- 3 -------------------------------------------------------------------------------------
function* waterDropsThroughTheGratingWithTheStone(c) {
  const steps = set.companions.water;
  for (const s of steps.slice(0, 2)) if (!s.done(c)) yield* s.run(c);
  yield* until(c, () => c.player('earth').x > 22.9 * T, 0, 1500, 'Earth by the gate');
  yield* outOfTheWell(c);
  yield* go(c, 22, { tol: 3 });
  yield* until(c, () => inPit(c) && c.me.grounded === 1, 8, 120, 'Water to drop through the grating'); // Down
  // the stone stays on the grating; she jumps up under it again from the step
  yield* go(c, c.ent('stone').s.x / T - 0.03, { tol: 3 });
  yield* jump(c, 0, { hold: 20 });
  yield* wait(c, 4);
  if (!hatted(c)) throw new Error('the stone did not go back on');
}

const traps = {
  'The stack at the scale, then Water ferries Earth back over the trapdoor': { water: then(waterCarriesEarthThenFerriesHimBack, 'water'), earth: then(earthRidesThenIsFerried, 'earth') },
  'Earth walks out under the scale himself': { water: normal('water'), earth: then(earthWalksOutUnderTheScale, 'earth') },
  'Water drops through the pit\'s grating wearing the stone': { water: then(waterDropsThroughTheGratingWithTheStone, 'water'), earth: normal('earth') },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ['water', 'earth']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
void onGallery;
process.exit(failed ? 1 : 0);
