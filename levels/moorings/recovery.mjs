// Recovery proofs for Moorings: `node levels/moorings/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, then the level's own steps, and must still win. Exits non-zero
// if any fails.
//
// 1. Water goes home before she has been Earth's step: Earth is left on the floor under the
//    gallery's lip with nobody to climb. Water walks back out of her door (it is on the same
//    floor), stands at the lip, and Earth goes up.
// 2. The lake thaws with the stone half-way to the mark: Water leaves her pad too soon and Earth
//    steps back onto the bank in time. The stone is moored where the thaw found it, under the
//    shelf, so it is now a step only Water can reach: she wades out, climbs it, goes up through
//    the shelf to her pad, and the lake freezes again for Earth to finish the push.
// 3. Earth pushes the stone past the mark and on along the rock towards the gallery's foot. The
//    gate shuts again; he hops over the stone (open sky there) and pushes it back onto the mark
//    while Water still holds the lake frozen.
import fs from 'node:fs';
import { Director, companionScript, go, jump, leap, until, wait, IN_LEFT, IN_RIGHT, TILE, FOREVER } from '../../kit.mjs';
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

// ---- 1 -------------------------------------------------------------------------------------
function* waterHomeTooSoon(c) {
  yield* stepsUntil(c, 'water', "Being Earth's step");
  yield* go(c, 37, { tol: 3 }); // into her door, with Earth still on the floor
  yield* wait(c, 180);
}

// ---- 2 -------------------------------------------------------------------------------------
const frozen = (c) => c.ent('lake').s.on === 1;
function* waterLeavesEarly(c) {
  yield* stepsUntil(c, 'water', 'Keeping the lake frozen');
  yield* until(c, () => c.ent('stone').s.x >= 11.8 * TILE, 0, FOREVER);
  yield* go(c, 20, { tol: 4 }); // off the pad, along the shelf: the ice now has fifteen seconds
  yield* until(c, () => !frozen(c), 0, FOREVER);
  c.flag('thawed');
}
function* earthBacksOff(c) {
  yield* until(c, () => frozen(c) && c.ent('stone').s.y >= 17 * TILE, 0, FOREVER);
  yield* go(c, 4, { tol: 4 }); yield* jump(c, 1, { hold: 12 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'the lake');
  yield* go(c, 8, { tol: 3 });
  yield* until(c, () => c.ent('stone').s.x >= 12 * TILE, IN_RIGHT, 300, 'the stone half-way');
  yield* go(c, 6, { tol: 4 });
  yield* leap(c, 4); // back over the curb onto the bank before the thaw
  yield* until(c, () => c.has('thawed'), 0, FOREVER);
}
function* fireWaitsForSecondFreeze(c) {
  yield* until(c, () => c.has('thawed') && frozen(c), 0, FOREVER);
}

// ---- 3 -------------------------------------------------------------------------------------
function* earthOverpushes(c) {
  yield* until(c, () => frozen(c) && c.ent('stone').s.y >= 17 * TILE && c.ent('floe').s.gone === 1 && c.has('fireClear'), 0, FOREVER);
  yield* go(c, 4, { tol: 4 }); yield* jump(c, 1, { hold: 12 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'the lake');
  yield* go(c, 8, { tol: 3 });
  yield* until(c, () => c.ent('stone').s.x >= 24.5 * TILE, IN_RIGHT, 1200, 'the stone past the mark');
  yield* leap(c, 27); // over the stone: open sky here
  if (c.tx < c.ent('stone').s.x / TILE + 1) throw new Error('earth did not get past the stone');
  yield* until(c, () => c.ent('stone').s.x <= 16.4 * TILE, IN_LEFT, 1500, 'the stone back onto the mark');
  c.flag('stoneBack');
}
function* fireWaitsInTheCorridor(c) {
  yield* stepsUntil(c, 'fire', "Up to the gallery");
  yield* go(c, 32, { tol: 4 });
  c.flag('fireClear');
  yield* until(c, () => c.has('stoneBack'), 0, FOREVER);
}

const cases = [
  ['Water goes home before being Earth\'s step', { water: then(waterHomeTooSoon, 'water') }],
  ['Earth pushes the stone past the mark, onto the rock', { earth: then(earthOverpushes, 'earth'), fire: then(fireWaitsInTheCorridor, 'fire') }],
  ['The lake thaws with the stone half-way', { water: then(waterLeavesEarly, 'water'), earth: then(earthBacksOff, 'earth'), fire: then(fireWaitsForSecondFreeze, 'fire') }],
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
