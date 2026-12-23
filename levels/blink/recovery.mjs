// Recovery proofs for Blink: `node levels/blink/recovery.mjs` from the repo root.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody dead.
// Exits non-zero if any case fails.
//
// 1. Water lets go too early, while the lift is still on its way down with Fire and Air. The gate
//    opens with nobody at it and the lift carries the pair back up; she drops in again.
// 2. Fire dawdles on the lift and misses the well gate. He rides back up to the gallery; Water
//    holds the lift down again and lets go again.
// 3. Air misses the hoist when Fire lets go. She is still in the vault; Fire presses and lets go
//    again (the well lift comes down empty and goes back up), and she catches it this time.
// 4. Water boards the hoist in Air's place, and is in the loft with no key there. Fire holds the
//    hoist down with her on it and lets go: she steps back off into the vault. Fire presses and
//    lets go once more for Air, and the level goes on as before.
import fs from 'node:fs';
import { Director, TILE, IN_LEFT, IN_RIGHT, go, jump, drop, until, waitFlag, climbOnto } from '../../kit.mjs';
import { solutions, hold, climbOut, board, at, up, passable, grounded } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
const T = TILE;

// ---- pieces shared by the cases -------------------------------------------------------------
function* waterFirstRide(c, early = false, again = false) {
  yield* waitFlag(c, 'aboard');
  yield* go(c, 3, { noHop: true });
  yield* drop(c);
  if (early) { // the mistake: out again while the lift is halfway down
    yield* hold(c, () => c.ent('lift').s.y >= 14 * T, 'the lift halfway down');
    yield* climbOut(c, 3, 11, -1);
    yield* hold(c, () => at(c, 'lift', 11), 'the lift back up with the pair');
    yield* go(c, 3, { noHop: true });
    yield* drop(c);
  }
  yield* hold(c, () => at(c, 'lift', 17) && up(c, 'wellPort'), 'lift down, portcullis up');
  yield* climbOut(c, 3, 11, -1);
  if (again) { // Fire missed it: hold it down once more
    yield* hold(c, () => at(c, 'lift', 11), 'the lift back up with Fire');
    yield* hold(c, () => c.has('fireReady'), 'Fire ready');
    yield* go(c, 3, { noHop: true });
    yield* drop(c);
    yield* hold(c, () => at(c, 'lift', 17) && up(c, 'wellPort'), 'lift down again');
    yield* climbOut(c, 3, 11, -1);
  }
}
function* waterSecondRide(c) {
  yield* hold(c, () => c.has('inVault'), 'the pair in the vault');
  yield* hold(c, () => at(c, 'lift', 11), 'the lift back up');
  yield* go(c, 14, { noHop: true });
  yield* hold(c, () => grounded(c), 'standing on the lift');
  c.flag('waterAboard');
  yield* hold(c, () => at(c, 'lift', 17), 'riding down');
  yield* hold(c, () => passable(c, 'well'), 'Fire to let go');
}
function* waterHome(c) {
  yield* go(c, 27); // hops over Fire if he is waiting in the vault
  yield* hold(c, () => c.has('fireUp'), 'Fire up the hoist');
  yield* go(c, 28, { noHop: true });
  c.flag('waterAtGate');
  yield* board(c);
  yield* go(c, 33, { noHop: true });
}
function* fireDown(c, dawdle = false) {
  yield* go(c, 14, { noHop: true });
  yield* hold(c, () => grounded(c) && at(c, 'lift', 11), 'on the lift');
  c.flag('fireOnLift');
  yield* hold(c, () => c.has('aboard'), 'Air on my head');
  if (dawdle) { // the mistake: he stays on through the window and rides back up
    yield* hold(c, () => at(c, 'lift', 17), 'riding down');
    yield* hold(c, () => at(c, 'lift', 11), 'riding back up');
    c.flag('fireReady');
  }
  yield* hold(c, () => at(c, 'lift', 17), 'riding down');
  yield* hold(c, () => passable(c, 'well'), 'Water to let go');
  yield* go(c, 17, { noHop: true });
  c.flag('inVault');
  yield* hold(c, () => c.has('airOff'), 'Air off my head');
}
function* firePressAndRelease(c, ready) {
  yield* go(c, 18, { noHop: true });
  yield* hold(c, ready, 'everyone in place');
  yield* drop(c);
  yield* hold(c, () => at(c, 'lift', 17) && at(c, 'hoist', 18) && up(c, 'wellPort') && up(c, 'loadPort'), 'both lifts down');
  yield* climbOut(c, 18, 17, 1);
}
function* fireHome(c) {
  yield* go(c, 28); // over Water, if she is already queuing
  c.flag('fireAtGate');
  yield* board(c);
  yield* go(c, 34, { noHop: true });
  c.flag('fireUp');
}
function* airDown(c) {
  yield* hold(c, () => c.has('fireOnLift'), 'Fire on the lift');
  yield* climbOnto(c, 'fire');
  yield* hold(c, () => grounded(c) && c.bottom === c.player('fire').y, 'on Fire');
  c.flag('aboard');
  yield* hold(c, () => c.has('inVault') && c.player('fire').x >= 16 * T, 'in the vault');
  yield* jump(c, 1, { hold: 12, steerUntil: 21 });
  yield* until(c, () => grounded(c), 0, 120, 'landing');
  c.flag('airOff');
}
function* airInTheLoft(c) {
  for (const who of ['fire', 'water']) {
    yield* go(c, 38, { noHop: true });
    yield* hold(c, () => at(c, 'hoist', 18) && up(c, 'loadPort') && c.has(who + 'AtGate'), `hoist down, ${who} waiting`);
    yield* go(c, 37, { noHop: true });
    yield* hold(c, () => c.player(who).x > 31 * T && c.player(who).grounded === 1 && c.player(who).y < 11 * T, `${who} in the loft`);
  }
  yield* go(c, 36, { noHop: true });
}

