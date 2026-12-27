// Recovery proofs for Headcount: `node levels/headcount/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. Nothing in the level can be used up (the torch only ever adds a key, and a lit torch never
// shuts a gate for good: every gate it counts wants at least one key), every gate reopens as soon
// as the keys read its number again, and a player who drops into the pit under a shut gate climbs
// out to either side once it opens. The abstract model of the level (every state the keys and
// rooms can be in) has no state from which the exits cannot be reached; these cases show the
// physical version of three of them. Exits non-zero if any case fails.
//
// 1. Air takes the turbine the moment she is through gate 1, before Water and Earth: gate 1 reads
//    two (plate 1 and the turbine) and shuts them in room 0. Air steps off, they come through,
//    Air steps back on.
// 2. Water jumps out of her cellar as soon as Fire is through gate 1, before he is on plate 1:
//    gate 1 reads nothing and shuts her, Earth and Air in. It opens again the moment Fire stands
//    on plate 1. (Sitting back down would do the same.)
// 3. Water steps off plate 2 as soon as the torch is lit, before Earth is through gate 2: gate 2
//    reads one (the turbine) and Earth is shut in room 1. Water steps back on.
import fs from 'node:fs';
import { Director, go, jump, until, wait, waitFlag, TILE } from '../../kit.mjs';
import { solutions, cross, intoCellar, outOfCellar, open, shut, waterFromRoom0, waterOnPlate2, airOnTurbine, fireInRoom1 } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
const inRoom = (c, who, a, b) => { const x = c.player(who).x / TILE; return x > a && x < b && c.player(who).grounded === 1; };

const traps = {
  'Air takes the turbine before Water and Earth are through gate 1': {
    air: function* (c) {
      yield* go(c, 1);
      yield* jump(c, 0);
      yield* until(c, () => c.has('f_on_p1') && c.player('water').y + 30 <= 14 * TILE, 0, 2000, 'water out of her cellar');
      yield* wait(c, 10);
      yield* cross(c, 0);                                   // first through, ahead of Water
      yield* go(c, 11);                                     // the mistake: straight onto the turbine
      c.flag('m_a_on');
      yield* wait(c, 120);
      if (!shut(c, 0)) throw new Error('the mistake did not happen: gate 1 is open');
      yield* go(c, 9.6);                                    // off again (left of the turbine)
      c.flag('m_a_off');
      yield* until(c, () => inRoom(c, 'water', 9, 18) && inRoom(c, 'earth', 9, 18), 0, 3000, 'water and earth through');
      yield* go(c, 11);
      c.flag('a_on_t');
      yield* airOnTurbine(c);
    },
    water: function* (c) {
      yield* intoCellar(c);
      c.flag('w_seated');
      yield* waitFlag(c, 'f_on_p1');
      yield* outOfCellar(c);
      yield* go(c, 4);                                      // lets Air past
      yield* waitFlag(c, 'm_a_on');
      yield* waterFromRoom0(c);                             // waits at the shut gate until Air steps off
    },
    earth: function* (c) {
      yield* go(c, 2.5);
      yield* waitFlag(c, 'm_a_off');
      yield* until(c, () => c.has('w_r1'), 0, 3000, 'water through');
      yield* cross(c, 0);
      yield* go(c, 13);
      yield* jump(c, 0);
      c.flag('e_r1');
      yield* N.earth(c);                                    // (its first steps are already done)
    },
    fire: N.fire,
  },
  'Water leaves her seat before Fire is on plate 1': {
    water: function* (c) {
      yield* intoCellar(c);
      c.flag('w_seated');
      yield* until(c, () => inRoom(c, 'fire', 8.6, 18), 0, 600, 'fire through gate 1');
      yield* outOfCellar(c);                                // the mistake: too soon
      yield* go(c, 7);
      yield* until(c, () => shut(c, 0), 0, 60, 'gate 1 to shut on her');
      c.flag('m_shut');
      yield* waitFlag(c, 'f_on_p1');                        // plate 1 is the key she was missing
      yield* waterFromRoom0(c);
    },
    fire: function* (c) {
      yield* waitFlag(c, 'w_seated');
      yield* cross(c, 0);
      yield* waitFlag(c, 'm_shut');                         // he dawdles...
      yield* wait(c, 60);
      yield* fireInRoom1()(c);                              // ...then takes plate 1
    },
    earth: N.earth, air: N.air,
  },
  'Water steps off plate 2 before Earth is through gate 2': {
    water: function* (c) {
      yield* intoCellar(c);
      c.flag('w_seated');
      yield* waitFlag(c, 'f_on_p1');
      yield* outOfCellar(c);
      yield* cross(c, 0);
      yield* go(c, 17);
      c.flag('w_r1');
      yield* waitFlag(c, 'a_on_t');
      yield* cross(c, 1);
      c.flag('w_r2');
      yield* go(c, 20);
      yield* jump(c, 0);
      yield* waitFlag(c, 'f_off_p1');
      yield* go(c, 25);
      c.flag('w_on_p2');
      yield* waitFlag(c, 'torch');
      yield* go(c, 26.6);                                   // the mistake: off plate 2 too soon
      yield* wait(c, 90);
      if (!shut(c, 1) || inRoom(c, 'earth', 18.5, 28)) throw new Error('the mistake did not happen');
      yield* go(c, 25);                                     // back on: gate 2 reads two again
      yield* waterOnPlate2(c);
    },
    fire: N.fire, earth: N.earth, air: N.air,
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.players.some((p) => p.dead)) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
