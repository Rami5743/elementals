// Recovery proofs for Doorsteps: `node levels/doorsteps/recovery.mjs` from the kit folder. Each case
// plays a plausible mistake, recovers from it, and must still win with nobody dead. Exits non-zero if
// any case fails.
//
// Why nothing can be lost:
// - Every home has a hatch in its floor, down a shaft into the crawl under the map, so anybody who went
//   home too early (or into the wrong home) can come out again and be a carrier once more. The shafts
//   are six tiles above the crawl floor and nobody can stand on anybody in a one-tile crawl, so the
//   hatches are ways out, never ways in.
// - The keys are timed buttons that can be pressed again; a pair that misses the clock waits for it
//   to run out, steps back and presses again. A rider who gets off too early lands in the room.
// - Water's pad keeps Fire's doorstep frozen for 30 s after she steps off it, and she can always go
//   home again only on Air's head, which is the order the level wants anyway.
// - Nothing in the level moves objects, and there are no objects: no crate or stone can be lost.
//
// 1. Fire home first, on Water's head (the plan the map suggests). Air carries Water home and is
//    stranded. Fire drops out through his hatch, carries Air, and goes home again over the ice.
// 2. Fire goes home over the ice as soon as Water has frozen it, before carrying Air. Air is stranded;
//    Fire drops out, carries Air and goes back over the ice.
// 3. Fire carries Air home first, so nobody is left to carry Water over the mist. Air drops out of
//    her home, carries Water, and rides Fire home a second time.
// 4. Water gets off Air's head too early, back into the room, and the key runs out with Air alone in
//    the doorstep. Air steps out, Water climbs on again, Air presses again.
import fs from 'node:fs';
import { Director, TILE, drop, go, interact, jump, until, wait, waitFlag } from '../../kit.mjs';
import { climbAboard } from '../_lib.mjs';
import {
  opened, shut, press, downStairs, upStairs, westToEast, throughWhenKeyRunsOut,
  airCarriesWater, waterRidesAir, fireCarriesAir, airRidesFire, waterFreezes, fireGoesHome,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const P = (c, e) => c.player(e);
const inRoom = (c, e, west) => P(c, e).y < 14 * TILE && (west ? P(c, e).x < 18 * TILE : P(c, e).x > 26 * TILE);

/** Out of the home through its hatch at column `hatch`, west along the crawl and up into the west room. */
function* outAndWest(c, hatch) {
  yield* go(c, hatch);
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * TILE, 0, 200, 'the crawl');
  yield* go(c, 11.6);
  yield* upStairs(c, 11);
}

