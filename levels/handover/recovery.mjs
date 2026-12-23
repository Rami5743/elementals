// Recovery proofs for Handover: `node levels/handover/recovery.mjs` from the repo root.
// Each plays a plausible mistake and then carries on from wherever the players are, and must
// still win. Nothing here restarts the level: every miss falls into the cellar under the hole,
// whose gale lifts you back into the start room, so a mistake costs one more trip, never the level.
//
// 1. Fire stays on Air's head too long: she is too low to drop him into the notch and still reach
//    his head, so she turns back over the hole and sets down in the cellar with him aboard; both
//    ride the gale home and fly again.
// 2. Fire steps off too early, over the hole: he falls into the cellar; Air, who has nowhere to land,
//    dives after him; home and again.
// 3. Air leaves Fire at the second dry spot and rides the thermal alone: she has to dive into the
//    hole; Fire, shut in between two strips of mist, drops through the one-way floor of the dry
//    spot into the cellar; home and again (this was a soft-lock before that floor was added).
// 4. Fire waits in the breeze for Air to come down: the breeze holds her up over his head and she
//    cannot land; he steps out of it, against the face over the tunnel mouth, and she comes down.
// 5. Air goes up the gale and pushes at her door before Fire has lit the torch: it stays shut until
//    he rides up and lights it.
import fs from 'node:fs';
import { Director, IN_DOWN, IN_INTERACT, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, until } from '../../kit.mjs';
import * as S from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const T = TILE;
const again = (c, play) => { c.ns = 'again-'; return play(c); };
const stand = function* (c, n) { for (let i = 0; i < n; i++) yield 0; };

