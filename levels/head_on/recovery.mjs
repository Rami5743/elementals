// Recovery proofs for Head-On: `node levels/head_on/recovery.mjs` from the kit folder.
// Each plays a plausible mistake by wrapping the solution's own scripts (an extra stretch of
// input is slipped in when a condition first holds, then the solution carries on from wherever
// that left the players), and must still win. Exits non-zero if any fails.
//
// 1. Earth dawdles in the first window: he waits by the loft long after Air is up, so the west
//    mouth shuts before he reaches it and he is left in the crawl (the belt pins him against the
//    door; nothing hurts). Water, still on the east bank, presses both east buttons again; the
//    west mouth opens and Earth walks out. It costs time, never the level.
// 2. Water presses her button alone before the others are ready. The clock runs out with nobody
//    through; the four press together afterwards as usual.
// 3. Fire (the west presser) follows Air into the crawl in the first window. He meets Earth
//    head-on where there is no loft for him, so he backs out west again; Earth gets through on
//    the same window or, if it has closed, the east bank presses again as in 1.
import fs from 'node:fs';
import { Director, TILE, go, interact } from '../../kit.mjs';
import { solutions } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const P = (c, el) => c.player(el);
const tx = (c, el) => (P(c, el).x + 11) / TILE;
const on = (c, id) => c.ent(id).s.on === 1;
const L = 1, R = 2;

/** Play `orig`, but the first time `cond` holds, play `detour` first, then carry on. */
const wrap = (orig, cond, detour) => function* (c) {
  const g = orig(c);
  let done = false;
  let r = g.next();
  while (!r.done) {
    if (!done && cond(c)) { done = true; yield* detour(c); }
    yield r.value;
    r = g.next();
  }
};
function* hold(c, x, n) { // stand at x on the belt for n ticks
  if (process.argv.includes('-v')) console.log('    hold from', c.state.tick, 'earth at', tx(c, 'earth').toFixed(1));
  for (let i = 0; i < n; i++) yield c.me.x / TILE + 0.35 > x ? L : 0;
}
function* repressEast(c) { // both east buttons again, from wherever Water is
  console.log(`    (Earth shut in the crawl at tick ${c.state.tick}; Water presses both east buttons)`);
  yield* go(c, 35); yield* interact(c);
  yield* go(c, 31); yield* interact(c);
  yield* go(c, 35);
}
const earthShutIn = (c) => !on(c, 'gw') && tx(c, 'earth') > 9 && tx(c, 'earth') < 30 && c.has('out1:3');

const cases = [
  {
    name: 'Earth dawdles and is shut in the crawl; Water presses both east buttons again',
    scripts: {
      ...set.scripts,
      earth: wrap(set.scripts.earth, (c) => c.has('up1') && tx(c, 'earth') < 22.2, (c) => hold(c, 21.6, 240)),
      water: wrap(set.scripts.water, earthShutIn, repressEast),
    },
  },
  {
    name: 'Water presses alone before the others are ready',
    scripts: {
      ...set.scripts,
      water: wrap(set.scripts.water, () => true, function* (c) { yield* go(c, 35); yield* interact(c); for (let i = 0; i < 400; i++) yield 0; }),
    },
  },
  {
    name: 'Fire follows Air into the crawl in the first window and backs out',
    scripts: {
      ...set.scripts,
      fire: wrap(set.scripts.fire, (c) => c.has('up1'), function* (c) {
        yield* go(c, 13, { noHop: true });
        while (tx(c, 'earth') - tx(c, 'fire') > 1.2) yield tx(c, 'fire') > 13.1 ? L : 0; // face to face with Earth: no way past
        while (tx(c, 'fire') > 4.5) yield L; // back out against the belt, clear of the mouth
      }),
      water: wrap(set.scripts.water, earthShutIn, repressEast),
    },
  },
];

let bad = 0;
for (const k of cases) {
  const d = new Director(level, set.elements);
  let err = null;
  try { d.run(k.scripts, { maxTicks: 9000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (err) bad++;
  console.log(`${err ? '✗' : '✓'} ${k.name}: ${err ?? `won at ${(d.state.tick / 60).toFixed(1)} s`}`);
}
process.exit(bad ? 1 : 0);
