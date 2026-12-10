// Recovery proofs for Kite Line: `node levels/kite_line/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, then hands over to the level's own companion steps (which pick up
// from wherever the players are), and must still win. Exits non-zero if any fails.
//
// 1. Fire keeps the wind first. Fire stands in her lava, Air flies up, the gate opens, and Earth
//    goes through for the stone, only to find the ice in the way. Earth walks back to the scale and
//    Fire goes through to melt it: nothing lost but the walk.
// 2. Earth leaves the scale too soon. The ice is melted, but Fire is not back in her lava yet when
//    Earth steps off to fetch the stone: the breeze stops, Air drops to the floor and the gate shuts
//    with Fire on the far side. Earth steps back onto the scale, Air rides up again, the gate opens
//    and Fire comes home to her lava.
// 3. Air wanders over the roof while Earth is away fetching the stone. The far breeze is still (only
//    the scale drives it), so she stands on the wooden ledge across the top of its shaft instead of
//    falling into the far hall; the near gate has shut with Earth on the far side. She walks back over
//    the roof into the near breeze (Fire keeps it from her lava), the gate opens, and the plan goes on.
import fs from 'node:fs';
import { Director, IN_LEFT, IN_RIGHT, TILE, companionScript, go, jump, until, wait } from '../../kit.mjs';
import { solutions } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const notes = {};

/** Play the companion, but the first time `cond` holds, play `detour` first, then carry on. */
const wrap = (el, cond, detour) => function* (c) {
  let done = false;
  for (;;) {
    if (!done && cond(c)) { done = true; yield* detour(c); }
    const g = companionScript(set.companions[el])(c);
    let r = g.next();
    while (!r.done) {
      if (!done && cond(c)) break;
      yield r.value;
      r = g.next();
    }
    if (r.done) return;
  }
};
const normal = (el) => companionScript(set.companions[el]);

const W2 = { fire: 11, water: 11, earth: 13, air: 10 };
const tileX = (p) => (p.x + W2[p.element]) / TILE;
const iceGone = (c) => c.ent('ice').s.gone === 1;
const gateOpen = (c) => c.ent('gate').s.open >= 32;
const stoneX = (c) => c.ent('stone').s.x / TILE;

const cases = [
  {
    name: 'Fire keeps the wind first; Earth finds the ice and comes back to the scale',
    scripts: {
      air: normal('air'),
      fire: wrap('fire', (c) => c.state.tick === 0, function* (c) {
        yield* go(c, 4.5); // over Earth's head
        yield* jump(c, -1, { steerUntil: 1.5 }); // over the lip into her lava
        if (tileX(c.me) > 2.6) yield* go(c, 1.5);
        notes.fireKeeps = c.state.tick;
        yield* until(c, () => notes.earthBack > 0, 0, 3000, 'Earth back on the scale');
      }),
      earth: wrap('earth', (c) => c.state.tick === 0, function* (c) {
        yield* until(c, () => gateOpen(c), 0, 900, 'the gate');
        yield* go(c, 20.5);
        notes.sawIce = iceGone(c) ? 0 : c.state.tick;
        yield* go(c, 4.5);
        notes.earthBack = c.state.tick;
      }),
    },
    check: () => (notes.fireKeeps && notes.sawIce && notes.earthBack) ? true : 'the wrong order was never played',
  },
  {
    name: 'Earth steps off the scale before Fire is back in her lava; the gate shuts on Fire',
    scripts: {
      air: normal('air'),
      fire: normal('fire'),
      earth: wrap('earth', (c) => iceGone(c), function* (c) {
        yield* go(c, 6);
        yield* until(c, () => c.ent('gate').s.open === 0 && c.player('air').grounded === 1, 0, 600, 'the gate to shut and Air to drop');
        notes.shut = c.state.tick;
        notes.fireStranded = tileX(c.player('fire')) > 17 ? 1 : 0;
        yield* go(c, 4.5);
        yield* until(c, () => gateOpen(c), 0, 900, 'Air to ride up again');
        notes.reopened = c.state.tick;
      }),
    },
    check: () => (notes.shut && notes.fireStranded && notes.reopened) ? true : 'the gate never shut on Fire',
  },
  {
    name: 'Air wanders over the roof while Earth is fetching the stone; the gate shuts on Earth',
    scripts: {
      earth: normal('earth'),
      fire: normal('fire'),
      air: wrap('air', (c) => tileX(c.player('earth')) > 22 && stoneX(c) > 4.5, function* (c) {
        yield* until(c, () => tileX(c.me) > 25.3, IN_RIGHT, 900, 'the roof');
        yield* until(c, () => c.ent('gate').s.open === 0, 0, 300, 'the gate to shut');
        yield* wait(c, 30);
        notes.onLedge = c.me.grounded === 1 && c.me.y < 6 * TILE && c.ent('breeze2').s.on === 0 ? c.state.tick : 0;
        notes.earthStranded = tileX(c.player('earth')) > 17 ? 1 : 0;
        yield* until(c, () => tileX(c.me) < 7.6, IN_LEFT, 900, 'back over the roof');
        notes.back = c.state.tick;
      }),
    },
    check: () => (notes.onLedge && notes.earthStranded && notes.back) ? true : 'Air was never caught on the ledge with Earth shut out',
  },
];

let bad = 0;
for (const k of cases) {
  for (const key of Object.keys(notes)) delete notes[key];
  const d = new Director(level, set.elements);
  let err = null;
  try { d.run(k.scripts, { maxTicks: 9000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && k.check) { const v = k.check(d); if (v !== true) err = v; }
  if (err) bad++;
  console.log(`${err ? '✗' : '✓'} ${k.name}: ${err ?? `won at ${(d.state.tick / 60).toFixed(1)} s`}  ${JSON.stringify(notes)}`);
}
process.exit(bad ? 1 : 0);
