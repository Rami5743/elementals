// Recovery proofs for Boarding Calm: `node levels/boarding_calm/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody dead.
// Nothing in the level can be used up or lost: Earth can always fall back down through the wind (it
// never lifts him) and still it again from the calm plate; Air can always be called down by that calm;
// the stone can only ever move toward the hole, and in the corridor only toward the key plate; the pool,
// once frozen, stays frozen. Exits non-zero if any case fails.
//
// 1. Earth goes up first. The pool is still water, so the stone he pushes floats in it and stops.
//    He falls back down the wind, keeps the calm for Water, and rides up again once the pool is ice;
//    the floating stone is pushed on over the ice.
// 2. Earth pushes the stone down the hole but goes down the shaft instead of after it. The corridor
//    door is shut, so he cannot reach the stone; he calls Air down, rides up again and follows it.
// 3. Air walks into the wind before anyone keeps the calm and is carried up alone. Earth stills the
//    wind and she drops back down.
// 4. Water follows the stone down the hole. She walks out with Earth when the stone opens the corridor
//    door, and boards Air again from the calm.
import fs from 'node:fs';
import { Director, go, until, wait, waitFlag, TILE, IN_LEFT, IN_RIGHT, IN_JUMP } from '../../kit.mjs';
import {
  solutions, calm, inFoot, crossShaft, footToCalm, rideUp, hoverThenDrop, boardFromTheCalm,
  stoneDownTheHole, followAndDeliver, earthHome, airHome, waterBoardsAndFreezes, waterHome, airIntoFoot, HOLE,
} from './solution.mjs';
import { hop } from '../_lib.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const T = TILE;
const N = solutions.sets[0].scripts;
const frozen = (c) => c.ent('pool').s.on === 1;

/** Earth, in the loft: walk back to the shaft and fall down through the wind, then up onto the calm. */
function* earthFallsBack(c) {
  yield* go(c, 22.6);
  yield* until(c, () => inFoot(c), IN_LEFT, 600, 'down through the wind');
  yield* footToCalm(c);
}
/** Air, landed in the foot: shuffle to the left-hand tile so Water can step on from the boarding ledge. */
function* airToLeftTile(c) { yield* go(c, 20, { tol: 2 }); }
/** Water's opening (the gem) as in the solution. */
function* waterGem(c) { yield* go(c, 17); yield* hop(c); yield* go(c, 9); }

