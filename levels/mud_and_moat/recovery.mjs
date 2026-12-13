// Recovery proofs for Mud and Moat: `node levels/mud_and_moat/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. Exits non-zero if any case fails.
//
// 1. Air lets go of the turbine while Water is being thrown. The mud wind runs out under Water
//    halfway up the shaft; she falls back onto Earth's head (he is still standing under the shaft),
//    Air turns the turbine again, and the wind takes her up.
// 2. Earth pushes the stone onto the gate plate before Air is up. The moat wind dies, its hatch
//    shuts and the exit trapdoor opens (Fire falls into his door). The drop is left of the pocket,
//    so Water still gets back down; Earth stands on the empty wind plate himself while Water brings
//    Air up, then walks home.
// 3. Earth goes down the drop instead of to the stone after his ride. Water fetches him again:
//    one more trip down and up before she fetches Air.
// 4. Water rides the moat wind with nobody aboard (Earth was not on yet). She drops back down and
//    takes him.
import fs from 'node:fs';
import { Director, go, until, wait, waitFlag, climbOnto, TILE, IN_DOWN, IN_LEFT, IN_RIGHT } from '../../kit.mjs';
import {
  solutions, onLoft, lit, travel, settle, rideUp, intoTrench,
  airTurbine, airRide, airHome, fireThrown, fireTorch, fireHome,
  earthThrow, earthThrows, earthBoards, earthStone, earthHome,
  waterThrown, waterDown, waterRide, waterHome,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
const LOFT = 7 * TILE, BANK = 19 * TILE;

const cases = {
  'Air lets go of the turbine while Water is being thrown': {
    air: function* (c) {
      yield* go(c, 14.4);
      yield* waitFlag(c, 'waterOn');
      yield* go(c, 17);                                        // the mistake: off the turbine at once
      yield* until(c, () => c.ent('mud_wind').s.on === 0, 0, 400, 'the mud wind to run out');
      c.flag('r1_windOut');
      yield* wait(c, 30);
      yield* airTurbine(c);                                    // back on, until Water and Fire are up
      yield* airRide(c);
      yield* airHome(c);
    },
    water: function* (c) {
      yield* climbOnto(c, 'earth', -1);
      c.flag('waterOn');
      yield* until(c, () => c.has('r1_windOut'), 0, 600, 'the wind to die under her');
      yield* until(c, () => c.bottom < 6 * TILE, 0, 1500, 'the wind again');   // she falls onto the ledge, then goes up
      yield* until(c, () => c.bottom === LOFT && c.me.grounded === 1, IN_LEFT, 300, 'onto the loft');
      yield* go(c, 34);
      c.flag('ladder');
      yield* until(c, () => lit(c), 0, 3000, 'the torch');
      yield* waterDown(c, 'waterReady', true);
      yield* waterRide(c, 'earthOn', 'earthUp');
      yield* waterDown(c, 'waterBack');
      yield* waterRide(c, 'airOn', 'airUp');
      yield* waterHome(c);
    },
    earth: function* (c) {
      yield* waitFlag(c, 'waterOn');
      yield* until(c, () => c.tx >= 38.2, IN_RIGHT, 900, 'the foot of the mud wind');
      yield* until(c, () => onLoft(c, 'water'), 0, 1500, 'Water up the shaft, at last');
      yield* go(c, 25);
      c.flag('earthBack');
      yield* earthThrow(c, 'fireOn', 'fire');
      yield* earthBoards(c);
      yield* earthStone(c);
      yield* earthHome(c);
    },
    fire: N.fire,
  },

  'Earth pushes the stone onto the gate plate before Air is up': {
    earth: function* (c) {
      yield* earthThrows(c);
      yield* earthBoards(c);
      yield* intoTrench(c);
      yield* until(c, () => c.ent('stone').s.x >= 31 * TILE, IN_RIGHT, 600, 'the stone, too soon');   // the mistake
      yield* until(c, () => c.ent('moat_wind').s.on === 0, 0, 60, 'the moat wind to die');
      yield* go(c, 28);                                        // on the empty wind plate himself
      yield* until(c, () => c.ent('moat_wind').s.on === 1, 0, 120, 'the moat wind again');
      yield* waitFlag(c, 'airUp');
      yield* earthHome(c);
    },
    fire: N.fire, water: N.water, air: N.air,
  },

  'Earth goes down the drop instead of to the stone': {
    earth: function* (c) {
      yield* earthThrows(c);
      yield* earthBoards(c);
      yield* go(c, 12.5);
      yield* until(c, () => c.bottom > LOFT + 8, IN_DOWN, 60, 'through the drop');   // the mistake
      yield* until(c, () => c.me.grounded === 1 && c.bottom === BANK, 0, 300, 'the bank');
      yield* go(c, 14.2);
      yield* waitFlag(c, 'r3_waterReady');
      yield* climbOnto(c, 'water', 1);
      c.flag('r3_earthOn');
      yield* until(c, () => c.player('water').grounded === 1 && c.player('water').y + 30 === LOFT, 0, 3000, 'the moat wind');
      yield* until(c, () => c.tx >= 6, IN_RIGHT, 200, 'off Water');
      c.flag('r3_earthUp');
      yield* earthStone(c);
      yield* earthHome(c);
    },
    water: function* (c) {
      yield* waterThrown(c);
      yield* waterDown(c, 'waterReady', true);
      yield* waterRide(c, 'earthOn', 'earthUp');
      yield* until(c, () => c.player('earth').bottom === undefined ? c.player('earth').y + 30 === BANK : c.player('earth').y + 30 === BANK, 0, 600, 'Earth back on the bank');
      yield* go(c, 12.5);
      yield* until(c, () => c.bottom > LOFT + 8, IN_DOWN, 60, 'through the drop');
      yield* until(c, () => c.me.grounded === 1 && c.bottom === BANK, 0, 300, 'the bank');
      yield* go(c, 12.5);
      c.flag('r3_waterReady');
      yield* waterRide(c, 'r3_earthOn', 'r3_earthUp');
      yield* waterDown(c, 'waterBack');
      yield* waterRide(c, 'airOn', 'airUp');
      yield* waterHome(c);
    },
    fire: N.fire, air: N.air,
  },

  'Water rides the moat wind with nobody aboard': {
    water: function* (c) {
      yield* waterThrown(c);
      yield* waterDown(c, 'r4_down', true);
      yield* until(c, () => c.tx <= 2, IN_LEFT, 900, 'the moat wind, alone');   // the mistake
      yield* until(c, () => c.bottom < 6 * TILE, 0, 3000, 'the moat wind');
      yield* until(c, () => c.bottom === LOFT && c.me.grounded === 1 && c.tx >= 4, IN_RIGHT, 300, 'onto the loft');
      yield* waterDown(c, 'waterReady', false, false);
      yield* waterRide(c, 'earthOn', 'earthUp');
      yield* waterDown(c, 'waterBack');
      yield* waterRide(c, 'airOn', 'airUp');
      yield* waterHome(c);
    },
    earth: N.earth, fire: N.fire, air: N.air,
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  const trace = process.env.TRACE && name.startsWith(process.env.TRACE) ? (t) => {
    if (t % 20) return;
    console.log(t, d.state.players.map((p) => `${p.element[0]} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join(' '), [...d.flags].join(','));
  } : undefined;
  try { d.run(scripts, { maxTicks: 12000, onTick: trace }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
