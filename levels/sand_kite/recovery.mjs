// Recovery proofs for Sand Kite: `node levels/sand_kite/recovery.mjs` from the kit folder.
// Each plays a plausible mistake at one of the two motor moments, then the way back, then the rest
// of the level, and must still win with nobody dying. Exits non-zero if any fails.
//
// 1. Both riders stay aboard too long on the first flight. Their feet sink below the deck, so they
//    come down the net with Air, land on the belt under it and are carried back into the near hall.
//    Earth stepped off the scale when Air launched, so lift A is already down again: they stack up
//    once more, Earth stands on the scale, and the second try goes as normal.
// 2. Earth misses the second flight (he stays on Air's head). He and Air ride the belt home; Fire
//    and Water get up out of their seats so lift B comes down, the pair board again, the seats are
//    taken again, and Earth steps off in time on the retry.
// 3. Only Water makes it on the first flight: Fire, on top, is too slow. He rides the belt home,
//    and a third flight on lift A (Earth on the scale again) takes Fire over alone. Lift B can only
//    run once both seats are taken, so the rest is unchanged.
//
// The plan of each run is a list of flights for the solution's own scripts (makeScripts): the same
// steps as the recorded solution, with the mistake and the extra flight added.
import fs from 'node:fs';
import { Director } from '../../kit.mjs';
import { makeScripts } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const ELS = ['fire', 'water', 'earth', 'air'];

const cases = [
  ['both riders miss the first flight', [
    { lift: 'A', riders: ['water', 'fire'], miss: ['water', 'fire'] },
    { lift: 'A', riders: ['water', 'fire'] },
    { lift: 'B', riders: ['earth'] },
  ]],
  ['Earth misses the second flight', [
    { lift: 'A', riders: ['water', 'fire'] },
    { lift: 'B', riders: ['earth'], miss: ['earth'] },
    { lift: 'B', riders: ['earth'] },
  ]],
  ['only Water makes the first flight', [
    { lift: 'A', riders: ['water', 'fire'], miss: ['fire'] },
    { lift: 'A', riders: ['fire'] },
    { lift: 'B', riders: ['earth'] },
  ]],
];

let failed = 0;
for (const [name, plan] of cases) {
  const d = new Director(level, ELS);
  let deaths = 0;
  let res;
  try {
    d.run(makeScripts(plan), { maxTicks: 9000, onTick: () => { deaths = Math.max(deaths, d.state.players.filter((p) => p.dead).length); } });
    res = deaths ? `FAIL (${deaths} died)` : `ok, won in ${(d.state.tick / 60).toFixed(1)} s`;
  } catch (e) {
    res = `FAIL: ${e.message}`;
  }
  if (!res.startsWith('ok')) failed++;
  console.log(`${res.startsWith('ok') ? '✓' : '✗'} ${name}: ${res}`);
}
process.exit(failed ? 1 : 0);
