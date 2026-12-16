// Recovery proofs for Upswing: `node levels/upswing/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. Nothing in the level can kill except the lava, which only Fire ever needs to walk on, and
// the stone can never be lost: the trough always brings it back to the bottom, and the pocket is
// wide enough that Earth can always get round it. Exits non-zero if any case fails.
//
// 1. Earth lets the stone go and dawdles: the walkway door shuts before he is through. He walks
//    back down into the trough, winds the stone into the pocket again and runs the next swing.
// 2. Fire steps out of the gateway before the stone is under the gate: it shuts in front of the
//    stone. Earth steps back; the stone rolls back into the trough and settles; the gate opens;
//    Fire stands in it again, and they try once more.
// 3. Earth lets go of the stone on the bank before Fire is through the wicket: Fire is shut in.
//    Earth pushes the stone up the bank again and holds it until Fire is out.
// 4. Earth walks out through the open gate without the stone and finds he cannot climb the wall.
//    The gate is still open (the stone still lies on its plate): he walks back and hauls it.
import fs from 'node:fs';
import { Director, go, until, wait, waitFlag, TILE, IN_LEFT, IN_RIGHT } from '../../kit.mjs';
import {
  solutions, ent, stoneX, resting, besideStone, bound,
  earthIntoTrough, earthWindAndRelease, earthRace, earthDownToStone, earthHold, earthHaul, earthClimb,
  fireOut, fireIntoGate, fireHandOffAndClimb, upThrough,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;

/** Earth from the bottom of the trough, to the right of the resting stone: wind it into the pocket again. */
function* earthRewind(c) {
  yield* until(c, () => resting(c), 0, 900, 'the stone to settle');
  // down to the stone and over it to its right
  yield* go(c, 11, { tol: 6 });
  yield* bound(c, 14.7);
  yield* earthWindAndRelease(c);
}

const traps = {
  'Earth dawdles and misses the walkway door': {
    earth: function* (c) {
      yield* earthIntoTrough(c);
      yield* earthWindAndRelease(c);
      yield* wait(c, 40);                                     // the mistake: he stands and watches
      yield* upThrough(c, 14);
      yield* go(c, 11, { tol: 4 });
      yield* until(c, () => ent(c, 'fuse').open < 20, 0, 600, 'the walkway door to shut in his face');
      if (ent(c, 'cell').open > 0) throw new Error('the mistake did not happen: the cell is open');
      // back down through the ledge into the pocket and into the trough
      yield* go(c, 7, { tol: 4 });
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= 16 * TILE - 1, 8, 60, 'down through the ledge');
      yield* earthRewind(c);
      yield* earthRace(c);
      yield* earthDownToStone(c);
      yield* earthHold(c);
      yield* earthHaul(c);
      yield* earthClimb(c);
    },
    fire: N.fire,
  },
  'Fire steps out of the gateway too early': {
    fire: function* (c) {
      yield* fireOut(c);
      yield* fireIntoGate(c);
      // the mistake: he walks out as soon as the stone starts up the bank
      yield* until(c, () => stoneX(c) > 15, 0, 900, 'the stone on its way');
      yield* go(c, 22, { tol: 4 });
      yield* until(c, () => ent(c, 'gate').open < 10, 0, 300, 'the gate to shut');
      c.flag('m_shut');
      // the stone rolls back and settles, the gate opens: into the gateway again
      yield* go(c, 20.6);
      yield* until(c, () => resting(c) && ent(c, 'gate').open >= 90, 0, 1500, 'the gate to open again');
      yield* go(c, 19.75, { tol: 2 });
      c.flag('m_in2');
      yield* fireHandOffAndClimb(c);
    },
    earth: function* (c) {
      yield* earthIntoTrough(c);
      yield* earthWindAndRelease(c);
      yield* earthRace(c);
      yield* earthDownToStone(c);
      yield* earthHold(c);
      yield* waitFlag(c, 'fire-in-gate');
      yield* until(c, () => c.has('m_shut'), IN_RIGHT, 1200, 'the gate to shut in front of the stone');
      // step back down the bank: the stone rolls back after him onto its plate
      yield* go(c, 11, { tol: 6 });
      yield* until(c, () => resting(c), 0, 900, 'the stone back on its plate');
      yield* until(c, () => besideStone(c), IN_LEFT, 200, 'to the left of the stone');
      yield* waitFlag(c, 'm_in2');
      yield* until(c, () => ent(c, 'stone').x + 30 >= c.player('fire').x - 1 && stoneX(c) > 17, IN_RIGHT, 1200, 'the stone up to Fire');
      c.flag('stone-at-fire');
      yield* until(c, () => stoneX(c) >= 24.95, IN_RIGHT, 900, 'the stone to the wall');
      c.flag('stone-at-wall');
      yield* earthClimb(c);
    },
  },
  'Earth lets go before Fire is through the wicket': {
    earth: function* (c) {
      yield* earthIntoTrough(c);
      yield* earthWindAndRelease(c);
      yield* earthRace(c);
      yield* earthDownToStone(c);
      yield* until(c, () => stoneX(c) >= 14.5, IN_RIGHT, 300, 'the stone up the bank');
      yield* wait(c, 20);                                    // the mistake: too short
      yield* go(c, 11.6, { tol: 3 });
      yield* until(c, () => resting(c), 0, 600, 'the stone to settle');
      if (c.has('fire-through')) throw new Error('the mistake did not happen: Fire got through');
      yield* until(c, () => besideStone(c), IN_LEFT, 200, 'to the left of the stone');
      yield* earthHold(c);                                   // hold it properly this time
      yield* earthHaul(c);
      yield* earthClimb(c);
    },
    fire: function* (c) {
      // Fire is slow to come out of his cell, and reaches the wicket after Earth has let go
      yield* until(c, () => ent(c, 'cell').open >= 40, 0, 1e9, 'the cell to open');
      yield* go(c, 33);
      yield* waitFlag(c, 'holding');
      yield* wait(c, 10);
      yield* go(c, 27);                                     // the wicket has shut again by now
      yield* fireOut(c);
      yield* fireIntoGate(c);
      yield* fireHandOffAndClimb(c);
    },
  },
  'Earth walks out through the open gate without the stone': {
    earth: function* (c) {
      yield* earthIntoTrough(c);
      yield* earthWindAndRelease(c);
      yield* earthRace(c);
      yield* earthDownToStone(c);
      yield* earthHold(c);
      // the mistake: through the open gate to the wall, with nothing to stand on
      yield* bound(c, 13.6);
      yield* go(c, 24, { tol: 4 });
      yield* wait(c, 30);                                    // ...and finds nothing to climb on
      // back through the gate (still open: the stone lies on its plate) and down to the stone
      yield* go(c, 16, { tol: 6 });
      yield* go(c, 11.6, { tol: 4 });
      yield* until(c, () => besideStone(c), IN_LEFT, 200, 'to the left of the stone');
      yield* earthHaul(c);
      yield* earthClimb(c);
    },
    fire: N.fire,
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ['fire', 'earth']);
  let err = null;
  try { d.run(scripts, { maxTicks: 8000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.players.some((p) => p.dead)) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
