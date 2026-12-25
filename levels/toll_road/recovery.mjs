// Recovery proofs for Toll Road: `node levels/toll_road/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. Exits non-zero if any case fails.
//
// 1. Earth comes into the homes hall and pushes the stone the wrong way, up the slope. The slope
//    ends at a face one tile high, so it stops there; he jumps up onto the raised floor, the stone
//    rolls back down by itself, and he drops down behind it and takes it back through gate1.
// 2. Earth steps off plate p0 while Water is still away posting the crate: gate0 shuts in front of
//    her on her way back. He steps on again and she comes through.
// 3. Fire gets out of seat s1 before Earth is through gate0 (gate0 shuts on him); Fire sits down
//    again and Earth goes through.
// 4. The plausible wrong plan: the stone brought back is left on plate p1 instead of being dropped
//    into s1, and Fire and Earth walk home through gate1 while Water is still in the first hall.
//    Earth walks back through gate1 (still open on the stone and the crate), pushes the stone off
//    p1 into s1 and holds p1 himself, Fire comes back through, takes his road to the first hall and
//    holds p0, and the ending is played as intended from there.
import fs from 'node:fs';
import { Director, go, jump, until, wait, waitFlag, TILE, IN_LEFT, IN_RIGHT } from '../../kit.mjs';
import {
  solutions, hop, fireSitS1, fireToP1, fireToP0, fireHome, fireRoadTo1, fireRoadTo0,
  waterCrate, waterBack, waterThird, waterRoadTo2, earthPost, earthThrough0, earthStone, earthHome,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
const ent = (c, id) => c.ent(id).s;
const open = (c, id) => ent(c, id).open >= 30;
const still = (c, id, n = 20) => { const s = ent(c, id); const k = `${id}@`; c[k] = c[k] && c[k].x === s.x && c[k].y === s.y ? { ...c[k], n: c[k].n + 1 } : { x: s.x, y: s.y, n: 0 }; return c[k].n >= n; };

const cases = {
  'Earth pushes the stone up the slope instead of back': {
    fire: N.fire, water: N.water,
    earth: function* (c) {
      yield* earthPost(c);
      yield* earthThrough0(c);
      yield* waitFlag(c, 'fireP1');
      yield* until(c, () => open(c, 'gate1'), 0, 600, 'gate1');
      yield* go(c, 31);
      yield* until(c, () => still(c, 'stone') && ent(c, 'stone').x > 32.5 * TILE, IN_RIGHT, 600, 'the stone up the slope'); // the mistake
      yield* hop(c, 1, 35.8);                           // up onto the raised floor: the stone rolls back
      yield* until(c, () => still(c, 'stone', 30), 0, 600, 'the stone to stop');
      yield* until(c, () => c.tx < 34.6 && c.me.grounded === 1 && c.bottom >= 17 * TILE, IN_LEFT, 120, 'down off the raised floor');
      yield* until(c, () => c.me.grounded === 1, 0, 60, 'landing');
      if (ent(c, 'stone').x > c.me.x - 40) yield* hop(c, 1, ent(c, 'stone').x / TILE + 1.6); // behind it
      yield* until(c, () => ent(c, 'stone').x < 21.2 * TILE, IN_LEFT, 900, 'the stone back through gate1');
      c.flag('stoneIn1');
      yield* waitFlag(c, 'fireLeft1');
      yield* until(c, () => ent(c, 'stone').y > 17.6 * TILE, IN_LEFT, 600, 'the stone into s1');
      yield* go(c, 21);
      c.flag('earthReady');
      yield* earthHome(c);
    },
  },

  'Earth steps off p0 while Water is away': {
    fire: N.fire, water: N.water,
    earth: function* (c) {
      yield* earthPost(c);
      yield* waitFlag(c, 'crateIn2');
      yield* go(c, 4.6);                                // the mistake: off the plate
      yield* until(c, () => c.player('water').x < 11.6 * TILE && c.player('water').y > 16.5 * TILE, 0, 900, 'Water at gate0');
      yield* wait(c, 90);                               // she finds gate0 shut
      yield* go(c, 3);                                  // on again
      yield* earthThrough0(c);
      yield* earthStone(c);
      yield* earthHome(c);
    },
  },

  'Fire leaves his seat before Earth is through gate0': {
    water: N.water, earth: N.earth,
    fire: function* (c) {
      yield* fireSitS1(c);
      yield* waitFlag(c, 'waterP0');
      yield* hop(c, 1, 19.2);                           // the mistake: out of the seat too soon
      yield* wait(c, 60);
      yield* go(c, 18.4);
      yield* go(c, 17);                                 // back in
      yield* until(c, () => ent(c, 's1').on === 1 && c.me.grounded === 1, 0, 120, 'seat s1');
      yield* fireToP1(c);
      yield* fireToP0(c);
      yield* fireHome(c);
    },
  },

  'The stone is left on p1 and Earth walks home': {
    fire: N.fire,
    water: function* (c) {
      yield* waterCrate(c);
      yield* waterBack(c);
      yield* waitFlag(c, 'fireAt0');
      yield* go(c, 2);
      c.flag('waterOffP0');
      yield* waitFlag(c, 'fireP0');
      yield* until(c, () => open(c, 'gate0'), 0, 4000, 'gate0 (the stone in s1)');
      yield* hop(c, 1, 4.8);
      yield* go(c, 15.6);
      c.flag('waterThrough0');
      yield* hop(c, 1, 18.6);
      yield* waitFlag(c, 'earthReady');
      yield* go(c, 20);
      c.flag('waterP1');
      yield* waitFlag(c, 'fireIn2');
      yield* waterRoadTo2(c);
      yield* go(c, 28);
    },
    earth: function* (c) {
      yield* earthPost(c);
      yield* earthThrough0(c);
      yield* waitFlag(c, 'fireP1');
      yield* until(c, () => open(c, 'gate1'), 0, 600, 'gate1');
      yield* go(c, 31);
      yield* hop(c, 1, 33.4);
      yield* until(c, () => ent(c, 'stone').x < 21.2 * TILE, IN_LEFT, 900, 'the stone back through gate1');
      c.flag('stoneIn1');
      yield* waitFlag(c, 'fireLeft1');
      yield* until(c, () => ent(c, 'stone').x < 20.15 * TILE, IN_LEFT, 600, 'the stone onto p1'); // the mistake
      yield* until(c, () => open(c, 'gate1'), 0, 120, 'gate1 on the stone and the crate');
      yield* go(c, 33.5);                               // ...and walks home
      yield* wait(c, 120);                              // Water is shut in the first hall
      yield* go(c, 21.3);                               // back through gate1, still open
      yield* until(c, () => ent(c, 'stone').y > 17.6 * TILE, IN_LEFT, 600, 'the stone off p1 into s1');
      yield* go(c, 21);
      c.flag('earthReady');
      yield* earthHome(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth']);
  let err = null;
  const trace = process.env.TRACE && name.startsWith(process.env.TRACE) ? (t) => {
    if (t % 10) return;
    const e = (id) => d.state.ents[d.world.ents.findIndex((x) => x.id === id)];
    console.log(t, d.state.players.map((p) => `${p.element[0]} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join(' '),
      'stone', (e('stone').x / TILE).toFixed(1), (e('stone').y / TILE).toFixed(1), 'g0', e('gate0').open, 'g1', e('gate1').open);
  } : undefined;
  try { d.run(scripts, { maxTicks: 12000, onTick: trace }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
