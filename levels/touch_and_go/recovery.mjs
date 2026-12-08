// Recovery proof for Touch and Go: `node levels/touch_and_go/recovery.mjs` from the kit folder.
// It plays two mistakes, recovers from both and wins. Exits non-zero if it fails.
//
// 1. A missed hop: when Air's first touch opens gate 1, Fire walks into the hole instead of hopping
//    it and dawdles in the pocket until the gate has shut over him. Air goes round the breeze again;
//    the next press opens gate 1 and Fire jumps out of the pocket on the far side.
// 2. A missed sprint: that touch runs down and opens gate 2, but Fire walks the belt instead of
//    hopping it and gets there after it has shut. Air goes round a third time; the run-down opens
//    gate 2 for Fire, who is now waiting at it.
// Then the rest of the level as usual: a fourth touch for gates 3 and 4, and Fire's timed button
// twice for Air.
import fs from 'node:fs';
import { Director, FOREVER, IN_INTERACT, IN_RIGHT, TILE, go, until } from '../../kit.mjs';
import { FLOOR_Y, G1, G2, G3, X, bottom, clear, past, at, fullyUp, bound, hopRight, hopThrough, dipThrough, turnKeyFor, rideToTurbine, getDown } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const fireP = (c) => c.player('fire');
const inPocket = (p, col) => p.y > 18.5 * TILE && Math.abs(p.x + 11 - (col + 0.5) * TILE) < 16;

const fire = function* (c) {
  yield* turnKeyFor(c, 'air', 1, 3, 1);
  // mistake 1: walk into gate 1's hole and stay in the pocket until the gate has shut over it
  yield* bound(c, G1 - 1);
  yield* until(c, () => clear(c, 1), 0, FOREVER, 'gate 1 to open');
  yield* until(c, () => c.me.y > 18.5 * TILE && c.me.grounded === 1, IN_RIGHT, 60, 'into the pocket');
  yield* until(c, () => bottom(c, 'g1A') > FLOOR_Y - 40, 0, 400, 'gate 1 to shut over the pocket');
  c.flag('fire-in-pocket');
  // recovery: jump out east in the next window
  yield* until(c, () => clear(c, 1), 0, FOREVER, 'gate 1 to open again');
  yield* hopRight(c, () => past(c.me, G1) && c.me.grounded === 1 && c.me.y < 18 * TILE, 12, 120, 'out of the pocket');
  // mistake 2: walk the belt to gate 2 instead of hopping it
  yield* until(c, () => c.cx > (G2 - 0.5) * TILE - 20, IN_RIGHT, 900, 'walking the belt to gate 2');
  yield* until(c, () => bottom(c, 'g2A') > FLOOR_Y - 40 && c.ent('T').s.on === 0, 0, 300, 'gate 2 to have shut');
  if (past(c.me, G2)) throw new Error('fire was not meant to make gate 2 walking');
  c.flag('fire-missed-sprint');
  // recovery: wait at gate 2 for the next run-down
  yield* hopThrough(c, 2, 'gate 2 to open on the next run-down');
  yield* hopThrough(c, 3, 'gate 3 to open');
  yield* hopThrough(c, 4, 'gate 4 to open');
  // Fire's timed button for Air, twice: its run-down opens gate 2; then its press opens gate 3 and its
  // run-down gate 4
  const presses = [
    { wait: 2, through: 2, ready: (c) => !fullyUp(c, 2) },
    { wait: 3, through: 4, ready: (c) => fullyUp(c, 3) && !fullyUp(c, 4) },
  ];
  for (const p of presses) {
    yield* go(c, 38);
    yield* until(c, () => c.ent('B').s.on === 0 && p.ready(c) && at(c.player('air'), X[p.wait] - 1), 0, FOREVER, `Air at gate ${p.wait}`);
    yield 0; yield IN_INTERACT; yield 0;
    yield* until(c, () => c.ent('B').s.on === 0, 0, FOREVER, 'the button to run out');
    yield* until(c, () => past(c.player('air'), X[p.through]) || bottom(c, `g${p.through}A`) > FLOOR_Y - 40, 0, FOREVER, `Air through gate ${p.through}`);
    if (!past(c.player('air'), X[p.through])) throw new Error(`air missed gate ${p.through}`);
  }
  yield* go(c, 36);
  yield* until(c, () => false, 0, FOREVER, 'home');
};

const air = function* (c) {
  yield* hopThrough(c, 1, 'gate 1 to open');
  // touch 1: Fire at gate 1
  yield* rideToTurbine(c, (c) => at(fireP(c), G1 - 1) && fullyUp(c, 1), 'Fire at gate 1');
  // touch 2: Fire stuck in gate 1's pocket
  yield* rideToTurbine(c, (c) => c.has('fire-in-pocket') && inPocket(fireP(c), G1) && fullyUp(c, 1), 'Fire in the pocket');
  // touch 3: Fire waiting at gate 2 after the missed sprint
  yield* rideToTurbine(c, (c) => c.has('fire-missed-sprint') && at(fireP(c), G2 - 1) && !fullyUp(c, 2), 'Fire at gate 2');
  // touch 4: Fire at gate 3
  yield* rideToTurbine(c, (c) => at(fireP(c), G3 - 1) && fullyUp(c, 3), 'Fire at gate 3');
  yield* getDown(c);
  yield* hopThrough(c, 2, 'gate 2 to open');
  yield* dipThrough(c, 3, 'gate 3 to open');
  yield* hopThrough(c, 4, 'gate 4 to open');
  yield* go(c, 35);
  yield* until(c, () => false, 0, FOREVER, 'home');
};

const d = new Director(level, ['fire', 'air']);
try {
  d.run({ fire, air }, { maxTicks: 20000 });
  console.log(`recovery ok: a missed hop at gate 1 and a missed sprint to gate 2 (won at tick ${d.state.tick})`);
} catch (e) {
  console.error(`recovery FAILED: ${e.message}`);
  process.exit(1);
}
