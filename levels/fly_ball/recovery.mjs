// Recovery proofs for Fly Ball: `node levels/fly_ball/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, then hands over to the level's own companion steps, and must
// still win. Exits non-zero if any fails.
//
// 1. Fire presses the button as soon as the stone is on the belt, before it has reached the far
//    end: its ride back is short, it beats him to the drop and floats on the lava. When the
//    window runs out the lift fishes it up again, Earth pushes it back on, and they go again.
// 2. Fire dawdles after pressing (a slow start, a botched kerb): he gets to the drop too late,
//    with the same result as 1.
// 3. Fire catches the stone and then stands in the well until the window runs out: the lift
//    comes up under him and jams him, stone and all, against the roof of the belt tunnel. Earth
//    cranks the lift back down, the stone is still on Fire's head, and he wades it to the scale.
//    (He cannot step off into the corridor with it: the corridor is one tile high and scrapes it
//    off back into the well.)
// 4. Earth, having cranked the lift up, cranks it straight back down with the stone on it: the
//    stone sinks back into the lava and floats, and cranking up again brings it back.
// 5. Fire presses the moment the stone leaves the lift, while Earth still stands half on it: the
//    lift sinks from under Earth, who stays up on the sliver of him over the ledge's rock.
import fs from 'node:fs';
import { Director, companionScript, go, until, wait, TILE, IN_INTERACT } from '../../kit.mjs';
import { solutions } from './solution.mjs';
const LIFT_TOP = 224;

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const steps = (el) => set.companions[el];
const stone = (c) => c.ent('stone').s;
const scaleDown = (c) => c.ent('scale').s.on === 1;

/** Play this player's own steps up to (not including) the step whose text starts with `say`. */
function* stepsUntil(c, el, say) {
  const list = steps(el);
  const idx = list.findIndex((s) => s.say.startsWith(say));
  if (idx < 0) throw new Error(`no step "${say}"`);
  for (let guard = 0; guard < 20000; guard++) {
    const s = list.slice(0, idx).find((st) => !st.done(c));
    if (!s) return;
    yield* s.run(c);
    yield 0;
  }
}
const then = (mistake, el) => function* (c) {
  yield* mistake(c);
  const g = companionScript(steps(el))(c);
  for (;;) {
    const r = g.next();
    if (r.done) return;
    yield r.value;
  }
};
const normal = (el) => companionScript(steps(el));

// ---- 1 ----------------------------------------------------------------------------------------
function* firePressesEarly(c) {
  yield* stepsUntil(c, 'fire', 'Waiting for the stone');
  yield* go(c, 12);
  yield* until(c, () => stone(c).x < 26 * TILE && stone(c).y < 12.5 * TILE, 0, 3000, 'the stone on the belt');
  yield* until(c, () => c.ent('send').s.on === 1, IN_INTERACT, 10, 'the button');
  yield* until(c, () => stone(c).y > 17.5 * TILE, 0, 600, 'the stone to beat him to the drop');
  if (scaleDown(c)) throw new Error('the early press should have missed');
}

// ---- 2 ----------------------------------------------------------------------------------------
function* fireStartsLate(c) {
  yield* stepsUntil(c, 'fire', 'Racing the stone');
  yield* wait(c, 150); // dawdles at the button
  yield* until(c, () => stone(c).y > 17.5 * TILE, 0, 600, 'the stone to land in the lava');
}

