// Trace one shortcut: node levels/anchorage/probe3.mjs <index> [from] [to]
import fs from 'node:fs';
import { Director, TILE as T } from '../../kit.mjs';
import { solutions } from './solution.mjs';
const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const sc = solutions.sets[0].shortcuts[Number(process.argv[2] ?? 3)];
const from = Number(process.argv[3] ?? 0), to = Number(process.argv[4] ?? 99999);
const els = ['fire', 'water', 'earth'];
const d = new Director(level, els);
try {
  d.run(sc.scripts, { maxTicks: sc.maxTicks ?? 6000, onTick: (t) => {
    if (t % 30 === 0 && t >= from && t <= to) console.log(t, 'd', d.state.ents[0].d, 'torch', d.state.ents[1].on, 'pool', d.state.ents[3].on,
      d.state.players.map((p) => p.element[0] + (p.x / T).toFixed(1) + ',' + ((p.y + 30) / T).toFixed(2) + (p.grounded ? 'g' : '')).join(' '));
  } });
  console.log('FINISHED');
} catch (e) { console.log('fails:', e.message.slice(0, 200)); }
