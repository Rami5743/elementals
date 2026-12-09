// Recovery proofs for Clock Handover: `node levels/clock_handover/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, then hands over to the level's own companion steps (which pick up
// from wherever the players are), and must still win. Exits non-zero if any fails.
//
// 1. Air is late on her sprint: she lets go of her turbine and dawdles before the lift, so it dies with her
//    halfway up. She falls back to the start hall unhurt (a gale that stops is just a shaft), winds
//    the clock again and makes it the second time. It costs one clock, never the level.
// 2. Water goes down the second drop on Fire's clock before Air is in the vault. Air is left
//    waiting at a drop only Water's clock can still for her (the first, or the last with Fire's). Fire stops winding,
//    the gale under the pool room blows again, Water jumps into it from below, is carried back up,
//    and winds for Air from her pool as she should have.
// 3. Air hangs back in the fire hall, thinking she should be last again. Nothing is lost: Fire
//    keeps winding until she goes down, and she keeps the last drop for him from the vault.
// 4. Fire winds as soon as he reaches his lava, before Water has walked over the second drop to her
//    pool: it stills under her and she falls into the fire hall. He stops, the drop blows again,
//    and she rides it back up and goes on to her pool.
import fs from 'node:fs';
import { Director, IN_LEFT, IN_RIGHT, TILE, companionScript, go, wait } from '../../kit.mjs';
import { atTurbine, inNookPit, solutions } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const P = (c, el) => c.player(el);
const inPool = (p) => p.y >= 4.5 * TILE && p.y < 9.5 * TILE && p.x >= 17 * TILE;
const inFireHall = (p) => p.y >= 9.5 * TILE && p.y < 14.5 * TILE && p.x >= 17 * TILE;
const inVault = (p) => p.y >= 14.5 * TILE && p.x >= 17.5 * TILE;
const inStartHall = (p) => p.x < 17 * TILE && p.y > 15.5 * TILE;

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
const notes = {};

const cases = [
  {
    name: 'Air dawdles between her turbine and the lift, the lift dies under her, she tries again',
    scripts: {
      fire: normal('fire'),
      water: normal('water'),
      air: wrap('air', (c) => inNookPit(P(c, 'water')) && atTurbine(c.me) && !inStartHall(P(c, 'fire')),
        function* (c) {
          // off the turbine to the right (its clock starts), then dawdle 150 ticks before the lift
          for (let t = 0; t < 60 && c.me.x < 2.2 * TILE; t++) yield IN_RIGHT;
          yield* wait(c, 150);
          let top = 0;
          for (let t = 0; t < 400; t++) {
            if (c.me.y < 6 * TILE) top = 1;
            if (!top && c.ent('lift').s.on === 0 && c.me.y < 17.5 * TILE && !notes.fell) notes.fell = c.state.tick;
            if ((top || notes.fell) && inStartHall(c.me) && c.me.grounded === 1) break;
            yield c.me.x + 11 < 13.4 * TILE ? IN_RIGHT : 0;
          }
        }),
    },
    check: () => notes.fell ? true : 'Air never fell back down the lift',
  },
  {
    name: 'Water goes down the second drop before Air is over; Fire stops, Water rides the gale back up',
    scripts: {
      air: normal('air'),
      fire: wrap('fire', (c) => inFireHall(P(c, 'water')) && !inVault(P(c, 'air')),
        function* (c) { // stop winding until Water is back in her pool room
          for (let t = 0; t < 2000 && !inNookPit(P(c, 'water')); t++) yield 0;
          notes.back = inPool(P(c, 'water')) ? c.state.tick : 0;
        }),
      water: wrap('water', (c) => P(c, 'fire').x > 36.5 * TILE && inPool(P(c, 'fire')) && c.ent('fclock').s.on === 1 && inNookPit(P(c, 'water')) && !inVault(P(c, 'air')),
        function* (c) { // leave the pool and take the drop on Fire's clock
          for (let t = 0; t < 14; t++) yield IN_RIGHT | (t < 12 ? 16 : 0);
          for (let t = 0; t < 400 && !inFireHall(c.me); t++) yield c.me.x < 27.6 * TILE ? IN_RIGHT : 0;
          notes.early = c.state.tick;
        }),
    },
    check: () => (notes.early && notes.back) ? true : `Water early ${notes.early}, back ${notes.back}`,
  },
  {
    name: 'Air hangs back in the fire hall instead of going first into the vault',
    scripts: {
      fire: normal('fire'),
      water: normal('water'),
      air: wrap('air', (c) => inFireHall(c.me) && c.me.grounded === 1, function* (c) { yield* wait(c, 360); }),
    },
  },
  {
    name: 'Fire winds before Water has walked over the second drop to her pool, and drops her',
    scripts: {
      air: normal('air'),
      water: wrap('water', (c) => inPool(c.me) && c.me.x > 33 * TILE && c.me.grounded === 1, function* (c) { yield* wait(c, 150); }),
      fire: wrap('fire', (c) => inPool(c.me) && c.ent('gem_fire').s.gone === 1 && inPool(P(c, 'water')) && P(c, 'water').x > 29 * TILE,
        function* (c) {
          yield* go(c, 38.2, { tol: 4 });
          for (let t = 0; t < 600 && !inFireHall(P(c, 'water')); t++) yield t % 40 === 0 ? 32 : 0;
          notes.dropped = inFireHall(P(c, 'water')) ? c.state.tick : 0;
        }),
    },
    check: () => notes.dropped ? true : 'Water never fell through',
  },
  {
    name: 'Fire dawdles after winding his clock, the last drop blows again, he winds and races once more',
    scripts: {
      air: normal('air'),
      water: normal('water'),
      fire: wrap('fire', (c) => inVault(P(c, 'water')) && inVault(P(c, 'air')) && c.ent('vclock').s.on === 1 && c.me.x > 36.5 * TILE && inPool(c.me),
        function* (c) {
          yield 32; yield 0;                // one press of his clock...
          yield* wait(c, 200);              // ...and too long in the lava before running
          for (let t = 0; t < 600; t++) {
            const hall = inFireHall(c.me);
            if (!hall && c.ent('drop2').s.on === 1 && c.me.x < 28.6 * TILE) { notes.fireHeld = c.state.tick; break; }
            if (hall && c.ent('drop3').s.on === 1 && c.me.x > 34.4 * TILE) { notes.fireHeld = c.state.tick; break; }
            yield c.me.x > 36 * TILE && !hall ? (IN_LEFT | (t < 12 ? 16 : 0)) : hall ? (c.me.x < 35.6 * TILE ? IN_RIGHT : 0) : (c.me.x > 27.6 * TILE ? IN_LEFT : 0);
          }
        }),
    },
    check: () => notes.fireHeld ? true : 'the last drop never held Fire up',
  },
];

let bad = 0;
for (const k of cases) {
  const d = new Director(level, set.elements);
  let err = null;
  try { d.run(k.scripts, { maxTicks: 9000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && k.check) { const v = k.check(d); if (v !== true) err = v; }
  if (err) bad++;
  console.log(`${err ? '✗' : '✓'} ${k.name}: ${err ?? `won at ${(d.state.tick / 60).toFixed(1)} s`}`);
}
console.log(`  (notes: ${JSON.stringify(notes)})`);
process.exit(bad ? 1 : 0);
