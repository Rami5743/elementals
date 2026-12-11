// Recovery proofs for Far Bank: `node levels/far_bank/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place (nobody can die: the level has
// no liquid, and every pit has a crawl back out on its near side), and must still win.
// Exits non-zero if any case fails.
//
// 1. "Earth is heavy, Earth goes first": Earth holds pit 1 and Water crosses. Then nobody can hold
//    the heavy pit 2. Earth crawls out; Water drops back into pit 1 from the far side and crawls
//    out too; they start again with Fire as the first pier.
// 2. Earth stands on his plate in pit 2 without throwing the lever first: Fire is left on the start
//    bank. Earth steps off, throws the lever, steps back on.
// 3. Air drops into the last pit with no ladder and jumps at its far wall. She crawls back out
//    onto the last bank and waits for Water.
// 4. Fire steps off his plate while Water is still walking over lid 1: she falls into pit 1. She
//    crawls out onto the start bank, Fire sits down again, and she crosses.
import fs from 'node:fs';
import { Director, go, until, wait, waitFlag, TILE, IN_LEFT, IN_RIGHT, IN_JUMP, IN_INTERACT } from '../../kit.mjs';
import { climbAboard, hop } from '../_lib.mjs';
import { solutions, climbOut } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
const FLOOR = 16 * TILE, STREET = 12 * TILE;
const past = (c, who, x) => c.player(who).x / TILE > x && c.player(who).grounded === 1;
const inPit = (c) => c.me.grounded === 1 && c.bottom === FLOOR;

/** Water from the moment lid 3 is up: over it, her gem, the ladder, out, home (as in the solution). */
function* waterFromLid3(c) {
  yield* waitFlag(c, 'lid3');
  yield* go(c, 28);
  yield* hop(c);
  yield* go(c, 33);
  yield* until(c, () => inPit(c), 0, 200, 'the floor of pit 4');
  c.flag('ladder');
  yield* waitFlag(c, 'airOut');
  yield* climbOut(c, 4);
  c.flag('waterOut');
  yield* waitFlag(c, 'bridged');
  yield* go(c, 37);
}

