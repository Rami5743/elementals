// Recovery proofs for Head-On: `node levels/head_on/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, then hands over to the level's own companion steps (which pick up
// from wherever the players are), and must still win. Exits non-zero if any fails.
//
// 1. Earth is late in the second window: he dawdles beside the loft long after Air is up, so
//    both clocks run out with him in the crawl and Air waiting in the loft. Nothing hurts. The clocks
//    cannot be pressed again until they have run out; then the one player left on each bank
//    (Fire east, Water west) presses both of that bank's clocks alone, and the two get out.
//    It costs time (a whole clock), never the level.
// 2. Water presses her clock alone before the others are at theirs. It runs out with nobody
//    through, and she cannot press it again until it has: the others wait at their buttons and
//    the four press together afterwards.
// 3. Air (a presser in the first window) follows Fire into the crawl, meets Water head-on where
//    there is no loft for her, and backs out west ahead of Water.
// 4. Air tries to keep the west clocks alive: swept out of her pocket by its belt, she walks back
//    against it, mashing Interact, for the whole run of the clock. The belt (6 px a tick, faster
//    than anyone walks) carries her off the button within a few ticks and she never gets back:
//    the clock runs out at most a few ticks past its 640 (checked here: no more than 15).
// 5. The natural wrong order: Air and Earth cross first, as if their keys were ready. Air finds the
//    turbine under ice, Earth his plate under a fire wall. Nothing is lost: the banks are still two
//    and two, Fire and Water cross in the second window (Fire melts, Water douses), Air and Earth
//    take their keys on the far banks they already stand on, and the third window is the usual one.
import fs from 'node:fs';
import { Director, IN_INTERACT, IN_LEFT, IN_RIGHT, TILE, companionScript, interact, wait } from '../../kit.mjs';
import { eastbound, inLoft, side, solutions, stay, toButton, tx, westbound } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const on = (c, id) => c.ent(id).s.on === 1;
const gone = (c, id) => c.ent(id).s.gone === 1;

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

let renewed = null, shutAt = 0;
const cases = [
  {
    name: 'Earth is late in the second window and is shut in; each bank presses its clocks alone',
    scripts: {
      ...Object.fromEntries(['water', 'air'].map((el) => [el, normal(el)])),
      fire: function* (c) { // Fire's own steps, watching for Earth shut in the crawl
        const g = normal('fire')(c);
        for (let r = g.next(); !r.done; r = g.next()) {
          if (!on(c, 'gw') && side(c, 'earth') === 'C' && !shutAt) shutAt = c.state.tick;
          if (globalThis.DBG && c.state.tick % 30 === 0 && c.state.tick > 1400) console.log(c.state.tick, ['fire','water','earth','air'].map((p) => p[0] + tx(c, p).toFixed(1) + '/' + (c.player(p).y/32).toFixed(1)).join(' '), ['bw1','bw2','be1','be2','gw','ge'].map((i) => c.ent(i).s.on).join(''));
          yield r.value;
        }
      },
      earth: wrap('earth', (c) => inLoft(c, 'air') && side(c, 'earth') === 'C' && !on(c, 'home_earth'),
        function* (c) {
          while (c.tx > 21.6) yield IN_LEFT;
          for (let i = 0; i < 200; i++) yield c.tx > 21.6 ? IN_LEFT : 0; // dawdles by the loft
        }),
    },
    check: (d) => (shutAt && d.state.tick > 2334) || `Earth was never shut in (${d.state.tick} ticks)`,
  },
  {
    name: 'Water presses her clock alone before the others are ready',
    scripts: {
      ...Object.fromEntries(['fire', 'earth', 'air'].map((el) => [el, normal(el)])),
      water: wrap('water', (c) => c.state.tick === 0, function* (c) {
        yield* toButton(c, 'be1');
        for (let i = 0; i < 20; i++) yield IN_LEFT;
        yield* interact(c);
        yield* wait(c, 30);
      }),
    },
  },
  {
    name: 'Air follows Fire into the crawl in the first window and backs out',
    scripts: {
      ...Object.fromEntries(['fire', 'water', 'earth'].map((el) => [el, normal(el)])),
      air: wrap('air', (c) => inLoft(c, 'fire') && !gone(c, 'lid_air'), function* (c) {
        while (tx(c, 'water') - c.tx > 1.3) yield IN_RIGHT; // face to face with Water: no way past
        while (c.tx > 6.5) yield IN_LEFT; // back out against the belt, ahead of her
      }),
    },
  },
  {
    name: 'Air walks back into her pocket and mashes Interact to keep the west clocks alive',
    scripts: {
      ...Object.fromEntries(['fire', 'water', 'earth'].map((el) => [el, normal(el)])),
      air: wrap('air', (c) => on(c, 'bw1') && !gone(c, 'lid_air'), function* (c) {
        const from = c.state.tick;
        let reached = false, off = false;
        while (on(c, 'bw1')) {
          if (c.tx >= 2.3) off = true;
          if (off && c.tx < 2) reached = true;
          yield c.state.tick % 2 ? IN_LEFT : IN_LEFT | IN_INTERACT;
        }
        renewed = { ran: c.state.tick - from, reached };
      }),
    },
    check: () => (renewed && !renewed.reached && renewed.ran <= 640 + 15) || `the clock was renewed: ${JSON.stringify(renewed)}`,
  },
  {
    name: 'Air and Earth go first (the keys are still under the ice and the fire wall); Fire and Water second',
    scripts: {
      fire: companionScript([stay('fire', 'X1', 'bw1'), eastbound('fire', 'X2', 'water'), ...set.companions.fire]),
      air: companionScript([eastbound('air', 'X1', 'earth'), stay('air', 'X2', 'be2'), ...set.companions.air]),
      earth: companionScript([westbound('earth', 'X1', 'air'), stay('earth', 'X2', 'bw1'), ...set.companions.earth]),
      water: companionScript([stay('water', 'X1', 'be2'), westbound('water', 'X2', 'fire'), ...set.companions.water]),
    },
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
if (shutAt) console.log(`  (Earth shut in the crawl at tick ${shutAt}; the recorded solution wins at 2327)`);
if (renewed) console.log(`  (Air mashed Interact for ${renewed.ran} ticks after the press; reached the button: ${renewed.reached})`);
process.exit(bad ? 1 : 0);
