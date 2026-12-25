// Recovery proofs for Root Cellar: `node levels/root_cellar/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. Nothing in the level can be lost for good: falling off the bridge drops you into the cellar,
// and the loop lift always brings you back up; the bridge can be held again by whoever is below.
//
// 1. Water climbs out of the cellar while Fire is still across lighting the torch, so the bridge
//    falls and Fire is stranded on the far bank. She drops back down the shaft and holds it again.
// 2. Fire holds the bridge first. Water crosses, but cannot light the torch, so Fire could never
//    leave the cellar. She walks back over the bridge, goes down, stands on the plate beside him;
//    he goes up, crosses, lights the torch, comes back and takes the plate again.
// 3. Fire steps off the plate while Water is out on the bridge: she falls into the cellar. Fire
//    gets back on the plate, she rides the lift up and crosses again.
// 4. Fire leaves by the gale before Water has crossed. Water holds the plate herself, Fire walks
//    back over the bridge, goes down and takes it from her.
import fs from 'node:fs';
import { Director, go, until, wait, TILE, IN_RIGHT } from '../../kit.mjs';
import { solutions, downTheShaft, upTheShaft, lidShut } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
const onTop = (c) => c.me.grounded === 1 && c.bottom === 8 * TILE;
const inCellar = (c) => c.me.grounded === 1 && c.bottom === 18 * TILE;
const postOn = (c) => c.ent('post').s.on === 1;

/** Walk east over the bridge to the far bank; returns false if the bridge dropped her into the cellar. */
function* crossBridge(c) {
  for (let t = 0; t < 1200; t++) {
    if (c.tx >= 23.6 && onTop(c)) return true;
    if (c.bottom > 9 * TILE) {
      yield* until(c, () => inCellar(c), 0, 600, 'landing in the cellar');
      return false;
    }
    yield IN_RIGHT;
  }
  throw new Error('never got over the bridge');
}

function* galeOut(c) {
  yield* go(c, 27);
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 8 * TILE && c.tx >= 28, IN_RIGHT, 900, 'out of the gale');
  yield* go(c, 34);
}

function* fireToTorch(c) {
  yield* until(c, () => lidShut(c), 0, 3000, 'the bridge');
  yield* go(c, 31);
  yield* until(c, () => c.ent('torch').s.on === 1, IN_RIGHT, 120, 'the torch');
}

