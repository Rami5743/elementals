// Recovery proofs for Staggered Start: `node levels/staggered_start/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it, and must still win with nobody dead. Exits
// non-zero if any case fails.
//
// Why nothing can be lost:
// - The belt runs home (west) whenever the turbine is still, so the stones always come back, and
//   the gates only open while the turbine runs, so a stone on its way home opens nothing.
// - Two crates ride between the stones. When the brake comes down on the stones' way home it rests
//   on a crate (28 px), and the trailing stone (30 px) cannot pass under it, so sitting through one
//   homecoming always puts one stone behind the brake and the other in front of it.
// - Whoever is caught between two gates drops through a one-way lid into the yard and climbs the
//   stair back up. Nobody can die: there is no sludge, and the only water is under Water's own lid.
//
// 1. Air spins before the stones are home: all of them ride out together with the trailing stone
//    outside the brake. Gate B opens, gate A never does. Both drop back to the yard, Water sits
//    while the stones come home, and the intended order follows.
// 2. Water lets the second stone go the moment the turbine spins: gate A opens for it before gate
//    B has opened at all. Both are caught between B and A, drop back, and try again.
// 3. Water stands up before the stones are home: the trailing stone stops outside the brake. She
//    sits again (the belt still runs home), and the intended order follows.
import fs from 'node:fs';
import { Director, IN_DOWN, IN_LEFT, TILE, go, until, wait } from '../../kit.mjs';
import {
  air as airIntended, airToTheTurbine, airSpins, airGates, waterToTheSeat, waterLetsThemHome,
  waterReleasesAndRuns, leadOnPlateA, climb, up, sit, standUp, through, home,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const T = TILE;
const turbineStill = (c) => c.ent('turbine').s.on === 0;

/** From the middle stretch, down through the one-way lid at x=25 into the yard. */
function* dropBack(c) {
  yield* go(c, 25, { tol: 3 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * T, IN_DOWN, 300, 'down into the yard');
}
/** From the yard floor east of the stair, back up onto the landing. */
function* yardToLanding(c) {
  yield* go(c, 12.2);
  yield* up(c, 10.5, 16);
  yield* up(c, 12.5, 14);
  yield* up(c, 14.5, 12);
  yield* up(c, 16.5, 11);
}
/** From the yard floor back onto the seat block. */
function* yardToSeat(c) {
  yield* go(c, 10.6);
  yield* up(c, 9.4, 16);
}
/** Water waits in front of gate B for Air, and gives up once the turbine has run down. */
function* waterFollowsUntilStuck(c) {
  yield* go(c, 9.6);
  yield* climb(c);
  yield* through(c, 'gateB', 22, 2);
  c.flag('wThroughB');
  yield* until(c, () => turbineStill(c), 0, 2000, 'the turbine to run down');
}

const cases = {
  'Air spins before the stones are home': {
    air: function* (c) {
      yield* airToTheTurbine(c);
      yield* airSpins(c);                                       // too soon
      yield* through(c, 'gateB', 22);
      yield* go(c, 26.5);
      yield* until(c, () => c.has('wThroughB'), 0, 1500, 'water through B');
      yield* until(c, () => turbineStill(c), 0, 2000, 'the turbine to run down');
      yield* wait(c, 30);
      yield* dropBack(c);
      yield* yardToLanding(c);
      yield* go(c, 20);
      yield* until(c, () => c.has('home'), 0, 2400, 'the stones to come home');
      yield* airSpins(c);
      yield* airGates(c);
    },
    water: function* (c) {
      yield* waterToTheSeat(c);
      yield* until(c, () => c.has('spun'), 0, 1500, 'the turbine');
      yield* waterFollowsUntilStuck(c);
      yield* dropBack(c);
      yield* yardToSeat(c);
      c.dir.flags.delete('spun');
      yield* waterLetsThemHome(c);
      yield* waterReleasesAndRuns(c, () => leadOnPlateA(c));
    },
  },
  'Water lets the second stone go at once': {
    air: function* (c) {
      yield* airToTheTurbine(c);
      yield* until(c, () => c.has('home'), 0, 900, 'the stones to come home');
      yield* airSpins(c);
      yield* through(c, 'gateB', 22);
      yield* go(c, 26.5);
      yield* until(c, () => c.has('wThroughB'), 0, 1500, 'water through B');
      yield* until(c, () => turbineStill(c), 0, 2000, 'the turbine to run down');
      yield* wait(c, 30);
      c.dir.flags.delete('home');
      yield* dropBack(c);
      yield* yardToLanding(c);
      yield* go(c, 20);
      yield* until(c, () => c.has('home'), 0, 2400, 'the stones to come home again');
      yield* airSpins(c);
      yield* airGates(c);
    },
    water: function* (c) {
      yield* waterToTheSeat(c);
      yield* waterLetsThemHome(c);
      yield* until(c, () => c.has('spun'), 0, 1500, 'the turbine');
      yield* sit(c);                                            // too soon
      yield* until(c, () => c.ent('stoneT').s.x > 2 * T + 4, 0, 60, 'the trailing stone away');
      yield* standUp(c);
      yield* waterFollowsUntilStuck(c);
      yield* wait(c, 60);
      yield* dropBack(c);
      yield* yardToSeat(c);
      c.dir.flags.delete('spun');
      yield* waterLetsThemHome(c);
      yield* waterReleasesAndRuns(c, () => leadOnPlateA(c));
    },
  },
  'Water stands up before the stones are home': {
    air: airIntended,
    water: function* (c) {
      yield* waterToTheSeat(c);
      yield* sit(c);
      yield* wait(c, 4);
      yield* standUp(c);                                        // too soon: the stone stops outside
      yield* until(c, () => c.ent('stoneT').s.x >= 3 * T - 2 && c.ent('stoneT').s.vx === 0, 0, 600, 'the stone to stop outside');
      yield* wait(c, 30);
      if (home(c)) throw new Error('the stones got home anyway: this case proves nothing');
      yield* waterLetsThemHome(c);                              // sit again: the belt still runs home
      yield* waterReleasesAndRuns(c, () => leadOnPlateA(c));
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const dir = new Director(level, ['water', 'air']);
  let err = null;
  const trace = process.env.TRACE && name.includes(process.env.TRACE);
  const onTick = trace ? () => {
    const st = dir.state;
    if (st.tick % (+process.env.EVERY || 30) === 0) console.log(st.tick, st.players.map((p) => `${p.element[0]}(${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}${p.grounded ? 'g' : ''})`).join(' '));
  } : undefined;
  try { dir.run(scripts, { maxTicks: 20000, onTick }); } catch (e) { err = e.message; }
  if (!err && dir.state.phase !== 'won') err = `not won (phase ${dir.state.phase})`;
  if (!err && dir.state.players.some((p) => p.dead)) err = 'won, but somebody died';
  if (!err && dir.state.deaths) err = `won, but with ${dir.state.deaths} death(s)`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${dir.state.tick} (${(dir.state.tick / 60).toFixed(1)} s), nobody died`}`);
}
process.exit(failed ? 1 : 0);
