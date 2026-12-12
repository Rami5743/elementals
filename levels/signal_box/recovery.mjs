// Recovery proofs for Signal Box: `node levels/signal_box/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. Exits non-zero if any case fails.
//
// 1. Earth heads east at the very start (his stone is there): the stall is shut, and while Water
//    holds the points the east ice can thaw behind him. He waits for the torch and for the box to
//    be empty (the east ice is then sure to hold), comes home, rides Air to the seat, and goes east
//    again.
// 2. Earth rides Air to the scale before Fire has lit the torch: the stall stays shut (it opens
//    only for both keys at once) and the stone will not move. He comes back once the torch is lit,
//    drops onto Air again, and the stall latches open.
// 3. Water climbs off Air before Fire has crossed: the west ice thaws in front of him. She drops
//    back onto Air under the west grating and Air carries her to the seat again.
// 4. Air jumps out of the box early, and Water, coming back for the second throw, drops through the
//    west grating onto the bare rock. She steps aside under the roof; Air drops back in beside her
//    and she climbs on from there.
import fs from 'node:fs';
import { Director, IN_RIGHT, TILE, drop, go, jump, until, wait, waitFlag } from '../../kit.mjs';
import { climbOnto } from '../_lib.mjs';
import {
  solutions, BOX, on, torchLit, waitFor, intoCellar, airIntoBox, airCarry, dropOntoAir,
  outOfBox, waterCarriesFire, fireWest, fireLights, fireHome, earthScale, earthStone,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;

/** Air's part from "Water is out after the first throw" to the end, carrying Earth `times` times. */
function* airFromEarthToEnd(c, times = 1) {
  for (let k = 1; k <= times; k++) {
    yield* go(c, 23); c.flag(k === 1 ? 'airAt22' : `airAt22_${k}`);
    yield* waitFlag(c, k === 1 ? 'earthOnAir' : `earthOnAir_${k}`);
    if (k < times) {
      yield* airCarry(c, 20, () => on(c, 'scale'), 'the scale');
      yield* wait(c, 20);
    } else {
      yield* airCarry(c, 20, () => c.ent('stall').s.open >= 32, 'the stall to open');
      yield* go(c, 18); // Earth's gem
    }
    yield* go(c, 23); c.flag(k === 1 ? 'airAt22b' : `airAt22b_${k}`);
    yield* waitFlag(c, k === 1 ? 'earthOut' : `earthOut_${k}`);
  }
  yield* go(c, 17);
  yield* waitFlag(c, 'waterOnAir2');
  yield* airCarry(c, 20, () => on(c, 'pad'), 'the pad again');
  yield* waitFlag(c, 'fireHome');
  yield* go(c, 17); c.flag('airAt18b');
  yield* waitFlag(c, 'waterOut2');
  yield* jump(c, 0);
  yield* intoCellar(c, 26);
}
function* airStart(c) {
  yield* waitFor(c, () => on(c, 'east_ice'), 'the east crossing');
  yield* go(c, 34);
  yield* airIntoBox(c);
}
function* waterSecondHalf(c) {
  yield* go(c, 16);
  yield* waitFlag(c, 'earthHome');
  yield* dropOntoAir(c, 17);
  c.flag('waterOnAir2');
  yield* waitFlag(c, 'airAt18b');
  yield* outOfBox(c);
  c.flag('waterOut2');
  yield* intoCellar(c, 27);
}

const cases = {
  'Earth heads east at the start, before his key': {
    earth: function* (c) {
      yield* waitFor(c, () => c.has('airLeftEast') && c.player('air').x < 29 * TILE, 'Air back from her gem');
      yield* waitFor(c, () => on(c, 'east_ice'), 'the east crossing');
      yield* go(c, 35); // the mistake: off to the stone at once
      c.flag('earthEast');
      yield* until(c, () => c.ent('stone').s.x > 36 * TILE, IN_RIGHT, 40, 'a push at the shut stall');
      if (c.ent('stall').s.open > 0) throw new Error('the mistake did not happen: the stall is open');
      yield* waitFor(c, () => on(c, 'east_ice') && torchLit(c) && c.has('waterOut1'), 'the torch, and the box empty');
      yield* earthScale(c);
      yield* earthStone(c);
    },
    air: function* (c) {
      yield* waitFor(c, () => on(c, 'east_ice'), 'the east crossing');
      yield* go(c, 34);
      c.flag('airLeftEast');
      yield* airIntoBox(c);
      yield* waitFlag(c, 'waterOnAir');
      yield* airCarry(c, 20, () => on(c, 'pad'), 'the pad');
      yield* waitFlag(c, 'fireWest');
      yield* go(c, 17); c.flag('airAt18');
      yield* airFromEarthToEnd(c);
    },
    water: function* (c) { yield* waitFlag(c, 'earthEast'); yield* N.water(c); },
    fire: N.fire,
  },

  'Earth rides Air to the scale before the torch is lit': {
    earth: function* (c) {
      yield* waitFor(c, () => c.has('airAt18') && c.has('waterOut1'), 'the box free');
      yield* dropOntoAir(c, 23); // the mistake: the torch is still out
      c.flag('earthOnAir');
      yield* waitFlag(c, 'airAt22b');
      yield* outOfBox(c);
      c.flag('earthOut');
      yield* waitFor(c, () => on(c, 'east_ice'), 'the east crossing');
      yield* go(c, 35);
      yield* until(c, () => c.ent('stone').s.x > 36 * TILE, IN_RIGHT, 60, 'a push at the shut stall');
      if (c.ent('stall').s.open > 0) throw new Error('the mistake did not happen: the stall opened');
      yield* waitFor(c, () => torchLit(c), 'the torch');
      yield* go(c, 24); // home over the east ice, which holds while the box is empty
      yield* dropOntoAir(c, 23); // the scale again, now with the torch lit
      c.flag('earthOnAir_2');
      yield* waitFlag(c, 'airAt22b_2');
      yield* outOfBox(c);
      c.flag('earthOut_2');
      yield* earthStone(c);
    },
    air: function* (c) {
      yield* airStart(c);
      yield* waitFlag(c, 'waterOnAir');
      yield* airCarry(c, 20, () => on(c, 'pad'), 'the pad');
      yield* waitFlag(c, 'fireWest');
      yield* go(c, 17); c.flag('airAt18');
      yield* airFromEarthToEnd(c, 2);
    },
    water: function* (c) {
      yield* dropOntoAir(c, 17);
      c.flag('waterOnAir');
      yield* waitFlag(c, 'airAt18');
      yield* outOfBox(c);
      c.flag('waterOut1');
      yield* waitFlag(c, 'earthOut'); // she lingers in the hub while Earth uses the seat
      yield* waterCarriesFire(c);
      yield* waterSecondHalf(c);
    },
    fire: N.fire,
  },

  'Water climbs off Air before Fire has crossed': {
    fire: function* (c) {
      yield* waitFlag(c, 'firstThrowMissed'); // Fire dawdles past the first throw
      yield* fireWest(c);
      yield* fireLights(c);
      yield* fireHome(c);
      yield* intoCellar(c, 28);
    },
    water: function* (c) {
      yield* dropOntoAir(c, 17);
      c.flag('waterOnAir');
      yield* waitFor(c, () => on(c, 'pad'), 'the pad');
      yield* waitFlag(c, 'airBack17');
      yield* outOfBox(c); // the mistake: off before Fire is across
      yield* waitFor(c, () => !on(c, 'west_ice'), 'the west ice to thaw');
      c.flag('firstThrowMissed');
      yield* dropOntoAir(c, 17); // back onto Air under the west grating
      c.flag('waterOnAirAgain');
      yield* waitFlag(c, 'airAt18');
      yield* outOfBox(c);
      c.flag('waterOut1');
      yield* waterCarriesFire(c);
      yield* waterSecondHalf(c);
    },
    air: function* (c) {
      yield* airStart(c);
      yield* waitFlag(c, 'waterOnAir');
      yield* airCarry(c, 20, () => on(c, 'pad'), 'the pad');
      yield* go(c, 17); c.flag('airBack17');
      yield* waitFlag(c, 'waterOnAirAgain');
      yield* airCarry(c, 20, () => on(c, 'pad'), 'the pad');
      yield* waitFlag(c, 'fireWest');
      yield* go(c, 17); c.flag('airAt18');
      yield* airFromEarthToEnd(c);
    },
    earth: N.earth,
  },

  'Air leaves the box early and Water drops onto the bare rock': {
    air: function* (c) {
      yield* airStart(c);
      yield* waitFlag(c, 'waterOnAir');
      yield* airCarry(c, 20, () => on(c, 'pad'), 'the pad');
      yield* waitFlag(c, 'fireWest');
      yield* go(c, 17); c.flag('airAt18');
      yield* go(c, 23); c.flag('airAt22');
      yield* waitFlag(c, 'earthOnAir');
      yield* airCarry(c, 20, () => c.ent('stall').s.open >= 32, 'the stall to open');
      yield* go(c, 18);
      yield* go(c, 23); c.flag('airAt22b');
      yield* waitFlag(c, 'earthOut');
      yield* jump(c, 0); // the mistake: out of the box, up through the east grating
      yield* go(c, 21);
      yield* waitFlag(c, 'waterStuck');
      yield* go(c, 17);
      yield* drop(c); // back in, onto the rock beside her
      yield* until(c, () => c.me.grounded === 1 && c.bottom === BOX, 0, 200, 'Air back in the box');
      c.flag('airBackIn');
      yield* waitFlag(c, 'waterOnAir2');
      yield* airCarry(c, 20, () => on(c, 'pad'), 'the pad again');
      yield* waitFlag(c, 'fireHome');
      yield* go(c, 17); c.flag('airAt18b');
      yield* waitFlag(c, 'waterOut2');
      yield* jump(c, 0);
      yield* intoCellar(c, 26);
    },
    water: function* (c) {
      yield* dropOntoAir(c, 17);
      c.flag('waterOnAir');
      yield* waitFlag(c, 'airAt18');
      yield* outOfBox(c);
      c.flag('waterOut1');
      yield* waterCarriesFire(c);
      yield* go(c, 16);
      yield* waitFlag(c, 'earthHome');
      yield* go(c, 17);
      yield* drop(c); // nobody under the grating: onto the bare rock
      yield* until(c, () => c.me.grounded === 1 && c.bottom === BOX, 0, 200, 'Water on the rock');
      yield* go(c, 16); // aside, under the roof
      c.flag('waterStuck');
      yield* waitFlag(c, 'airBackIn');
      yield* climbOnto(c, 'air');
      c.flag('waterOnAir2');
      yield* waitFlag(c, 'airAt18b');
      yield* outOfBox(c);
      c.flag('waterOut2');
      yield* intoCellar(c, 27);
    },
    fire: N.fire, earth: N.earth,
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.players.some((p) => p.dead)) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
