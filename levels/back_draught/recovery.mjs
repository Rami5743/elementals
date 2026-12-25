// Recovery proofs for Back Draught: `node levels/back_draught/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers in place, and must still win with nobody dead.
// There is no liquid anywhere, so nobody can die. Nothing is spent: the plug only goes out, the
// plate, the turbine and the hatch work every time, and every state is recoverable:
//   - anyone in the hall can stand Earth on the plate, which blows the flue for Air;
//   - Air alone takes the still flue down (Down through the grating) or the hatch;
//   - Earth can always come back down (the still flue, or the hatch held by Water), so even Air
//     stranded below alone gets her wind back.
// Exits non-zero if any case fails.
//
// (7.) Air goes back down the still flue alone once everyone is up: Earth comes down after her,
//    holds the plate so she rides up alone, and the clock-hatch-ride is done again.
// 1. Air tries the flue alone first: she hangs under the plug until Earth stills the wind.
// 2. Earth leaves his plate too early and Water goes back down the still flue to help: Air comes
//    down the still flue too, and they ride up again on Earth's plate.
// 3. Air drops through the hatch before pressing the clock: Earth still holds the wind, so she
//    rides back up alone.
// 4. Earth leaves his plate first and Air comes down the still flue for him: no wind to go up,
//    so Earth takes the plate again, Air rides up alone and does it properly.
// 5. Air presses the clock and tries the flue: the wind throws her back up; she takes the hatch.
// 6. Air dawdles at the hatch (7 s): the wind dies under them in the flue; they sink back to the
//    foot, Earth takes his plate, Air rides up alone, presses the clock again and comes back.
import fs from 'node:fs';
import { Director } from '../../kit.mjs';
import { make } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const cases = {
  'Air tries the flue alone first (the plug holds her)': { airAloneFirst: 1 },
  'Water goes back down the still flue': { waterFalls: 1 },
  'Air drops through the hatch before pressing the clock': { airDropsEarly: 1 },
  'Earth leaves the plate and Air comes down the still flue': { flueDown: 1 },
  'Air tries the flue with the clock running': { blownBack: 1 },
  'Air dawdles 7 s at the hatch (the wind dies on the ride)': { lateBy: 420 },
  'Air drops back down alone at the end (Earth comes down for her)': { airBackDown: 1 },
  'no mistake (the plain solution)': {},
};
let failed = 0;
for (const [name, m] of Object.entries(cases)) {
  const d = new Director(level, ['water', 'earth', 'air']);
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
