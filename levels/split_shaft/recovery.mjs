// Recovery proofs for Split Shaft: `node levels/split_shaft/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, then a way back, then the level's own steps, and must still win
// with nobody dying. Exits non-zero if any fails.
//
// 1. Air holds the door before the torch is lit. Fire rides straight through to the gallery and
//    finds the gate shut (the torch is in room B, which the lift passes while the door is open).
//    Nothing is lost: Fire rides back down through the still-open door to the hall, Air lets go
//    and drops down her chute, and Fire rides up again with the door shut, which stops him at B.
// 2. Air lets go while Fire is still below the door on his way up. The lift stops with his head
//    under the shut door, beside room B, and waits there. Air takes hold again and the lift goes
//    on up through the door.
// 3. Fire steps off his post while Air is still riding up from the hall. The door shuts over her
//    and the lift waits under it with her aboard. Fire steps back onto the post: the door opens and
//    she rides on to the gallery.
import fs from 'node:fs';
import { Director, FOREVER, IN_LEFT, PHYSIQUE, TILE, companionScript, go, leap, until, wait } from '../../kit.mjs';
import { solutions } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const ELS = ['fire', 'air'];
const SX = 19;
const normal = (el) => companionScript(set.companions[el]);
const then = (mistake, el) => function* (c) { yield* mistake(c); yield* normal(el)(c); };

/** Play the companion's steps until the step whose `say` starts with `stop` is the first not done. */
function stepsUntil(el, stop) {
  return function* (c) {
    const steps = set.companions[el];
    const idx = steps.findIndex((s) => s.say.startsWith(stop));
    if (idx < 0) throw new Error(`no step "${stop}"`);
    for (let n = 0; n < 50; n++) {
      const s = steps.slice(0, idx).find((st) => !st.done(c));
      if (!s) return;
      yield* s.run(c);
      yield 0;
    }
  };
}

const liftY = (c) => c.ent('lift').s.y;
const liftAtBottom = (c) => liftY(c) >= 18 * TILE - 1;
const liftAtTop = (c) => liftY(c) <= 5 * TILE + 1;
const doorOpen = (c) => c.ent('door').s.open >= 32;
const P = (c, el) => c.player(el);
const bottom = (c, el) => P(c, el).y + PHYSIQUE[el].h;
const tx = (c, el) => (P(c, el).x + PHYSIQUE[el].w / 2) / TILE;
const inShaftCol = (c, el) => Math.abs(tx(c, el) - (SX + 0.5)) < 0.45;

/** Onto the lift from beside the shaft, centred in its one-tile column. */
function* boardAt(c, side) {
  yield* go(c, side, { tol: 3 });
  yield* until(c, () => liftAtBottom(c), 0, FOREVER);
  yield* leap(c, SX, 14);
  const mid = (SX + 0.5) * TILE;
  for (let t = 0; t < 120; t++) {
    const d = mid - c.cx;
    if (Math.abs(d) < 3) { if (c.me.vx === 0) break; yield 0; continue; }
    yield (t % 2 === 0) ? (d > 0 ? 2 : 1) : 0;
  }
}

// ---- 1 -------------------------------------------------------------------------------------
function* airHoldsTooSoon(c) {
  yield* boardAt(c, SX - 1); // straight up, before Fire has been to room B
  yield* until(c, () => bottom(c, 'air') <= 13 * TILE && liftY(c) < 14 * TILE, 0, 900, 'the stop under the door');
  yield* go(c, 24, { tol: 3 }); // the turbine: the door opens
  yield* until(c, () => c.has('fire back in the hall'), 0, FOREVER);
  yield* go(c, 26, { tol: 2 }); // let go, and down the chute
  yield* until(c, () => c.bottom >= 19 * TILE - 1, IN_LEFT, 300, 'the hall');
  yield* go(c, 12, { tol: 3 });
}
function* fireRidesStraightThrough(c) {
  yield* until(c, () => doorOpen(c), 0, FOREVER);
  yield* boardAt(c, SX - 2);
  yield* until(c, () => liftAtTop(c), 0, 900, 'the top');
  yield* go(c, 26, { tol: 3 }); // to the gallery gate: shut, the torch is not lit
  yield* wait(c, 60);
  // back down through the door Air still holds
  yield* until(c, () => liftAtTop(c) && doorOpen(c), 0, FOREVER);
  yield* go(c, SX, { tol: 4 });
  yield* until(c, () => liftAtBottom(c) && c.bottom >= 18 * TILE - 1, 0, 900, 'the bottom');
  yield* go(c, SX - 3, { tol: 3 });
  c.flag('fire back in the hall');
}

// ---- 2 -------------------------------------------------------------------------------------
function* airLetsGoEarly(c) {
  yield* stepsUntil('air', 'Holding my turbine')(c);
  yield* go(c, 24, { tol: 3 });
  yield* until(c, () => inShaftCol(c, 'fire') && bottom(c, 'fire') < 15 * TILE && bottom(c, 'fire') > 14 * TILE, 0, FOREVER);
  yield* go(c, 22, { tol: 2 }); // off the turbine: the door shuts above Fire
  yield* until(c, () => bottom(c, 'fire') <= 13 * TILE, 0, 600, 'Fire stopped under the door');
  yield* wait(c, 60);
  if (bottom(c, 'fire') !== 13 * TILE - 0 && bottom(c, 'fire') > 13 * TILE) throw new Error('Fire did not stop under the door');
}

// ---- 3 -------------------------------------------------------------------------------------
function* fireStepsOffTooSoon(c) {
  yield* stepsUntil('fire', 'Standing in my lava')(c);
  yield* go(c, 14, { tol: 4 });
  yield* until(c, () => inShaftCol(c, 'air') && bottom(c, 'air') < 15 * TILE && bottom(c, 'air') > 14 * TILE, 0, FOREVER);
  yield* go(c, 16, { tol: 2 }); // off the post: the door shuts over Air
  yield* until(c, () => bottom(c, 'air') <= 13 * TILE && liftY(c) < 14 * TILE, 0, 600, 'Air stopped under the door');
  yield* wait(c, 60);
  yield* go(c, 14, { tol: 4 }); // back on: the door opens and she rides on
}

const cases = [
  ['Air holds the door before the torch is lit; Fire rides back down', { fire: then(fireRidesStraightThrough, 'fire'), air: then(airHoldsTooSoon, 'air') }],
  ['Air lets go while Fire is still below the door', { air: then(airLetsGoEarly, 'air') }],
  ['Fire steps off his post while Air is still riding up', { fire: then(fireStepsOffTooSoon, 'fire') }],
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
