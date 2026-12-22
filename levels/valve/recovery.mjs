// Recovery proofs for Valve: `node levels/valve/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. Nothing in the level can kill anyone by accident: the only liquid is the well, and the wind
// over it is still only while something sits in it, so Air is never over an empty well without
// wind. Exits non-zero if any case fails.
//
// 1. Water climbs out of the well while Air is still falling: Air is blown back up. Water sits
//    again and Air comes down.
// 2. Air walks back into the wind before Water is aboard and is blown upstairs alone. Water sits
//    again, Air comes down again.
// 3. Water, upstairs, walks into the shaft's mouth before the crate is in and falls into the well.
//    Air comes down onto her and carries her up the plain wind again.
// 4. Water sits in the well (to let Air down at the end) while Air pushes the crate in: it lands on
//    Water's head. She walks into the one-tile nook at the east end, which scrapes it off, and
//    pushes it west into the well; Air comes down the dead shaft, carries Water up the plain wind,
//    and comes down the dead shaft again.
// 5. After the crate is in, Water falls down the dead shaft. Air carries her up the plain wind and
//    comes down again.
import fs from 'node:fs';
import { climbOnto, rideAlong } from '../_lib.mjs';
import { Director, go, jump, until, wait, waitFlag, TILE, IN_LEFT, IN_RIGHT } from '../../kit.mjs';
import {
  WELL, GALLERY, windOn, hopTo, waterSits, waterOut, waterRidesUp, waterDouses,
  airDropsIn, airCarriesUp, airDropsTheCrate, airOverCrate, airHome,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const upstairs = (c, who) => c.player(who).y + 30 <= GALLERY;

/** Air, downstairs on the west side: wait for Water to climb on, carry her up, and drop again. */
function* airFerries(c, tag) {
  yield* go(c, 15);
  c.flag(`${tag}Ready`);
  yield* waitFlag(c, `${tag}Aboard`);
  yield* airCarriesUp(c);
  c.flag(`${tag}Up`);
}
/** Steer to the shaft's centre (x=20) until `done`. */
function* centreInShaft(c, done, max = 600) {
  for (let t = 0; t < max; t++) {
    if (done()) return;
    const d = WELL * TILE + TILE / 2 - c.cx;
    yield Math.abs(d) < 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
  throw new Error(`${c.me.element} stuck by the shaft`);
}
/** Water, upstairs west of the mouth: walk into it and fall to the well (or whatever is in it). */
function* waterFallsIn(c) {
  yield* until(c, () => c.tx >= WELL - 0.2, IN_RIGHT, 300, 'the mistake: into the mouth');
  yield* centreInShaft(c, () => c.me.grounded === 1 && c.bottom > 18 * TILE);
}
function* waterBoards(c, tag) {
  yield* waitFlag(c, `${tag}Ready`);
  yield* go(c, 17);
  yield* climbOnto(c, 'air');
  c.flag(`${tag}Aboard`);
  yield* rideAlong(c, 'air', () => c.has(`${tag}Up`), 1800);
}

const cases = {
  'Water climbs out of the well while Air is still falling': {
    water: function* (c) {
      yield* waterSits(c);
      c.flag('sat');
      yield* until(c, () => c.player('air').y > 11 * TILE, 0, 600, 'Air on her way down');
      yield* waterOut(c); // the mistake: the wind blows again
      yield* until(c, () => c.player('air').y < 8 * TILE, 0, 600, 'Air blown back up');
      yield* waterSits(c); // sit again
      yield* waitFlag(c, 'airOff');
      yield* waterOut(c);
      c.flag('waterOut');
      yield* waterBoards(c, 'r');
      yield* jump(c, 0);
      yield* waterDouses(c);
      yield* go(c, 5);
    },
    air: function* (c) {
      yield* waitFlag(c, 'sat');
      yield* airDropsIn(c);
      yield* hopTo(c, 15);
      c.flag('airOff');
      yield* waitFlag(c, 'waterOut');
      yield* airFerries(c, 'r');
      yield* waitFlag(c, 'doused');
      yield* until(c, () => c.player('water').x < 19 * TILE, 0, 600, 'Water back over the mouth');
      yield* airDropsTheCrate(c);
      yield* airHome(c);
    },
  },

  'Air walks back into the wind before Water is aboard': {
    water: function* (c) {
      yield* waterSits(c);
      c.flag('sat');
      yield* waitFlag(c, 'airOff');
      yield* waterOut(c);
      c.flag('waterOut');
      yield* until(c, () => upstairs(c, 'air'), 0, 600, 'Air blown upstairs');
      yield* waterSits(c); // sit again
      c.flag('sat2');
      yield* waitFlag(c, 'airOff2');
      yield* waterOut(c);
      c.flag('waterOut2');
      yield* waterBoards(c, 'r');
      yield* jump(c, 0);
      yield* waterDouses(c);
      yield* go(c, 5);
    },
    air: function* (c) {
      yield* waitFlag(c, 'sat');
      yield* airDropsIn(c);
      yield* hopTo(c, 15);
      c.flag('airOff');
      yield* waitFlag(c, 'waterOut');
      yield* jump(c, 1, { steerUntil: WELL - 0.5 }); // the mistake: over Water and into the wind
      yield* centreInShaft(c, () => c.bottom < GALLERY - 8);
      yield* until(c, () => c.bottom < GALLERY - 8, 0, 600, 'up the shaft');
      yield* until(c, () => c.me.grounded === 1 && c.bottom === GALLERY, IN_LEFT, 300, 'onto the gallery');
      yield* waitFlag(c, 'sat2');
      yield* airDropsIn(c);
      yield* hopTo(c, 15);
      c.flag('airOff2');
      yield* waitFlag(c, 'waterOut2');
      yield* airFerries(c, 'r');
      yield* waitFlag(c, 'doused');
      yield* until(c, () => c.player('water').x < 19 * TILE, 0, 600, 'Water back over the mouth');
      yield* airDropsTheCrate(c);
      yield* airHome(c);
    },
  },

  'Water falls down the shaft before the crate is in': {
    water: function* (c) {
      yield* waterSits(c);
      c.flag('sat');
      yield* waitFlag(c, 'airOff');
      yield* waterOut(c);
      c.flag('waterOut');
      yield* waterBoards(c, 'r');
      yield* jump(c, 0);
      yield* waterDouses(c);
      yield* waterFallsIn(c); // the mistake: down into the well
      c.flag('fell');
      yield* waitFlag(c, 'airOff3');
      yield* waterOut(c);
      c.flag('waterOut3');
      yield* waterBoards(c, 's');
      yield* go(c, 5);
    },
    air: function* (c) {
      yield* waitFlag(c, 'sat');
      yield* airDropsIn(c);
      yield* hopTo(c, 15);
      c.flag('airOff');
      yield* waitFlag(c, 'waterOut');
      yield* airFerries(c, 'r');
      yield* waitFlag(c, 'fell');
      yield* until(c, () => !windOn(c), 0, 300, 'Water in the well');
      yield* airDropsIn(c); // onto Water's head
      yield* hopTo(c, 15);
      c.flag('airOff3');
      yield* waitFlag(c, 'waterOut3');
      yield* airFerries(c, 's');
      yield* airDropsTheCrate(c);
      yield* airHome(c);
    },
  },

  'Water sits in the well while Air pushes the crate in': {
    water: function* (c) {
      yield* waterSits(c);
      c.flag('sat');
      yield* waitFlag(c, 'airOff');
      yield* waterOut(c);
      c.flag('waterOut');
      yield* waterBoards(c, 'r');
      yield* jump(c, 0);
      yield* waterDouses(c);
      yield* waterFallsIn(c); // the mistake: back into the well to sit
      c.flag('satAgain');
      yield* until(c, () => c.ent('crate').s.y > 17 * TILE, 0, 900, 'the crate on her head');
      yield* hopTo(c, 22); // out of the well to the east, wearing the crate
      yield* until(c, () => c.tx >= 38.4, IN_RIGHT, 900, 'into the nook'); // the nook scrapes it off
      yield* until(c, () => c.ent('crate').s.y > 19 * TILE, IN_LEFT, 1200, 'the crate pushed into the well');
      yield* until(c, () => !windOn(c), 0, 120, 'the crate seated');
      yield* go(c, 22);
      c.flag('seated');
      yield* waitFlag(c, 'tReady');
      yield* hopTo(c, 18); // over the crate in the well
      yield* go(c, 17);
      yield* climbOnto(c, 'air');
      c.flag('tAboard');
      yield* rideAlong(c, 'air', () => c.has('tUp'), 1800);
      yield* go(c, 5);
    },
    air: function* (c) {
      yield* waitFlag(c, 'sat');
      yield* airDropsIn(c);
      yield* hopTo(c, 15);
      c.flag('airOff');
      yield* waitFlag(c, 'waterOut');
      yield* airFerries(c, 'r');
      yield* waitFlag(c, 'satAgain');
      yield* airDropsTheCrate(c); // onto Water's head
      yield* waitFlag(c, 'seated');
      yield* airDropsIn(c); // down the dead shaft onto the crate
      yield* hopTo(c, 15);
      c.flag('tReady');
      yield* waitFlag(c, 'tAboard');
      yield* airCarriesUp(c);
      c.flag('tUp');
      yield* airHome(c);
    },
  },

  'Water falls down the dead shaft after the crate is in': {
    water: function* (c) {
      yield* waterSits(c);
      c.flag('sat');
      yield* waitFlag(c, 'airOff');
      yield* waterOut(c);
      c.flag('waterOut');
      yield* waterBoards(c, 'r');
      yield* jump(c, 0);
      yield* waterDouses(c);
      yield* until(c, () => c.player('air').x > 22 * TILE && c.player('air').y > 15 * TILE, 0, 1200, 'Air down');
      yield* waterFallsIn(c); // the mistake: down the dead shaft
      c.flag('fell');
      yield* waitFlag(c, 'uReady');
      yield* hopTo(c, 18);
      yield* go(c, 17);
      yield* climbOnto(c, 'air');
      c.flag('uAboard');
      yield* rideAlong(c, 'air', () => c.has('uUp'), 1800);
      yield* go(c, 5);
    },
    air: function* (c) {
      yield* waitFlag(c, 'sat');
      yield* airDropsIn(c);
      yield* hopTo(c, 15);
      c.flag('airOff');
      yield* waitFlag(c, 'waterOut');
      yield* airFerries(c, 'r');
      yield* waitFlag(c, 'doused');
      yield* until(c, () => c.player('water').x < 19 * TILE, 0, 600, 'Water back over the mouth');
      yield* airDropsTheCrate(c);
      yield* until(c, () => !windOn(c), 0, 300, 'the crate in the well');
      yield* airDropsIn(c);
      yield* hopTo(c, 24);
      yield* waitFlag(c, 'fell');
      yield* until(c, () => c.player('water').grounded === 1, 0, 300, 'Water landed');
      yield* hopTo(c, 17); // back west over the crate
      yield* go(c, 15);
      c.flag('uReady');
      yield* waitFlag(c, 'uAboard');
      yield* airCarriesUp(c);
      c.flag('uUp');
      yield* airHome(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['water', 'air']);
  let err = null;
  const trace = process.env.TRACE && name.startsWith(process.env.TRACE) ? (t) => {
    if (t % 10) return;
    const e = (id) => d.state.ents[d.world.ents.findIndex((x) => x.id === id)];
    console.log(t, d.state.players.map((p) => `${p.element[0]} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join(' '),
      'wind', e('wind').on, 'crate', (e('crate').x / TILE).toFixed(1), (e('crate').y / TILE).toFixed(1));
  } : undefined;
  try { d.run(scripts, { maxTicks: 12000, onTick: trace }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
