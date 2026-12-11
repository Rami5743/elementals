// Recovery proofs for Draught Excluder: `node levels/draught_excluder/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win.
// Exits non-zero if any case fails.
//
// 1. Water lets go of the curtain while Air is still riding up: the wind stops and Air drops back to
//    the hall floor. Water steps back into the curtain (it is right beside her) and Air rides again.
// 2. Air drops down the shaft into the room before pushing the crate: she climbs out over the
//    ledge and the low roof, walks east into the wind (Water still keeps it), rides back up and
//    pushes the crate after all.
// 3. In the loft at the end, Water walks east off Air into the wind's mouth: the breeze never holds
//    Water, so she sinks back down the shaft to the hall floor. Air comes back down for her (the
//    wind blows for good, so by the crate's shaft, the sill and a run off it) and carries her up
//    again.
// 4. After the seal Air rides up alone and goes home, leaving Water on the hall floor: Air walks
//    back west across the loft, drops down the crate's shaft onto the sill, runs off it onto the
//    dry floor, and carries Water up after all.
import fs from 'node:fs';
import { Director, go, jump, until, wait, waitFlag, steerTo, TILE, IN_LEFT, IN_RIGHT, IN_JUMP } from '../../kit.mjs';
import { climbOnto, rideAlong } from '../_lib.mjs';
import {
  windOn, crateIn, crateAfloat, onSill, onLedge, inLoft, overTheRoof, offTheSill,
  waterKeeps, waterGetsOut, waterFloats, waterRidesHome,
  airDropsTheCrate, airGoesIn, airLiftsWaterOut, airCarriesThenRides, airRidesHome, windToWindow, intoWind,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const T = TILE;
const onFloor = (c) => c.me.grounded === 1 && c.bottom === 19 * T;

const cases = {
  'Water lets go of the curtain while Air is still riding up': {
    water: function* (c) {
      yield* waterKeeps(c);
      yield* until(c, () => c.player('air').y < 12 * T, 0, 600, 'Air rising');
      yield* go(c, 10, { noHop: true }); // the mistake: off the curtain
      if (windOn(c)) throw new Error('the mistake did not happen: the wind still blows');
      yield* until(c, () => c.player('air').grounded === 1 && c.player('air').y + 28 === 19 * T, 0, 600, 'Air back on the hall floor');
      yield* go(c, 12, { noHop: true, tol: 3 }); // back into the curtain
      yield* until(c, () => windOn(c), 0, 120, 'the wind again');
      yield* waterGetsOut(c);
      yield* waterFloats(c);
      yield* waterRidesHome(c);
    },
    air: function* (c) {
      yield* go(c, 18.4, { noHop: true });
      yield* waitFlag(c, 'keeping');
      for (let t = 0; t < 14; t++) yield IN_RIGHT | IN_JUMP;
      yield* until(c, () => c.tx >= 20.3, IN_RIGHT, 60, 'the shaft');
      yield* until(c, () => onFloor(c) && !windOn(c), 0, 600, 'the drop back to the floor');
      yield* go(c, 18.4, { noHop: true });
      yield* airDropsTheCrate(c); // waits for the wind again, rides, drops the crate
      yield* airGoesIn(c);
      yield* airLiftsWaterOut(c);
      yield* airCarriesThenRides(c);
    },
  },
  'Air drops into the room before pushing the crate': {
    water: function* (c) {
      yield* waterKeeps(c);
      yield* waterGetsOut(c);
      yield* waterFloats(c);
      yield* waterRidesHome(c);
    },
    air: function* (c) {
      yield* go(c, 18.4, { noHop: true });
      yield* waitFlag(c, 'keeping');
      for (let t = 0; t < 14; t++) yield IN_RIGHT | IN_JUMP;
      yield* until(c, () => c.tx >= 20.3, IN_RIGHT, 60, 'the shaft');
      yield* until(c, () => c.me.y < 2 * T, 0, 600, 'the top of the shaft');
      yield* until(c, () => c.tx < 19.2, IN_LEFT, 120, 'over the loft floor');
      yield* until(c, () => c.me.grounded === 1, 0, 120, 'the loft floor');
      // the mistake: over the crate and down the shaft without it
      yield* go(c, 15.2, { noHop: true });
      yield* jump(c, -1, { hold: 16, steerUntil: 13.3 });
      yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
      if (!onSill(c.me)) throw new Error('air did not land on the sill');
      if (c.ent('crate').s.y > 5 * T) throw new Error('the mistake did not happen: the crate came down');
      // out over the ledge and the roof, east into the wind Water still keeps, and up again
      yield* jump(c, 1, { hold: 12, steerUntil: 15.3 });
      yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
      if (!onLedge(c.me)) throw new Error('air missed the ledge');
      yield* jump(c, 1, { hold: 12, steerUntil: 17.6 });
      yield* until(c, () => c.me.grounded === 1 && c.bottom === 14 * T, 0, 120, 'the low roof');
      yield* until(c, () => c.tx >= 20.3, IN_RIGHT, 120, 'into the wind');
      yield* until(c, () => c.me.y < 2 * T, 0, 600, 'the top of the shaft');
      yield* until(c, () => c.tx < 19.2, IN_LEFT, 120, 'over the loft floor');
      yield* until(c, () => c.me.grounded === 1, 0, 120, 'the loft floor');
      yield* until(c, () => c.ent('crate').s.y > 12 * T || c.tx < 14.1, IN_LEFT, 300, 'the crate down the shaft');
      yield* until(c, () => c.ent('crate').s.y > 12 * T, 0, 120, 'the crate to land');
      c.flag('crateDown');
      yield* airGoesIn(c);
      yield* airLiftsWaterOut(c);
      yield* airCarriesThenRides(c);
    },
  },
  'In the loft Water walks the wrong way and drops back down the wind shaft': {
    water: function* (c) {
      yield* waterKeeps(c);
      yield* waterGetsOut(c);
      yield* waterFloats(c);
      yield* waitFlag(c, 'carry');
      yield* climbOnto(c, 'air');
      c.flag('aboard');
      yield* rideAlong(c, 'air', () => inLoft(c.player('air')) && c.player('air').grounded === 1, 1200);
      // the mistake: east off Air into the wind's mouth; the breeze never holds Water, and down she goes
      yield* until(c, () => c.tx > 20.4, IN_RIGHT, 200, 'the wind\'s mouth');
      yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * T, 0, 600, 'the hall floor');
      c.flag('fellBack');
      yield* go(c, 17, { tol: 4 });
      c.flag('ready2');
      yield* waitFlag(c, 'carry2');
      yield* climbOnto(c, 'air');
      c.flag('aboard2');
      yield* rideAlong(c, 'air', () => inLoft(c.player('air')) && c.player('air').grounded === 1, 1200);
      yield* until(c, () => c.tx < 13.7 && c.me.grounded === 0, IN_LEFT, 300, 'the shaft');
      yield* until(c, () => c.me.grounded === 1, 0, 300, 'the sill');
      if (!onSill(c.me)) throw new Error('water did not land on the sill');
      c.flag('waterIn');
      yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * T, IN_LEFT, 200, 'the room floor');
      yield* go(c, 2, { noHop: true });
    },
    air: function* (c) {
      yield* airDropsTheCrate(c);
      yield* airGoesIn(c);
      yield* airLiftsWaterOut(c);
      yield* waitFlag(c, 'ready');
      c.flag('carry');
      yield* waitFlag(c, 'aboard');
      yield* wait(c, 10);
      yield* until(c, () => c.tx >= 19, IN_RIGHT, 200, 'beside the wind');
      yield* intoWind(c, 1);
      yield* until(c, () => c.me.y < 2 * T, 0, 900, 'the top of the shaft');
      yield* until(c, () => c.tx < 19.2, IN_LEFT, 120, 'over the loft floor');
      yield* until(c, () => c.me.grounded === 1, 0, 200, 'the loft floor');
      yield* waitFlag(c, 'fellBack');
      // back down for her: west to the crate's shaft, onto the sill, off it at a run
      yield* until(c, () => c.tx < 13.7 && c.me.grounded === 0, IN_LEFT, 300, 'the shaft');
      yield* until(c, () => c.me.grounded === 1, 0, 300, 'the sill');
      yield* offTheSill(c);
      yield* go(c, 15.4, { noHop: true });
      yield* waitFlag(c, 'ready2');
      c.flag('carry2');
      yield* waitFlag(c, 'aboard2');
      yield* wait(c, 10);
      yield* until(c, () => c.tx >= 19, IN_RIGHT, 200, 'beside the wind');
      yield* intoWind(c, 1);
      yield* until(c, () => c.me.y < 2 * T, 0, 900, 'the top of the shaft');
      yield* until(c, () => c.tx < 19.2, IN_LEFT, 120, 'over the loft floor');
      yield* until(c, () => c.me.grounded === 1, 0, 200, 'the loft floor');
      yield* airRidesHome(c);
    },
  },
  'Air rides home alone before carrying Water': {
    water: function* (c) {
      yield* waterKeeps(c);
      yield* waterGetsOut(c);
      yield* waterFloats(c);
      yield* waterRidesHome(c);
    },
    air: function* (c) {
      yield* airDropsTheCrate(c);
      yield* airGoesIn(c);
      yield* airLiftsWaterOut(c);
      yield* waitFlag(c, 'ready');
      // the mistake: up the wind alone and into her exit, with Water still on the hall floor
      yield* go(c, 18.6); // over Water's head, under the low roof
      yield* intoWind(c, 1);
      yield* until(c, () => c.me.y < 2 * T, 0, 900, 'the top of the shaft');
      yield* until(c, () => c.tx > 22.3, IN_RIGHT, 120, 'over the loft floor');
      yield* until(c, () => c.me.grounded === 1, 0, 200, 'the loft floor');
      yield* go(c, 24, { noHop: true });
      yield* wait(c, 60);
      if (!c.me.inDoor) throw new Error('the mistake did not happen: Air is not home');
      // back for her: across the wind, west to the crate's shaft, down onto the sill, off it at a run
      yield* until(c, () => c.tx < 19.2 && c.me.grounded === 1, IN_LEFT | (c.tx > 19.3 && c.tx < 22 ? IN_JUMP : 0), 300, 'back across the wind');
      yield* until(c, () => c.tx < 13.7 && c.me.grounded === 0, IN_LEFT, 300, 'the shaft');
      yield* until(c, () => c.me.grounded === 1, 0, 300, 'the sill');
      if (!onSill(c.me)) throw new Error('air did not land on the sill');
      yield* offTheSill(c);
      yield* go(c, 15.4, { noHop: true });
      c.flag('carry');
      yield* waitFlag(c, 'aboard');
      yield* wait(c, 10);
      yield* until(c, () => c.tx >= 19, IN_RIGHT, 200, 'beside the wind');
      yield* intoWind(c, 1);
      yield* until(c, () => c.me.y < 2 * T, 0, 900, 'the top of the shaft');
      yield* until(c, () => c.tx < 19.2, IN_LEFT, 120, 'over the loft floor');
      yield* until(c, () => c.me.grounded === 1, 0, 200, 'the loft floor');
      yield* airRidesHome(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['water', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
