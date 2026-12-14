// Recovery proofs for Swing Vote: `node levels/swing_vote/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place and must still win with nobody
// dead. Nothing in the level can be lost: B's own weight brings it back to the deck whenever it is
// left empty, so the cage is never out of reach for good; the wicket to A opens only while someone
// stands on B, so the crate cannot be sent down on A alone; the service lift loops for ever; and
// the torch, once lit, stays lit. There are no liquids and no drops that kill. Exits non-zero if
// any case fails.
//
// 1. Fire walks to A before Air is on B. The wicket is shut; he waits there until she steps on B.
// 2. Fire steps off A as soon as he is down, before Air has thrown the crate. B comes back to the
//    deck without her; she throws the crate anyway and drops down B's open shaft instead of riding.
// 3. Fire steps off the key into his door before Air is through her gate. The gate shuts; he steps
//    back onto B (still up: the crate outweighs its empty side) and it opens again.
// 4. Air stops at the very edge of B, half over the crawl. She rides up all the same (the one-tile
//    shaft does not catch her).
// 5. Air jumps down the hole after the crate and lands on it in its walled cell. From the crate's
//    top she jumps back up into the cage (from the bare deck nobody can), and carries on.
import fs from 'node:fs';
import { Director, IN_LEFT, IN_RIGHT, TILE, go, jump, leap, until, wait, waitFlag } from '../../kit.mjs';
import { DOWN, jumpIntoTheCage, ropeD, ropeAt, grounded, liftUp, pushLeft, throwCrate, airCastsTheVote, fireRidesUp } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));

// ---- pieces ----
function* airUpToTheCage(c) {
  yield* go(c, 18, { noHop: true });
  c.flag('airOnB');
  yield* until(c, () => ropeAt(c, DOWN) && grounded(c), 0, 3000, 'the ride up to the cage');
}
function* airRidesBackDown(c) {
  yield* go(c, 18, { noHop: true });
  c.flag('airBackOnB');
  yield* until(c, () => ropeAt(c, 0) && grounded(c), 0, 2000, 'the ride back down');
}
function* fireRidesDown(c) {
  yield* waitFlag(c, 'airOnB');
  yield* go(c, 6.5, { noHop: true });
  yield* until(c, () => ropeAt(c, DOWN) && grounded(c), 0, 1500, 'the ride down');
}
function* fireComesBackUp(c) {
  yield* go(c, 8, { noHop: true });
  yield* go(c, 20, { noHop: true });
  yield* jump(c, 0);
  yield* liftUp(c);
}
function* fireOntoB(c) {
  yield* until(c, () => c.has('airOffB') && ropeAt(c, 0), 0, 3000, 'B free at the deck');
  yield* go(c, 18, { noHop: true });
  c.flag('fireOnB');
}
const fireNormal = function* (c) {
  yield* fireRidesDown(c);
  yield* until(c, () => c.has('crateDown') && c.has('airBackOnB'), 0, 3000, 'Air to throw the crate');
  yield* fireComesBackUp(c);
  yield* fireOntoB(c);
  yield* fireRidesUp(c);
};
const airNormal = function* (c) {
  yield* airUpToTheCage(c);
  yield* throwCrate(c);
  yield* airRidesBackDown(c);
  yield* airCastsTheVote(c);
};

const cases = {
  'Fire walks to A before Air is on B': {
    fire: function* (c) {
      yield* go(c, 9, { noHop: true });                    // the wicket is shut in his face
      if (c.ent('wicket').s.open > 0) throw new Error('the wicket was open with nobody on B');
      c.flag('fireAtWicket');
      yield* fireRidesDown(c);
      yield* until(c, () => c.has('crateDown') && c.has('airBackOnB'), 0, 3000, 'Air to throw the crate');
      yield* fireComesBackUp(c);
      yield* fireOntoB(c);
      yield* fireRidesUp(c);
    },
    air: function* (c) { yield* waitFlag(c, 'fireAtWicket'); yield* wait(c, 60); yield* airNormal(c); },
  },
  'Fire steps off A before Air has thrown the crate': {
    fire: function* (c) {
      yield* fireRidesDown(c);
      yield* waitFlag(c, 'airOffInCage');
      yield* fireComesBackUp(c);                           // B goes back to the deck without Air
      yield* fireOntoB(c);
      yield* fireRidesUp(c);
    },
    air: function* (c) {
      yield* airUpToTheCage(c);
      yield* go(c, 16.5, { noHop: true });
      c.flag('airOffInCage');
      yield* until(c, () => ropeAt(c, 0), 0, 2000, 'B to go back down without her');
      yield* throwCrate(c);
      yield* until(c, () => c.tx >= 18.4, IN_RIGHT, 200, 'into B\'s open shaft');
      yield* until(c, () => c.bottom === 8 * TILE && grounded(c), 0, 300, 'down the shaft onto B');
      c.flag('airBackOnB');
      yield* airCastsTheVote(c);
    },
  },
  'Fire goes home before Air is through her gate': {
    fire: function* (c) {
      yield* fireRidesDown(c);
      yield* until(c, () => c.has('crateDown') && c.has('airBackOnB'), 0, 3000, 'Air to throw the crate');
      yield* fireComesBackUp(c);
      yield* fireOntoB(c);
      yield* until(c, () => ropeAt(c, DOWN) && grounded(c), 0, 2000, 'the ride up to the cage');
      yield* until(c, () => c.ent('torch').s.on === 1, IN_LEFT, 300, 'the torch');
      yield* go(c, 21, { noHop: true });                   // home too soon: the key is empty
      yield* wait(c, 90);
      if (c.ent('gate').s.open > 0) throw new Error('the gate stayed open without the key');
      yield* go(c, 18, { noHop: true });                   // back onto B, which is still up
      yield* waitFlag(c, 'airHome');
      yield* go(c, 21, { noHop: true });
    },
    air: airNormal,
  },
  'Air stops at the edge of B': {
    fire: fireNormal,
    air: function* (c) {
      yield* until(c, () => c.tx <= 18.85, IN_LEFT, 200, 'onto the edge of B');
      c.flag('airOnB');                                    // she rides all the same
      yield* until(c, () => ropeAt(c, DOWN) && grounded(c), 0, 2000, 'the ride up to the cage');
      yield* throwCrate(c);
      yield* airRidesBackDown(c);
      yield* airCastsTheVote(c);
    },
  },
  'Air jumps down the hole after the crate': {
    fire: fireNormal,
    air: function* (c) {
      yield* airUpToTheCage(c);
      yield* throwCrate(c);
      yield* until(c, () => c.tx <= 12.5, IN_LEFT, 200, 'into the hole');
      yield* until(c, () => grounded(c) && c.bottom < 8 * TILE, 0, 300, 'onto the crate in its cell');
      yield* jumpIntoTheCage(c, IN_RIGHT);                 // off the crate's top she reaches the cage again
      yield* airRidesBackDown(c);
      yield* airCastsTheVote(c);
    },
  },
  'the intended run, from these pieces': { fire: fireNormal, air: airNormal },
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
