// Recovery proofs for Slingshot: `node levels/slingshot/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. There is no liquid and nothing to fall into but the two shafts, which both lead back to the
// hall, so a mistake can only cost time; these show it never costs the level. Exits non-zero if
// any case fails.
//
// 1. "Air flies, so Air goes up first": Water and Fire throw her (it works: 10.9 tiles), and then
//    nobody below can throw Earth high enough (a stack without Air reaches 9.6). Air walks back into
//    the throw shaft while Earth still holds the hall key, drops onto Water's head at the foot of the
//    wall, and the stack Water < Air < Earth goes again, with Fire taking the hall key over.
// 2. "Fire goes second": after Earth, Water and Air throw Fire. He is up with nothing to do, and the
//    two left below cannot throw Air (a pair reaches 7.3). Fire walks off the gallery into the hole
//    of the dead gale, falls to its foot, crawls back into the hall, and the second throw is done as
//    Water < Fire < Air.
// 3. A mistimed throw: Air jumps far too late in the first throw, and Earth falls back short of the
//    lip. Everyone lands in the hall; the stack is built again and thrown again.
import fs from 'node:fs';
import { Director, IN_LEFT, TILE, go, until } from '../../kit.mjs';
import { climbOnto } from '../_lib.mjs';
import {
  S1, S2, P, mid, onHead, settledOn, hatchOpen, onGalleryOf, doubleThrow, toWall,
  fireToKey, fireAfterKey, fireUpTheGale, waterToWall, waterAfterThrow1, waterUpTheGale,
  airOntoWater, airAfterThrow1, airSecondThrow, earthOntoAir, earthAfterThrow1,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const onKey = (c, e) => Math.abs(mid(c, e) - 8.5 * TILE) < 6 && P(c, e).grounded === 1;

/** Walk left off the gallery into a hole (the throw shaft, or the gale's) and fall to the bottom. */
function* dropDown(c, edge) {
  yield* until(c, () => c.tx <= edge, IN_LEFT, 900, `to the hole at ${edge}`);
  yield* until(c, () => c.me.grounded === 1 && c.bottom > 10 * TILE, 0, 300, 'falling back down');
}

const cases = {
  'Air goes up first, and nobody can throw Earth after her': {
    earth: function* (c) {
      yield* go(c, 8);                                   // Earth holds the hall key
      yield* until(c, () => c.has('m_airBack'), 0, 4000, 'Air back down');
      yield* until(c, () => P(c, 'fire').grounded === 1 && Math.abs(mid(c, 'fire') - 10 * TILE) < 6, 0, 900, 'Fire beside the key');
      yield* go(c, 6.5);                                 // hand the key to Fire
      yield* until(c, () => onKey(c, 'fire') && hatchOpen(c), 0, 600, 'Fire on the key');
      yield* earthOntoAir(c);
      yield* doubleThrow(c, S1, 16, 36, 22);
      yield* earthAfterThrow1(c);
    },
    fire: function* (c) {
      yield* go(c, 16);
      yield* until(c, () => settledOn(c, 'water', 16.8), 0, 900, 'Water at the wall');
      yield* climbOnto(c, 'water');
      yield* doubleThrow(c, ['water', 'fire', 'air'], 16, 32);
      yield* go(c, 9.5);                                 // off the stack; wait beside the key
      yield* until(c, () => P(c, 'earth').x + 13 < 7.6 * TILE, 0, 4000, 'Earth off the key');
      yield* go(c, 8);
      yield* fireAfterKey(c);
    },
    water: function* (c) {
      yield* waterToWall(c);
      yield* doubleThrow(c, ['water', 'fire', 'air'], 16, 32);
      yield* doubleThrow(c, S1, 16, 36);
      yield* waterAfterThrow1(c);
    },
    air: function* (c) {
      yield* until(c, () => onHead(c, 'fire', 'water'), 0, 900, 'Fire on Water');
      yield* go(c, 16);
      yield* climbOnto(c, 'fire');
      yield* doubleThrow(c, ['water', 'fire', 'air'], 16, 32, 21);   // up, to the turbine
      // Nobody below can throw Earth now. Back down the throw shaft (Earth still holds the hatch),
      // once Fire is off Water's head, onto Water at the foot of the wall.
      yield* until(c, () => !onHead(c, 'fire', 'water') && P(c, 'fire').grounded === 1 && mid(c, 'fire') < 12 * TILE, 0, 900, 'Fire off the stack');
      yield* until(c, () => c.tx <= 17.3, IN_LEFT, 600, 'to the throw shaft');
      yield* until(c, () => c.me.grounded === 1 && c.bottom > 10 * TILE, 0, 300, 'falling back down');
      if (!onHead(c, 'air', 'water')) { yield* go(c, 16); yield* climbOnto(c, 'water'); }
      c.flag('m_airBack');
      yield* doubleThrow(c, S1, 16, 36);
      yield* airAfterThrow1(c);
    },
  },

  'Fire is thrown second, and Air is left below': {
    fire: function* (c) {
      yield* fireToKey(c);
      yield* until(c, () => onGalleryOf(c, 'earth') && c.ent('galleryKey').s.on === 1 && onHead(c, 'air', 'water'), 0, 4000, 'Earth on the gallery key');
      yield* go(c, 16);
      yield* climbOnto(c, 'air');
      yield* doubleThrow(c, ['water', 'air', 'fire'], 16, 36, 19);
      // Up, and no use: once Air is off Water's head, walk back into the throw shaft (Earth still
      // holds the hatch) and drop onto Water at the foot of the wall.
      yield* until(c, () => c.has('m_airOff'), 0, 900, 'Air off the stack');
      yield* dropDown(c, 17.3);
      c.flag('m_fireBack');
      if (!onHead(c, 'fire', 'water')) { yield* go(c, 16); yield* climbOnto(c, 'water'); }
      yield* doubleThrow(c, S2, 16, 32);
      yield* fireUpTheGale(c);
    },
    water: function* (c) {
      yield* waterToWall(c);
      yield* doubleThrow(c, S1, 16, 36);
      yield* doubleThrow(c, ['water', 'air', 'fire'], 16, 36);
      yield* doubleThrow(c, S2, 16, 32);
      yield* waterUpTheGale(c);
    },
    air: function* (c) {
      yield* airOntoWater(c);
      yield* doubleThrow(c, S1, 16, 36);
      yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
      if (!onHead(c, 'air', 'water')) { yield* go(c, 16); yield* climbOnto(c, 'water'); }
      yield* doubleThrow(c, ['water', 'air', 'fire'], 16, 36);
      yield* go(c, 12);
      c.flag('m_airOff');
      yield* until(c, () => c.has('m_fireBack'), 0, 3000, 'Fire back down');
      yield* airSecondThrow(c);
    },
    earth: function* (c) {
      yield* earthOntoAir(c);
      yield* doubleThrow(c, S1, 16, 36, 22);
      yield* earthAfterThrow1(c);
    },
  },

  'The first throw is mistimed, and Earth falls back': {
    fire: function* (c) {
      yield* fireToKey(c);
      yield* fireAfterKey(c);
    },
    water: function* (c) {
      yield* waterToWall(c);
      yield* doubleThrow(c, S1, 40, 56);                 // the failed throw
      if (P(c, 'water').x + 22 < 17.9 * TILE) yield* toWall(c);
      yield* doubleThrow(c, S1, 16, 36);
      yield* waterAfterThrow1(c);
    },
    air: function* (c) {
      yield* airOntoWater(c);
      yield* doubleThrow(c, S1, 40, 56);                 // Air jumps far too late
      // Everyone off the heap, and the stack is built again from Water up.
      yield* until(c, () => c.me.grounded === 1 && P(c, 'earth').grounded === 1, 0, 300, 'everyone down');
      yield* until(c, () => c.has('m_earthOff'), 0, 600, 'Earth off');
      if (!onHead(c, 'air', 'water')) { yield* go(c, 16); yield* climbOnto(c, 'water'); }
      yield* doubleThrow(c, S1, 16, 36);
      yield* airAfterThrow1(c);
    },
    earth: function* (c) {
      yield* earthOntoAir(c);
      const up = yield* doubleThrow(c, S1, 40, 56, 22, false);
      if (up) throw new Error('the mistimed throw should have failed');
      yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
      yield* go(c, 12);                                  // off whoever he landed on
      c.flag('m_earthOff');
      yield* earthOntoAir(c);
      yield* doubleThrow(c, S1, 16, 36, 22);
      yield* earthAfterThrow1(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.players.some((p) => p.dead)) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => p.element[0] + (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
