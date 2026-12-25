// Recovery proofs for Foothold: `node levels/foothold/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. Nothing in the level can be lost: the flames and the torch only ever open things, the crate
// can only move one way (down off its step under the near hole), and every hole lets its owner back
// down into their own liquid. Exits non-zero if any case fails.
//
// 1. Fire goes up first, on Water's head at the water hole, before the flames are out. The torch is
//    behind them; he drops back down his own hole and lands as her ladder, and the level goes on.
// 2. Fire pushes the crate off its step before the torch is lit. It sits under the near hole, whose
//    hatch is shut, until later; he climbs back out of the trough and carries on.
// 3. After the torch Fire comes down the near hole into the trough instead of his own; he walks
//    back to his pocket to lift Water.
// 4. Water lingers upstairs after the flames, then drops down her hole late.
import fs from 'node:fs';
import { Director, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait } from '../../kit.mjs';
import {
  BANK, POCKET, UP, HW, HL, HA, bound, climbHole, climbOut, dropDown, intoPocket, stepOnto, hopOntoCrate,
  stepOntoCrate, fireDownFirst, fireTorch, fireLast, waterFirstTrip, waterLast,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const inPocket = (c, who, x) => { const p = c.player(who); return p.grounded === 1 && p.y + 30 === POCKET && Math.abs(p.x + 11 - (x * TILE + 16)) < 12; };

/** Fire, from the stall, back over the crate and out of the trough onto the bank. */
function* fireOutOfTrough(c) {
  yield* stepOntoCrate(c, HA);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === BANK && c.cx < 7 * TILE - 4, IN_LEFT | 16, 90, 'onto the bank');
}
/** Fire, in the trough: round the crate and push it off its step. */
function* fireCrateDown(c) {
  yield* hopOntoCrate(c, 1);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === BANK && c.cx > 9 * TILE + 6, IN_RIGHT, 120, 'over the crate into the stall');
  yield* until(c, () => c.ent('crate').s.y + 28 > BANK + 16, IN_LEFT, 600, 'pushing the crate off its step');
  yield* wait(c, 30);
}
function* intoTrough(c) {
  yield* go(c, 6, { noHop: true });
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 120, 'stepping off the bank');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === POCKET, 0, 120, 'landing in the trough');
}
/** Fire's last climb when the crate already sits under the near hole. */
function* fireLastCrateDown(c) {
  yield* until(c, () => { const w = c.player('water'); return w.grounded === 1 && w.y + 30 <= UP + 32; }, 0, 3000, 'Water to climb his head');
  yield* climbOut(c, 1);
  yield* go(c, 6, { noHop: true });
  yield* stepOntoCrate(c, HA);
  yield* jump(c, 1, { hold: 14, steerUntil: 9.5 });         // into the stall for his gem
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'landing in the stall');
  yield* jump(c, 0, { hold: 14 });
  yield* stepOntoCrate(c, HA);
  yield* climbHole(c, HA);
  yield* bound(c, 15);
  yield* intoPocket(c, 16, 16 * TILE);
  yield* until(c, () => c.player('water').y + 30 <= 12 * TILE + 2, 0, 1200, 'Water into her loft');
  yield* climbOut(c, 1);
  yield* bound(c, 18);
}

const cases = {
  'Fire goes up first, before the flames are out': {
    fire: function* (c) {
      yield* fireDownFirst(c);
      yield* climbOut(c, -1);
      yield* go(c, 2, { noHop: true });
      yield* until(c, () => inPocket(c, 'water', HW), 0, 600, 'Water in her pocket');
      yield* stepOnto(c, 'water', HW);
      yield* climbHole(c, HW);
      yield* bound(c, 10);                                  // the flames: no way to the torch
      yield* wait(c, 60);
      yield* bound(c, HL);
      yield* dropDown(c);                                   // back down his own hole: her ladder
      yield* until(c, () => c.player('water').y + 30 <= UP + 32, 0, 1500, 'Water to climb him');
      yield* fireTorch(c);
      yield* fireLast(c);
    },
    water: function* (c) {
      yield* until(c, () => c.me.grounded === 1, 0, 60, 'standing');
      yield* intoPocket(c, HW, POCKET);
      yield* until(c, () => c.player('fire').y + 30 <= UP + 32, 0, 1200, 'Fire to go up');
      yield* until(c, () => inPocket(c, 'fire', HL), 0, 1500, 'Fire to come back down');
      yield* climbOut(c, 1);
      yield* waterFirstTrip(c);
      yield* waterLast(c);
    },
  },

  'Fire pushes the crate off its step before the torch': {
    fire: function* (c) {
      yield* fireDownFirst(c);
      yield* until(c, () => c.player('water').y + 30 <= UP + 32, 0, 1200, 'Water to go up');
      yield* climbOut(c, 1);
      yield* intoTrough(c);
      yield* fireCrateDown(c);                              // too early: the near hole is still shut
      yield* fireOutOfTrough(c);
      yield* go(c, 5, { noHop: true });
      yield* intoPocket(c, HL, POCKET);
      yield* fireTorch(c);
      yield* fireLastCrateDown(c);
    },
    water: function* (c) { yield* waterFirstTrip(c); yield* waterLast(c); },
  },

  'After the torch Fire comes down the near hole instead of his own': {
    fire: function* (c) {
      yield* fireDownFirst(c);
      yield* until(c, () => { const w = c.player('water'); return w.grounded === 1 && w.y + 30 === POCKET && w.x < 2 * TILE; }, 0, 3000, 'Water in her pocket');
      yield* climbOut(c, -1);
      yield* go(c, 2, { noHop: true });
      yield* stepOnto(c, 'water', HW);
      yield* climbHole(c, HW);
      yield* bound(c, 14);
      yield* until(c, () => c.ent('torch').s.on === 1, IN_RIGHT, 300, 'the torch');
      yield* bound(c, HA);
      yield* dropDown(c);                                   // into the trough, beside the crate's step
      yield* until(c, () => c.me.grounded === 1 && c.bottom === BANK, IN_LEFT | 16, 90, 'out onto the bank');
      yield* go(c, 5, { noHop: true });
      yield* intoPocket(c, HL, POCKET);
      yield* fireLast(c);
    },
    water: function* (c) { yield* waterFirstTrip(c); yield* waterLast(c); },
  },

  'Water lingers upstairs after the flames': {
    fire: function* (c) { yield* fireDownFirst(c); yield* fireTorch(c); yield* fireLast(c); },
    water: function* (c) {
      yield* until(c, () => inPocket(c, 'fire', HL), 0, 900, 'Fire in his pocket');
      yield* stepOnto(c, 'fire', HL);
      yield* climbHole(c, HL);
      yield* bound(c, 10);
      yield* until(c, () => c.ent('flames').s.gone === 1, IN_RIGHT, 900, 'the flames to go out');
      yield* bound(c, 3);
      yield* wait(c, 400);                                  // Fire waits below with nobody to climb
      yield* bound(c, HW);
      yield* dropDown(c);
      yield* waterLast(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water']);
  let err = null;
  try { d.run(scripts, { maxTicks: 9000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
