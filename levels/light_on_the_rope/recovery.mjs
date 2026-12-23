// Recovery proofs for Light on the Rope: `node levels/light_on_the_rope/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, then the way back, then the rest of the level, and must still
// win with nobody dying. Exits non-zero if any case fails.
//
// 1. Water steps off the winch's seat before Air has taken the crate off the hook: the crate sinks
//    back into its pit. They haul it up again together and go on.
// 2. Air lands on the raised crate after the haul: it dips below the floor and cannot be pushed off.
//    Water steps off the seat, the crate sinks back, and they haul it up again.
// 3. Air rides the long rope's seat before the crate is on the hook: half a body against an empty
//    hook, so the seat stays down. She climbs back to the pit and loads the hook.
// 4. Air climbs into the upper passage before taking the crate off the right pan: the pan stays down
//    under the crate, and she drops back down the passage's mouth into the pit and pushes.
import fs from 'node:fs';
import { Director, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, leap, runJump, until, wait } from '../../kit.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const ELS = ['water', 'air'];
const crate = (c) => c.ent('crate').s;
const winchDown = (c) => c.ent('winch').s.d >= 2 * TILE;
const winchUp = (c) => c.ent('winch').s.d <= 0;

function* hopInto(c, toX) {
  while (c.me.prevIn & IN_JUMP) yield 0;
  for (let t = 0; t < 120; t++) {
    yield (t < 16 ? IN_JUMP : 0) | IN_RIGHT;
    if (c.me.grounded && t > 20) break;
  }
  yield* go(c, toX);
}

// ---- the pieces of the normal solution ---------------------------------------------------------
function* airToWinch(c) {
  yield* go(c, 16.5);
  yield* leap(c, 14, 14);
  yield* go(c, 11);
  yield* leap(c, 10.5, 14);
  yield* go(c, 9.3);
  yield* go(c, 4.0);
}
function* airBackAndLoad(c) {
  yield* leap(c, 6, 14);
  yield* go(c, 9);
  yield* leap(c, 10.5, 14);
  yield* go(c, 13.5);
  yield* leap(c, 17, 16);
  yield* until(c, () => crate(c).x <= 11 * TILE + 1, IN_LEFT, 600, 'the crate onto the right pan');
  c.flag('loaded');
  yield* until(c, () => c.bottom >= 15 * TILE - 1, 0, 1500, 'the pit');
}
function* airFinish(c) {
  yield* until(c, () => c.has('water home'), 0, 2500, 'Water home');
  yield* until(c, () => crate(c).x <= 5 * TILE + 1, IN_LEFT, 900, 'the crate onto the hook');
  yield* go(c, 12.6);
  yield* hopInto(c, 16);
  yield* go(c, 20);
  yield* until(c, () => c.bottom <= 9 * TILE + 1, 0, 900, 'the top of the rope');
  yield* go(c, 22);
}
function* waterToPlank(c) {
  yield* leap(c, 6, 14);
  yield* go(c, 8.6);
  yield* until(c, () => c.bottom <= 3 * TILE + 1, 0, 1500, 'the top of the plank');
  yield* go(c, 6);
  c.flag('water home');
}
const normalAir = function* (c) {
  yield* airToWinch(c);
  yield* until(c, () => winchDown(c), 0, 1500, 'the crate hauled up');
  yield* airBackAndLoad(c);
  yield* airFinish(c);
};
const normalWater = function* (c) {
  yield* go(c, 2.95);
  yield* until(c, () => c.has('loaded'), 0, 2000, 'the crate on the right pan');
  yield* waterToPlank(c);
};

// ---- 1 -------------------------------------------------------------------------------------------
const waterLeavesWinchEarly = function* (c) {
  yield* go(c, 2.95);
  yield* until(c, () => winchDown(c), 0, 1500, 'the crate hauled up');
  yield* wait(c, 30);
  yield* leap(c, 6, 14);                         // off the seat too soon
  yield* until(c, () => winchUp(c), 0, 600, 'the crate sinking back');
  c.flag('crate fell back');
  yield* go(c, 2.95);                            // back on the seat
  yield* until(c, () => c.has('loaded'), 0, 3000, 'the crate on the right pan');
  yield* waterToPlank(c);
};
const airHaulsTwice = function* (c) {
  yield* airToWinch(c);
  yield* until(c, () => winchDown(c), 0, 1500, 'the crate hauled up');
  yield* until(c, () => c.has('crate fell back'), 0, 900, 'Water stepping off');
  yield* leap(c, 6, 14);                         // out of the dip, and back onto the seat beside her
  yield* until(c, () => c.player('water').x < 3.4 * TILE && c.player('water').grounded, 0, 600, 'Water back on the seat');
  yield* go(c, 4.0);
  yield* until(c, () => winchDown(c), 0, 1500, 'the crate hauled up again');
  yield* airBackAndLoad(c);
  yield* airFinish(c);
};

