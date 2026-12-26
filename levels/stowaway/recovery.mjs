// Recovery proofs for Stowaway: `node levels/stowaway/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. Nothing in the level is used up: the lever can be thrown both ways as often as anyone
// likes, both pits are two tiles deep (anyone alone in the upper one jumps out), the tall gale
// always runs, the pit gale runs whenever the lower pit is empty, and the tunnel has its own gale
// back up for Fire. Exits non-zero if any case fails.
//
// 1. Earth pushes the second stone into the pit before Fire's second trip up, so the pit gale is
//    already still. Fire takes the tall gale up instead.
// 2. Fire turns the lever off on his first trip up, before riding Earth down: the upper trapdoor
//    is disarmed and Fire lands on Earth's head in the upper pit for nothing. He hops out, turns
//    the lever back on, rides Earth down, and goes up again to turn it off.
// 3. Fire forgets the lever and drops onto the second stone with the shutter shut. He lands on the
//    shutter, hops out into the middle hall, takes the tall gale up and turns the lever off.
// 4. Earth steps into the upper pit and nobody comes: he jumps back out and steps in again.
// 5. Fire walks into the pit column in the middle hall while the lower pit is still empty: the
//    gale catches him, carries him upstairs, and he simply carries on from there.
import fs from 'node:fs';
import { Director, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, interact, jump, until, wait, waitFlag } from '../../kit.mjs';
import {
  solutions, pitHeld, landed, dropIn, cellOpen,
  fireFliesUp, fireDropsIntoUpperPit, fireThrowsLever, fireFliesBack,
  earthRides, earthLoadsThePit,
} from './solution.mjs';

const T = TILE;
const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;

/** Fire's ending from "standing upstairs with the lever off and the second stone in the pit". */
function* fireEnding(c) {
  yield* go(c, 7);
  yield* until(c, () => pitHeld(c), 0, 1500, 'the stone in the pit');
  yield* dropIn(c, 1, 17, 'Fire to drop onto the stone');
  yield* wait(c, 6);
  yield* fireFliesBack(c);
  yield* waitFlag(c, 'earthInPit');
  yield* dropIn(c, 1, 17, 'Fire to drop onto Earth');
  yield* wait(c, 6);
  yield* waitFlag(c, 'earthHome');
  yield* go(c, 16, { max: 900 });
}
/** Earth's ending from the tunnel, the stone already gone down. */
function* earthEnding(c) {
  yield* until(c, () => c.ent('stone').s.y > 18 * T, 0, 4000, 'the stone to go down');
  yield* waitFlag(c, 'fireBack');
  yield* until(c, () => landed(c, 15) && c.tx < 8.6, IN_LEFT, 300, 'Earth into the pit');
  c.flag('earthInPit');
  yield* until(c, () => landed(c, 18), 0, 900, 'Earth to go down with Fire');
  yield* go(c, 17, { max: 900 });
  c.flag('earthHome');
}
/** Up the tall gale from the middle hall all the way to the upper hall. */
function* fireTallGaleUp(c) {
  if (c.tx > 8) {                                           // hop the pit column's hole in the floor
    yield* go(c, 9.6, { tol: 4, max: 900 });
    yield* jump(c, -1, { hold: 14, steerUntil: 6.5 });
  }
  yield* go(c, 4, { max: 900 });
  for (let t = 0; t < 600 && c.me.y >= 4 * T; t++) yield Math.abs(c.cx - (3 * T + 16)) > 3 ? (c.cx > 3 * T + 16 ? IN_LEFT : IN_RIGHT) : 0;
  for (let t = 0; t < 300 && !(landed(c, 3) && c.me.y < 6 * T); t++) yield c.tx < 4.5 ? IN_RIGHT : 0;
  if (!(landed(c, 3) && c.me.y < 6 * T)) throw new Error('Fire did not get off the tall gale upstairs');
}
/** Hop out of a pit (dir -1 left, 1 right). */
function* hopOut(c, dir, floorRow) {
  for (let t = 0; t < 300 && !(landed(c, floorRow - 2) && c.me.y < floorRow * T - 20); t++) {
    yield (dir < 0 ? IN_LEFT : IN_RIGHT) | (t % 30 < 16 ? IN_JUMP : 0);
  }
  if (!(c.me.y < floorRow * T - 20)) throw new Error(`${c.me.element} could not hop out of the pit`);
}

