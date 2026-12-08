// scratch probe (not part of the level): trace Air in the high passage
import fs from 'node:fs';
import { Director, companionScript } from '../../kit.mjs';
import { solutions } from './solution.mjs';
const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const d = new Director(level, ['fire', 'air']);
const ent = (id) => d.state.entities?.find?.((e) => e.def?.id === id);
const scripts = { fire: companionScript(set.companions.fire), air: companionScript(set.companions.air) };
let last = '';
try {
  d.run(scripts, {
    maxTicks: Number(process.argv[2] || 6000),
    onTick: (t) => {
      const a = d.state.players.find((p) => p.element === 'air');
      if (a.y < 13 * 32 && a.x > 18 * 32 || (t % 50 === 0 && process.argv[3])) {
        const bot = (id) => { const w = d.world.ents.find((e) => e.id === id); return (w.def.y + w.def.h) * 32 - d.state.ents[w.i].open; };
        const B = d.state.ents[d.world.ents.find((e) => e.id === 'B').i].on;
        const line = `t${t} air ${(a.x / 32).toFixed(2)},${(a.y / 32).toFixed(2)} g${a.grounded} B${B} g4A ${(bot('g4A') / 32).toFixed(2)} g3A ${(bot('g3A') / 32).toFixed(2)}`;
        if (line !== last) console.log(line);
        last = line;
      }
    },
  });
  console.log('won', d.state.tick);
} catch (e) { console.log('fail', e.message); }
