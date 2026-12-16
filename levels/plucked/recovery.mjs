// Recovery proofs for Plucked: `node levels/plucked/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers in place, and must still win with nobody dead.
// Nothing in the level is spent: the stone always ends on the lift in the far bank whatever happens
// to its rider, Earth can always haul it home by the lift and the corridor, and every light player
// on the far bank can always ride the updraft in the lift shaft back to the corridor and the start.
// Exits non-zero if any case fails.
//
// 1. Earth steps off the scale too late on Water's ride: the wind is still off as she passes, she
//    rides through into the far bank. She waits, Earth hauls the stone home, she goes up the shaft
//    and drops through the corridor hole onto it, and they try again.
// 2. Earth steps off the scale too early, before the stone is out of the gate: the gate shuts on the
//    stone's rider and the stone goes down alone. Water steps back, Earth hauls it home, again.
// 3. Fire boards and Water holds her key before Earth is on the scale: one key is not enough and
//    nothing opens; the gate opens the moment Earth arrives.
import fs from 'node:fs';
import { Director } from '../../kit.mjs';
import { make } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const cases = {
  'Earth steps off the scale too late (Water crosses instead)': { late: 1 },
  'Earth steps off the scale too early (the stone leaves without her)': { early: 1 },
  'Fire and Water start before Earth is on the scale': { noScale: 1 },
  'no mistake (the plain solution)': {},
};
let failed = 0;
for (const [name, m] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth']);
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