const cases = {
  'Water climbs out while Fire is still across': {
    fire: N.fire,
    water: function* (c) {
      yield* go(c, 18);
      yield* until(c, () => c.player('fire').x >= 13 * TILE, 0, 3000, 'Fire across the pool');
      yield* go(c, 21);
      yield* until(c, () => c.player('fire').x >= 24 * TILE, 0, 3000, 'Fire over the bridge');
      yield* upTheShaft(c);                                   // the mistake: the bridge falls behind Fire
      yield* go(c, 14);
      yield* wait(c, 90);
      yield* downTheShaft(c);                                 // back down, and hold it again
      yield* go(c, 21);
      yield* until(c, () => c.has('relieved'), 0, 6000, 'Fire to take over');
      yield* upTheShaft(c);
      if (!(yield* crossBridge(c))) throw new Error('fell');
      c.flag('waterAcross');
      yield* go(c, 37);
    },
  },

  'Fire holds the bridge first': {
    fire: function* (c) {
      yield* until(c, () => c.ent('pool').s.on === 1, 0, 3000, 'the pool to freeze');
      yield* go(c, 14);
      yield* downTheShaft(c);
      yield* go(c, 20);                                       // the mistake: Fire is the first to hold
      c.flag('fireHolds');
      yield* until(c, () => c.has('r2_back'), 0, 6000, 'Water back on the plate');
      yield* upTheShaft(c);
      yield* fireToTorch(c);
      yield* until(c, () => lidShut(c), 0, 3000, 'the bridge');
      yield* downTheShaft(c);
      yield* go(c, 20);
      c.flag('relieved');
      yield* until(c, () => c.has('waterAcross'), 0, 6000, 'Water to cross');
      yield* galeOut(c);
    },
    water: function* (c) {
      yield* go(c, 18);
      yield* until(c, () => c.has('fireHolds'), 0, 3000, 'Fire on the plate');
      yield* upTheShaft(c);
      if (!(yield* crossBridge(c))) throw new Error('fell');
      yield* go(c, 30);                                       // only Fire can light the torch
      yield* wait(c, 60);
      yield* go(c, 15);                                       // back over the bridge Fire still holds
      yield* downTheShaft(c);
      yield* go(c, 21);                                       // over Fire, onto the plate beside him
      c.flag('r2_back');
      yield* until(c, () => c.has('relieved'), 0, 8000, 'Fire to come back');
      yield* upTheShaft(c);
      if (!(yield* crossBridge(c))) throw new Error('fell');
      c.flag('waterAcross');
      yield* go(c, 37);
    },
  },

  'Fire steps off the plate while Water is on the bridge': {
    fire: function* (c) {
      yield* until(c, () => c.ent('pool').s.on === 1, 0, 3000, 'the pool to freeze');
      yield* go(c, 14);
      yield* fireToTorch(c);
      yield* until(c, () => lidShut(c), 0, 3000, 'the bridge');
      yield* downTheShaft(c);
      yield* go(c, 20);
      c.flag('relieved');
      const w = () => c.player('water');
      yield* until(c, () => w().grounded === 1 && w().y + 30 === 8 * TILE && w().x >= 18 * TILE, 0, 3000, 'Water out on the bridge');
      yield* go(c, 18.5);                                     // the mistake: off the plate
      yield* until(c, () => w().grounded === 1 && w().y + 30 === 18 * TILE, 0, 600, 'Water to land in the cellar');
      yield* until(c, () => w().x < 17 * TILE, 0, 1200, 'Water to get by');
      yield* go(c, 20);                                       // back on the plate
      c.flag('r3_holding');
      yield* until(c, () => c.has('waterAcross'), 0, 6000, 'Water to cross');
      yield* galeOut(c);
    },
    water: function* (c) {
      yield* go(c, 18);
      yield* until(c, () => c.player('fire').x >= 13 * TILE, 0, 3000, 'Fire across the pool');
      yield* go(c, 21);
      yield* until(c, () => c.has('relieved'), 0, 6000, 'Fire to take over');
      yield* upTheShaft(c);
      if (yield* crossBridge(c)) throw new Error('expected to fall');
      yield* go(c, 16);                                       // to the lift, past Fire
      yield* until(c, () => c.has('r3_holding'), 0, 1200, 'Fire on the plate again');
      yield* upTheShaft(c);
      if (!(yield* crossBridge(c))) throw new Error('fell again');
      c.flag('waterAcross');
      yield* go(c, 37);
    },
  },

  'Fire leaves by the gale before Water has crossed': {
    fire: function* (c) {
      yield* until(c, () => c.ent('pool').s.on === 1, 0, 3000, 'the pool to freeze');
      yield* go(c, 14);
      yield* fireToTorch(c);
      yield* until(c, () => lidShut(c), 0, 3000, 'the bridge');
      yield* downTheShaft(c);
      yield* go(c, 20);
      c.flag('relieved');
      yield* wait(c, 40);
      yield* go(c, 27);                                       // the mistake: away up the gale
      yield* until(c, () => c.me.grounded === 1 && c.bottom <= 8 * TILE && c.tx >= 28, IN_RIGHT, 900, 'out of the gale');
      yield* until(c, () => lidShut(c), 0, 3000, 'Water to hold the bridge');
      yield* downTheShaft(c);                                 // back over the bridge and down
      yield* go(c, 20);
      c.flag('r4_back');
      yield* until(c, () => c.has('waterAcross'), 0, 6000, 'Water to cross');
      yield* galeOut(c);
    },
    water: function* (c) {
      yield* go(c, 18);
      yield* until(c, () => c.player('fire').x >= 13 * TILE, 0, 3000, 'Fire across the pool');
      yield* go(c, 21);
      yield* until(c, () => c.has('relieved'), 0, 6000, 'Fire to take over');
      yield* until(c, () => c.player('fire').x >= 23 * TILE, 0, 600, 'Fire to leave');
      yield* until(c, () => c.player('fire').y + 30 <= 8 * TILE, 0, 900, 'Fire up the gale');
      yield* go(c, 21);                                       // she holds the bridge herself
      yield* until(c, () => c.has('r4_back'), 0, 6000, 'Fire to come back');
      yield* upTheShaft(c);
      if (!(yield* crossBridge(c))) throw new Error('fell');
      c.flag('waterAcross');
      yield* go(c, 37);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water']);
  let err = null;
  const trace = process.env.TRACE && name.startsWith(process.env.TRACE) ? (t) => {
    if (t % 10) return;
    const e = (id) => d.state.ents[d.world.ents.findIndex((x) => x.id === id)];
    console.log(t, d.state.players.map((p) => `${p.element[0]} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join(' '),
      'lid', e('lid').open, 'lift', (e('lift').y / TILE).toFixed(1), 'torch', e('torch').on);
  } : undefined;
  try { d.run(scripts, { maxTicks: 12000, onTick: trace }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
