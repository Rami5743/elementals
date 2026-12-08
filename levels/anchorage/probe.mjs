// Recovery probes: each mistake is made, then the ordinary steps (solution.mjs's companions) take
// over, and the level must still be finished with nobody dying.
// Run: node levels/anchorage/probe.mjs   (TR=1 for a trace)
import fs from 'node:fs';
import { Director, companionScript, go, until, wait, TILE } from '../../kit.mjs';
import { solutions, helpers as H } from './solution.mjs';
const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const C = solutions.sets[0].companions;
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
  // Earth tries the bridge with Water still in the cage: Water rides up to
  // the loft door, which is shut (no torch yet), Earth sinks into a pit with no ice. Earth climbs
  // out by the ladder, the cage brings Water down, and the plan goes on.
  'earth tries the bridge on Water (Water first)': {
    earth: function* (c) {
      yield* until(c, () => H.inCage(c, 'water'), 0, 3000, 'Water in the cage');
      yield* go(c, 15);
      yield* until(c, () => H.waterUp(c) && c.me.grounded === 1, 0, 400, 'down, Water up');
      yield* wait(c, 60);
      yield* companionScript(C.earth)(c);
    },
  },
};

for (const [name, override] of Object.entries(mistakes)) {
  const d = new Director(level, els);
  const scripts = {};
  for (const el of els) scripts[el] = override[el] ?? companionScript(C[el]);
  try {
    const { replay } = d.run(scripts, { maxTicks: 12000, onTick: (t) => { if (process.env.TR && t % 60 === 0) console.log(t, d.state.ents[0].d, d.state.players.map((p) => p.element[0] + (p.x / T).toFixed(1) + ',' + ((p.y + 30) / T).toFixed(2) + (p.grounded ? 'g' : '')).join(' ')); } });
    console.log('OK  ', name, 'won in', (replay.ticks / 60).toFixed(1), 's', 'deaths', d.state.deaths);
  } catch (e) {
    console.log('FAIL', name, String(e.message).slice(0, 300));
  }
}
