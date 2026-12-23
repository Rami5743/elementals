// Recovery proofs for Catchment: `node levels/catchment/recovery.mjs` from the repo root.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody dead.
// Exits non-zero if any case fails.
//
// 1. Air ferries Earth up first. The door in the crawl is still shut, so he can do nothing; he drops
//    back down the shaft, Air takes Fire up to light the lamp, and then Earth again.
// 2. Fire drops back down the shaft before lighting the lamp. Air simply takes him up again.
// 3. Air goes and stands under the hatch before the stone is on it. The hatch needs her underneath
//    AND the stone on top, so it stays shut, Water walks over it safely, and the stone drops on Air
//    the moment Water sets it down.
// 5. Water rides Air up into the yard to put the flames out from above. The stone has dropped down
//    a one-tile shaft onto them, so from the crawl she can only stand on the stone: the flames are
//    out of her reach. She drops back down and goes round to her door.
// 4. Air walks out of the pocket after the stone is on the hatch and comes back: the hatch shuts
//    behind her and opens again when she returns.
import fs from 'node:fs';
import { Director, TILE, IN_LEFT, IN_RIGHT, go, jump, until, wait, waitFlag } from '../../kit.mjs';
import { climbAboard } from '../_lib.mjs';
import {
  solutions, ferryUp, dropDown, breezeUp, home, gateOpen, airCarries, airFerries,
  fireMelts, earthUp, earthPushes, waterToHerDoor, waterCatches, waterSetsItOnTheHatch, waterDown,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
const T = TILE;

/** Fire's script after the lamp, unchanged. */
function* fireAfter(c) {
  yield* waitFlag(c, 'earth_up');
  yield* dropDown(c);
  yield* go(c, 8);
  yield* until(c, () => gateOpen(c), 0, 9000, 'the gate');
  yield* home(c, 1);
  c.flag('fire_home');
}
/** Earth's script after he is up, unchanged. */
function* earthAfter(c) {
  yield* earthPushes(c);
  yield* go(c, 11);
  yield* until(c, () => gateOpen(c), 0, 9000, 'the gate');
  yield* waitFlag(c, 'fire_home');
  yield* home(c, 2);
  c.flag('earth_home');
}
/** Air's script from the breeze on, unchanged. */
function* airAfter(c) {
  yield* breezeUp(c);
  yield* waitFlag(c, 'stone_on_hatch');
  yield* airCarries(c);
  yield* waitFlag(c, 'earth_home');
  yield* home(c, 3);
}

const traps = {
  'Air ferries Earth up before the lamp is lit': {
    water: N.water,
    air: function* (c) {
      yield* airFerries(c, 'earth');           // the mistake: Earth first
      yield* airFerries(c, 'fire');
      yield* go(c, 7);
      c.flag('air_ready_earth2');
      yield* waitFlag(c, 'earth_aboard2');
      yield* ferryUp(c);
      c.flag('earth_up2');
      yield* waitFlag(c, 'earth_off2');
      yield* dropDown(c);
      c.flag('earth_up');                      // lets Fire go home
      yield* airAfter(c);
    },
    earth: function* (c) {
      yield* go(c, 11);
      yield* earthUp(c);
      yield* go(c, 11);
      yield* wait(c, 60, IN_RIGHT);            // pushes at the shut door: nothing moves
      if (c.ent('stone').s.x !== 13 * T + 1) throw new Error('the stone moved through the shut door');
      yield* go(c, 11);
      yield* dropDown(c, 12);                  // back down the shaft
      yield* go(c, 12);
      yield* waitFlag(c, 'fire_off');
      yield* waitFlag(c, 'air_ready_earth2');
      yield* go(c, 8);
      yield* climbAboard(c, 'air');
      c.flag('earth_aboard2');
      yield* waitFlag(c, 'earth_up2');
      yield* go(c, 9, { noHop: true });
      yield* hopTheShaft(c);
      c.flag('earth_off2');
      yield* earthAfter(c);
    },
    fire: function* (c) {
      yield* go(c, 15);                        // out of the way while Earth goes first
      yield* waitFlag(c, 'earth_off');
      yield* fireMelts(c);
      yield* fireAfter(c);
    },
  },
  'Fire drops back down before lighting the lamp': {
    water: N.water,
    earth: N.earth,
    air: function* (c) {
      yield* airFerries(c, 'fire');
      yield* airFerries(c, 'fire2');
      yield* airFerries(c, 'earth');
      yield* airAfter(c);
    },
    fire: function* (c) {
      yield* waitFlag(c, 'air_ready_fire');
      yield* go(c, 8);
      yield* climbAboard(c, 'air');
      c.flag('fire_aboard');
      yield* waitFlag(c, 'fire_up');
      yield* dropDown(c);                      // the mistake: straight back down
      yield* go(c, 8);
      c.flag('fire_off');                      // Air follows him down
      yield* waitFlag(c, 'air_ready_fire2');
      yield* go(c, 8);
      yield* climbAboard(c, 'air');
      c.flag('fire2_aboard');
      yield* waitFlag(c, 'fire2_up');
      yield* go(c, 9);
      yield* jump(c, 0);                       // lights the lamp
      yield* go(c, 9, { tol: 2 });
      yield* hopTheShaft(c);
      yield* go(c, 11);
      c.flag('fire2_off');
      yield* fireAfter(c);
    },
  },
  'Air stands under the hatch before the stone is on it': {
    fire: N.fire,
    earth: N.earth,
    water: function* (c) {
      yield* waterToHerDoor(c);
      yield* waterCatches(c);
      yield* go(c, 28);
      yield* waitFlag(c, 'air_in_pocket');     // Air is already under the hatch
      yield* waterSetsItOnTheHatch(c);
      yield* waterDown(c);
      yield* waitFlag(c, 'earth_home');
      yield* home(c, 4);
    },
    air: function* (c) {
      yield* airFerries(c, 'fire');
      yield* airFerries(c, 'earth');
      yield* breezeUp(c);
      yield* go(c, 30);                        // the mistake: into the pocket early
      yield* wait(c, 30);
      if (c.ent('hatch').s.open !== 0) throw new Error('the hatch opened under Air alone');
      c.flag('air_in_pocket');
      yield* until(c, () => c.ent('stone').s.y >= 11 * T, 0, 4000, 'the stone to drop onto her');
      if (c.player('water').dead) throw new Error('water fell through the hatch');
      yield* go(c, 15.5);
      yield* until(c, () => c.ent('key').s.on === 1, IN_LEFT, 300, 'the stone onto the key plate');
      yield* go(c, 11);
      yield* dropDown(c);
      yield* go(c, 9);
      yield* waitFlag(c, 'earth_home');
      yield* home(c, 3);
    },
  },
  'Air steps out of the pocket and comes back': {
    fire: N.fire,
    earth: N.earth,
    water: N.water,
    air: function* (c) {
      yield* airFerries(c, 'fire');
      yield* airFerries(c, 'earth');
      yield* breezeUp(c);
      yield* waitFlag(c, 'stone_on_hatch');
      yield* go(c, 29.2);                      // stops just short of the pocket
      yield* go(c, 26);                        // the mistake: wanders off again
      if (c.ent('stone').s.y > 9 * T) throw new Error('the stone fell with nobody under it');
      yield* go(c, 30);
      yield* until(c, () => c.ent('stone').s.y >= 11 * T, 0, 600, 'the stone to drop onto her');
      yield* go(c, 15.5);
      yield* until(c, () => c.ent('key').s.on === 1, IN_LEFT, 300, 'the stone onto the key plate');
      yield* go(c, 11);
      yield* dropDown(c);
      yield* go(c, 9);
      yield* waitFlag(c, 'earth_home');
      yield* home(c, 3);
    },
  },
  'Water rides up to the yard to reach the flames from above': {
    fire: function* (c) {
      yield* fireMelts(c);
      yield* waitFlag(c, 'earth_up');
      yield* dropDown(c, 14);
      yield* until(c, () => gateOpen(c), 0, 9000, 'the gate');
      yield* home(c, 1);
      c.flag('fire_home');
    },
    earth: function* (c) {
      yield* go(c, 11);
      yield* earthUp(c);
      yield* earthPushes(c);
      c.flag('stone_on_trap');
      yield* go(c, 17);                        // out of the way of the breeze
      yield* until(c, () => gateOpen(c), 0, 9000, 'the gate');
      yield* waitFlag(c, 'fire_home');
      yield* home(c, 2);
      c.flag('earth_home');
    },
    air: function* (c) {
      yield* airFerries(c, 'fire');
      yield* airFerries(c, 'earth');
      yield* waitFlag(c, 'stone_on_trap');
      yield* airFerries(c, 'water');
      yield* airAfter(c);
    },
    water: function* (c) {
      yield* go(c, 16);
      yield* waitFlag(c, 'stone_on_trap');
      yield* waitFlag(c, 'air_ready_water');
      yield* go(c, 8);
      yield* climbAboard(c, 'air');
      c.flag('water_aboard');
      yield* waitFlag(c, 'water_up');
      yield* go(c, 9);
      yield* hopTheShaft(c);
      c.flag('water_off');
      yield* go(c, 16);                        // the mistake: along the crawl, onto the stone
      for (let i = 0; i < 3; i++) { yield* wait(c, 10, 8); yield* jump(c, 0); }
      if (c.ent('flame').s.gone) throw new Error('Water put the flames out from the crawl');
      yield* jump(c, -1, { steerUntil: 15 });   // hop back out of the shaft onto the crawl
      if (c.tx > 15.6) throw new Error('Water could not get off the stone');
      yield* go(c, 11);
      yield* dropDown(c, 12);
      yield* waterToHerDoor(c);
      yield* waterCatches(c);
      yield* waterSetsItOnTheHatch(c);
      yield* waterDown(c);
      yield* waitFlag(c, 'earth_home');
      yield* home(c, 4);
    },
  },
};

/** From x=9 in the yard, over the drop shaft to x=11. */
function* hopTheShaft(c) {
  yield* jump(c, 1, { hold: 20, steerUntil: 11 });
}

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  const tr = process.env.TRACE === name;
  try { d.run(scripts, { maxTicks: 12000, onTick: (t) => { if (tr && t % 30 === 0) console.log(t, d.state.players.map((p) => ((p.x + 11) / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '), [...d.flags].slice(-3).join(',')); } }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.players.some((p) => p.dead)) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
