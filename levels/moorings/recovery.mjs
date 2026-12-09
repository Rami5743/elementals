// Recovery proofs for Moorings: `node levels/moorings/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, then the level's own steps, and must still win. Exits non-zero
// if any fails.
//
// 1. Water goes home before she has been Earth's step: Earth is left on the floor under the
//    gallery's lip with nobody to climb. Water walks back out of her door (it is on the same
//    floor), stands at the lip, and Earth goes up.
// 2. The lake thaws with the stone half-way to mark A: Water leaves her pad too soon and Earth
//    steps back onto the bank in time. The stone is moored where the thaw found it, under the
//    shelf, so it is now a step only Water can reach: she wades to it, climbs it, goes up through
//    the shelf to her pad, and the lake freezes again for Earth to finish the push.
// 3. Earth pushes the stone past mark B and on along the rock towards the gallery's foot. The
//    gate shuts again; he hops over the stone (open sky there) and pushes it back onto mark B
//    while Water still holds the lake frozen.
// 4. Air falls through the loft's gap before she has thrown the winch: she lands on the east
//    floor with the lane door still shut. She jumps onto the shelf's end, glides back over the
//    lake to the bank, rides the lift again (the stone still holds mark A) and throws it.
import fs from 'node:fs';
import { Director, companionScript, go, jump, leap, until, wait, IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, FOREVER } from '../../kit.mjs';
import { solutions } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const ELS = ['fire', 'water', 'earth', 'air'];
const normal = (el) => companionScript(set.companions[el]);
const then = (mistake, el) => function* (c) { yield* mistake(c); yield* normal(el)(c); };

/** Play the companion's steps until the step whose `say` starts with `stop` is the first not done. */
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

const frozen = (c) => c.ent('lake').s.on === 1;
const stoneX = (c) => c.ent('stone').s.x / TILE;

// ---- 1 -------------------------------------------------------------------------------------
function* waterHomeTooSoon(c) {
  yield* stepsUntil(c, 'water', "Being Earth's step");
  yield* go(c, 37, { tol: 3 }); // into her door, with Earth still on the floor
  yield* wait(c, 180);
}

// ---- 2 -------------------------------------------------------------------------------------
function* waterLeavesEarly(c) {
  yield* stepsUntil(c, 'water', 'Keeping the lake frozen');
  yield* until(c, () => stoneX(c) >= 10.3, 0, FOREVER);
  yield* go(c, 13, { tol: 4 }); // off the pad, along the shelf: the ice now has fifteen seconds
  yield* until(c, () => c.me.grounded === 0, IN_DOWN, 30, 'dropping through the shelf');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on the ice');
  yield* until(c, () => !frozen(c), 0, FOREVER);
  c.flag('thawed');
  // the stone is moored under the shelf: wade to it, climb it, up through the shelf
  const west = c.tx < stoneX(c) + 0.5;
  const sx = c.ent('stone').s.x;
  if (west) yield* until(c, () => c.me.x + 22 >= sx - 2, IN_RIGHT, 300, 'the moored stone');
  else yield* until(c, () => c.me.x <= sx + TILE + 2, IN_LEFT, 300, 'the moored stone');
  yield* jump(c, west ? 1 : -1, { hold: 10, steerUntil: west ? Math.floor(stoneX(c)) : Math.ceil(stoneX(c)) });
  if (c.bottom > 18.2 * TILE) throw new Error(`water did not get onto the stone: ${c.tx.toFixed(2)},${(c.bottom / TILE).toFixed(2)} stone ${stoneX(c).toFixed(2)},${(c.ent('stone').s.y / TILE).toFixed(2)}`);
  yield* jump(c, 0, { hold: 30 });
  if (c.bottom > 16 * TILE + 1) throw new Error('water did not get up through the shelf');
}
function* earthBacksOff(c) {
  yield* until(c, () => frozen(c) && c.ent('stone').s.y >= 17 * TILE, 0, FOREVER);
  yield* go(c, 4, { tol: 4 }); yield* jump(c, 1, { hold: 12 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'the lake');
  yield* go(c, 8, { tol: 3 });
  yield* until(c, () => stoneX(c) >= 10.3, IN_RIGHT, 300, 'the stone half-way');
  yield* go(c, 6, { tol: 4 });
  yield* leap(c, 3); // back over the curb onto the bank before the thaw
  yield* until(c, () => c.has('thawed') && frozen(c), 0, FOREVER);
}

// ---- 3 -------------------------------------------------------------------------------------
function* earthOverpushes(c) {
  yield* stepsUntil(c, 'earth', 'Pushing the stone from mark A');
  yield* until(c, () => frozen(c) && c.ent('pad').s.on === 1 && c.has('fireClear'), 0, FOREVER);
  yield* go(c, 4, { tol: 4 }); yield* jump(c, 1, { hold: 12 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'the lake');
  yield* go(c, 11, { tol: 3 });
  yield* until(c, () => stoneX(c) >= 24.5, IN_RIGHT, 1500, 'the stone past mark B');
  yield* leap(c, 27); // over the stone: open sky here
  if (c.tx < stoneX(c) + 1) throw new Error('earth did not get past the stone');
  yield* until(c, () => stoneX(c) <= 16.4, IN_LEFT, 1500, 'the stone back onto mark B');
  c.flag('stoneBack');
}
function* fireWaitsInTheCorridor(c) {
  yield* stepsUntil(c, 'fire', 'Up to the gallery');
  yield* go(c, 32, { tol: 4 });
  c.flag('fireClear');
  yield* until(c, () => c.has('stoneBack'), 0, FOREVER);
}

// ---- 4 -------------------------------------------------------------------------------------
function* airFallsEarly(c) {
  yield* stepsUntil(c, 'air', 'Over the gap to the winch');
  yield* until(c, () => c.ent('loftice').s.gone === 1, 0, FOREVER);
  yield* until(c, () => c.player('fire').x / TILE > 15, 0, 600, 'fire to move on');
  yield* go(c, 21, { tol: 4 });
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 120, 'into the gap');
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 300, 'landing below');
  yield* go(c, 24, { tol: 4 });
  yield* leap(c, 23); // up onto the shelf's end
  if (c.bottom > 16 * TILE + 1) throw new Error('air did not get onto the shelf');
  yield* go(c, 10, { tol: 4 });
  for (let t = 0; t < 14; t++) yield IN_JUMP | IN_LEFT;
  for (let t = 0; t < 400 && c.me.grounded !== 1; t++) yield IN_JUMP | (c.tx > 4 ? IN_LEFT : 0);
}

const cases = [
  ["Water goes home before being Earth's step", { water: then(waterHomeTooSoon, 'water') }],
  ['The lake thaws with the stone half-way to mark A', { water: then(waterLeavesEarly, 'water'), earth: then(earthBacksOff, 'earth') }],
  ['Earth pushes the stone past mark B, onto the rock', { earth: then(earthOverpushes, 'earth'), fire: then(fireWaitsInTheCorridor, 'fire') }],
  ['Air falls through the gap before throwing the winch', { air: then(airFallsEarly, 'air') }],
];

let bad = 0;
for (const [name, over] of cases) {
  const scripts = Object.fromEntries(ELS.map((el) => [el, over[el] || normal(el)]));
  const d = new Director(level, ELS);
  try {
    const { replay } = d.run(scripts, { maxTicks: 12000 });
    console.log(`ok   ${name}: won in ${(replay.ticks / 60).toFixed(1)} s`);
  } catch (e) {
    bad++;
    console.log(`FAIL ${name}: ${e.message}`);
  }
}
process.exit(bad ? 1 : 0);