const cases = {
  'Earth goes up first and floats the stone in the unfrozen pool': {
    earth: function* (c) {
      yield* go(c, 19);
      yield* crossShaft(c);
      c.flag('calm1');
      yield* boardFromTheCalm(c);                          // up first, with nobody left to keep the calm
      yield* waitFlag(c, 'air_out1');
      yield* until(c, () => c.tx >= 23.4, IN_RIGHT, 200, 'off Air');
      yield* until(c, () => c.ent('stone').s.x >= 25.95 * T, IN_RIGHT, 300, 'the stone into the pool');
      yield* wait(c, 30);                                  // it floats at the edge; he must not follow it in
      yield* earthFallsBack(c);                            // only Earth comes down through the wind
      c.flag('calm2');
      yield* until(c, () => c.has('aboard'), 0, 3000, 'Water aboard');
      yield* go(c, 23);                                    // the launch
      yield* until(c, () => frozen(c), 0, 2000, 'the pool to freeze');
      yield* go(c, 22);
      yield* boardFromTheCalm(c);
      yield* waitFlag(c, 'air_out3');
      yield* stoneDownTheHole(c);                          // the floating stone goes on over the ice
      yield* followAndDeliver(c);
      yield* boardFromTheCalm(c);
      yield* waitFlag(c, 'air_out4');
      yield* earthHome(c);
    },
    air: function* (c) {
      yield* waitFlag(c, 'calm1');
      yield* airIntoFoot(c);
      yield* go(c, 21, { tol: 2 });                        // beside the calm ledge, for Earth
      yield* rideUp(c, 'the ride with Earth', 1);
      c.flag('air_out1');
      yield* until(c, () => c.player('earth').x > 23 * T, 0, 200, 'Earth to step off');
      yield* hoverThenDrop(c);
      yield* airToLeftTile(c);
      yield* rideUp(c, 'the ride with Water', -1);
      yield* until(c, () => c.player('water').x < 19 * T, 0, 200, 'Water to step off');
      yield* hoverThenDrop(c);
      yield* rideUp(c, 'Earth again', 1);
      c.flag('air_out3');
      yield* until(c, () => c.player('earth').x > 23 * T, 0, 200, 'Earth to step off');
      yield* hoverThenDrop(c);
      yield* rideUp(c, 'the last ride', 1);
      c.flag('air_out4');
      yield* airHome(c);
    },
    water: function* (c) {
      yield* waterGem(c);
      yield* waitFlag(c, 'calm2');
      yield* waterBoardsAndFreezes(c);
      yield* waterHome(c);
    },
  },
  'Earth goes down the shaft instead of after the stone': {
    earth: function* (c) {
      yield* go(c, 19);
      yield* crossShaft(c);
      c.flag('calm1');
      yield* waitFlag(c, 'aboard');
      yield* go(c, 23);
      yield* until(c, () => frozen(c), 0, 2000, 'the pool to freeze');
      yield* go(c, 22);
      yield* boardFromTheCalm(c);
      yield* waitFlag(c, 'air_out');
      yield* stoneDownTheHole(c);
      yield* earthFallsBack(c);                            // the wrong way down
      yield* until(c, () => c.ent('hatch').s.open === 0, 0, 10, 'the corridor door to be shut');
      yield* boardFromTheCalm(c);                          // still on the calm: Air comes down for him
      yield* waitFlag(c, 'air_out2');
      yield* until(c, () => c.tx >= 23.4, IN_RIGHT, 200, 'off Air');
      yield* followAndDeliver(c);
      yield* boardFromTheCalm(c);
      yield* waitFlag(c, 'air_out_last');
      yield* earthHome(c);
    },
    air: function* (c) {
      yield* waitFlag(c, 'calm1');
      yield* airIntoFoot(c);
      yield* rideUp(c, 'the ride with Water', -1);
      yield* until(c, () => c.player('water').x < 19 * T, 0, 200, 'Water to step off');
      yield* hoverThenDrop(c);
      yield* rideUp(c, 'the ride with Earth', 1);
      c.flag('air_out');
      yield* until(c, () => c.player('earth').x > 23 * T, 0, 200, 'Earth to step off');
      yield* hoverThenDrop(c);
      yield* rideUp(c, 'Earth again', 1);
      c.flag('air_out2');
      yield* until(c, () => c.player('earth').x > 23 * T, 0, 200, 'Earth to step off');
      yield* hoverThenDrop(c);
      yield* rideUp(c, 'the last ride', 1);
      c.flag('air_out_last');
      yield* airHome(c);
    },
    water: N.water,
  },
  'Air is carried up alone before anyone keeps the calm': {
    earth: function* (c) {
      yield* until(c, () => c.player('air').y < 6 * T, 0, 900, 'Air to blow away');
      yield* go(c, 19);
      yield* crossShaft(c);
      c.flag('calm1');
      yield* waitFlag(c, 'aboard');
      yield* go(c, 23);
      yield* until(c, () => frozen(c), 0, 2000, 'the pool to freeze');
      yield* go(c, 22);
      yield* boardFromTheCalm(c);
      yield* waitFlag(c, 'air_out');
      yield* stoneDownTheHole(c);
      yield* followAndDeliver(c);
      yield* boardFromTheCalm(c);
      yield* waitFlag(c, 'air_out_last');
      yield* earthHome(c);
    },
    air: function* (c) {
      yield* airIntoFoot(c);                               // no calm: the wind takes her straight up
      yield* rideUp(c, 'the ride alone', 1);
      yield* hoverThenDrop(c);                             // Earth stills it; she drops back down
      yield* airToLeftTile(c);
      yield* rideUp(c, 'the ride with Water', -1);
      yield* until(c, () => c.player('water').x < 19 * T, 0, 200, 'Water to step off');
      yield* hoverThenDrop(c);
      yield* rideUp(c, 'the ride with Earth', 1);
      c.flag('air_out');
      yield* until(c, () => c.player('earth').x > 23 * T, 0, 200, 'Earth to step off');
      yield* hoverThenDrop(c);
      yield* rideUp(c, 'the last ride', 1);
      c.flag('air_out_last');
      yield* airHome(c);
    },
    water: N.water,
  },
  'Water follows the stone down the hole': {
    earth: function* (c) {
      yield* go(c, 19);
      yield* crossShaft(c);
      c.flag('calm1');
      yield* waitFlag(c, 'aboard');
      yield* go(c, 23);
      yield* until(c, () => frozen(c), 0, 2000, 'the pool to freeze');
      yield* go(c, 22);
      yield* boardFromTheCalm(c);
      yield* waitFlag(c, 'air_out');
      yield* stoneDownTheHole(c);
      // as followAndDeliver, but Water has dropped in after him and is between him and the way out
      yield* go(c, 29);
      yield* until(c, () => c.me.grounded === 1 && c.bottom > 16 * T, IN_RIGHT, 300, 'down the hole after it');
      yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * T && c.tx < 29.6, IN_LEFT, 200, 'off the stone');
      yield* until(c, () => c.ent('key').s.on === 1, IN_RIGHT, 600, 'the stone onto the key plate');
      yield* until(c, () => c.has('water_on_B'), 0, 1500, 'Water out ahead of him');
      yield* go(c, 22);
      c.flag('calm_again');
      yield* waitFlag(c, 'aboard2');
      yield* go(c, 23);                                    // launch Water again
      yield* until(c, () => c.player('water').x < 19 * T && c.player('water').y < 5 * T, 0, 900, 'Water off at the pad');
      yield* go(c, 22);
      yield* boardFromTheCalm(c);
      yield* waitFlag(c, 'air_out_last');
      yield* earthHome(c);
    },
    air: function* (c) {
      yield* waitFlag(c, 'calm1');
      yield* airIntoFoot(c);
      yield* rideUp(c, 'the ride with Water', -1);
      yield* until(c, () => c.player('water').x < 19 * T, 0, 200, 'Water to step off');
      yield* hoverThenDrop(c);
      yield* rideUp(c, 'the ride with Earth', 1);
      c.flag('air_out');
      yield* until(c, () => c.player('earth').x > 23 * T, 0, 200, 'Earth to step off');
      yield* hoverThenDrop(c);                             // called down for Water's second ride
      yield* airToLeftTile(c);
      yield* rideUp(c, 'Water again', -1);
      yield* until(c, () => c.player('water').x < 19 * T, 0, 200, 'Water to step off');
      yield* hoverThenDrop(c);
      yield* rideUp(c, 'the last ride', 1);
      c.flag('air_out_last');
      yield* airHome(c);
    },
    water: function* (c) {
      yield* waterGem(c);
      yield* waitFlag(c, 'calm1');
      yield* waterBoardsAndFreezes(c);
      // the mistake: after the stone and Earth, down the hole
      yield* until(c, () => c.player('earth').y > 16 * T && c.player('earth').x > 28 * T, 0, 3000, 'Earth down the hole');
      yield* go(c, 18);
      let at = -1;
      for (let t = 0; t < 150; t++) {
        if (at < 0 && c.tx >= 19.3) at = t;
        yield IN_RIGHT | (at >= 0 && t - at < 14 ? IN_JUMP : 0);
        if (at >= 0 && t - at > 5 && c.me.grounded === 1) break;
      }
      yield* go(c, 29);
      yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * T && c.tx > 29.9, IN_RIGHT, 400, 'down the hole');
      // out through the corridor door once the stone is on the key plate, and back to the boarding ledge
      yield* until(c, () => c.ent('hatch').s.open >= 30, 0, 2000, 'the corridor door');
      yield* go(c, 22.3);
      yield* until(c, () => inFoot(c), IN_LEFT, 120, 'down into the shaft foot');
      for (let t = 0; t < 200; t++) {
        yield IN_LEFT | (t % 40 < 12 ? IN_JUMP : 0);
        if (t > 5 && c.me.grounded === 1 && c.bottom === 18 * T && c.tx <= 19.8) break;
      }
      yield* go(c, 18);
      c.flag('water_on_B');
      yield* waitFlag(c, 'calm_again');
      yield* until(c, () => c.player('air').y > 18 * T && c.player('air').vy === 0 && c.player('air').x < 21 * T && calm(c), 0, 3000, 'Air in the stilled foot');
      yield* until(c, () => c.me.grounded === 1 && c.bottom === c.player('air').y, IN_RIGHT, 200, 'onto Air');
      yield* wait(c, 5);
      c.flag('aboard2');
      yield* until(c, () => c.bottom < 4 * T, 0, 900, 'the ride up');
      yield* until(c, () => c.me.grounded === 1 && c.bottom <= 5 * T && c.tx < 19.5, IN_LEFT, 300, 'off Air');
      yield* go(c, 18);
      yield* waterHome(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['water', 'earth', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