// ---- 3 ----------------------------------------------------------------------------------------
function* fireLingersInTheWell(c) {
  yield* stepsUntil(c, 'fire', 'Wading the stone');
  // stand still with the stone on his head while the lift carries them both up and jams
  yield* until(c, () => c.ent('send').s.on === 0, 0, 600, 'the window to run out');
  yield* until(c, () => c.ent('lift').s.d > 150, 0, 600, 'the lift to lift him');
  yield* until(c, () => c.ent('crank').s.on === 1 && c.ent('lift').s.d === 0, 0, 1200, 'Earth to crank him back down');
}
let lastD = -1, still = 0;
function* earthFreesTheJam(c) {
  // his own steps, until Fire has turned the belt round
  const list = steps('earth');
  const idx = list.findIndex((st) => st.say.startsWith('Waiting for the stone on the scale'));
  while (c.ent('send').s.on !== 1) {
    const st = list.slice(0, idx).find((x) => !x.done(c));
    if (st) yield* st.run(c);
    yield 0;
  }
  for (let t = 0; t < 10000; t++) {
    const d = c.ent('lift').s.d;
    still = Math.abs(d - lastD) < 0.3 ? still + 1 : 0;
    lastD = d;
    if (still > 60 && d > 100 && d < LIFT_TOP) break; // the lift has stopped short of the top
    yield 0;
  }
  yield* go(c, 32);
  yield* until(c, () => c.ent('crank').s.on === 1, IN_INTERACT, 10, 'the lever');
}

// ---- 4 ----------------------------------------------------------------------------------------
function* earthCranksItBackDown(c) {
  yield* stepsUntil(c, 'earth', 'Taking my gem while');
  yield* until(c, () => c.ent('lift').s.d >= LIFT_TOP, 0, 600, 'the lift at the top');
  yield* until(c, () => c.ent('crank').s.on === 1, IN_INTERACT, 10, 'the lever');
  yield* until(c, () => c.ent('lift').s.d === 0, 0, 600, 'the lift back under the lava');
  yield* wait(c, 20);
  yield* until(c, () => c.ent('crank').s.on === 0, IN_INTERACT, 10, 'the lever again');
}

// ---- 5 ----------------------------------------------------------------------------------------
// Fire presses the instant the stone leaves the lift, while Earth still stands half on it. The
// lift sinks from under Earth; he must stay up on the ledge's edge (the stone, turned round at
// once, falls into the lava and is fished out again).
function* fireHalfOnPress(c) {
  yield* stepsUntil(c, 'fire', 'Waiting for the stone');
  yield* go(c, 12);
  yield* until(c, () => c.player('earth').x > 28 * TILE && stone(c).x < 28.6 * TILE && stone(c).y < 12.5 * TILE, 0, 3000, 'the stone just off the lift');
  yield* until(c, () => c.ent('send').s.on === 1, IN_INTERACT, 10, 'the button');
}
function* earthHalfOnTheLift(c) {
  const list = steps('earth');
  const idx = list.findIndex((x) => x.say.startsWith('Stepping back'));
  while (!(stone(c).x < 28.6 * TILE && stone(c).y < 12.5 * TILE)) {
    const st = list.slice(0, idx).find((x) => !x.done(c));
    if (st) yield* st.run(c); else yield 0;
  }
  const ex = c.me.x;
  if ((c.me.x + 13) / TILE > 30) throw new Error(`Earth is not half on the lift (centre ${((c.me.x + 13) / TILE).toFixed(2)})`);
  yield* until(c, () => c.ent('send').s.on === 1, 0, 600, 'Fire to press');
  yield* until(c, () => c.ent('lift').s.d === 0, 0, 600, 'the lift to sink');
  if (c.me.dead || c.me.y > 12.5 * TILE) throw new Error('Earth fell off the ledge');
  if (Math.abs(c.me.x - ex) > 2) throw new Error('Earth moved');
}

const traps = {
  'Fire presses while Earth is still half on the lift': { fire: then(fireHalfOnPress, 'fire'), earth: then(earthHalfOnTheLift, 'earth') },
  'Fire presses before the stone reaches the far end': { fire: then(firePressesEarly, 'fire'), earth: normal('earth') },
  'Fire starts his run too late': { fire: then(fireStartsLate, 'fire'), earth: normal('earth') },
  'Fire lingers in the well with the stone until the lift comes up': { fire: then(fireLingersInTheWell, 'fire'), earth: then(earthFreesTheJam, 'earth') },
  'Earth cranks the stone back down into the lava': { fire: normal('fire'), earth: then(earthCranksItBackDown, 'earth') },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ['fire', 'earth']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