const traps = {
  'Water lets go while the lift is still going down': {
    water: function* (c) { yield* waterFirstRide(c, true); yield* waterSecondRide(c); yield* waterHome(c); },
    fire: N.fire,
    air: N.air,
  },
  'Fire misses the well gate and rides back up': {
    water: function* (c) { yield* waterFirstRide(c, false, true); yield* waterSecondRide(c); yield* waterHome(c); },
    fire: function* (c) {
      yield* fireDown(c, true);
      yield* firePressAndRelease(c, () => c.has('waterAboard') && c.has('airAtGate'));
      yield* fireHome(c);
    },
    air: N.air,
  },
  'Air misses the hoist': {
    water: function* (c) { yield* waterFirstRide(c); yield* waterSecondRide(c); yield* waterHome(c); },
    fire: function* (c) {
      yield* fireDown(c);
      yield* firePressAndRelease(c, () => c.has('waterAboard') && c.has('airAtGate'));
      yield* go(c, 20, { noHop: true });
      yield* hold(c, () => c.has('airMissed'), 'Air back at the gate');
      yield* firePressAndRelease(c, () => at(c, 'lift', 11)); // again, for Air
      yield* fireHome(c);
    },
    air: function* (c) {
      yield* airDown(c);
      yield* go(c, 28, { noHop: true });
      c.flag('airAtGate');
      yield* hold(c, () => c.has('waterAboard') && c.ent('hoist').s.y >= 17.5 * T, 'Fire pressing');
      yield* hold(c, () => !(c.ent('hoist').s.y >= 17.5 * T), 'the hoist leaving without her'); // the mistake: she waits
      yield* hold(c, () => at(c, 'hoist', 11), 'the hoist gone up');
      c.flag('airMissed');
      yield* board(c);
      yield* go(c, 38, { noHop: true });
      yield* jump(c, 0);
      yield* airInTheLoft(c);
    },
  },
  'Water boards the hoist in place of Air': {
    water: function* (c) {
      yield* waterFirstRide(c);
      yield* waterSecondRide(c);
      yield* go(c, 28);
      c.flag('waterAtLoad');
      yield* board(c); // the mistake: up into the loft, where she has no key
      yield* go(c, 30, { noHop: true });
      c.flag('waterOnHoist');
      yield* hold(c, () => at(c, 'hoist', 18), 'Fire to bring her back down');
      yield* hold(c, () => passable(c, 'load'), 'Fire to let go');
      yield* until(c, () => c.tx <= 27.5, IN_LEFT, 200, 'back off into the vault');
      c.flag('waterBack');
      yield* go(c, 25, { noHop: true });
      yield* waterHome(c);
    },
    fire: function* (c) {
      yield* fireDown(c);
      yield* firePressAndRelease(c, () => c.has('waterAboard') && c.has('airOff'));
      yield* go(c, 20, { noHop: true });
      yield* hold(c, () => c.has('waterAtLoad'), 'Water at the loading gate');
      yield* firePressAndRelease(c, () => at(c, 'lift', 11)); // she goes up
      yield* hold(c, () => c.has('waterOnHoist') && at(c, 'hoist', 11), 'Water on the hoist up there');
      yield* firePressAndRelease(c, () => true); // down with her, and let go: she steps off
      yield* go(c, 20, { noHop: true });
      yield* hold(c, () => c.has('waterBack') && c.has('airAtGate'), 'Water off, Air at the gate');
      yield* firePressAndRelease(c, () => at(c, 'lift', 11) && at(c, 'hoist', 11)); // now for Air
      yield* fireHome(c);
    },
    air: function* (c) {
      yield* airDown(c);
      yield* go(c, 22, { noHop: true });
      yield* hold(c, () => c.has('waterBack'), 'Water back in the vault');
      yield* go(c, 28);
      c.flag('airAtGate');
      yield* board(c);
      yield* go(c, 38, { noHop: true });
      yield* jump(c, 0);
      yield* airInTheLoft(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ['fire', 'water', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.players.some((p) => p.dead)) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
