// Recovery proofs for Inchworm: `node levels/inchworm/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. Nothing in the level can be lost: everywhere the stone can fall is a grating over Fire's
// lava, which he can stand under; the near trench has the lift back up to the bank; the far trench
// drops into the near one through the low passage. Exits non-zero if any case fails.
//
// 1. Air holds the turbine too long on the first stroke: the stone falls short, into the near
//    trench, with Fire already in the far one. Fire walks out through the passage, drops into the
//    near trench, fetches the stone, rides the lift up and loads the bridge again.
// 2. Fire walks out onto the bridge without the stone, and Air's stroke drops him into the far
//    trench with nothing to carry. Same way round: passage, near trench, stone, lift, bridge.
// 3. Air holds a long stroke while Fire has only just stepped past the root: the deck runs out from
//    under both, and Fire and the stone fall into the near trench. He fetches it and loads again.
// 4. Air walks off the bank into the lift shaft and lands in the near trench. She rides the lift up.
import fs from 'node:fs';
import { Director, go, until, wait, waitFlag, TILE, IN_LEFT, IN_RIGHT, IN_JUMP } from '../../kit.mjs';
import {
  solutions, stone, bridgeOpen, onFarGrating, stoneOnNearGrating, fetchFromNear, loadBridge, fireHome,
  touch, shortStroke, longStroke, airHome,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
const T = TILE;
const inNearTrench = (c) => c.me.grounded === 1 && c.bottom >= 18 * T;

function* downTheShaft(c) {
  yield* go(c, 1.5);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * T, IN_LEFT, 600, 'down the lift shaft');
}
/** From the far trench: left through the low passage, dropping into the near trench. */
function* backThroughPassage(c) {
  yield* go(c, 17.5);
  yield* until(c, () => inNearTrench(c), IN_LEFT, 300, 'through the passage into the near trench');
}
/** Air: the two strokes and home, once Fire says he is out again. */
function* airRetry(c, flag) {
  yield* waitFlag(c, flag);
  yield* shortStroke(c);
  yield* longStroke(c);
  yield* airHome(c);
}

const cases = {
  'Air holds the turbine too long on the first stroke': {
    air: function* (c) {
      yield* waitFlag(c, 'out');
      yield* go(c, 5);
      while (stone(c).y < 10.5 * T) { yield* touch(c); yield 0; }    // the mistake
      yield* until(c, () => bridgeOpen(c) === 0, 0, 900, 'the bridge to shut');
      yield* airRetry(c, 'out2');
    },
    fire: function* (c) {
      yield* downTheShaft(c);
      yield* fetchFromNear(c);
      yield* loadBridge(c);
      c.flag('out');
      yield* until(c, () => onFarGrating(c), 0, 900, 'the stroke to drop fire');
      yield* until(c, () => stoneOnNearGrating(c) && bridgeOpen(c) === 0, 0, 900, 'the stone to fall short');
      yield* backThroughPassage(c);
      yield* fetchFromNear(c);
      yield* loadBridge(c);
      c.flag('out2');
      yield* until(c, () => onFarGrating(c), 0, 900, 'the stroke to drop fire');
      yield* fireHome(c);
    },
  },

  'Fire goes out onto the bridge without the stone': {
    air: function* (c) {
      yield* waitFlag(c, 'out');
      yield* shortStroke(c);
      yield* airRetry(c, 'out2');
    },
    fire: function* (c) {
      yield* go(c, 26);                                              // the mistake: no stone
      c.flag('out');
      yield* until(c, () => onFarGrating(c), 0, 900, 'the stroke to drop fire');
      yield* backThroughPassage(c);
      yield* fetchFromNear(c);
      yield* loadBridge(c);
      c.flag('out2');
      yield* until(c, () => onFarGrating(c), 0, 900, 'the stroke to drop fire');
      yield* fireHome(c);
    },
  },

  'Air holds a long stroke while Fire is just past the root': {
    air: function* (c) {
      yield* waitFlag(c, 'onBridge');
      yield* go(c, 5);
      while (stone(c).y < 10.5 * T) { yield* touch(c); yield 0; }    // the mistake: too early, too long
      yield* until(c, () => bridgeOpen(c) === 0, 0, 900, 'the bridge to shut');
      yield* airRetry(c, 'out');
    },
    fire: function* (c) {
      yield* downTheShaft(c);
      yield* fetchFromNear(c);
      yield* go(c, 4.5);
      yield* until(c, () => c.ent('lift').s.y === 18 * T, 0, 900, 'the lift to come down');
      yield* go(c, 2);
      yield* until(c, () => c.ent('lift').s.y === 11 * T, 0, 600, 'the lift to go up');
      yield* go(c, 10);
      c.flag('onBridge');
      yield* until(c, () => inNearTrench(c), 0, 600, 'the deck to run out from under him');
      yield* until(c, () => stoneOnNearGrating(c) && bridgeOpen(c) === 0, 0, 900, 'the stone to land');
      yield* fetchFromNear(c);
      yield* loadBridge(c);
      c.flag('out');
      yield* until(c, () => onFarGrating(c), 0, 900, 'the stroke to drop fire');
      yield* fireHome(c);
    },
  },

  'Air walks off the bank into the lift shaft': {
    air: function* (c) {
      yield* downTheShaft(c);                                        // the mistake
      yield* until(c, () => c.ent('lift').s.y === 18 * T, 0, 900, 'the lift to come down');
      yield* go(c, 2);
      yield* until(c, () => c.ent('lift').s.y === 11 * T, 0, 600, 'the lift to go up');
      yield* go(c, 4);
      yield* N.air(c);
    },
    fire: function* (c) {
      yield* wait(c, 30);
      yield* N.fire(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'air']);
  let err = null;
  const trace = process.env.TRACE && name.startsWith(process.env.TRACE) ? (t) => {
    if (t % 20) return;
    const e = (id) => d.state.ents[d.world.ents.findIndex((x) => x.id === id)];
    console.log(t, d.state.players.map((p) => `${p.element[0]} ${(p.x / T).toFixed(1)},${(p.y / T).toFixed(1)}`).join(' '),
      'bridge', e('bridge').open, 'stone', (e('stone').x / T).toFixed(1), (e('stone').y / T).toFixed(1), 'lift', (e('lift').y / T).toFixed(1));
  } : undefined;
  try { d.run(scripts, { maxTicks: 12000, onTick: trace }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / T).toFixed(1)},${(p.y / T).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
