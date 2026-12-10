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
// 3. The stone is left on the scale. Fire and Earth both cross and find the outer door shut (it
//    wants an empty scale). The stone still keeps the wind, so Earth walks back through the gate and
//    pushes it on into Fire's lava, and the outer door opens.
import fs from 'node:fs';
import { Director, IN_LEFT, IN_RIGHT, TILE, companionScript, go, until, wait } from '../../kit.mjs';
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
const onScale = (c) => stoneX(c) > 3.6 && stoneX(c) <= 4.5;

const cases = [
  {
    name: 'Fire keeps the wind first; Earth finds the ice and comes back to the scale',
    scripts: {
      air: normal('air'),
      fire: wrap('fire', (c) => c.state.tick === 0, function* (c) {
        yield* go(c, 1.5);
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
    name: 'The stone is left on the scale; both cross, find the outer door shut, and Earth goes back',
    scripts: {
      air: normal('air'),
      fire: wrap('fire', (c) => onScale(c) && tileX(c.me) > 6.6, function* (c) {
        yield* go(c, 30);
        notes.fireAtDoor = c.ent('outer').s.open === 0 ? c.state.tick : 0;
        yield* until(c, () => stoneX(c) <= 2.1, 0, 3000, 'the stone in the lava');
      }),
      earth: wrap('earth', (c) => onScale(c) && tileX(c.player('fire')) > 6.6, function* (c) {
        yield* until(c, () => tileX(c.player('fire')) > 18.5, 0, 900, 'Fire through the gate');
        yield* go(c, 20);
        yield* go(c, 28);
        notes.earthAtDoor = c.ent('outer').s.open === 0 ? c.state.tick : 0;
        yield* wait(c, 60);
        yield* go(c, 6);
        yield* until(c, () => stoneX(c) <= 2.0 || tileX(c.me) < 3.43, IN_LEFT, 1200, 'the stone into the lava');
        notes.inLava = c.state.tick;
        yield* go(c, 20);
      }),
    },
    check: () => (notes.fireAtDoor && notes.earthAtDoor && notes.inLava) ? true : 'the shut outer door was never met',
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
