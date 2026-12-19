// Recovery proofs for Stovepipe: `node levels/stovepipe/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers in place, and must still win with nobody dead.
// Nothing in the level is ever spent for good: the cap only opens; the crate can always be pushed
// only towards the flue, always lands on the wooden foot, and can be picked up from the crawl
// under the wooden floor wherever it lies downstairs; the calm plate is downstairs, so whoever
// is down there can always bring Air down, and Air can always go up.
// Exits non-zero if any case fails.
//
// 1. Air tries the flue alone first: she hangs under the cap; Fire stands on the calm plate and she
//    drops back down; then they ride up together.
// 2. Fire pushes the crate down and waits upstairs: Air walks into the flue and is carried straight
//    back up; Fire goes down after the crate and stills the wind.
// 3. The wrong load first: after the first descent Air carries Fire up again instead of fetching
//    the crate; Fire goes straight back down and they carry on.
// 4. One ride for both: Fire climbs on the crate on Air's head; the stack hovers; Air steps out of
//    the column, Fire hops off, and Air takes the crate up alone.
// 5. Air leaves the crate on the near ledge, not on the key: she hops over it and pushes it across.
import fs from 'node:fs';
import { Director } from '../../kit.mjs';
import { make } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const cases = {
  'Air tries the flue alone first (the cap holds her)': { airAloneFirst: 1 },
  'Fire stays upstairs (Air is blown back up)': { fireStaysUp: 1 },
  'Air carries Fire up again before the crate': { fireFirst: 1 },
  'Fire on the crate on Air\'s head (the stack hovers)': { threeHigh: 1 },
  'the crate left on the near ledge': { nearLedge: 1 },
  'no mistake (the plain solution)': {},
};
let failed = 0;
for (const [name, m] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'air']);
  try {
    const r = d.run(make(m), { maxTicks: 12000 });
    const dead = d.state.players.some((p) => p.dead) || (d.state.deaths ?? 0) > 0;
    const won = d.state.phase === 'won' || r?.won;
    if (!won || dead) throw new Error(`won=${won} dead=${dead} phase=${d.state.phase}`);
    console.log(`  ok   ${name} (${(d.state.tick / 60).toFixed(1)} s)`);
  } catch (e) {
    failed++;
    console.log(`  FAIL ${name}: ${e.message}`);
  }
}
process.exit(failed ? 1 : 0);
