// Recoverability probe: each mistake is made first, then the normal steps take over.
// Run: node levels/anchorage/probe.mjs
import fs from 'node:fs';
import { Director, companionScript, go, until, wait, IN_RIGHT, IN_LEFT, TILE } from '../../kit.mjs';
import { solutions } from './solution.mjs';
const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const C = set.companions;
const els = ['fire', 'water', 'earth'];
const T = TILE;

const mistakes = {
  // Fire walks onto the bridge before anyone sits in the cage, falls in, climbs out by the ladder.
  'fire falls in first': {
    fire: function* (c) {
      yield* go(c, 15);
      yield* until(c, () => c.me.y > 15 * T && c.me.grounded === 1, 0, 300, 'down');
      yield* companionScript(C.fire)(c);
    },
  },
  // Earth tries the bridge on Water's weight: Water goes up uselessly, Earth sinks; then the plan.
  'earth tries the bridge on Water': {
    earth: function* (c) {
      yield* until(c, () => Math.abs(c.player('water').x / T - 34.2) < 0.3 && c.player('water').y > 10 * T, 0, 3000, 'water in cage');
      yield* go(c, 15);
      yield* until(c, () => c.me.y > 15 * T && c.me.grounded === 1, 0, 300, 'down');
      yield* wait(c, 60);
      // nobody on the freeze pad: the steps take him back out by the ladder and on with the plan
      yield* companionScript(C.earth)(c);
    },
  },
};

for (const [name, override] of Object.entries(mistakes)) {
  const d = new Director(level, els);
  const scripts = {};
  for (const el of els) scripts[el] = override[el] ?? companionScript(C[el]);
  try {
    const { replay } = d.run(scripts, { maxTicks: 12000, onTick: (t) => { if (process.env.TR && t % 60 === 0 && t > 600 && t < 2400) console.log(t, d.state.ents[0].d, d.state.players.map((p) => p.element[0] + (p.x / T).toFixed(1) + ',' + ((p.y + 30) / T).toFixed(2) + (p.grounded ? 'g' : '')).join(' ')); } });
    console.log('OK  ', name, 'won in', (replay.ticks / 60).toFixed(1), 's', 'deaths', d.state.deaths);
  } catch (e) {
    console.log('FAIL', name, String(e.message).slice(0, 300));
  }
}
