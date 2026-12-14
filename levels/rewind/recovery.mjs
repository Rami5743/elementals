// Recovery proofs for Rewind: `node levels/rewind/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. A gale that gives out drops its riders back onto the lava at its foot, where Fire stands
// and Earth, on his head, is safe; the breeze can always be let go and taken hold of again, and Air
// can always drop back down her shaft while nobody holds it. Exits non-zero if any case fails.
//
// 1. Nobody pumps the first ride: Earth keeps standing on his post, Air goes through the turbine
//    once and steps out, and Fire falls back into the lava two tiles short of the top. Earth lets go,
//    Air drops back down her shaft through the turbine, Earth takes hold again, she rises through it
//    once more, and Fire, still waiting in the lava, rides up.
// 2. Water is late on the second ride: Air falls through the turbine, but nobody takes hold of the
//    breeze, so the gale gives out and Fire and Earth fall back onto the lava together. Water then
//    steps on her pad and pumps: Air rises, falls and rises through the turbine, and the pair ride up.
// 3. Water steps on her pad the moment the pocket opens: she holds the breeze, so Air is pinned at
//    the top and cannot drop down her shaft to wind the second ride. Water steps off, Air drops.
import fs from 'node:fs';
import { Director, go, jump, until, wait, waitFlag, TILE, IN_RIGHT } from '../../kit.mjs';
import {
  solutions, on, P, rideOut, airToFoot, airRest, earthToPost, earthRest, fireToFoot, fireRest,
  waterToPocket, waterPump,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
const fellBack = (c, el) => P(c, el).grounded === 1 && P(c, el).y > 18 * TILE && P(c, el).x < 3 * TILE;

const cases = {
  'Nobody pumps the first ride, and Fire falls back into the lava': {
    air: function* (c) {
      yield* airToFoot(c);
      yield* rideOut(c, -1, 31, 'Air, one pass');             // the mistake: out after one pass
      yield* waitFlag(c, 'fireFell');
      yield* until(c, () => !on(c, 'breeze'), 0, 600, 'Earth to let go');
      yield* go(c, 31);
      yield* jump(c, 1, { hold: 12, steerUntil: 33 });        // back down her shaft through the turbine
      yield* until(c, () => c.me.y > 13 * TILE || c.me.grounded === 1, IN_RIGHT, 300, 'Air through the turbine');
      yield* rideOut(c, -1, 31, 'Air, again');                // Earth holds: up through it again
      yield* airRest(c);
    },
    earth: function* (c) {
      yield* earthToPost(c);                                   // and stays there
      yield* waitFlag(c, 'fireFell');
      yield* go(c, 25);                                        // let go so Air can drop
      yield* until(c, () => P(c, 'air').y > 13 * TILE, 0, 600, 'Air back through the turbine');
      yield* go(c, 27);                                        // take hold again
      yield* earthRest(c);
    },
    fire: function* (c) {
      yield* fireToFoot(c);
      yield* until(c, () => c.me.y < 9 * TILE, 0, 300, 'Fire climbing');
      yield* until(c, () => fellBack(c, 'fire'), 0, 600, 'Fire to fall back');
      c.flag('fireFell');
      yield* until(c, () => on(c, 'gale'), 0, 2000, 'the gale again');
      yield* rideOut(c, 1, 4.4, 'Fire, second try');
      yield* fireRest(c);
    },
    water: N.water,
  },
  'Water is late on the second ride, and the pair falls back onto the lava': {
    air: N.air, earth: N.earth, fire: N.fire,
    water: function* (c) {
      yield* waterToPocket(c);
      yield* go(c, 38);
      yield* until(c, () => c.has('pairReady') && P(c, 'air').y > 13 * TILE, 0, 6000, 'Air falling through');
      yield* until(c, () => P(c, 'fire').y < 12 * TILE, 0, 300, 'the pair rising');
      yield* until(c, () => !on(c, 'gale') && fellBack(c, 'fire'), 0, 600, 'the pair to fall back'); // the mistake
      yield* waterPump(c);
    },
  },
  'Water holds her pad as soon as it opens, and pins Air at the top': {
    air: N.air, earth: N.earth, fire: N.fire,
    water: function* (c) {
      yield* waterToPocket(c);                                 // ends on the pad, and stays there
      yield* until(c, () => c.has('pairReady'), 0, 6000, 'the pair at the foot');
      yield* wait(c, 90);                                      // Air cannot drop while the breeze blows
      if (P(c, 'air').y > 7 * TILE) throw new Error('Air was not pinned at the top');
      yield* go(c, 38);                                        // step off: Air drops
      yield* until(c, () => P(c, 'air').y > 13 * TILE, 0, 600, 'Air falling through');
      yield* waterPump(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  const trace = process.env.TRACE && name.startsWith(process.env.TRACE) ? (t) => {
    if (t % 10) return;
    const e = (id) => d.state.ents[d.world.ents.findIndex((x) => x.id === id)];
    console.log(t, d.state.players.map((p) => `${p.element[0]} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join(' '),
      'gale', e('gale').on, 'breeze', e('breeze').on);
  } : undefined;
  try { d.run(scripts, { maxTicks: 12000, onTick: trace }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