const cases = {
  'Fire home first, on Water\'s head': {
    fire: function* (c) {
      yield* westToEast(c);
      yield* go(c, 31);
      yield* waitFlag(c, 'wAtKeyE');
      yield* climbAboard(c, 'water');
      c.flag('fOnW');
      yield* throughWhenKeyRunsOut(c, 'i_e');
      yield* go(c, 37);
      c.flag('fireHome1');
      yield* until(c, () => c.player('water').x > 20 * TILE && c.player('water').x < 26 * TILE && c.player('water').y < 14 * TILE, 0, 4000, 'Air to bring Water home');
      yield* outAndWest(c, 36);                         // the recovery
      yield* fireCarriesAir(c);
      yield* fireGoesHome(c);
    },
    water: function* (c) {
      yield* until(c, () => inRoom(c, 'fire', false), 0, 900, 'Fire east');
      yield* westToEast(c);
      yield* go(c, 29);
      c.flag('wAtKeyE');
      yield* waitFlag(c, 'fOnW');
      yield* press(c);
      yield* go(c, 34);
      yield* throughWhenKeyRunsOut(c, 'i_e');
      yield* waitFlag(c, 'fireHome1');
      yield* go(c, 30);
      yield* downStairs(c);
      yield* go(c, 12.6);
      yield* upStairs(c, 11);
      c.flag('waterBackWest');
      yield* waterRidesAir(c);
      yield* waterFreezes(c);
    },
    air: function* (c) {
      yield* go(c, 16);
      yield* waitFlag(c, 'waterBackWest');
      yield* airCarriesWater(c);
      yield* airRidesFire(c);
    },
  },
  'Fire home over the ice before carrying Air': {
    fire: function* (c) {
      yield* waitFlag(c, 'waterHome');
      yield* fireGoesHome(c);                           // the mistake: Air is still out
      yield* outAndWest(c, 36);
      yield* fireCarriesAir(c);
      yield* fireGoesHome(c);
    },
    water: function* (c) {
      yield* waterRidesAir(c);
      yield* go(c, 22);
      yield* until(c, () => c.player('fire').x > 36 * TILE && c.player('air').x < 5 * TILE, 0, 9000, 'both home');
      yield* go(c, 25);
    },
    air: function* (c) {
      yield* airCarriesWater(c);
      yield* airRidesFire(c);
    },
  },
  'Fire carries Air home first': {
    fire: function* (c) {
      yield* go(c, 12);
      c.flag('fireAtKey0');
      yield* waitFlag(c, 'airOnFire0');
      yield* press(c);
      yield* go(c, 6);
      yield* throughWhenKeyRunsOut(c, 'i_w');
      yield* waitFlag(c, 'airHome0');
      yield* go(c, 9);                                  // out of the way of Air coming back up
      c.flag('fireOut1');
      yield* waitFlag(c, 'airOut');
      yield* fireCarriesAir(c);
      yield* fireGoesHome(c);
    },
    water: function* (c) {
      yield* waitFlag(c, 'airOut');
      yield* waterRidesAir(c);
      yield* waterFreezes(c);
    },
    air: function* (c) {
      yield* waitFlag(c, 'fireAtKey0');
      yield* go(c, 13);
      yield* wait(c, 10);
      yield* climbAboard(c, 'fire');
      c.flag('airOnFire0');
      yield* throughWhenKeyRunsOut(c, 'i_w');
      yield* go(c, 3);
      c.flag('airHome0');
      yield* waitFlag(c, 'fireOut1');                   // nobody is left to carry Water: out again
      yield* outAndWest(c, 3);
      c.flag('airOut');
      yield* airCarriesWater(c);
      yield* airRidesFire(c);
    },
  },
  'Water gets off Air too early': {
    fire: function* (c) {
      yield* fireCarriesAir(c);
      yield* fireGoesHome(c);
    },
    water: function* (c) {
      yield* waitFlag(c, 'airAtKey');
      yield* go(c, 11);
      yield* climbAboard(c, 'air');
      c.flag('waterOnAir');
      yield* until(c, () => shut(c, 'i_m') && c.player('air').x > 17.8 * TILE, 0, 600, 'Air in the doorstep');
      yield* go(c, 16);                                 // the mistake: off, back into the room
      yield* until(c, () => opened(c, 'i_m'), 0, 600, 'the key to run out');
      c.flag('waterOff');
      yield* waitFlag(c, 'airAtKey2');
      yield* go(c, 11);
      yield* climbAboard(c, 'air');
      c.flag('waterOnAir2');
      yield* throughWhenKeyRunsOut(c, 'i_m');
      yield* go(c, 21);
      c.flag('waterHome');
      yield* waterFreezes(c);
    },
    air: function* (c) {
      yield* go(c, 12);
      c.flag('airAtKey');
      yield* waitFlag(c, 'waterOnAir');
      yield* press(c);
      yield* go(c, 18);
      yield* waitFlag(c, 'waterOff');
      yield* go(c, 12);                                 // out, and again
      c.flag('airAtKey2');
      yield* waitFlag(c, 'waterOnAir2');
      yield* press(c);
      yield* go(c, 18);
      yield* throughWhenKeyRunsOut(c, 'i_m');
      yield* waitFlag(c, 'waterHome');
      yield* go(c, 14);
      c.flag('airBack');
      yield* airRidesFire(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const dir = new Director(level, ['fire', 'water', 'air']);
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