const traps = {
  'Earth holds pit 1, so nobody can hold pit 2': {
    earth: function* (c) {
      yield* go(c, 9);                                             // the wrong pier
      yield* until(c, () => c.ent('lid1').s.open === 0, 0, 200, 'lid 1 to shut');
      yield* until(c, () => past(c, 'water', 10), 0, 1000, 'water over lid 1');
      yield* wait(c, 90);                                          // ...and pit 2's plate is heavy
      yield* climbOut(c, 1);
      yield* go(c, 1.6);
      c.flag('m_earthBack');
      yield* N.earth(c);
    },
    water: function* (c) {
      yield* until(c, () => c.ent('lid1').s.open === 0, 0, 600, 'lid 1 to shut');
      yield* go(c, 11);
      yield* until(c, () => c.ent('lid1').s.open > 100, 0, 1000, 'Earth to give up lid 1');
      yield* go(c, 8);                                             // back down into pit 1 from the far side
      yield* until(c, () => inPit(c), 0, 200, 'the floor of pit 1');
      yield* climbOut(c, 1);
      yield* go(c, 1);
      c.flag('m_waterBack');
      yield* N.water(c);
    },
    fire: function* (c) {
      yield* waitFlag(c, 'm_earthBack');
      yield* waitFlag(c, 'm_waterBack');
      yield* N.fire(c);
    },
    air: N.air,
  },
  'Earth sits on his plate before fetching Fire': {
    earth: function* (c) {
      yield* waitFlag(c, 'lid1');
      yield* go(c, 14);
      c.flag('earthIn');
      yield* waitFlag(c, 'fireOut1');
      yield* go(c, 16);                                            // the mistake: no lever
      yield* until(c, () => c.ent('lid2').s.open === 0, 0, 200, 'lid 2 to shut');
      yield* wait(c, 150);                                         // Fire can't get over lid 1
      if (c.ent('lid1').s.open === 0) throw new Error('the mistake did not happen: lid 1 is shut');
      yield* go(c, 14);
      yield* until(c, () => c.ent('lever1').s.on === 1, IN_INTERACT, 30, 'the lever in pit 2');
      yield* go(c, 16);
      yield* until(c, () => c.ent('lid2').s.open === 0, 0, 200, 'lid 2 to shut');
      c.flag('lid2');
      yield* until(c, () => past(c, 'fire', 18) && past(c, 'water', 18) && past(c, 'air', 18), 0, 4000, 'everyone over lid 2');
      yield* climbOut(c, 2);
      yield* hop(c);
      c.flag('earthOut');
      yield* waitFlag(c, 'bridged');
      yield* go(c, 35);
    },
    fire: N.fire, water: N.water, air: N.air,
  },
  'Air jumps into the last pit with no ladder': {
    air: function* (c) {
      yield* waitFlag(c, 'lid3');
      yield* go(c, 31);                                            // into pit 4 alone
      yield* until(c, () => inPit(c), 0, 300, 'the floor of pit 4');
      for (let t = 0; t < 60; t++) yield IN_RIGHT | (t < 30 ? IN_JUMP : 0);
      if (c.tx > 34) throw new Error('the mistake did not happen: Air got out alone');
      yield* climbOut(c, 4);                                       // back out onto the last bank
      yield* go(c, 26);
      c.flag('m_airBack');
      yield* waitFlag(c, 'ladder');
      yield* go(c, 31);
      yield* until(c, () => inPit(c), 0, 300, 'the floor of pit 4');
      yield* climbAboard(c, 'water');
      yield* until(c, () => c.me.grounded === 1 && c.bottom === STREET && c.tx > 34, IN_RIGHT | IN_JUMP, 200, 'out onto the far bank');
      c.flag('airOut');
      yield* go(c, 34);
      yield* until(c, () => c.has('fireOut3') && c.has('earthOut') && c.has('waterOut'), 0, 3000, 'everyone out of the pits');
      yield* until(c, () => c.ent('lever2').s.on === 1, IN_INTERACT, 30, 'the far lever');
      c.flag('bridged');
      yield* go(c, 35);
      yield* hop(c);
      yield* go(c, 38);
    },
    water: function* (c) {
      yield* waitFlag(c, 'lid1');
      yield* waitFlag(c, 'earthIn');
      yield* go(c, 12);
      yield* waitFlag(c, 'm_airBack');
      yield* waterFromLid3(c);
    },
    fire: N.fire, earth: N.earth,
  },
  'Fire steps off while Water is on lid 1': {
    fire: function* (c) {
      yield* go(c, 9);
      yield* until(c, () => c.ent('lid1').s.open === 0, 0, 200, 'lid 1 to shut');
      c.flag('lid1');
      yield* until(c, () => c.player('water').x / TILE > 7.9, 0, 2000, 'water on the lid');
      yield* go(c, 7.5);                                           // the mistake: off the plate
      yield* until(c, () => c.player('water').y + 30 > STREET + 16, 0, 300, 'water to fall in');
      yield* until(c, () => c.has('m_waterOut'), 0, 1000, 'water to crawl out');
      yield* go(c, 9);                                             // sits down again
      yield* until(c, () => past(c, 'water', 10) && past(c, 'earth', 10), 0, 3000, 'water and earth over lid 1');
      yield* climbOut(c, 1);
      c.flag('fireOut1');
      yield* waitFlag(c, 'lid2');
      yield* go(c, 25);
      yield* until(c, () => c.ent('lid3').s.open === 0, 0, 300, 'lid 3 to shut');
      c.flag('lid3');
      yield* until(c, () => past(c, 'water', 26) && past(c, 'air', 26), 0, 3000, 'water and air over lid 3');
      yield* climbOut(c, 3);
      c.flag('fireOut3');
      yield* go(c, 20);
      yield* hop(c);
      yield* waitFlag(c, 'bridged');
      yield* go(c, 36);
    },
    water: function* (c) {
      yield* waitFlag(c, 'lid1');
      yield* waitFlag(c, 'earthIn');
      yield* go(c, 9);                                             // out onto lid 1...
      // she drops into the pit (often onto Fire's head); walking left takes her down off him
      yield* until(c, () => inPit(c) || (c.me.grounded === 1 && c.bottom === STREET && c.tx < 5.5), IN_LEFT, 300, 'down off the lid');
      if (inPit(c)) yield* climbOut(c, 1);
      yield* go(c, 1);
      c.flag('m_waterOut');
      yield* until(c, () => c.ent('lid1').s.open === 0, 0, 600, 'lid 1 to shut again');
      yield* go(c, 12);
      yield* waterFromLid3(c);
    },
    earth: N.earth, air: N.air,
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.players.some((p) => p.dead)) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