const traps = {
  'Fire stays on too long; Air bails into the hole with him aboard': {
    fire: function* (c) {
      yield* S.fireFord(c); yield* S.fireSeam(c);
      // he never steps off: she carries him down into the cellar
      yield* until(c, () => S.airP(c).grounded && S.airP(c).y + 28 === 21 * T, 0, 900, 'the cellar on her head');
      yield* until(c, () => c.me.grounded && c.bottom === 21 * T, IN_LEFT, 120, 'off her head, west');
      yield* S.backToTheStart(c, 3);
      yield* again(c, S.fire);
    },
    air: function* (c) {
      yield* S.airFord(c); yield* S.airSeam(c); yield* S.airClimbs(c);
      yield* until(c, () => c.tx > 24.4, IN_RIGHT | IN_JUMP, 300, 'out of the shaft');
      yield* S.keepAt(c, 29 * T, () => c.bottom > 9 * T, 400, 'getting low', IN_JUMP);
      if (!S.fireOnAir(c)) throw new Error('the mistake did not happen (Fire stepped off)');
      // too low to drop him into the notch now: back over the hole and down
      yield* S.keepAt(c, 27 * T, () => c.me.grounded, 400, 'down into the cellar', IN_JUMP);
      yield* until(c, () => S.fireP(c).x > 2.6 * T && S.fireP(c).y + 30 === 17 * T, 0, 1200, 'Fire up the gale first');
      yield* S.backToTheStart(c, 2);
      yield* again(c, S.air);
    },
  },
  'Fire steps off too early, over the hole': {
    fire: function* (c) {
      yield* S.fireFord(c); yield* S.fireSeam(c);
      yield* until(c, () => S.has(c, 'out'), 0, 1500, 'out of the shaft');
      yield* until(c, () => c.me.grounded && c.me.vy === 0 && c.bottom > 4 * T, IN_RIGHT, 300, 'landing');
      if (c.bottom === 13 * T) throw new Error('the mistake did not happen (fire reached the notch)');
      yield* S.backToTheStart(c, 3);
      yield* again(c, S.fire);
    },
    air: function* (c) {
      yield* S.airFord(c); yield* S.airSeam(c); yield* S.airClimbs(c);
      yield* until(c, () => c.tx > 23.6, IN_RIGHT, 300, 'just over the wall');
      S.fl(c, 'out');                                      // he goes now: much too soon
      yield* until(c, () => !S.fireOnAir(c), IN_JUMP, 60, 'Fire off');
      // she has nowhere to land but the cellar: down, east of where he fell
      yield* S.keepAt(c, 28.5 * T, () => c.me.grounded, 600, 'down after him', IN_JUMP);
      yield* until(c, () => S.fireP(c).x > 2.6 * T && S.fireP(c).y + 30 === 17 * T, 0, 1200, 'Fire up the gale first');
      yield* S.backToTheStart(c, 2);
      yield* again(c, S.air);
    },
  },
  'Air rides the thermal alone from the second dry spot': {
    fire: function* (c) {
      yield* S.fireFord(c);
      // the seam, the lava run, then the dry spot: Air leaves him there
      yield* fireUpToTheDrySpot(c);
      yield* until(c, () => S.airP(c).y + 28 === 21 * T, 0, 900, 'Air in the cellar');
      if (c.tx < 18 || c.tx > 20) throw new Error('fire is not on the dry spot');
      yield* S.walk(c, 18.5);
      yield 0;
      yield* until(c, () => c.bottom > 18 * T, IN_DOWN, 60, 'down through the floor of the dry spot');
      yield* S.backToTheStart(c, 3);                      // he is west of her in the cellar: he goes first
      yield* again(c, S.fire);
    },
    air: function* (c) {
      yield* S.airFord(c);
      yield* airLeavesFireAtTheDrySpot(c);
      yield* S.keepAt(c, 22 * T, () => c.bottom < 4 * T, 600, 'the top, alone');
      yield* until(c, () => c.tx > 24.4, IN_RIGHT, 100, 'over the hole');
      yield* S.keepAt(c, 26 * T, () => c.me.grounded, 600, 'nowhere but the cellar', IN_JUMP);
      yield* until(c, () => S.fireP(c).x > 2.6 * T && S.fireP(c).y + 30 === 17 * T, 0, 1500, 'Fire up the gale first');
      yield* S.backToTheStart(c, 2);
      yield* again(c, S.air);
    },
  },
  'Fire waits in the breeze; Air cannot come down onto him there': {
    fire: function* (c) {
      yield* S.fireFord(c); yield* S.fireSeam(c); yield* S.fireDrops(c);
      yield* until(c, () => S.airOnFire(c), 0, 300, 'Air on my head');
      yield* S.walk(c, 35);
      for (let t = 0; c.ent('torch_breeze').s.on !== 1; t++) { if (t > 60) throw new Error('torch'); yield t < 14 ? IN_JUMP : 0; }
      yield* until(c, () => c.me.grounded, 0, 90, 'down');
      yield* S.walk(c, 36);
      S.fl(c, 'at-breeze');
      yield* until(c, () => c.ent('turbine').s.on === 1, 0, 400, 'the turbine');
      S.fl(c, 'waiting');                                  // ... but he stays in the breeze
      yield* stand(c, 200);
      if (S.airOnFire(c)) throw new Error('the mistake did not happen (she landed in the breeze)');
      yield* S.walk(c, 34.85);                             // out of it
      yield* until(c, () => S.airOnFire(c), 0, 400, 'Air back on my head');
      yield* S.walk(c, 30);
      S.fl(c, 'home-run');
      yield* until(c, () => c.tx < 29.3, IN_LEFT, 60, 'into the gale');
      yield* S.keepAt(c, 26.6 * T, () => c.ent('torch').s.on === 1, 300, 'the torch');
      yield* S.keepAt(c, 28.6 * T, () => c.ent('door').s.open >= 60 && c.bottom < 3 * T - 2, 300, 'the door to open');
      yield* until(c, () => c.me.grounded && c.bottom === 3 * T && c.tx > 32.4, IN_RIGHT, 200, 'the niche');
      yield* S.walk(c, 33);
    },
    air: S.air,
  },
  'Air pushes at her door before Fire has lit the torch': {
    fire: function* (c) {
      yield* S.fireFord(c); yield* S.fireSeam(c); yield* S.fireDrops(c);
      yield* S.fireFarRoom(c);                             // back in the notch, Air on his head
      yield* until(c, () => !S.airOnFire(c), 0, 120, 'Air off to her door');
      yield* until(c, () => S.has(c, 'pushed') && S.airOnFire(c), 0, 900, 'Air back on my head');
      yield* S.fireUpAndIn(c);
    },
    air: function* (c) {
      yield* S.airFord(c); yield* S.airSeam(c); yield* S.airClimbs(c); yield* S.airFlies(c);
      yield* S.airFarRoom(c);
      yield* until(c, () => S.has(c, 'home-run'), 0, 600, 'the notch');
      yield* until(c, () => c.tx < 29.4, IN_LEFT, 60, 'off his head into the gale');
      yield* S.keepAt(c, 28.5 * T, () => c.bottom < 2.2 * T, 300, 'the top');
      // at the door: shut. She glides into it and down the notch column, back onto Fire's head.
      yield* until(c, () => c.tx > 29.8, IN_RIGHT | IN_JUMP, 60, 'to the door');
      if (c.ent('door').s.open > 0) throw new Error('the mistake did not happen (the door is open)');
      yield* until(c, () => S.airOnFire(c), IN_RIGHT | IN_JUMP, 300, 'back down onto Fire');
      S.fl(c, 'pushed');
      yield* S.airUpAndIn(c);
    },
  },
};

