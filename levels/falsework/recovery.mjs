// Recovery proofs for Falsework: `node levels/falsework/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. There is no liquid anywhere: a mistake drops people (and the crate) into the pit, and the
// pit always has a way out: the lift, which rises whenever anything stands on it, back to the start
// bank. Exits non-zero if any case fails.
//
// 1. Air steps off the falsework too early, before Earth is on the far half: the near half falls
//    with Fire and Water on it. They ride the lift up, Air sits down again, they load the near half
//    again, and Earth (waiting on the far bank) carries on.
// 2. Earth steps off the far half before Water has crossed: the near half falls with Air, Water and
//    the crate. Air rides up first and waits west of the lift, Water pushes the crate onto the lift
//    and follows; Air pushes the crate along the start bank, Water holds the falsework, Air takes
//    the crate back onto the near half and stands beside it, and Earth comes back onto the far half.
// 4. Air crosses instead of staying as the last load, and Water is stranded on the near half. Air
//    walks back over the far half (over Earth), over the crate and over Water, onto the near half's
//    other plate, and Water crosses.
// 3. Earth walks out onto the far half before Fire and Water are on the near half: it is not there
//    and he falls. He rides the lift up and starts again.
import fs from 'node:fs';
import { Director, go, jump, until, wait, waitFlag, TILE, IN_LEFT, IN_RIGHT } from '../../kit.mjs';
import { pushUntilStuck, pushTo } from '../_lib.mjs';
import {
  solutions, up, hopRight, home, liftUp, airHold, airLast, airFallHome, earthOn, earthCross, earthCrate,
  earthEnd, fireOn, fireOver, waterOn, waterOver,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
const BANK = 14 * TILE, PIT = 20 * TILE;
const inPit = (c) => c.me.grounded === 1 && c.bottom === PIT;
function* hopLeft(c, x) {
  yield* jump(c, -1, { steerUntil: x });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
}

const cases = {
  'Air leaves the falsework before Earth is on the far half': {
    air: function* (c) {
      yield* airHold(c);
      yield* waitFlag(c, 'earthAtC');
      yield* go(c, 7);                                          // the mistake: off the plate
      yield* until(c, () => !up(c, 'near') && c.ent('near').s.open > 100, 0, 200, 'the near half to fall');
      yield* go(c, 5);                                          // sits down again at once
      yield* until(c, () => up(c, 'near'), 0, 600, 'the near half');
      yield* airLast(c);
    },
    fire: function* (c) {
      yield* fireOn(c);
      yield* until(c, () => inPit(c), 0, 600, 'Fire to fall');
      yield* liftUp(c);
      c.flag('r1_fireBack');
      yield* go(c, 13);                                         // over Air on her plate, back onto the near half
      c.flag('r1_fireOn');
      yield* fireOver(c);
    },
    water: function* (c) {
      yield* waterOn(c);
      yield* until(c, () => inPit(c), 0, 600, 'Water to fall');
      yield* until(c, () => c.has('r1_fireBack'), 0, 2000, 'Fire to go up first');
      yield* liftUp(c);
      yield* waitFlag(c, 'r1_fireOn');
      yield* go(c, 12);
      yield* waterOver(c);
    },
    earth: function* (c) {
      yield* earthOn(c);
      yield* earthCross(c);
      yield* until(c, () => !up(c, 'far'), 0, 300, 'the far half to fall');
      yield* waitFlag(c, 'r1_fireOn');
      yield* earthCrate(c);                                     // waits for the far half and its gate
      yield* earthEnd(c);
    },
  },

  'Earth steps off the far half before Water has crossed': {
    air: function* (c) {
      yield* airHold(c);
      yield* waitFlag(c, 'earthOnFar');
      yield* go(c, 11);
      c.flag('airOn');
      yield* until(c, () => inPit(c), 0, 600, 'Air to fall');
      yield* liftUp(c, -1);                                     // up first, and off to the west of the lift
      c.flag('r2_airTop');
      yield* until(c, () => c.ent('crate').s.y < BANK && c.ent('crate').s.x < 3 * TILE, 0, 3000, 'the crate up the lift');
      yield* until(c, () => c.ent('crate').s.x >= 9 * TILE, IN_RIGHT, 600, 'the crate along the start bank');
      yield* go(c, 7.5);                                        // out of the way of the falsework
      yield* waitFlag(c, 'r2_fw');
      yield* until(c, () => c.ent('crate').s.x >= 14 * TILE, IN_RIGHT, 600, 'the crate onto the near half');
      yield* go(c, 11);                                         // and beside it, the other plate
      c.flag('r2_ready');
      yield* airFallHome(c);
    },
    water: function* (c) {
      yield* waterOn(c);
      yield* waitFlag(c, 'airOn');
      yield* until(c, () => inPit(c), 0, 600, 'Water to fall');
      yield* waitFlag(c, 'r2_airTop');
      const crate = c.ent('crate').s;
      if (crate.x < c.me.x) throw new Error('expected the crate east of Water');
      yield* go(c, crate.x / TILE - 1.2, { tol: 4 });
      yield* hopRight(c, crate.x / TILE + 2);                   // round to its east side
      yield* until(c, () => c.ent('lift').s.y === PIT, 0, 2000, 'the lift at the bottom');
      yield* until(c, () => c.ent('crate').s.y < PIT - 40, IN_LEFT, 1200, 'the crate onto the lift');
      yield* liftUp(c);
      yield* go(c, 5);                                          // the falsework
      yield* until(c, () => up(c, 'near'), 0, 600, 'the near half');
      c.flag('r2_fw');
      yield* waitFlag(c, 'r2_ready');
      yield* until(c, () => c.player('earth').x / TILE > 15 && c.player('earth').grounded === 1 && up(c, 'near') && c.ent('far_plate').s.on === 1, 0, 1500, 'Earth back on the far half');
      yield* go(c, 12.5);
      yield* hopRight(c, 16);                                   // over the crate
      yield* hopRight(c, 20);                                   // over Earth
      c.flag('waterOver');
      yield* home(c, 30);
      yield* go(c, 34);
    },
    earth: function* (c) {
      yield* earthOn(c);
      yield* earthCross(c);
      yield* earthCrate(c);
      yield* waitFlag(c, 'fireOver');
      yield* go(c, 18);
      c.flag('earthOnFar');
      yield* waitFlag(c, 'airOn');
      yield* wait(c, 40);
      yield* go(c, 23);                                         // the mistake: off before Water is over
      yield* until(c, () => !up(c, 'near'), 0, 200, 'the near half to fall');
      yield* waitFlag(c, 'r2_ready');
      yield* until(c, () => up(c, 'far') && c.ent('gate').s.open >= 96, 0, 1500, 'the far half again');
      yield* go(c, 18);                                         // back onto the far half
      yield* waitFlag(c, 'waterOver');
      yield* home(c, 33);
    },
    fire: N.fire,
  },

  'Earth walks onto the far half before it is there': {
    earth: function* (c) {
      yield* waitFlag(c, 'fw');
      yield* go(c, 14);
      yield* until(c, () => inPit(c), IN_RIGHT, 300, 'Earth to fall');   // the mistake
      yield* liftUp(c);
      yield* go(c, 14);
      c.flag('earthOn');
      yield* earthCross(c);
      yield* earthCrate(c);
      yield* earthEnd(c);
    },
    fire: N.fire, water: N.water, air: N.air,
  },

  'Air crosses instead of staying, and Water is stranded': {
    air: function* (c) {
      yield* airHold(c);
      yield* waitFlag(c, 'earthOnFar');
      yield* go(c, 10.5);
      yield* hopRight(c, 13);                                   // over Water
      yield* hopRight(c, 16);                                   // over the crate
      yield* hopRight(c, 20);                                   // over Earth: on the far bank
      yield* go(c, 22);
      yield* wait(c, 60);                                       // ...and Water cannot follow
      yield* go(c, 20);
      yield* hopLeft(c, 16.5);                                  // back over Earth onto the far half
      yield* hopLeft(c, 13);                                    // over the crate
      yield* hopLeft(c, 11);                                    // over Water, onto the left-hand plate
      yield* go(c, 11);
      c.flag('airOn');
      yield* airFallHome(c);
    },
    water: function* (c) {
      yield* waterOn(c);
      yield* waitFlag(c, 'airOn');
      yield* waterOver(c);
    },
    fire: N.fire, earth: N.earth,
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  const trace = process.env.TRACE && name.startsWith(process.env.TRACE) ? (t) => {
    if (t % 10) return;
    const e = (id) => d.state.ents[d.world.ents.findIndex((x) => x.id === id)];
    console.log(t, d.state.players.map((p) => `${p.element[0]} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join(' '),
      'near', e('near').open, 'far', e('far').open, 'crate', (e('crate').x / TILE).toFixed(1), (e('crate').y / TILE).toFixed(1));
  } : undefined;
  try { d.run(scripts, { maxTicks: 12000, onTick: trace }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