const cases = {
  'Earth loads the pit before Fire goes back up': {
    fire: function* (c) {
      yield* fireDropsIntoUpperPit(c, null);
      c.flag('stoneADown');
      yield* fireFliesUp(c, 'fireUp1');
      yield* fireDropsIntoUpperPit(c, 'earthInUpperPit');
      yield* jump(c, -1, { hold: 5, steerUntil: 19 });
      yield* go(c, 12, { max: 900 });                      // out of Earth's way, through the low passage
      c.flag('fireUp2');                                   // lets Earth push at once
      yield* until(c, () => pitHeld(c), 0, 2000, 'Earth to load the pit');
      yield* fireTallGaleUp(c);                             // the pit gale is still: the tall one instead
      yield* fireThrowsLever(c);
      yield* fireEnding(c);
    },
    earth: N.earth,
  },
  'Fire turns the lever off too soon': {
    fire: function* (c) {
      yield* fireDropsIntoUpperPit(c, null);
      c.flag('stoneADown');
      yield* fireFliesUp(c, 'fireUp1');
      yield* fireThrowsLever(c);                            // too soon: the upper trapdoor is disarmed
      yield* go(c, 19, { max: 900 });
      yield* waitFlag(c, 'earthInUpperPit');
      yield* dropIn(c, 1, 5, 'Fire onto Earth in the upper pit', 20);
      yield* wait(c, 60);
      if (c.me.y > 8 * T) throw new Error('the trapdoor opened although the lever was off');
      yield* hopOut(c, -1, 6);
      yield* go(c, 7, { max: 900 });
      yield* interact(c);                                   // back on
      yield* fireDropsIntoUpperPit(c, null);                // Earth is still waiting in the pit
      c.flag('bothDown');
      yield* fireFliesUp(c, 'fireUp2');
      yield* fireThrowsLever(c);
      yield* fireEnding(c);
    },
    earth: N.earth,
  },
  'Fire forgets the lever and lands on the shutter': {
    fire: function* (c) {
      yield* fireDropsIntoUpperPit(c, null);
      c.flag('stoneADown');
      yield* fireFliesUp(c, 'fireUp1');
      yield* fireDropsIntoUpperPit(c, 'earthInUpperPit');
      c.flag('fireUp2');
      yield* jump(c, -1, { hold: 5, steerUntil: 19 });
      yield* go(c, 9, { max: 900 });
      yield* until(c, () => pitHeld(c), 0, 2000, 'the stone in the pit');
      yield* dropIn(c, -1, 11, 'Fire onto the shut shutter');
      if (c.me.y > 13 * T) throw new Error('Fire got past the shutter');
      yield* hopOut(c, -1, 12);
      yield* fireTallGaleUp(c);
      yield* fireThrowsLever(c);
      yield* fireEnding(c);
    },
    earth: N.earth,
  },
  'Earth steps into the upper pit and nobody comes': {
    fire: function* (c) {
      yield* fireDropsIntoUpperPit(c, null);
      c.flag('stoneADown');
      yield* fireFliesUp(c, 'fireUp1');
      yield* waitFlag(c, 'earthBackIn');
      yield* fireDropsIntoUpperPit(c, null);
      c.flag('bothDown');
      yield* fireFliesUp(c, 'fireUp2');
      yield* fireThrowsLever(c);
      yield* fireEnding(c);
    },
    earth: function* (c) {
      yield* until(c, () => cellOpen(c), 0, 3000, 'the cell door');
      yield* go(c, 21);
      yield* until(c, () => landed(c, 6), IN_LEFT, 300, 'Earth into the upper pit');
      yield* wait(c, 60);
      yield* hopOut(c, 1, 6);                               // nobody came: out again
      yield* go(c, 22);
      yield* waitFlag(c, 'fireUp1');
      yield* until(c, () => landed(c, 6), IN_LEFT, 300, 'Earth back into the upper pit');
      c.flag('earthBackIn');
      yield* until(c, () => landed(c, 10), 0, 1500, 'Fire to ride Earth down');
      yield* until(c, () => c.player('fire').x < c.me.x - T, 0, 600, 'Fire to step off');
      yield* earthLoadsThePit(c);
      yield* earthEnding(c);
    },
  },
  'Fire walks into the pit column while the lower pit is empty': {
    fire: function* (c) {
      yield* fireDropsIntoUpperPit(c, null);
      c.flag('stoneADown');
      yield* fireFliesUp(c, 'fireUp1');
      yield* fireDropsIntoUpperPit(c, 'earthInUpperPit');
      c.flag('bothDown');
      yield* jump(c, -1, { hold: 5, steerUntil: 19 });
      yield* go(c, 9, { max: 900 });
      yield* until(c, () => c.me.y < 9 * T, IN_LEFT, 300, 'the pit gale to catch Fire');  // straight into the column
      for (let t = 0; t < 400 && c.me.y >= 4 * T; t++) yield 0;
      c.flag('fireUp2');
      for (let t = 0; t < 300 && !(landed(c, 3) && c.me.y < 6 * T); t++) yield c.tx > 7.5 ? IN_LEFT : 0;
      yield* fireThrowsLever(c);
      yield* fireEnding(c);
    },
    earth: N.earth,
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'earth']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
