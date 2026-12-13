// Recovery proofs for Hitchhikers: `node levels/hitchhikers/recovery.mjs` from the kit folder. Each
// case plays a plausible mistake, then finishes the level with the solution's own phases; it must
// win with nobody dying. Exits non-zero if any case fails.
//
// Why nothing can be lost:
// - Nobody can die. The only liquids are Water's own lake (under a roof one tile high, reached only
//   through Air's shelf, where only Air and Water ever stand) and none anywhere else. Every fall
//   lands on rock: the catch floor under the first stop, the floor of either pit, the shelf.
// - Every place a mistake can leave somebody has a way home: both nooks and the shelf have a
//   one-way hatch in the floor, both pits a drain, and all of them lead into the tunnel under the
//   level, which runs back to the ladder at the start. The door in the tunnel opens from the far
//   side only (its mat paves its near side), so nobody uses the tunnel to skip the trip.
// - The rope can always be worked again: the cage falls home whenever the pan is empty, and the pan
//   is back at the top whenever nobody stands on it; the turbine restarts the warm air every time
//   Air passes it.
// - A tower that loses its riders can be rebuilt on the ground: in the first pit Earth hops onto
//   Air and Water onto Earth, and the second stop's column reaches down to the pit floor.
//
// 1. Earth walks off the ledge before Air is under it: he lands on the catch floor, climbs back up
//    and steps on when she comes.
// 2. Water steps on first, sees that she will be underneath at her own stop, hops back onto the
//    ledge, lets Earth on and steps on after him.
// 3. Air glides straight at the second stop without sinking under Water's nook: the nook knocks
//    both riders off into the first pit. They rebuild the tower on the pit floor, and Air walks it
//    into the bottom of the second stop's column.
// 4. The heavy one at the bottom, played right through: Earth ends in Water's nook and Water in
//    Earth's. Both drop through their hatches, Air through the shelf's, everybody walks the tunnel
//    home, and the whole trip is made again the right way round.
import fs from 'node:fs';
import { Director, go, until, wait, drop, jump, TILE, IN_LEFT, IN_RIGHT, IN_JUMP, FOREVER } from '../../kit.mjs';
import {
  d, CAGE_DOWN, STOP1, STOP2, NOOK_W, NOOK_E, onAir, onEarth, onHead, airFeet, feetOf, climb, upToLedge, hang, glideTo,
  airIntoCage, airUp, airLaunch, airBoard, airToStop2, airToStop3, airHome,
  earthToPan, earthToLedge, earthBoard, earthAlight, board, alight,
  waterToPan, waterToLedge, waterBoard, waterAlight, waterHome,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const ready = (c) => c.has('earth-ready') && c.has('water-ready');

// the trip from "Air on the launch" to the end, as in the solution
function* airTrip(c) {
  yield* until(c, () => ready(c), 0, FOREVER, 'both on the ledge');
  yield* airLaunch(c);
  yield* airBoard(c);
  yield* airToStop2(c);
  yield* airToStop3(c);
  yield* airHome(c);
}
// from the tunnel floor at the far end, home along the tunnel and up the ladder to the corridor
function* homeThroughTheTunnel(c) {
  yield* until(c, () => c.bottom >= 21 * TILE - 2 && c.me.grounded === 1, 0, 300, 'down in the tunnel');
  yield* go(c, 1, { tol: 3, max: 2400 });
  yield* climb(c, 11);
  yield* bound(c, 4.6);                                   // hopping over the pan's notch in the corridor floor
}
// a hopping walk (building.md): jump whenever on the ground, steer to tile x
function* bound(c, x, hold = 14, max = 600) {
  const goal = x * TILE;
  let h = 0;
  for (let t = 0; t < max; t++) {
    const dx = goal - c.cx;
    if (Math.abs(dx) < 10 && c.me.grounded === 1) return;
    if (c.me.grounded === 1) h = h > 0 ? h : -1;
    if (h === -1) { yield 0; h = hold; continue; }        // release, then a fresh press
    yield (dx > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(1)})`);
}
function* dropHere(c) {
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing below');
}

const cases = {
  'Earth walks off the ledge before Air is under it': {
    air: function* (c) { yield* airIntoCage(c); yield* airUp(c); yield* airTrip(c); },
    earth: function* (c) {
      yield* earthToPan(c);
      yield* until(c, () => d(c) <= 0 && c.player('air').x > 1.6 * TILE, 0, 900, 'Air off the cage');
      yield* upToLedge(c, 10);
      c.flag('earth-ready');
      yield* until(c, () => c.ent('spin').s.on === 1, 0, FOREVER, 'Air at the turbine');
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= 11 * TILE - 2, IN_RIGHT, 300, 'off the ledge onto the catch floor');
      yield* go(c, 13, { tol: 3 });
      yield* upToLedge(c, 10);                             // back along the corridor and up the ladder
      yield* earthBoard(c);
      yield* earthAlight(c);
    },
    water: function* (c) {
      yield* waterToPan(c);
      yield* waterToLedge(c);
      yield* waterBoard(c);
      yield* waterAlight(c);
      yield* waterHome(c);
    },
  },
  'Water steps on first, then hops back off': {
    air: function* (c) { yield* airIntoCage(c); yield* airUp(c); yield* airTrip(c); },
    earth: function* (c) {
      yield* earthToPan(c);
      yield* until(c, () => d(c) <= 0 && c.player('air').x > 1.6 * TILE, 0, 900, 'Air off the cage');
      yield* upToLedge(c, 8);                              // stands back and lets Water go first
      c.flag('earth-ready');
      yield* until(c, () => c.has('water-stepped-back'), 0, FOREVER);
      yield* go(c, 11, { tol: 3 });
      yield* earthBoard(c);
      yield* earthAlight(c);
    },
    water: function* (c) {
      yield* waterToPan(c);
      yield* until(c, () => d(c) <= 0 && c.player('earth').x > 6.6 * TILE, 0, 900, 'Earth up the ladder');
      yield* upToLedge(c, 10);
      c.flag('water-ready');
      yield* board(c, 'air');                              // the heavy one should be at the bottom...
      yield* wait(c, 30);
      for (let t = 0; t < 10; t++) yield IN_JUMP | IN_LEFT; // ...no: back onto the ledge
      yield* until(c, () => c.me.grounded === 1, IN_LEFT, 120, 'back on the ledge');
      yield* go(c, 9, { tol: 3 });
      c.flag('water-stepped-back');
      yield* waterBoard(c);
      yield* waterAlight(c);
      yield* waterHome(c);
    },
  },
  'Air glides straight at the second stop and the nook knocks the riders off': {
    air: function* (c) {
      yield* airIntoCage(c); yield* airUp(c);
      yield* until(c, () => ready(c), 0, FOREVER, 'both on the ledge');
      yield* airLaunch(c);
      yield* airBoard(c);
      yield* until(c, () => !onAir(c, 'earth'), IN_RIGHT | IN_JUMP, 200, 'the riders knocked off');
      yield* hang(c, 18.6, () => c.me.grounded === 1, 400, 'down to the floor of the first pit');
      yield* hang(c, 19.6, () => false || c.me.grounded === 1 && Math.abs(c.tx - 19.6) < 0.2, 200, 'beside them');
      c.flag('bus-on-the-pit-floor');
      yield* until(c, () => onAir(c, 'earth') && onEarth(c, 'water'), 0, 900, 'the tower rebuilt');
      yield* until(c, () => c.tx >= STOP2 - 0.1, IN_RIGHT | IN_JUMP, 200, 'into the bottom of the column');
      yield* hang(c, STOP2, () => Math.abs(feetOf(c, 'water') - 9) < 0.15, 300, 'up at the second stop');
      c.flag('at-stop2');
      yield* hang(c, STOP2, () => !onEarth(c, 'water') && c.player('water').grounded === 1, 300, 'Water off');
      yield* hang(c, STOP2, () => Math.abs(feetOf(c, 'earth') - 9) < 0.15, 120, 'settled');
      yield* airToStop3(c, 'earth', false);
      yield* airHome(c);
    },
    earth: function* (c) {
      yield* earthToPan(c); yield* earthToLedge(c); yield* earthBoard(c);
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE - 2, 0, 400, 'down on the pit floor');
      yield* until(c, () => c.has('bus-on-the-pit-floor'), 0, 900, 'Air beside him');
      const steer = () => { const dx = c.player('air').x + 10 - c.cx; return Math.abs(dx) < 2 ? 0 : dx > 0 ? IN_RIGHT : IN_LEFT; };
      for (let t = 0; t < 14; t++) yield IN_JUMP | steer();  // hop onto Air, Water riding on him
      for (let t = 0; t < 120 && c.me.grounded !== 1; t++) yield steer();
      if (!onAir(c, 'earth')) throw new Error('earth missed Air on the pit floor');
      yield* alight(c, 'at-stop3', 'air', NOOK_E, 27, false);
    },
    water: function* (c) {
      yield* waterToPan(c); yield* waterToLedge(c); yield* waterBoard(c);
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= 18 * TILE - 2, 0, 400, 'down in the pit (on Earth)');
      if (!onEarth(c, 'water')) throw new Error('water did not land on Earth');
      yield* alight(c, 'at-stop2', 'earth', NOOK_W, 20, false);
    },
  },
  'The heavy one at the bottom, all the way, then home through the tunnel and again': {
    air: function* (c) {
      yield* airIntoCage(c); yield* airUp(c);
      yield* until(c, () => ready(c), 0, FOREVER, 'both on the ledge');
      yield* airLaunch(c);
      yield* airBoard(c, 'water', 'earth');
      yield* airToStop2(c, 'earth', 'water');
      yield* airToStop3(c, 'water', false);
      yield* hang(c, 29.4, () => Math.abs(airFeet(c) - 9) < 0.15, 120, 'up level with the shelf');
      yield* until(c, () => c.tx >= 32.3 && c.me.grounded === 1, IN_RIGHT, 120, 'onto the shelf');
      yield* wait(c, 120);                                 // the lake stays water, the gate stays shut
      yield* go(c, 32, { tol: 3 });
      yield* dropHere(c);
      yield* homeThroughTheTunnel(c);
      yield* go(c, 5, { tol: 3 }); yield* climb(c, 8);
      yield* airIntoCage(c);
      c.flag('air-in-cage-again');
      yield* airUp(c);
      yield* until(c, () => c.has('earth-ready-2') && c.has('water-ready-2'), 0, FOREVER, 'both on the ledge again');
      yield* airLaunch(c);
      yield* airBoard(c);
      yield* airToStop2(c, 'water', 'earth', 'again-stop2');
      yield* airToStop3(c, 'earth', true, 'again-stop3');
      yield* airHome(c);
    },
    earth: function* (c) {
      yield* earthToPan(c);
      yield* until(c, () => d(c) <= 0 && c.player('air').x > 1.6 * TILE, 0, 900, 'Air off the cage');
      yield* upToLedge(c, 8);
      c.flag('earth-ready');
      yield* board(c, 'water');
      yield* alight(c, 'at-stop2', 'water', NOOK_W, 20, false);
      yield* until(c, () => c.player('air').x > 31.5 * TILE, 0, FOREVER, 'Air on the shelf');
      yield* go(c, 20, { tol: 3 });                         // through the nook's hatch
      yield* dropHere(c);
      yield* go(c, 17, { tol: 3 });                         // the pit's drain
      yield* dropHere(c);
      yield* homeThroughTheTunnel(c);
      yield* go(c, 11, { tol: 3 });                         // out of the way of the ladder
      yield* until(c, () => c.has('air-in-cage-again'), 0, FOREVER, 'Air in her cage');
      yield* go(c, 5, { tol: 3 }); yield* climb(c, 8);
      c.flag('earth-back');
      yield* go(c, 3, { tol: 3 });
      yield* until(c, () => d(c) <= 0 && c.player('air').x > 1.6 * TILE, 0, 900, 'Air off the cage');
      yield* upToLedge(c, 10);
      c.flag('earth-ready-2');
      yield* earthBoard(c);
      yield* earthAlight(c, 'again-stop3');
    },
    water: function* (c) {
      yield* waterToPan(c);
      yield* until(c, () => d(c) <= 0 && c.player('earth').x > 6.6 * TILE, 0, 900, 'Earth up the ladder');
      yield* upToLedge(c, 10);
      c.flag('water-ready');
      yield* board(c, 'air');
      yield* alight(c, 'at-stop3', 'air', NOOK_E, 27, false);
      yield* until(c, () => c.player('air').x > 31.5 * TILE, 0, FOREVER, 'Air on the shelf');
      yield* go(c, 28, { tol: 3 });                         // through the nook's hatch
      yield* dropHere(c);
      yield* go(c, 24, { tol: 3 });                         // the pit's drain
      yield* dropHere(c);
      yield* homeThroughTheTunnel(c);
      yield* go(c, 9, { tol: 3 });                          // out of the way of the ladder
      yield* until(c, () => c.has('earth-back'), 0, FOREVER, 'Earth up first');
      yield* go(c, 5, { tol: 3 }); yield* climb(c, 8);
      c.flag('water-back');
      yield* go(c, 2, { tol: 3 });
      yield* until(c, () => d(c) <= 0 && c.player('earth').x > 6.6 * TILE, 0, 1200, 'Earth up the ladder');
      yield* upToLedge(c, 9);
      c.flag('water-ready-2');
      yield* waterBoard(c);
      yield* waterAlight(c, 'again-stop2');
      yield* waterHome(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const dir = new Director(level, ['water', 'earth', 'air']);
  let err = null;
  const trace = process.env.TRACE && name.includes(process.env.TRACE);
  const onTick = trace ? () => {
    const st = dir.state;
    if (st.tick % 20 === 0) console.log(st.tick, st.players.map((p, i) => `${'wea'[i]}(${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}${p.grounded ? 'g' : ''})`).join(' '));
  } : undefined;
  try { dir.run(scripts, { maxTicks: 16000, onTick }); } catch (e) { err = e.message; }
  if (!err && dir.state.phase !== 'won') err = `not won (phase ${dir.state.phase})`;
  if (!err && dir.state.players.some((p) => p.dead)) err = 'won, but somebody died';
  if (!err && dir.state.deaths) err = `won, but with ${dir.state.deaths} death(s)`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${dir.state.tick} (${(dir.state.tick / 60).toFixed(1)} s), nobody died`}`);
}
process.exit(failed ? 1 : 0);