// helpers for trap 3
function* fireUpToTheDrySpot(c) {
  yield* until(c, () => S.has(c, 'at-seam'), 0, 600, 'Air at the end of the mist');
  for (let t = 0; ; t++) {
    if (c.me.grounded && c.bottom === 17 * T && c.tx > 13) break;
    if (t > 120) throw new Error('fire could not step into the seam notch');
    yield c.me.x < S.airP(c).x + 21 ? IN_RIGHT : 0;
  }
  yield* S.walk(c, 12.95);
  S.fl(c, 'seam');
  yield* until(c, () => S.has(c, 'aboard') && S.airOnFire(c), 0, 300, 'Air on my head');
  yield* S.walk(c, 17.6);
  S.fl(c, 'run');
  yield* until(c, () => S.has(c, 'air-off2'), 0, 300, 'Air off my head');
}
function* airLeavesFireAtTheDrySpot(c) {
  yield* S.walk(c, 11.9);
  S.fl(c, 'at-seam');
  yield* until(c, () => S.has(c, 'seam'), 0, 200, 'Fire in the notch');
  yield* S.hopOnto(c, 'fire');
  S.fl(c, 'aboard');
  yield* until(c, () => S.has(c, 'run'), 0, 600, 'the end of the lava run');
  yield* S.stepOffAhead(c, 18);
  S.fl(c, 'air-off2');
  yield* until(c, () => c.tx > 21.4, IN_RIGHT, 200, 'into the thermal, alone');
  yield 0;
  yield IN_INTERACT;
}

let failed = 0;
const only = process.argv[2];
const trace = process.argv[3] ? process.argv[3].split('-').map(Number) : null;
const wrap = (gen, el) => function* (c) { const it = gen(c); let r = it.next(); while (!r.done) { const t = c.state.tick; if (trace && t >= trace[0] && t <= trace[1] && t % 3 === 0) console.log(t, el, c.me.x.toFixed(0), c.me.y.toFixed(0), c.me.grounded, r.value); yield r.value; r = it.next(); } };
for (const [name, scripts0] of Object.entries(traps)) {
  if (only && !name.startsWith(only)) continue;
  const scripts = trace ? { fire: wrap(scripts0.fire, 'F'), air: wrap(scripts0.air, 'A') } : scripts0;
  const d = new Director(level, ['fire', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 9000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
