// Recovery proofs for Cold Storage: `node levels/cold_storage/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. Nothing in this level can be lost for good: whenever a cell door is shut with Water
// outside it, Earth can stand on a plate himself to open it, and a stone left floating on a lake
// is pushed on again as soon as that lake is ice. Exits non-zero if any case fails.
//
// 1. Earth overshoots the island plate: the stone goes off the island onto the second lake, which is
//    still water, and floats there. Earth stands on the island plate himself, Water drops out of
//    cell A beyond the stone and goes to cell B, and once the second lake is ice Earth pushes the
//    stone on from where it floats.
// 2. Earth leaves the stone in the middle of the first lake and goes home to the home plate, which
//    lets Water out of cell A too early. She steps out, the lake thaws under the stone, and she goes
//    back onto her pad; Earth steps off the plate (her door shuts) and pushes the stone on.
// 3. Water tries the far cell first. Its door is shut (nothing heavy on the island plate), so she
//    drops back down and swims to cell A.
import fs from 'node:fs';
import { Director, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, until, wait } from '../../kit.mjs';
import {
  solutions, stone, frozen, doorOpen, doorShut, stand, climbIntoCell, dropOutOfCell,
  waterToCellA, waterAtoB, waterBtoA, waterGoesHome,
  earthStoneToIsland, earthStoneToKeel, earthHoldsTheIsland, earthLetsHerOut,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
const T = (x) => x * TILE;

const cases = {
  'Earth overshoots the island plate and floats the stone on the second lake': {
    water: function* (c) {
      yield* waterToCellA(c);
      yield* waterAtoB(c);                                    // released by Earth on the plate this time
      yield* waterBtoA(c);
      yield* waterGoesHome(c);
    },
    earth: function* (c) {
      yield* until(c, () => frozen(c, 'lake_1'), 0, 3000, 'the first ice');
      yield* until(c, () => stone(c).x >= T(25), IN_RIGHT, 1500, 'the mistake: push on past the plate, onto the water');
      yield* wait(c, 60);
      yield* go(c, 22.5);                                     // stand on the island plate himself
      yield* until(c, () => frozen(c, 'lake_2'), 0, 3000, 'Water on pad B');
      yield* go(c, 24.2);                                     // off the plate: door B shuts on her
      yield* earthStoneToKeel(c);
      yield* earthHoldsTheIsland(c);
      yield* earthLetsHerOut(c);
    },
  },

  'Earth leaves the stone mid-lake and lets Water out of cell A too early': {
    water: function* (c) {
      yield* waterToCellA(c);
      yield* until(c, () => doorShut(c, 'door_a'), 0, 3000, 'shut in');
      yield* until(c, () => doorOpen(c, 'door_a'), 0, 3000, 'Earth on the home plate');
      yield* until(c, () => c.tx >= 26.6, IN_RIGHT, 120, 'the mistake: walk out onto the landing');
      yield* until(c, () => !frozen(c, 'lake_1'), 0, 600, 'the first lake to thaw');
      yield* until(c, () => c.tx <= 23.45, IN_LEFT, 200, 'back onto pad A');
      c.flag('back');
      yield* waterAtoB(c);
      yield* waterBtoA(c);
      yield* waterGoesHome(c);
    },
    earth: function* (c) {
      yield* until(c, () => frozen(c, 'lake_1'), 0, 3000, 'the first ice');
      yield* until(c, () => stone(c).x >= T(15), IN_RIGHT, 1500, 'push the stone halfway');
      yield* go(c, 7.5);                                      // the mistake: home to the home plate
      yield* until(c, () => c.has('back') && frozen(c, 'lake_1'), 0, 3000, 'Water back on her pad');
      yield* go(c, 9.5);                                      // off the plate: door A shuts on her
      yield* earthStoneToIsland(c);
      yield* earthStoneToKeel(c);
      yield* earthHoldsTheIsland(c);
      yield* earthLetsHerOut(c);
    },
  },

  'Water tries the far cell first': {
    water: function* (c) {
      yield* go(c, 32.8, { max: 1500 });
      yield* stand(c, 33.5);
      yield* climbIntoCell(c, 1);
      yield* until(c, () => c.tx >= 34.6, IN_RIGHT, 60, 'up to the shut door');
      yield* wait(c, 20);
      yield* until(c, () => c.tx <= 33.6, IN_LEFT, 120, 'back to the hole');
      yield* dropOutOfCell(c, -1, 28.2);
      yield* stand(c, 27.5);
      yield* climbIntoCell(c, -1);
      yield* until(c, () => c.tx <= 23.45, IN_LEFT, 200, 'onto pad A');
      yield* until(c, () => frozen(c, 'lake_1'), 0, 60, 'ice');
      yield* waterAtoB(c);
      yield* waterBtoA(c);
      yield* waterGoesHome(c);
    },
    earth: N.earth,
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['water', 'earth']);
  let err = null;
  const trace = process.env.TRACE && name.startsWith(process.env.TRACE) ? (t) => {
    if (t % 20) return;
    const e = (id) => d.state.ents[d.world.ents.findIndex((x) => x.id === id)];
    console.log(t, d.state.players.map((p) => `${p.element[0]} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join(' '),
      'stone', (e('stone').x / TILE).toFixed(1), (e('stone').y / TILE).toFixed(2), 'l1', e('lake_1').on, 'l2', e('lake_2').on, 'A', e('door_a').open, 'B', e('door_b').open);
  } : undefined;
  try { d.run(scripts, { maxTicks: 12000, onTick: trace }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
