// Recovery proofs for Lean In: `node levels/lean_in/recovery.mjs` from the kit folder. Each case plays
// a plausible mistake, recovers from it, and must still win with nobody dead. Exits non-zero if any
// case fails.
//
// Why nothing can be lost:
// - The first door is raised by Earth's plate, which never stops working: whoever let it go too soon
//   (or found it shut) steps back on and tries again.
// - The second door is raised by Fire's lava lip, which is on the middle side of the first door, so
//   Fire can always walk back onto it from the middle hall: a second door that shut too soon is
//   raised again by Fire returning to his ledge.
// - A lean that overshoots drops the leaner into a room, which is a floor: Fire lands in the middle
//   hall (or, walking on, on the west floor, from where he drops through again while Earth holds the
//   plate) and climbs the stairs again; Air lands in the east room and goes back up through the
//   second door off a partner's head while Fire holds it up.
// - Air can always leave the west room by her own breeze, so nobody can be shut in there behind her.
// - There are no objects to lose, no liquid on any path except the two lips, and no timer.
//
// 1. Earth lets go of his plate before Fire is leaning and runs for the door: it shuts in front of
//    him. He goes back onto the plate, Fire leans in, and he goes through.
// 2. Fire leaves his ledge as soon as Earth is in the middle, before Air is leaning: the second door
//    shuts in front of Earth. Fire goes back to his ledge, Air leans in, and it goes on.
// 3. Air walks through the second door while Fire holds it up, instead of leaning into it: nobody is
//    left to hold it for Fire. Earth stands under the slot in the east room, Air jumps off his head
//    back up into the middle hall, climbs to her ledge and leans in.
// 4. Fire leans too far and falls down the first slot into the middle hall. He climbs back up and
//    leans again.
import fs from 'node:fs';
import { Director, IN_LEFT, IN_RIGHT, TILE, drop, go, jump, until, wait } from '../../kit.mjs';
import { climbAboard } from '../_lib.mjs';
import {
  up, dropThroughFirst, dropThroughSecond, climbStairs, lean, downStairs, rideBreeze, crawlAndDrop,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const ROW = (c) => c.bottom / TILE;

// ---- The pieces of the intended solution, as steps -------------------------------------------
function* fireToLedge(c) {
  yield* until(c, () => c.has('airReady'), 0, 600, 'Air ready');
  yield* jump(c, -1, { steerUntil: 2.5 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'on Air');
  c.flag('fireOn');
  yield* until(c, () => c.me.y < 5.1 * TILE, 0, 400, 'the top of the breeze');
  yield* crawlAndDrop(c);
  yield* jump(c, -1, { steerUntil: 18 });
  yield* until(c, () => c.me.grounded === 1 && ROW(c) === 11, 0, 120, 'the high step');
  c.flag('fireUp');
  yield* go(c, 14);
}
function* fireLeans(c, at = 12.12) {
  yield* until(c, () => up(c, 'p1'), 0, 3000, 'the first door up');
  yield* lean(c, -1, at);
  c.flag('fireLeans');
}
function* fireLeavesAndCrosses(c) {
  yield* go(c, 16.5);
  yield* downStairs(c);
  yield* dropThroughSecond(c);
  c.flag('fireEast');
  yield* go(c, 33);
}
function* airToLedge(c) {
  c.flag('airReady');
  yield* until(c, () => c.has('fireOn'), 0, 600, 'Fire aboard');
  yield* rideBreeze(c);
  yield* until(c, () => c.player('fire').x > 3 * TILE, 0, 300, 'Fire off into the crawl');
  yield* until(c, () => c.me.y < 5.1 * TILE, IN_LEFT, 200, 'the crawl');
  yield* go(c, 12);
  yield* until(c, () => c.has('fireUp'), 0, 900, 'Fire up the stairs');
  yield* crawlAndDrop(c);
  yield* jump(c, 1, { steerUntil: 22 });
  yield* until(c, () => c.me.grounded === 1 && ROW(c) === 11, 0, 120, 'the high step');
  yield* go(c, 25);
}
function* airLeans(c) {
  yield* until(c, () => up(c, 'p2', 140), 0, 3000, 'the second door up');
  yield* lean(c, 1, 27.9);
  c.flag('airLeans');
}
function* airLast(c) {
  yield* until(c, () => c.has('fireEast'), 0, 4000, 'Fire through');
  yield* until(c, () => ROW(c) === 19 && c.me.grounded === 1, IN_RIGHT, 300, 'the east room');
  yield* go(c, 37);
}

const cases = {
  'Earth lets go too soon and runs for the door': {
    earth: function* (c) {
      yield* go(c, 4);
      yield* until(c, () => c.has('fireOn'), 0, 600, 'Fire on Air');
      yield* until(c, () => c.tx >= 10.2, IN_RIGHT, 300, 'the closed door');   // the mistake: it shuts first
      yield* until(c, () => c.ent('p1').s.open === 0, 0, 200, 'the door shut');
      yield* go(c, 4);                                                        // the recovery
      yield* until(c, () => c.has('fireLeans') && c.has('airLeans'), 0, 4000, 'both leaning');
      yield* dropThroughFirst(c);
      yield* dropThroughSecond(c);
      c.flag('earthEast');
      yield* go(c, 35);
    },
    fire: function* (c) {
      yield* fireToLedge(c);
      yield* fireLeans(c);
      yield* until(c, () => c.has('earthEast') && c.has('airLeans'), 0, 4000, 'Earth through');
      yield* fireLeavesAndCrosses(c);
    },
    air: function* (c) { yield* airToLedge(c); yield* airLeans(c); yield* airLast(c); },
  },
  'Fire leaves his ledge before Air is leaning': {
    earth: function* (c) {
      yield* go(c, 4);
      yield* until(c, () => c.has('fireLeans'), 0, 4000, 'Fire leaning');
      yield* dropThroughFirst(c);
      c.flag('earthMiddle');
      yield* until(c, () => c.has('airLeans'), 0, 4000, 'Air leaning');
      yield* dropThroughSecond(c);
      c.flag('earthEast');
      yield* go(c, 35);
    },
    fire: function* (c) {
      yield* fireToLedge(c);
      yield* fireLeans(c);
      yield* until(c, () => c.has('earthMiddle'), 0, 4000, 'Earth in the middle');
      yield* go(c, 16.5);                                                     // the mistake: the second door shuts
      yield* until(c, () => c.ent('p2').s.open === 0, 0, 200, 'the second door shut');
      yield* go(c, 12.5);                                                     // the recovery: back onto the lip
      c.flag('fireBack');                                                     // (the first door is shut now; the lip still raises the second)
      yield* until(c, () => c.has('earthEast') && c.has('airLeans'), 0, 4000, 'Earth through');
      yield* fireLeavesAndCrosses(c);
    },
    air: function* (c) {
      yield* airToLedge(c);
      yield* until(c, () => c.has('fireBack'), 0, 4000, 'Fire back on his ledge');
      yield* airLeans(c);
      yield* airLast(c);
    },
  },
  'Air walks through the second door instead of leaning into it': {
    earth: function* (c) {
      yield* go(c, 4);
      yield* until(c, () => c.has('fireLeans'), 0, 4000, 'Fire leaning');
      yield* dropThroughFirst(c);
      yield* dropThroughSecond(c);
      c.flag('earthEast');
      yield* until(c, () => c.has('airEast'), 0, 4000, 'Air east');
      yield* go(c, 28.4);                                                     // the recovery: a step under the slot
      c.flag('earthUnder');
      yield* until(c, () => c.has('airBack'), 0, 4000, 'Air back up');
      yield* go(c, 35);
    },
    fire: function* (c) {
      yield* fireToLedge(c);
      yield* fireLeans(c);
      yield* until(c, () => c.has('airLeans'), 0, 6000, 'Air leaning');
      yield* fireLeavesAndCrosses(c);
    },
    air: function* (c) {
      yield* airToLedge(c);
      yield* until(c, () => c.has('earthEast'), 0, 4000, 'Earth east');
      yield* downStairs(c);
      yield* dropThroughSecond(c);                                            // the mistake
      c.flag('airEast');
      yield* until(c, () => c.has('earthUnder'), 0, 4000, 'Earth under the slot');
      yield* climbAboard(c, 'earth');
      yield* jump(c, -1, { steerUntil: 27.3 });                               // up the slot and into the hall
      yield* until(c, () => c.me.grounded === 1 && ROW(c) === 15, 0, 200, 'the middle hall');
      c.flag('airBack');
      yield* climbStairs(c, false);
      yield* go(c, 25);
      yield* airLeans(c);
      yield* airLast(c);
    },
  },
  'Fire leans too far and goes over the slot': {
    earth: function* (c) {
      yield* go(c, 4);
      yield* until(c, () => c.has('fireLeans') && c.has('airLeans'), 0, 4000, 'both leaning');
      yield* dropThroughFirst(c);
      yield* dropThroughSecond(c);
      c.flag('earthEast');
      yield* go(c, 35);
    },
    fire: function* (c) {
      yield* fireToLedge(c);
      yield* until(c, () => up(c, 'p1'), 0, 600, 'the first door up');
      yield* until(c, () => c.tx < 10.5 && c.me.grounded === 1, IN_LEFT, 200, 'the west floor');   // the mistake: off the lip, over the slot
      yield* dropThroughFirst(c);                                             // the recovery: Earth still holds the door up
      yield* climbStairs(c, true);
      yield* go(c, 14);
      yield* fireLeans(c);
      yield* until(c, () => c.has('earthEast') && c.has('airLeans'), 0, 4000, 'Earth through');
      yield* fireLeavesAndCrosses(c);
    },
    air: function* (c) { yield* airToLedge(c); yield* airLeans(c); yield* airLast(c); },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const dir = new Director(level, ['fire', 'earth', 'air']);
  let err = null;
  const trace = process.env.TRACE && name.includes(process.env.TRACE);
  const onTick = trace ? () => {
    const st = dir.state;
    if (st.tick % (+process.env.EVERY || 20) === 0) console.log(st.tick, st.players.map((p) => `${p.element[0]}(${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}${p.grounded ? 'g' : ''})`).join(' '));
  } : undefined;
  try { dir.run(scripts, { maxTicks: 16000, onTick }); } catch (e) { err = e.message; }
  if (!err && dir.state.phase !== 'won') err = `not won (phase ${dir.state.phase})`;
  if (!err && dir.state.players.some((p) => p.dead)) err = 'won, but somebody died';
  if (!err && dir.state.deaths) err = `won, but with ${dir.state.deaths} death(s)`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${dir.state.tick} (${(dir.state.tick / 60).toFixed(1)} s), nobody died`}`);
}
process.exit(failed ? 1 : 0);
