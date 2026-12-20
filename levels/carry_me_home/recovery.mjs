// Recovery proofs for Carry Me Home: `node levels/carry_me_home/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. Nothing in the level can be lost: the lamps and the flames change once and for good, the
// gate only ever opens, and every carry can be undone by carrying back. Exits non-zero if any case
// fails.
//
// 1. The tempting plan: Water ferries Fire to his island, he lights his lamp and stays at home.
//    Water finds the lava gate open and nobody to carry her through. She swims back, Fire climbs
//    onto her head again, and they carry on.
// 2. Water walks into her one-tile tunnel with Fire still on her head. The tunnel's roof scrapes him
//    off onto the hall floor (not into the water), she drops down her trapdoor, and he simply goes
//    to his flames.
// 3. Fire stands on his flames instead of beside them. When Water puts them out he drops on top of
//    her; they sort themselves out and carry on.
// 4. Fire tries to carry Water to her shore before anyone has visited his island. The gate is shut;
//    he walks back, she climbs down, and they do the island first.
import fs from 'node:fs';
import { Director, go, jump, until, wait, waitFlag, TILE } from '../../kit.mjs';
import { climbAboard, rideAlong } from '../_lib.mjs';
import {
  solutions, at, onHead, landBelow, waterDown, waterDouses, waterFerriesFire, waterRidesHome,
  fireTunnel, fireRidesToLamp, fireRidesBack, fireCarriesWater, fireWalksHome,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;

const cases = {
  'Fire stays at home after lighting his lamp': {
    fire: function* (c) {
      yield* fireTunnel(c);
      yield* fireRidesToLamp(c);
      yield* go(c, 10);                                         // the mistake: into his door
      yield* waitFlag(c, 'r1_atIsland');
      yield* until(c, () => at(c, 'water', 11) && c.player('water').grounded === 1, 0, 600, 'Water beside him');
      yield* fireRidesBack(c);                                  // climbs onto her head and rides back
      yield* fireCarriesWater(c);
      yield* fireWalksHome(c);
    },
    water: function* (c) {
      yield* waterDown(c);
      yield* waterDouses(c);
      yield* until(c, () => onHead(c, 'fire', 'water'), 0, 3000, 'Fire on her head');
      yield* go(c, 11);
      c.flag('atIsland');
      yield* until(c, () => c.ent('lamp').s.on === 1 && c.player('fire').grounded === 1 && !onHead(c, 'fire', 'water'), 0, 600, 'Fire off on his island');
      yield* until(c, () => c.player('fire').inDoor === 1, 0, 600, 'Fire at home');
      yield* go(c, 17);
      yield* go(c, 28);                                         // the gate is open, the lava is not
      yield* wait(c, 60);
      yield* go(c, 11);                                         // back for him
      c.flag('r1_atIsland');
      yield* until(c, () => onHead(c, 'fire', 'water'), 0, 600, 'Fire aboard again');
      yield* go(c, 17);
      c.flag('backFromIsland');
      yield* waterRidesHome(c);
    },
  },

  'Water walks into her tunnel with Fire on her head': {
    fire: function* (c) {
      yield* go(c, 25);                                         // the lamp: her trapdoor opens
      yield* go(c, 10);
      c.flag('r2_fireBack');
      yield* climbAboard(c, 'water');
      yield* until(c, () => c.me.grounded === 1 && c.bottom === 14 * TILE && c.player('water').y > 15 * TILE, 0, 600, 'scraped off, and Water gone below');
      yield* fireTunnel(c);
      yield* fireRidesToLamp(c);
      yield* fireRidesBack(c);
      yield* fireCarriesWater(c);
      yield* fireWalksHome(c);
    },
    water: function* (c) {
      yield* until(c, () => c.ent('torch').s.on === 1, 0, 3000, 'the lamp');
      yield* go(c, 9);
      yield* waitFlag(c, 'r2_fireBack');
      yield* until(c, () => onHead(c, 'fire', 'water'), 0, 600, 'Fire on her head');
      yield* go(c, 3);                                          // the mistake: into the tunnel with him
      yield* landBelow(c);
      yield* waterDouses(c);
      yield* waterFerriesFire(c);
      yield* waterRidesHome(c);
    },
  },

  'Fire stands on his flames when Water puts them out': {
    fire: function* (c) {
      yield* go(c, 25);
      yield* go(c, 26.5);                                       // onto the flames themselves
      c.flag('fireAtFlames');
      yield* until(c, () => c.ent('flames').s.gone === 1, 0, 3000, 'the flames to go out');
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= 18 * TILE, 0, 300, 'landing below');
      if (onHead(c, 'fire', 'water')) yield* go(c, 28);         // he landed on her: steps down
      yield* waitFlag(c, 'waterAside');
      yield* fireRidesToLamp(c);
      yield* fireRidesBack(c);
      yield* fireCarriesWater(c);
      yield* fireWalksHome(c);
    },
    water: function* (c) {
      yield* waterDown(c);
      yield* go(c, 16);
      yield* until(c, () => c.me.grounded === 1, 0, 60, 'standing');
      yield* go(c, 27);
      yield* waitFlag(c, 'fireAtFlames');
      yield* jump(c, 0);
      yield* until(c, () => c.ent('flames').s.gone === 1, 0, 300, 'the flames');
      yield* until(c, () => c.me.grounded === 1, 0, 300, 'standing');
      yield* until(c, () => c.player('fire').grounded === 1, 0, 300, 'Fire landed');
      yield* until(c, () => !onHead(c, 'fire', 'water') && c.player('fire').grounded === 1, 0, 300, 'Fire off her head');
      yield* go(c, 17);
      c.flag('waterAside');
      yield* waterFerriesFire(c);
      yield* waterRidesHome(c);
    },
  },

  'Fire carries Water toward the lava before the island': {
    fire: function* (c) {
      yield* fireTunnel(c);
      yield* go(c, 19.5);
      c.flag('r4_fireReady');
      yield* waitFlag(c, 'r4_waterOn');
      yield* go(c, 27.5);                                       // the mistake: the gate is shut
      yield* wait(c, 60);
      yield* go(c, 19.5);
      c.flag('r4_back');
      yield* waitFlag(c, 'r4_off');
      yield* fireRidesToLamp(c);
      yield* fireRidesBack(c);
      yield* fireCarriesWater(c);
      yield* fireWalksHome(c);
    },
    water: function* (c) {
      yield* waterDown(c);
      yield* waterDouses(c);
      yield* waitFlag(c, 'r4_fireReady');
      yield* go(c, 18);
      yield* climbAboard(c, 'fire');
      c.flag('r4_waterOn');
      yield* rideAlong(c, 'fire', () => c.has('r4_back'), 900);
      yield* go(c, 17);                                         // climbs down
      c.flag('r4_off');
      yield* waterFerriesFire(c);
      yield* waterRidesHome(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water']);
  let err = null;
  const tr = process.env.TRACE && name.startsWith(process.env.TRACE) ? (t) => { if (t % 10 === 0) console.log(t, d.state.players.map((p) => `${p.element[0]} ${(p.x / TILE).toFixed(2)},${(p.y / TILE).toFixed(2)} g${p.grounded}`).join(" ")); } : undefined;
  try { d.run(scripts, { maxTicks: 12000, onTick: tr }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
void N;
process.exit(failed ? 1 : 0);
