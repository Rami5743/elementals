// Recovery proofs for Ring Out: `node levels/ring_out/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers in place, and must still win with nobody dead.
// Nothing in the level is ever spent: the key can be stood on again, the clock can be wound again,
// and every place a mistake can leave somebody (the pit under the landing, the far plateau, the
// near bank) has a way back to the near bank: the pit's ladder, and the ledge in the plateau's
// floor that drops into the pit. So a mistake costs a walk and another flight, never the level.
// Exits non-zero if any case fails.
//
// 1. Fire holds the key too long: the landing is still drawn in when Air comes down, and she
//    drops through the open hatches into the pit. She climbs the ladder; they fly again.
// 2. Fire lets go too early: the gate comes down in front of Air before she is through. She
//    walks back; Fire stands on the key again; they fly again.
// 3. The pair launch the moment Fire is aboard: the clock outlasts the glide, the landing is not
//    there, and both drop into the pit. They climb out; the clock has too little left to try
//    again, so it is a second flight 1 (Fire on the key), a second wind, and the flight home.
// 4. The pair wait until the clock has run out: the gate is shut. Fire gets off, stands on the
//    key, and they do flight 1 again, wind the clock again, and fly over together.
import fs from 'node:fs';
import { Director } from '../../kit.mjs';
import { make } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const cases = {
  'Fire holds the key until Air is past the landing': { holdLong: 1 },
  'Fire lets go before Air reaches the gate': { letGoEarly: 1 },
  'The pair launch as soon as Fire is aboard': { launchEarly: 1 },
  'The pair wait until the clock has run out': { launchLate: 1 },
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
