// Recovery proofs for Held Aloft: `node levels/held_aloft/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, then hands over to the level's own companion steps (which pick
// up from wherever the players are), and must still win. Exits non-zero if any fails.
//
// 1. Fire dawdles on the step in the west room, and Air leaves the turbine as soon as Earth and
//    the stone are through: the gate shuts with Fire behind it and Air on the far bank. (Air can
//    never leave Earth behind: the stone corks the one-tile tunnel, so she can only follow him.)
//    Air rides the breeze in the east room up into the high tunnel, drops back into the west room
//    and spins the turbine again; Water, still at the foot of her shaft, rides up again.
// 2. Air steps off the turbine and dawdles: the gate shuts in her face. She is still on the near
//    side, so she spins it again and runs at once.
// 3. Earth climbs on Air first, before Fire: they reach the loft, but the crawl gate stays shut
//    until Fire has been up past the torch. Earth waits on the bank; Air goes back down the chute
//    for Fire, then for Water.
import fs from 'node:fs';
import { Director, companionScript, go, leap, until, TILE, IN_RIGHT, IN_LEFT, IN_JUMP } from '../../kit.mjs';
import { solutions } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const C = set.companions;
const ptx = (c, el) => (c.player(el).x + 11) / TILE;
const on = (c, id) => c.ent(id).s.on === 1;

/** Play the companion steps until `stop` holds, then return (the rest is the mistake). */
function* stepsUntil(c, el, stop) {
  const g = companionScript(C[el])(c);
  for (;;) {
    if (stop(c)) return;
    const r = g.next();
    if (r.done) return;
    yield r.value;
  }
}
const then = (mistake, el) => function* (c) { yield* mistake(c); yield* companionScript(C[el])(c); };
const normal = (el) => companionScript(C[el]);
const wait = function* (c, n) { for (let i = 0; i < n; i++) yield 0; };

const traps = {
  'Fire dawdles in the west and Air leaves the turbine without him': {
    air: then(function* (c) {
      yield* stepsUntil(c, 'air', (c) => on(c, 'lake') && ptx(c, 'earth') > 16 && c.tx < 4);
      yield* until(c, () => c.tx > 24.5, IN_RIGHT, 400, 'the far bank');
      yield* until(c, () => c.ent('gate').s.open === 0, 0, 600, 'the gate to shut');
      if (ptx(c, 'fire') > 13) throw new Error('the mistake did not happen: Fire got through');
      // the way back: the breeze, the high tunnel, the drop into the west room
      yield* go(c, 24);
      yield* until(c, () => c.me.y < 7 * TILE, IN_JUMP, 200, 'the breeze');
      yield* until(c, () => c.tx < 11.6, IN_LEFT, 300, 'the tunnel west');
      yield* until(c, () => c.me.grounded === 1 && c.me.y > 15 * TILE, 0, 300, 'the west room');
    }, 'air'),
    fire: then(function* (c) {
      yield* stepsUntil(c, 'fire', (c) => c.ent('gem_fire').s.gone === 1 && c.me.grounded === 1);
      yield* go(c, 11);
      yield* leap(c, 9.5); // back up on the step, out of everyone's way, and stays there
      yield* until(c, () => ptx(c, 'air') > 24 && c.ent('gate').s.open === 0, 0, 3000, 'the gate to shut on me');
    }, 'fire'),
    earth: then(function* (c) {
      // pushes on without waiting for Fire
      yield* until(c, () => on(c, 'lake') && c.ent('gate').s.open >= 30, 0, 3000, 'the lake to freeze');
      yield* until(c, () => c.ent('stone').s.x >= 28.8 * TILE, IN_RIGHT, 900, 'the plate');
    }, 'earth'),
    water: normal('water'),
  },
  'Air dawdles after leaving the turbine and the gate shuts in her face': {
    air: then(function* (c) {
      yield* stepsUntil(c, 'air', (c) => on(c, 'lake') && ptx(c, 'fire') > 16 && ptx(c, 'earth') > 16 && c.tx < 4);
      yield* go(c, 5);
      yield* wait(c, 160);
      yield* until(c, () => c.tx > 13.2 || c.ent('gate').s.open === 0, IN_RIGHT, 300, 'the gate');
      yield* until(c, () => c.ent('gate').s.open === 0, 0, 300, 'the gate to shut');
      if (c.tx > 14.5) throw new Error('the mistake did not happen: Air got through');
    }, 'air'),
    fire: normal('fire'),
    earth: normal('earth'),
    water: normal('water'),
  },
  'Earth rides up on Air before Fire': {
    earth: then(function* (c) {
      yield* stepsUntil(c, 'earth', (c) => on(c, 'updraft') && c.ent('stone').s.x >= 28.8 * TILE && c.player('earth').grounded === 1);
      yield* go(c, 30);
      yield* until(c, () => Math.abs(c.player('air').x + 10 - 36.5 * TILE) < 8 && c.player('air').grounded === 1, 0, 3000, 'Air at the doorway');
      yield* go(c, 35.2);
      // what the companions do for a rider, minus the wait for Fire
      yield* leap(c, 36.5);
      for (let t = 0; t < 200 && c.me.y >= 15 * TILE; t++) {
        const d = c.player('air').x + 10 - (c.me.x + 13);
        yield d > 3 ? IN_RIGHT : d < -3 ? IN_LEFT : 0;
      }
      yield* until(c, () => c.me.y < 2.5 * TILE, 0, 400, 'the top');
      yield* until(c, () => c.tx < 36.6, IN_LEFT, 200, 'the loft');
      yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
      yield* go(c, 33);
      if (c.ent('crawlgate').s.open > 0) throw new Error('the mistake did not happen: the crawl gate is open');
    }, 'earth'),
    air: then(function* (c) {
      yield* stepsUntil(c, 'air', (c) => c.tx > 24.5 && on(c, 'updraft'));
      yield* go(c, 36);
      yield* until(c, () => Math.abs(c.player('earth').y + 30 - c.me.y) < 4 && Math.abs(c.player('earth').x + 13 - c.cx) < 16, 0, 3000, 'Earth to climb on');
      yield* wait(c, 6);
      yield* until(c, () => c.cx > 38.4 * TILE, IN_RIGHT, 120, 'the foot of the updraft');
      yield* wait(c, 8);
      yield* until(c, () => c.me.y < 14 * TILE, IN_JUMP, 120, 'the updraft');
      yield* until(c, () => c.player('earth').grounded === 1 && c.player('earth').y < 4 * TILE, 0, 600, 'Earth to step off');
      yield* until(c, () => (c.player('earth').x + 13) / TILE < 34.6, 0, 600, 'Earth to walk clear');
    }, 'air'),
    fire: then(function* (c) {
      yield* stepsUntil(c, 'fire', (c) => c.tx > 25);
      yield* go(c, 33);
      yield* until(c, () => c.player('earth').y < 4 * TILE, 0, 3000, 'Earth to go up first');
    }, 'fire'),
    water: normal('water'),
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
