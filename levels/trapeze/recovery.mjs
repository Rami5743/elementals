// Recovery proofs for Trapeze: `node levels/trapeze/recovery.mjs` from the kit folder.
// Each plays a missed catch, then retries it in place, and must still win. Exits non-zero if any fails.
//
// 1. Fire walks off his pan too soon, before Air has even launched. He lands in his own lava under
//    the chasm. With his weight gone, Air's pan sinks back down with her on it (the rope resets by
//    itself). Fire wades back west to the lift; Air spins the turbine; they go again.
// 2. Air glides past and Fire never steps off. She lands on the far bank and he is still hanging.
//    The torch has started the breeze on the far bank: she rides it up, glides back west, sinks
//    under his pan and catches him on the second pass.
// 3. Fire steps off late, after Air has gone by. She is already on the far bank, so the rope stops
//    with her pan up at the top and his empty pan down. He lands in the lava. She rides the breeze
//    up, glides west onto her own pan at the top, and it sinks with her to her shelf, which brings
//    his pan back up to the corridor. Fire wades west and they go again.
import fs from 'node:fs';
import { Director, IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, wait } from '../../kit.mjs';
import {
  fireOut, fireUpAndOn, fireCatchAndHome, airShelfToLaunch, airCatchAndHome, airCarryHome,
  climbOn, onHead, cxOf, ropeDown,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const ropeHome = (c) => c.ent('rope').s.d <= 0;
const inLava = (c) => c.me.grounded === 1 && c.bottom >= 20 * TILE - 1;

/** Fire, back from the lava under the chasm: wade west, ride the lift, light nothing new, onto his pan. */
function* fireBackUp(c, tag) {
  yield* go(c, 2, { noHop: true });
  c.flag('fire-in-room' + tag);
  yield* until(c, () => c.ent('lift').s.d >= 18 * TILE - 1, 0, 900, 'the lift to the top again');
  yield* go(c, 15, { noHop: true });
  c.flag('fire-up' + tag);
  yield* until(c, () => c.has('air-aboard' + tag), 0, 1500, 'Air back on her pan');
  yield* go(c, 17, { noHop: true });
  yield* until(c, () => ropeDown(c), 0, 600, 'the rope to bottom out again');
}

/** Air, already on her shelf: the turbine for Fire's lift, then her pan, then the catch. */
function* airFromShelf(c, tag) {
  yield* until(c, () => c.has('fire-in-room' + tag), 0, 2000, 'Fire back on the lift');
  yield* go(c, 8, { noHop: true });
  yield* until(c, () => c.has('fire-up' + tag), 0, 900, 'Fire back in the corridor');
  yield* go(c, 12, { noHop: true });
  c.flag('air-aboard' + tag);
  yield* until(c, () => ropeDown(c), 0, 600, 'the rope to lift her again');
  yield* airCatchAndHome(c, tag);
}

/** Air, on the far bank: ride the breeze up to the top of its column. */
function* airUpTheBreeze(c) {
  yield* go(c, 26, { noHop: true });
  let lastY = 1e9;
  for (let t = 0; t < 400; t++) {
    yield t < 20 ? IN_JUMP : 0;
    if (t > 30 && Math.abs(c.me.y - lastY) < 0.5) return; // hanging at the top of the column
    lastY = c.me.y;
  }
  throw new Error('air did not ride the breeze up');
}

/** Air glides straight past to the far bank. */
function* airGlidesPast(c) {
  yield* wait(c, 5);
  yield* until(c, () => c.tx >= 23.8, IN_RIGHT | IN_JUMP, 600, 'over the far bank');
  yield* until(c, () => c.me.grounded === 1, IN_JUMP, 400, 'the far bank');
  c.flag('air-past');
}

// ---- 1 -------------------------------------------------------------------------------------
function* fireTooSoon(c) {
  yield* fireOut(c);
  yield* fireUpAndOn(c);
  yield* until(c, () => c.me.grounded === 0 || c.me.y > 9 * TILE, IN_RIGHT, 120, 'off the pan'); // steps off at once
  yield* until(c, () => inLava(c), 0, 300, 'the lava under the chasm');
  yield* fireBackUp(c, '2');
  yield* fireCatchAndHome(c, '2');
}
function* airLeftBehind(c) {
  yield* climbOn(c, 'fire');
  yield* airShelfToLaunch(c, '', false);                   // she is lifted, then Fire leaves his pan
  yield* until(c, () => ropeHome(c) && c.me.grounded === 1, 0, 600, 'her pan to sink back to the shelf');
  yield* go(c, 10.5, { noHop: true });
  yield* airFromShelf(c, '2');
}

// ---- 2 -------------------------------------------------------------------------------------
function* fireWaitsOnHisPan(c) {
  yield* fireOut(c);
  yield* fireUpAndOn(c);
  yield* fireCatchAndHome(c, '2');                         // only the second pass comes under him
}
function* airMissesThenComesBack(c) {
  yield* climbOn(c, 'fire');
  yield* airShelfToLaunch(c);
  yield* airGlidesPast(c);
  yield* airUpTheBreeze(c);
  // glide back west and sink under his pan
  yield* until(c, () => c.tx <= 19.4, IN_LEFT | IN_JUMP, 400, 'back under his pan');
  yield* until(c, () => c.me.y >= 7.7 * TILE, IN_JUMP, 200, 'below his pan');   // sink below his feet first
  c.flag('air-under2');
  yield* airCarryHome(c, '2');
}

// ---- 3 -------------------------------------------------------------------------------------
function* fireTooLate(c) {
  yield* fireOut(c);
  yield* fireUpAndOn(c);
  yield* until(c, () => c.has('air-past'), 0, 900, 'Air to have gone by');
  yield* until(c, () => c.me.grounded === 0 || c.me.y > 9 * TILE, IN_RIGHT, 120, 'off the pan');
  yield* until(c, () => inLava(c), 0, 300, 'the lava under the chasm');
  c.flag('fire-fell');
  yield* until(c, () => ropeHome(c), 0, 2000, 'Air to bring the rope back');
  yield* fireBackUp(c, '2');
  yield* fireCatchAndHome(c, '2');
}
function* airFetchesHerPan(c) {
  yield* climbOn(c, 'fire');
  yield* airShelfToLaunch(c, '', false);
  yield* airGlidesPast(c);
  yield* until(c, () => c.has('fire-fell'), 0, 600, 'Fire to fall');
  yield* airUpTheBreeze(c);
  // glide west to her own pan, stuck up at the top of its shaft, and stand on it
  for (let t = 0; c.me.grounded !== 1 || t < 5; t++) {
    if (t > 600) throw new Error('air never reached the top of the block');
    yield (c.tx > 12.4 ? IN_LEFT : 0) | IN_JUMP;
  }
  yield* go(c, 12, { noHop: true });
  yield* until(c, () => ropeHome(c), 0, 600, 'her pan to sink with her');
  yield* go(c, 10.5, { noHop: true });
  yield* airFromShelf(c, '2');
}

const cases = {
  'Fire walks off his pan before Air has launched': { fire: fireTooSoon, air: airLeftBehind },
  'Air glides past and Fire never steps off': { fire: fireWaitsOnHisPan, air: airMissesThenComesBack },
  'Fire steps off after Air has gone by, leaving her pan up at the top': { fire: fireTooLate, air: airFetchesHerPan },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 9000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
