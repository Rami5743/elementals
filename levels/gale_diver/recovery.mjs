// Recovery proofs for Gale Diver: `node levels/gale_diver/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, then hands over to the level's own companion steps (which pick up
// from wherever the players are), and must still win. Exits non-zero if any fails.
//
// 1. Earth steps off the foot plate while Air is still rising in the gale: the gale dies and Air
//    falls back down the shaft (checked here). Earth steps back on and she rides up again.
// 2. Earth pushes the stone past the foot plate, toward the shaft: the floor is level, so he hops
//    over it and pushes it back from the other side.
// 3. Air drops back down the shaft in the still moment while Earth fetches the stone, to be
//    downstairs early: the loft door then has nobody at its turbine, so she rides up again.
// 4. Earth dives straight back down before standing on the loft plate: the stone still holds the
//    gale on, so he simply rides up again.
// 5. Air leaves the turbine while Earth is in the loft: the door shuts him in (checked here) until
//    she goes back to it.
// 6. Earth puts the stone back on the plate before Air is down: she is held at the top again
//    (checked here), so he takes it off a second time.
import fs from 'node:fs';
import { Director, IN_LEFT, IN_RIGHT, TILE, companionScript, go, leap, until, wait } from '../../kit.mjs';
import { airBackDown, dive, downstairs, galeOn, latched, loadStone, penOpen, solutions, stoneOnFoot, tileX, upstairs } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const P = (c, el) => c.player(el);
const ent = (c, id) => c.ent(id).s;
const E = set.companions.earth;
const A = set.companions.air;

/** The mistake, then the level's own steps from wherever that left the player. */
const then = (mistake, el) => function* (c) { yield* mistake(c); yield* companionScript(set.companions[el])(c); };
const normal = (el) => companionScript(set.companions[el]);
/** Play a companion's steps in order, from `from` up to (not including) `to`, skipping those done. */
function* steps(c, list, from, to) {
  for (const st of list.slice(from, to)) if (!st.done(c)) yield* st.run(c);
}
const checks = {};

// 1
function* earthStepsOffEarly(c) {
  yield* go(c, 13);
  yield* until(c, () => P(c, 'air').y < 11 * TILE, 0, 1200, 'Air halfway up the gale');
  yield* go(c, 10); // off the plate: the gale dies under her
  yield* until(c, () => downstairs(c, 'air') && P(c, 'air').grounded === 1, 0, 300, 'Air back on the floor');
  checks.airFellBack = true;
}

// 2
function* earthOverpushes(c) {
  yield* go(c, 13);
  yield* until(c, () => penOpen(c), 0, 1200, 'the pen open');
  yield* go(c, 3.1);
  yield* leap(c, 1);
  yield* until(c, () => c.me.x + 26 >= 17 * TILE, IN_RIGHT, 900, 'the stone well past the plate');
}

// 3
function* airDropsBackDownEarly(c) {
  yield* steps(c, A, 0, 3); // up, turbine, gem
  yield* until(c, () => !galeOn(c), 0, 1200, 'the gale still');
  yield* go(c, 21.4);
  yield* until(c, () => downstairs(c, 'air') && c.me.grounded === 1, IN_LEFT, 300, 'down the shaft');
  yield* go(c, 25);
  yield* until(c, () => stoneOnFoot(c), 0, 1200, 'the stone on the plate');
}

// 4
function* earthDivesEarly(c) {
  yield* steps(c, E, 0, 4); // gem, foot, stone, ride up
  yield* dive(c); // straight back down, the loft plate untouched
}

// 5
function* airLeavesTheTurbine(c) {
  yield* steps(c, A, 0, 3); // up, turbine, gem
  yield* go(c, 24);
  yield* until(c, () => upstairs(c, 'earth') && tileX(c, 'earth') < 9, 0, 2400, 'Earth in the loft');
  yield* go(c, 27); // off the turbine: the loft door comes down
  yield* until(c, () => ent(c, 'loftdoor').open === 0, 0, 120, 'the loft door shut');
  yield* until(c, () => latched(c), 0, 300, 'the gate latched');
  yield* wait(c, 60);
  checks.earthShutIn = tileX(c, 'earth') < 10; // he is still behind the door
}

// 6
function* earthReloadsTooSoon(c) {
  yield* steps(c, E, 0, 8); // up to taking the stone off
  yield* loadStone(c); // straight back on, Air still upstairs
  yield* wait(c, 30);
  checks.airHeldUp = galeOn(c) && !downstairs(c, 'air');
}

const traps = {
  'Earth steps off the foot plate while Air is rising': { earth: then(earthStepsOffEarly, 'earth'), air: normal('air'), check: 'airFellBack' },
  'Earth pushes the stone past the foot plate': { earth: then(earthOverpushes, 'earth'), air: normal('air') },
  'Air drops back down while the gale is still, before the loft': { earth: normal('earth'), air: then(airDropsBackDownEarly, 'air') },
  'Earth dives before standing on the loft plate': { earth: then(earthDivesEarly, 'earth'), air: normal('air') },
  'Air leaves the turbine while Earth is in the loft': { earth: normal('earth'), air: then(airLeavesTheTurbine, 'air'), check: 'earthShutIn' },
  'Earth puts the stone back before Air is down': { earth: then(earthReloadsTooSoon, 'earth'), air: normal('air'), check: 'airHeldUp' },
};

let failed = 0;
for (const [name, { check, ...scripts }] of Object.entries(traps)) {
  for (const k of Object.keys(checks)) delete checks[k];
  const d = new Director(level, ['earth', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 9000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && check && !checks[check]) err = `the mistake did not happen as described (${check} not seen)`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