// ---- 2 -------------------------------------------------------------------------------------------
// Air lands on the raised crate instead of beside it: crate and Air outweigh Water on the winch, the
// hook dips, and the crate is left a little below the floor, where it cannot be pushed. Water steps off
// the seat, the crate sinks back into its pit, and they haul it up again.
const airLandsOnCrate = function* (c) {
  yield* airToWinch(c);
  yield* until(c, () => winchDown(c), 0, 1500, 'the crate hauled up');
  yield* leap(c, 6, 14);
  yield* go(c, 9);
  yield* leap(c, 10.5, 14);
  yield* go(c, 13.5);
  yield* leap(c, 15.5, 14);                      // onto the crate
  yield* wait(c, 40);
  yield* leap(c, 17, 14);                        // off it again: the crate stays dipped
  if (c.ent('winch').s.d >= 2 * TILE) throw new Error('the hook did not dip under Air');
  c.flag('dipped');
  yield* until(c, () => winchUp(c), 0, 900, 'Water letting the crate sink back');
  yield* go(c, 16.5);
  yield* leap(c, 14, 14);                        // over the pit, back to the winch
  yield* go(c, 11);
  yield* leap(c, 10.5, 14);
  yield* go(c, 9.3);
  yield* go(c, 4.0);
  yield* until(c, () => winchDown(c), 0, 1500, 'the crate hauled up again');
  yield* airBackAndLoad(c);
  yield* airFinish(c);
};
const waterLetsGoAndHoldsAgain = function* (c) {
  yield* go(c, 2.95);
  yield* until(c, () => c.has('dipped'), 0, 2000, 'the crate dipped');
  yield* leap(c, 6, 14);                         // off the seat: the crate sinks back
  yield* until(c, () => winchUp(c), 0, 600, 'the crate back in its pit');
  yield* go(c, 2.95);
  yield* until(c, () => c.has('loaded'), 0, 3000, 'the crate on the right pan');
  yield* waterToPlank(c);
};

// ---- 3 -------------------------------------------------------------------------------------------
const airRidesTooSoon = function* (c) {
  yield* airToWinch(c);
  yield* until(c, () => winchDown(c), 0, 1500, 'the crate hauled up');
  yield* airBackAndLoad(c);
  yield* go(c, 12.6);
  yield* hopInto(c, 16);
  yield* go(c, 20);                              // onto the seat with the hook empty
  yield* wait(c, 120);
  if (c.bottom < 14 * TILE - 1) throw new Error('the seat rose with nothing on the hook');
  // back: off the seat to the west, along the passage, and down its mouth into the pit
  yield* leap(c, 18.6, 14);                      // up into the passage's high end
  yield* go(c, 15);
  yield* until(c, () => c.tx <= 13.6, IN_LEFT, 200, 'the passage mouth');
  yield* until(c, () => c.me.grounded && c.bottom >= 15 * TILE - 1, IN_LEFT, 300, 'the pit');
  yield* go(c, 12.5);
  yield* airFinish(c);
};

// ---- 4 -------------------------------------------------------------------------------------------
const airWandersFirst = function* (c) {
  yield* airToWinch(c);
  yield* until(c, () => winchDown(c), 0, 1500, 'the crate hauled up');
  yield* airBackAndLoad(c);
  yield* until(c, () => c.has('water home'), 0, 2500, 'Water home');
  yield* go(c, 12.6);
  yield* hopInto(c, 16);                         // up into the passage, the crate left on the pan
  yield* wait(c, 60);
  if (crate(c).y < 14 * TILE - 2) throw new Error('the right pan rose with the crate');
  yield* go(c, 14.5);                            // back down the passage mouth into the pit
  yield* until(c, () => c.tx <= 13.4, IN_LEFT, 200, 'off the mouth');
  yield* until(c, () => c.me.grounded && c.bottom >= 15 * TILE - 1, IN_LEFT, 300, 'the pit');
  yield* go(c, 12.5);
  yield* airFinish(c);
};

const cases = [
  ['Water steps off the winch before the crate is unloaded', { water: waterLeavesWinchEarly, air: airHaulsTwice }],
  ['Air lands on the raised crate and dips it', { water: waterLetsGoAndHoldsAgain, air: airLandsOnCrate }],
  ['Air rides the long rope with nothing on the hook', { water: normalWater, air: airRidesTooSoon }],
  ['Air climbs into the passage before unloading the crate', { water: normalWater, air: airWandersFirst }],
];

let bad = 0;
for (const [name, scripts] of cases) {
  const d = new Director(level, ELS);
  try {
    const { replay } = d.run(scripts, { maxTicks: 12000 });
    console.log(`ok   ${name}: won in ${(replay.ticks / 60).toFixed(1)} s`);
  } catch (e) {
    bad++;
    console.log(`FAIL ${name}: ${e.message}`);
  }
}
process.exit(bad ? 1 : 0);
