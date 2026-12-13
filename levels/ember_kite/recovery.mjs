// Recovery proofs for Ember Kite: `node levels/ember_kite/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. Nothing in the level can be used up: the turbine and the button can be used again, the gale always
// drops Fire back into his own lava, the breeze always drops Air beside the far button, and the torch,
// once lit, stays lit. Exits non-zero if any case fails.
//
// 1. Air dawdles on the first run and the gate shuts in front of her. She walks back to the near
//    turbine; the gale lifts Fire out of his lava again and she runs it properly.
// 2. Fire lingers on the roof and the hatch shuts behind him. Air, who has dropped, presses the
//    far button again and flies again; the hatch opens and Fire comes back in.
// 3. Fire is not in his lava when Air flies, so he misses the ride and the hatch opens for nobody.
//    He walks back into the lava, Air waits for her wind to end and flies again.
// 4. Air dawdles on the way home and the gate shuts in front of her. She walks back to the far button
//    and starts his gale again.
import fs from 'node:fs';
import { Director, go, interact, jump, until, wait, waitFlag, TILE, IN_LEFT, IN_RIGHT } from '../../kit.mjs';
import { solutions, on, open, atRoof, inLava } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
const grounded = (c) => c.me.grounded === 1;
const inPit = (c) => grounded(c) && c.bottom === 21 * TILE;

// ---- shared pieces ----
function* fireToKite(c) {
  yield* go(c, 2);
  c.flag('fireInNook');
  yield* waitFlag(c, 'airOnT1');
  yield* until(c, () => c.tx <= 1.6, IN_LEFT, 120, 'into the gale');
  yield* until(c, () => on(c, 'kiteF'), 0, 900, 'up to the kite plate');
}
function* fireErrand(c, linger = 0) {
  yield* until(c, () => open(c, 'hatch', 30) && atRoof(c), 0, 3000, 'the roof hatch');
  yield* until(c, () => c.ent('torch').s.on === 1, IN_RIGHT, 300, 'out to the torch');
  yield* go(c, 9);
  if (linger) yield* wait(c, linger);
}
function* fireBackIn(c) {
  yield* until(c, () => open(c, 'hatch', 30), 0, 3000, 'the hatch to open again');
  yield* until(c, () => c.tx <= 1.6, IN_LEFT, 300, 'back into the shaft');
  c.flag('fireBack');
}
function* fireHome(c) {
  yield* until(c, () => on(c, 'kiteF') && c.has('airHome'), 0, 3000, 'Air to come back through');
  yield* until(c, () => inLava(c), 0, 900, 'down into the lava');
  yield* go(c, 4);
  yield* until(c, () => inPit(c), IN_RIGHT, 300, 'into the pit');
  yield* go(c, 11);
}
function* airAcross(c, dawdle = 0) {
  yield* waitFlag(c, 'fireInNook');
  yield* go(c, 5);
  c.flag('airOnT1');
  yield* until(c, () => open(c, 'gate'), 0, 900, 'the gate to open under the kite');
  if (dawdle) {
    yield* go(c, 7); yield* wait(c, dawdle);               // off the turbine: the clock runs out
    yield* go(c, 14);
    yield* until(c, () => !open(c, 'gate', 1), 0, 300, 'the gate to shut');
    yield* go(c, 5);                                       // back to the turbine: the gale again
    yield* until(c, () => open(c, 'gate'), 0, 900, 'the gate to open again');
  }
  yield* go(c, 33);
}
function* airFly(c) {
  yield* go(c, 33);
  yield* interact(c);                                      // the far button: both winds
  yield* until(c, () => c.tx >= 33.9, IN_RIGHT, 60, 'into the breeze');
  yield* until(c, () => on(c, 'kiteA'), 0, 400, 'up to the kite plate');
  yield* until(c, () => !on(c, 'breeze') && grounded(c), 0, 900, 'down again');
}
function* airHome(c, dawdle = 0) {
  yield* waitFlag(c, 'fireBack');
  yield* go(c, 33);
  yield* interact(c);
  if (dawdle) {
    yield* go(c, 30); yield* wait(c, dawdle);
    yield* go(c, 18);
    yield* until(c, () => !open(c, 'gate', 1), 0, 600, 'the gate to shut');
    yield* go(c, 33);                                      // back to the button
    yield* interact(c);
  }
  yield* go(c, 13);
  yield* jump(c, 0);
  c.flag('airHome');
  yield* until(c, () => inPit(c), IN_LEFT, 300, 'into the pit');
  yield* go(c, 8);
}

const cases = {
  'Air dawdles on the first run and the gate shuts in front of her': {
    fire: N.fire,
    air: function* (c) { yield* airAcross(c, 220); yield* airFly(c); yield* airHome(c); },
  },
  'Fire lingers on the roof and the hatch shuts behind him': {
    fire: function* (c) {
      yield* fireToKite(c);
      yield* fireErrand(c, 320);                           // still at the gem when the hatch shuts
      if (c.ent('hatch').s.open > 0 || c.tx < 3) throw new Error('the hatch did not shut on Fire');
      c.flag('fireStuck');
      yield* fireBackIn(c);
      yield* fireHome(c);
    },
    air: function* (c) {
      yield* airAcross(c);
      yield* airFly(c);
      yield* waitFlag(c, 'fireStuck');
      yield* airFly(c);                                    // the button again, and up again
      yield* airHome(c);
    },
  },
  'Fire is not in his lava when Air flies': {
    fire: function* (c) {
      yield* fireToKite(c);
      yield* until(c, () => inLava(c), 0, 900, 'down into the lava');
      yield* go(c, 9);                                     // wanders off into the hall
      yield* until(c, () => on(c, 'kiteA'), 0, 1200, 'Air to fly without him');
      yield* go(c, 2);                                     // back into the lava for the next try
      yield* until(c, () => c.tx <= 1.6, IN_LEFT, 120, 'into the gale column');
      c.flag('fireReady');
      yield* fireErrand(c);
      yield* fireBackIn(c);
      yield* fireHome(c);
    },
    air: function* (c) {
      yield* airAcross(c);
      yield* airFly(c);                                    // the hatch opens for nobody
      yield* waitFlag(c, 'fireReady');
      yield* airFly(c);
      yield* airHome(c);
    },
  },
  'Air dawdles on the way home and the gate shuts in front of her': {
    fire: N.fire,
    air: function* (c) { yield* airAcross(c); yield* airFly(c); yield* airHome(c, 260); },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
