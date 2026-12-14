// Recovery proofs for Catch Basin: `node levels/catch_basin/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody dead.
// Exits non-zero if any case fails.
//
// 1. Earth sends the first left stone before Fire is standing on his post. It skims the pool, drops
//    to the left sump, and Air's hoist brings it back up beside the left gate, where Earth can push
//    it out again once Fire is ready.
// 2. Air works the hoist before Water has gone to her post. The key leaves the sump, Water's door
//    shuts in front of her; Earth sends the key past everyone a second time and the door opens again.
// 3. Earth sends the right stone meant for Water while she is still behind her door. Both right
//    stones end up in the sump (one on the plate, one queued on the belt), so the door stays open;
//    Air hoists them up one at a time and Earth sends each to Water, now on her post.
// Overfilling a pool, the one mistake that could waste a stone for good, cannot happen: the hump in
// the middle of the hill keeps the left pair on the left and the right pair on the right.
import fs from 'node:fs';
import { Director, go, jump, until, wait, TILE } from '../../kit.mjs';
import {
  solutions, P, sx, sy, gateOpen, gateShut, parked, keyHome, shove, gateWindow,
  earthB, earthKey, earthC, earthLast, earthHome, airKey, airRest, airHome, waterPost,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
const onMouth = (c, id, x, hoist) => sy(c, id) < 7.5 && Math.abs(sx(c, id) - x) < 0.5 && c.ent(hoist).s.d < 1;
const fell = (c, id) => sy(c, id) > 15;               // gone past the pool, into the drop
const inSump = (c, id, x) => sy(c, id) > 17.5 && Math.abs(sx(c, id) - x) < 0.3;   // floating on the sump tile
function* hoist(c) { yield* go(c, 21); yield* jump(c, 0); }

const cases = {
  'Earth sends the first left stone before Fire is on his post': {
    fire: function* (c) {
      yield* until(c, () => fell(c, 'stoneA'), 0, 2000, 'the stone to fall past');   // the mistake: late
      yield* N.fire(c);
    },
    earth: function* (c) {
      c.flag('earthL');
      yield* until(c, () => gateOpen(c, 'gateL'), 0, 3000, 'gate L');
      yield* shove(c, 'stoneA', -1);
      yield* until(c, () => onMouth(c, 'stoneA', 13, 'hoistL'), 0, 3000, 'the stone back beside the gate');
      c.flag('aBack');
      yield* until(c, () => gateOpen(c, 'gateL') && c.has('fireReady'), 0, 3000, 'gate L again');
      yield* shove(c, 'stoneA', -1);
      yield* earthB(c); yield* earthKey(c); yield* earthC(c); yield* earthLast(c);
    },
    air: function* (c) {
      yield* gateWindow(c, () => c.has('earthL'), () => fell(c, 'stoneA'));
      yield* until(c, () => inSump(c, 'stoneA', 13), 0, 1500, 'the stone in the left sump');
      yield* hoist(c);
      yield* until(c, () => c.has('aBack'), 0, 3000, 'the stone back');
      yield* gateWindow(c, () => c.has('fireReady'), () => c.has('leftDone'));
      yield* airKey(c); yield* airRest(c);
    },
    water: N.water,
  },
  'Air hoists the key before Water has gone to her post': {
    fire: N.fire,
    water: function* (c) {
      yield* until(c, () => c.has('keySent') && c.ent('hoistR').s.d > 2, 0, 6000, 'the hoist running'); // dawdles
      yield* until(c, () => gateShut(c, 'doorW'), 0, 600, 'her door shutting');
      yield* until(c, () => c.ent('doorW').s.open >= 60, 0, 6000, 'her door again');
      yield* waterPost(c);
    },
    earth: function* (c) {
      c.flag('earthL');
      yield* until(c, () => gateOpen(c, 'gateL'), 0, 3000, 'gate L');
      yield* shove(c, 'stoneA', -1);
      yield* earthB(c); yield* earthKey(c);
      yield* until(c, () => keyHome(c), 0, 3000, 'the key back up too early');
      yield* go(c, 23.6, { tol: 3 });
      c.flag('earthKey2');
      yield* until(c, () => gateOpen(c, 'gateR'), 0, 3000, 'gate R');
      yield* shove(c, 'stoneD', 1);                    // past everyone again
      yield* earthC(c); yield* earthLast(c);
    },
    air: function* (c) {
      yield* gateWindow(c, () => c.has('fireReady') && c.has('earthL'), () => c.has('leftDone'));
      yield* airKey(c);
      yield* until(c, () => inSump(c, 'stoneD', 25), 0, 1500, 'the key in the sump');
      yield* hoist(c);                                 // the mistake: Water is not on her post yet
      yield* until(c, () => c.has('earthKey2'), 0, 3000, 'Earth ready again');
      yield* gateWindow(c, () => true, () => fell(c, 'stoneD'));
      yield* airRest(c);
    },
  },
  'Earth sends Water\'s stone while she is still behind her door': {
    fire: N.fire,
    water: function* (c) {
      yield* until(c, () => fell(c, 'stoneC'), 0, 6000, 'the second stone to fall past');   // dawdles
      yield* until(c, () => c.ent('doorW').s.open >= 60, 0, 600, 'her door');
      yield* waterPost(c);
    },
    earth: function* (c) {
      c.flag('earthL');
      yield* until(c, () => gateOpen(c, 'gateL'), 0, 3000, 'gate L');
      yield* shove(c, 'stoneA', -1);
      yield* earthB(c); yield* earthKey(c);
      yield* until(c, () => gateShut(c, 'gateR'), 0, 600, 'gate R shut');
      yield* go(c, 23.4, { tol: 3 });
      yield* jump(c, -1, { hold: 30, steerUntil: 21.0 });
      yield* go(c, 20.5, { tol: 3 });
      c.flag('earthR');
      yield* until(c, () => gateOpen(c, 'gateR'), 0, 4000, 'gate R again');
      yield* shove(c, 'stoneC', 1);                    // the mistake: nobody on the right post
      yield* go(c, 23.6, { tol: 3 });
      for (const id of ['stoneD', 'stoneC']) {         // each comes back up in turn
        yield* until(c, () => onMouth(c, id, 25, 'hoistR'), 0, 3000, `${id} back up`);
        c.flag(`up_${id}`);
        yield* until(c, () => gateOpen(c, 'gateR'), 0, 3000, 'gate R');
        yield* shove(c, id, 1);
        yield* until(c, () => parked(c, id), 0, 600, `${id} in pool W`);
        c.flag(`in_${id}`);
      }
      c.flag('rightDone');
      yield* earthHome(c);
    },
    air: function* (c) {
      yield* gateWindow(c, () => c.has('fireReady') && c.has('earthL'), () => c.has('leftDone'));
      yield* airKey(c);
      yield* gateWindow(c, () => c.has('earthR'), () => fell(c, 'stoneC'));
      for (const id of ['stoneD', 'stoneC']) {
        yield* until(c, () => inSump(c, id, 25), 0, 1500, `${id} on the sump`);
        yield* hoist(c);
        yield* until(c, () => c.has(`up_${id}`), 0, 3000, `${id} up`);
        yield* gateWindow(c, () => c.has('waterReady'), () => c.has(`in_${id}`));
      }
      yield* airHome(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  const e = (id) => d.state.ents[d.world.ents.findIndex((x) => x.id === id)];
  const trace = process.env.TRACE && name.startsWith(process.env.TRACE) ? (t) => {
    if (t % 30) return;
    console.log(t, d.state.players.map((p) => `${p.element[0]} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join(' '),
      ['stoneA', 'stoneC', 'stoneD'].map((id) => `${id.slice(-1)} ${(e(id).x / TILE).toFixed(2)},${(e(id).y / TILE).toFixed(2)}`).join(' '),
      'hL', e('hoistL').d.toFixed(0), 'hR', e('hoistR').d.toFixed(0));
  } : undefined;
  try { d.run(scripts, { maxTicks: 14000, onTick: trace }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
