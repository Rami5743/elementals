// Recovery proofs for Borrowed Ice: `node levels/borrowed_ice/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, then a way back, then the level's own steps, and must still win
// with nobody dying. Exits non-zero if any fails.
//
// 1. The near post. After the push Earth climbs onto the east bank and lets Water out from the post
//    there. She wades home; the lake thaws and Earth is stranded on the east bank, his home on the
//    far side. Water comes back out of her room (the stone still holds her gate), goes back up into
//    the loft while Earth keeps the east post down, and freezes the lake; Earth steps off (she is
//    shut in again), walks back over her ice to the west post and lets her out from there.
// 2. Water walks out too soon. She freezes the lake and walks straight back out while the stone
//    still holds her gate open; Earth shoves the stone off its mooring, the gate shuts behind her,
//    and the ice runs out under the push. Earth gets back onto the west steps before the thaw, the
//    stone is moored mid-lake. Earth stands on the west post (her gate opens), she goes back up to
//    her pad, Earth steps off and finishes the push from where the stone was moored.
// 3. Earth goes home too soon. His gate opened as soon as the stone left its mooring; after the
//    push he walks straight in and Water is shut in the loft. He walks out again (his gate stays
//    open while nothing holds a post), stands on the west post, and the level goes on as usual.
import fs from 'node:fs';
import { Director, FOREVER, IN_RIGHT, PHYSIQUE, TILE, companionScript, go, jump, leap, until, wait } from '../../kit.mjs';
import { solutions } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const ELS = ['water', 'earth'];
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

const frozen = (c) => c.ent('lake').s.on === 1;
const stoneX = (c) => c.ent('stone').s.x / TILE;
const on = (c, id) => c.ent(id).s.on === 1;
const P = (c, el) => c.player(el);
const tx = (c, el) => (P(c, el).x + PHYSIQUE[el].w / 2) / TILE;
const bottom = (c, el) => P(c, el).y + PHYSIQUE[el].h;
const inLoft = (c, el) => bottom(c, el) <= 12 * TILE + 1 && tx(c, el) > 34.5;
const onPad = (c) => inLoft(c, 'water') && tx(c, 'water') > 37.5;

/** Water, from anywhere west of the loft, back up to her pad (the loft gate must be open). */
function* waterBackToPad(c) {
  if (c.tx < 9.9) {
    if (c.bottom > 14 * TILE + 1) yield* leap(c, 8);
    yield* go(c, 11, { tol: 3 });
  }
  if (c.bottom >= 17 * TILE - 1) { yield* go(c, 27, { tol: 3 }); yield* leap(c, 28); }
  if (c.bottom >= 16 * TILE - 1) { yield* go(c, 29, { tol: 4 }); yield* leap(c, 30); }
  if (c.bottom >= 15 * TILE - 1) yield* leap(c, 31);
  if (c.bottom >= 14 * TILE - 1) yield* leap(c, 32);
  yield* until(c, () => c.ent('loftgate').s.open >= 90, 0, FOREVER);
  yield* go(c, 38, { tol: 3 });
}

// ---- 1 -------------------------------------------------------------------------------------
function* earthEastPost(c) {
  yield* stepsUntil('earth', 'Jumping for my gem')(c);
  yield* jump(c, 1, { hold: 30, steerUntil: 27 }); // over the berthed stone
  yield* go(c, 27, { tol: 3 });
  yield* leap(c, 28); // the east post: the loft gate opens
  yield* until(c, () => P(c, 'water').inDoor === 1, 0, 3000, 'water to go home');
  yield* until(c, () => !frozen(c), 0, 600, 'the thaw');
  // stranded: keep the post down until Water is back on her pad, then off it, and over her ice
  yield* until(c, () => onPad(c) && frozen(c), 0, 3000, 'water back on her pad');
  yield* go(c, 27, { tol: 3 }); // off the post (the gate shuts on her) and onto the ice
}
function* waterGoesHomeEarly(c) {
  yield* stepsUntil('water', 'Waiting for my gate')(c);
  yield* until(c, () => c.ent('homegate').s.open >= 90, 0, 600, 'her gate');
  yield* go(c, 2, { tol: 3 });
  yield* until(c, () => !frozen(c), 0, 600, 'the thaw');
  yield* wait(c, 60);
  yield* go(c, 7, { tol: 3 }); // back out of her room: the stone still holds her gate
  yield* waterBackToPad(c);
  yield* until(c, () => on(c, 'postW'), 0, FOREVER); // shut in again until Earth is on the west post
}

// ---- 2 -------------------------------------------------------------------------------------
function* waterWalksOutEarly(c) {
  yield* stepsUntil('water', 'On my pad')(c);
  yield* go(c, 38, { tol: 3 });
  yield* until(c, () => frozen(c) && tx(c, 'earth') > 9.9, 0, FOREVER);
  yield* go(c, 32, { tol: 3 }); // out while the stone still holds the gate
  yield* leap(c, 31); yield* leap(c, 30);
  yield* until(c, () => !frozen(c), 0, 600, 'the thaw');
  yield* until(c, () => c.ent('loftgate').s.open >= 90, 0, 3000, 'the gate to open again');
  yield* waterBackToPad(c);
}
function* earthPushesOnBorrowedIce(c) {
  yield* until(c, () => frozen(c), 0, FOREVER);
  if (c.tx < 9.9) { yield* leap(c, 8); yield* go(c, 11, { tol: 3 }); }
  // push until Water is seen out of the loft, then back to the west steps before the thaw
  yield* until(c, () => !inLoft(c, 'water') && stoneX(c) > 14.2, IN_RIGHT, 900, 'water to leave');
  yield* go(c, 10, { tol: 3 }); yield* leap(c, 9); yield* leap(c, 8);
  yield* until(c, () => !frozen(c), 0, 600, 'the thaw');
  if (stoneX(c) >= 24.9) throw new Error('the stone reached the berth on borrowed ice');
  yield* leap(c, 7); yield* go(c, 7, { tol: 3 }); // the west post: her gate opens
  yield* until(c, () => onPad(c) && frozen(c), 0, 3000, 'water back on her pad');
  yield* leap(c, 8); // off the post: she is shut in, and the normal steps finish the push
}

// ---- 3 -------------------------------------------------------------------------------------
function* earthHomeTooSoon(c) {
  yield* stepsUntil('earth', 'Back over the ice')(c);
  yield* until(c, () => frozen(c), 0, FOREVER);
  yield* go(c, 10, { tol: 3 }); yield* leap(c, 9); yield* leap(c, 8); yield* leap(c, 7);
  yield* go(c, 2, { tol: 3 }); // his gate is open: home, with Water still shut in
  yield* wait(c, 180);
}

const cases = [
  ['Earth lets Water out from the near (east) post and is stranded', { water: then(waterGoesHomeEarly, 'water'), earth: then(earthEastPost, 'earth') }],
  ['Water walks out of the loft before the push; the stone is moored mid-lake', { water: then(waterWalksOutEarly, 'water'), earth: then(earthPushesOnBorrowedIce, 'earth') }],
  ['Earth goes home through his open gate with Water still shut in', { earth: then(earthHomeTooSoon, 'earth') }],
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
