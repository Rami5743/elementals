// Recovery proofs for Turn of the Watch: `node levels/turn_of_the_watch/recovery.mjs` from the repo
// root. Each plays a plausible mistake and the moves a group would make to undo it, then hands every
// player back to the level's own companion steps, and must still win with nobody dead. Exits
// non-zero if any fails.
//
// The model behind the level (an exhaustive search over who stands where, in the scratchpad while
// building) found no state the group can walk into from which home is out of reach: a lone keeper
// is always reachable by a partner, and Air can relieve anyone in a dry cell and leave alone. These
// three are the mistakes a group is most likely to make.
//
// 1. Air goes straight home (the obvious start: her pit is right there). The west gate opens, but
//    nobody can reach the west hall, and Fire, seeing her home, climbs out over her. Recovery: Fire
//    drops back into the lava cell, Air jumps out alone, and the plan starts again.
// 2. Air jumps out of Fire's home before Water has dropped in beside her (the east gate shuts, but
//    Water is already through it), and Water then drops into the exit cell, not the water cell.
//    When Fire comes home there is no cell for him. Recovery: Water walks over into the water cell.
// 3. Water drops into her own home on the way west, too early. She cannot get out. Recovery: Air
//    leaves Fire's home, drops in beside her, Water climbs out over Air's head, Air jumps out alone
//    and goes back to keep Fire's home.
import fs from 'node:fs';
import { Director, companionScript, go, jump, until, wait, IN_DOWN, IN_LEFT, TILE } from '../../kit.mjs';
import { solutions, P, inFireHome, inCell, onFloor, travel, climbOut, dropInto, crawl } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const normal = (el) => companionScript(set.companions[el]);
const then = (mistake, el) => function* (c) { yield* mistake(c); yield* normal(el)(c); };
const W = (c, pred, what, max = 4000) => until(c, pred, 0, max, what);

// ---- 1 -------------------------------------------------------------------------------------
function* airHomeFirst(c) {
  yield* dropInto(c, 33);
  yield* W(c, () => onFloor(P(c, 'fire')) && P(c, 'fire').x < 33 * TILE, 'Fire to climb out over her');
  yield* W(c, () => inCell(P(c, 'fire'), 34), 'Fire back in the lava cell');
  yield* jump(c, -1, { steerUntil: 30 });
}
function* fireClimbsOutTooSoon(c) {
  yield* dropInto(c, 34);
  yield* W(c, () => inCell(P(c, 'air'), 33), 'Air home');
  yield* climbOut(c, 'air', -1, 31.5);
  yield* wait(c, 60); // the east gate stays shut: nobody is in Fire's home
  yield* dropInto(c, 34); // back over Air's head into the lava cell
}

// ---- 2 -------------------------------------------------------------------------------------
function* airLeavesEarly(c) {
  yield* crawl(c, -1);
  yield* travel(c, 8); yield* jump(c, 0); // her gem
  yield* dropInto(c, 2);
  yield* W(c, () => P(c, 'water').x < 12 * TILE, 'Water in the west hall');
  yield* jump(c, 1, { steerUntil: 6 }); // too early: Water is not in the pit yet
  yield* W(c, () => inCell(P(c, 'water'), 2), 'Water in the exit cell');
}
function* waterTakesTheWrongCell(c) {
  yield* W(c, () => inCell(P(c, 'air'), 2), "Air to keep Fire's home");
  yield* travel(c, 5);
  yield* W(c, () => onFloor(P(c, 'air')) && P(c, 'air').x > 4 * TILE, 'Air out of the pit');
  yield* dropInto(c, 2); // the east gate opens again, but this is Fire's cell
  yield* W(c, () => onFloor(P(c, 'fire')) && P(c, 'fire').x < 8 * TILE, 'Fire at the pit with no cell to drop into', 6000);
  yield* until(c, () => inCell(c.me, 1), IN_LEFT, 300, 'Water over into the water cell');
}
function* fireFindsHisCellTaken(c) {
  yield* dropInto(c, 34);
  yield* W(c, () => inCell(P(c, 'air'), 33), 'Air home', 6000);
  yield* climbOut(c, 'air', -1, 31.5);
  yield* travel(c, 20); yield* jump(c, 0); // his gem
  yield* travel(c, 4.5);
  yield* W(c, () => inCell(P(c, 'water'), 1), 'Water to move over');
}

// ---- 3 -------------------------------------------------------------------------------------
function* waterFallsInEarly(c) {
  yield* W(c, () => inCell(P(c, 'air'), 2), "Air to keep Fire's home");
  yield* dropInto(c, 17, IN_DOWN); // her own home, much too soon
  yield* W(c, () => inCell(P(c, 'air'), 18), 'Air to drop in beside her');
  yield* climbOut(c, 'air', -1, 15);
}
function* airFetchesWater(c) {
  yield* crawl(c, -1);
  yield* travel(c, 8); yield* jump(c, 0);
  yield* dropInto(c, 2);
  yield* W(c, () => inCell(P(c, 'water'), 17), 'Water stuck in her home');
  yield* jump(c, 1, { steerUntil: 5 }); // leave Fire's home: the east gate shuts, Water is already through
  yield* travel(c, 19.5);
  yield* until(c, () => c.cx <= 18.5 * TILE, IN_LEFT, 120, 'Air over the grating');
  yield* wait(c, 8);
  yield* until(c, () => inCell(c.me, 18), IN_DOWN, 300, 'Air beside Water');
  yield* W(c, () => onFloor(P(c, 'water')), 'Water out over her head');
  yield* jump(c, 1, { steerUntil: 20 }); // and out alone
}

const traps = {
  "Air goes home first and Fire climbs out over her": { fire: then(fireClimbsOutTooSoon, 'fire'), water: normal('water'), air: then(airHomeFirst, 'air') },
  "Air leaves Fire's home too early and Water takes the exit cell": { fire: then(fireFindsHisCellTaken, 'fire'), water: then(waterTakesTheWrongCell, 'water'), air: then(airLeavesEarly, 'air') },
  "Water drops into her own home too early": { fire: normal('fire'), water: then(waterFallsInEarly, 'water'), air: then(airFetchesWater, 'air') },
};

const only = process.argv[2];
let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  if (only && !name.startsWith(only)) continue;
  const d = new Director(level, ['fire', 'water', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 15000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
