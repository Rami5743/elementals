// Recovery proofs for Laid From Home: `node levels/laid_from_home/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody dead.
// Exits non-zero if any case fails.
//
// 1. Water steps off the deck before Fire is across: the bridge folds and the east gate shuts in his face.
//    She walks back out onto it (it grows under her from home again) and he crosses.
// 2. Fire stays home on the deck "to hold the bridge for everyone": the cell needs him in his seat, so it
//    stays shut with Water waiting at it. He walks out (free, from home) and down his crawl to the seat.
// 3. Fire leaves his seat while the stone is still in the cell doorway: the cell door comes down on the
//    stone and on Earth behind it. He goes back into the seat and it opens again.
// 4. Earth takes the stone across without waiting for Fire: Fire is stranded in the east with the bridge
//    gone. Water, already home, walks back out onto the deck and he crosses.
// 5. Earth drops into Water's crawl to see where it goes: he lands on the dry ledge at its mouth and jumps
//    back up through the trapdoor.
import fs from 'node:fs';
import { Director, go, jump, until, wait, waitFlag, TILE, IN_DOWN, IN_LEFT } from '../../kit.mjs';
import {
  scripts as N, waterA, waterB, waterC, fireA, fireB, fireC, fireD, earthA, earthB, upStep, stoneX, CRAWL, FLOOR,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));

const cases = {
  'Water leaves the deck before Fire is across': {
    water: function* (c) {
      yield* waterA(c);
      yield* go(c, 12.5);                                          // the mistake: off the deck, home, at once
      yield* until(c, () => c.ent('eg').s.open === 0, 0, 200, 'the east gate to shut');
      yield* until(c, () => c.player('fire').x > 19 * TILE && c.player('fire').x < 20.5 * TILE, 0, 600, 'fire at the gate');
      yield* wait(c, 60);
      yield* go(c, 14);                                            // back out: the bridge grows under her again
      yield* waterB(c);
      yield* waterC(c);
    },
    fire: function* (c) {
      yield* waitFlag(c, 'water_holds');
      yield* wait(c, 90);                                          // a slow start
      yield* go(c, 19.5);                                          // finds the gate shut
      yield* until(c, () => c.ent('eg').s.open >= 90, 0, 1200, 'the east gate again');
      yield* go(c, 12.5);
      yield* upStep(c, 9);
      yield* until(c, () => c.ent('torch').s.on === 1, 0, 60, 'the torch');
      yield* fireB(c);
      yield* fireC(c);
      yield* fireD(c);
    },
    earth: N.earth,
  },
  'Fire holds the bridge from home instead of sitting in his seat': {
    fire: function* (c) {
      yield* fireA(c);
      yield* until(c, () => c.player('water').x > 18.5 * TILE, 0, 1500, 'water out');
      yield* go(c, 14);                                            // the mistake: holds the deck from home
      yield* until(c, () => c.player('water').x > 27.5 * TILE, 0, 1500, 'water at the cell');
      yield* wait(c, 240);                                         // the cell stays shut
      if (c.ent('cell').s.open > 0) throw new Error('the mistake did not happen: the cell opened');
      yield* fireB(c);                                             // out to the seat after all
      yield* fireC(c);
      yield* fireD(c);
    },
    water: N.water,
    earth: N.earth,
  },
  'Fire leaves his seat with the stone in the cell doorway': {
    fire: function* (c) {
      yield* fireA(c);
      yield* fireB(c);
      yield* until(c, () => stoneX(c) < 29.4, 0, 4000, 'the stone in the doorway');
      yield* go(c, 27.5);                                          // the mistake: out of the seat too soon
      yield* wait(c, 90);
      yield* go(c, 30);                                            // back into it
      yield* fireC(c);
      yield* fireD(c);
    },
    water: N.water,
    earth: N.earth,
  },
  'Earth takes the stone across without Fire': {
    earth: function* (c) {
      yield* earthA(c);
      yield* waitFlag(c, 'water_holds_again');                     // the mistake: does not wait for Fire
      yield* until(c, () => c.ent('stone').s.x <= 11 * TILE + 2, IN_LEFT, 3000, 'the stone onto the scale');
      yield* until(c, () => c.ent('g').s.open >= 28, 0, 600, 'the gate');
      yield* upStep(c, 3);
    },
    fire: function* (c) {
      yield* fireA(c);
      yield* fireB(c);
      yield* fireC(c);
      yield* waitFlag(c, 'water_holds_again');
      yield* until(c, () => c.ent('stone').s.x <= 11 * TILE + 2, 0, 3000, 'the stone on the scale');
      yield* until(c, () => c.ent('eg').s.open >= 90, 0, 1500, 'somebody back on the deck');
      yield* go(c, 14.5);                                          // waits on the deck while Earth goes in
      yield* until(c, () => c.player('earth').x < 7 * TILE, 0, 1500, 'earth in');
      yield* upStep(c, 4);
    },
    water: function* (c) {
      yield* waterA(c);
      yield* waterB(c);
      yield* until(c, () => stoneX(c) < 15.6, 0, 3000, 'the stone on the bridge');
      yield* upStep(c, 8);
      yield* until(c, () => c.ent('g').s.open >= 28 && c.player('earth').x < 13 * TILE, 0, 3000, 'the gate');
      yield* wait(c, 30);
      if (c.player('fire').x < 18 * TILE) throw new Error('the mistake did not happen: fire is not stranded');
      yield* go(c, 12.5);
      yield* go(c, 14);                                            // back out onto the deck for him
      yield* until(c, () => c.player('fire').x < 15.5 * TILE, 0, 1500, 'fire across');
      yield* upStep(c, 2);
    },
  },
  'Earth drops into Water\'s crawl': {
    earth: function* (c) {
      yield* earthA(c);
      yield* go(c, 22);                                            // the mistake: down the trapdoor
      yield* until(c, () => c.me.grounded === 1 && c.bottom === CRAWL, IN_DOWN, 120, 'the crawl mouth');
      yield* jump(c, 0);                                           // back up through it
      yield* until(c, () => c.me.grounded === 1 && c.bottom === FLOOR, 0, 60, 'back up on the floor');
      yield* go(c, 20.5);
      yield* earthB(c);
    },
    fire: N.fire,
    water: N.water,
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.players.some((p) => p.dead)) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
