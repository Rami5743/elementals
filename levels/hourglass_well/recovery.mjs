// Recovery proofs for Hourglass Well: `node levels/hourglass_well/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody dead.
// Nobody can die in this level (it has no liquid), so a mistake can only cost time; these show that
// it never costs the level. Exits non-zero if any case fails.
//
// 1. "Earth is the key, so Earth goes in first": he is the foot, so he is the first one out, and is
//    in the rooms below with nothing to press. Air flies him back up the thermal; he waits in the
//    pocket in the chamber floor while Air goes down the well again and flies Water up; then the
//    second load goes in as Water, Air, Earth.
// 2. The second load goes in the wrong way round, Air under Water: Fire rides home, but when Air
//    and then Water have walked out, Earth has sunk to the bottom, past storey 2, and Water's door
//    is shut. Earth walks out of the foot, Air comes back from her room and flies him up again, and
//    Air and Earth go in as a pair, Air under Earth, which puts Earth at storey 2 for Water's door.
// 3. Air flies up alone and drops into the well, leaving Water in the rooms below: Air is at the
//    bottom with nothing on her. She walks straight out of the foot again, goes back to the left
//    room and flies Water up.
// (Water can always let herself out of her own room with the button inside it, so she is never
//  shut in there either: her door opens from inside for 5 s.)
import fs from 'node:fs';
import { Director, IN_JUMP, IN_INTERACT, IN_LEFT, IN_RIGHT, TILE, go, until, wait, waitFlag } from '../../kit.mjs';
import { climbAboard, rideAlong } from '../_lib.mjs';
import { solutions, dropIn, leaveFoot, waitFoot, upStep1, upStep2, intoWellFromChamber } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
const LOW = 20 * TILE;
const lit = (c) => c.ent('torch').s.on === 1;
const liftTop = (c) => c.ent('fireLift').s.y <= 10 * TILE;

/** Air: from the left room, carry `who` (already on her head) up the thermal and land in the chamber. */
function* flyUp(c) {
  yield* until(c, () => c.tx <= 1.5, IN_LEFT, 300, 'into the thermal');
  yield* until(c, () => c.bottom <= 7 * TILE - 4, 0, 600, 'rise to the top of the thermal');
  yield* until(c, () => c.tx >= 2.1, IN_RIGHT, 200, 'over the chamber');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'land in the chamber');
  if (c.bottom === 8 * TILE) yield* until(c, () => c.me.grounded === 1 && c.bottom === 7 * TILE, IN_LEFT | IN_JUMP, 60, 'out of the pocket');
  yield* go(c, 2);
}
/** A passenger: ride Air up and step off into the chamber (into the pocket if `pocket`). */
function* ridePassenger(c, flagDone, pocket = false) {
  yield* rideAlong(c, 'air', () => c.has(flagDone), 1500);
  if (pocket) {
    yield* go(c, 3, { noHop: true, max: 200 });
    yield* until(c, () => c.me.grounded === 1 && c.bottom === 8 * TILE, 0, 120, 'step into the pocket');
  }
}
/** The tail of the level once the second load is in as Water, Air, Earth and Fire is on his lift. */
const tail = {
  fire: function* (c) {
    yield* until(c, () => liftTop(c), 0, 9000, 'the lift to carry Fire up');
    yield* go(c, 38);
    c.flag('t_fireHome');
  },
  water: function* (c) {
    yield* until(c, () => c.has('t_fireHome') || c.has('fireHome'), 0, 9000, 'Fire home');
    yield* waitFoot(c);
    yield* leaveFoot(c);
    yield* upStep1(c);
    yield* go(c, 31);
    c.flag('t_waterHome');
  },
  air: function* (c) {
    yield* waitFlag(c, 't_waterHome');
    yield* waitFoot(c);
    yield* leaveFoot(c);
    yield* upStep1(c);
    yield* upStep2(c);
    yield* go(c, 27);
    c.flag('t_airHome');
  },
  earth: function* (c) {
    yield* waitFlag(c, 't_airHome');
    yield* waitFoot(c);
    yield* leaveFoot(c);
    yield* go(c, 12);
  },
};

const cases = {
  'Earth goes in first, as the key, and is the first one out': {
    earth: function* (c) {
      yield* dropIn(c);
      yield* leaveFoot(c);
      yield* go(c, 16);                                  // nothing to press down here
      c.flag('m_earthOut');
      yield* waitFlag(c, 'airDown');
      yield* go(c, 5);
      c.flag('m_earthReady');
      yield* waitFlag(c, 'm_airReady');
      yield* climbAboard(c, 'air');
      c.flag('m_earthAboard');
      yield* ridePassenger(c, 'm_airInChamber', true);   // wait in the pocket
      c.flag('m_earthParked');
      yield* waitFlag(c, 'm_airIn');
      yield* intoWellFromChamber(c);
      yield* yield_landed(c);
      yield* tail.earth(c);
    },
    fire: function* (c) {
      yield* waitFlag(c, 'm_earthOut');
      yield* N.fire(c);                                  // unchanged: torch, then waits on his lift
    },
    water: function* (c) {
      yield* waitFlag(c, 'fireDown');
      yield* dropIn(c);
      yield* leaveFoot(c);
      yield* go(c, 4);
      c.flag('waterUnderTorch');
      yield* waitFlag(c, 'torch');
      yield* until(c, () => c.ent('flames').s.gone === 1, IN_LEFT, 200, 'douse the flames');
      yield* waitFlag(c, 'fireGone');
      yield* go(c, 6);
      c.flag('doused');
      yield* waitFlag(c, 'm_secondTrip');
      yield* climbAboard(c, 'air');
      c.flag('m_waterAboard');
      yield* ridePassenger(c, 'm_airInChamber2');
      yield* intoWellFromChamber(c);
      yield* waitFoot(c, 300);
      c.flag('m_waterIn');
      yield* tail.water(c);
    },
    air: function* (c) {
      yield* waitFlag(c, 'doused');
      yield* dropIn(c);
      yield* leaveFoot(c);
      yield* go(c, 4);
      c.flag('airDown');
      yield* waitFlag(c, 'm_earthReady');
      c.flag('m_airReady');
      yield* waitFlag(c, 'm_earthAboard');
      yield* flyUp(c);
      c.flag('m_airInChamber');
      yield* waitFlag(c, 'm_earthParked');
      yield* intoWellFromChamber(c);                     // back down the well on her own
      yield* waitFoot(c, 300);
      yield* leaveFoot(c);
      yield* go(c, 4);
      c.flag('m_secondTrip');
      yield* waitFlag(c, 'm_waterAboard');
      yield* flyUp(c);
      c.flag('m_airInChamber2');
      yield* waitFlag(c, 'm_waterIn');
      yield* intoWellFromChamber(c);
      yield* yield_landed(c);
      c.flag('m_airIn');
      yield* tail.air(c);
    },
  },

  'The second load goes in Air first, then Water': {
    fire: function* (c) {
      yield* N.fire(c);
    },
    water: function* (c) {
      yield* waitFlag(c, 'fireDown');
      yield* dropIn(c);
      yield* leaveFoot(c);
      yield* go(c, 4);
      c.flag('waterUnderTorch');
      yield* waitFlag(c, 'torch');
      yield* until(c, () => c.ent('flames').s.gone === 1, IN_LEFT, 200, 'douse the flames');
      c.flag('doused');
      yield* waitFlag(c, 'airReady');
      yield* climbAboard(c, 'air');
      c.flag('waterAboard');
      yield* rideAlong(c, 'air', () => c.has('airInChamber'), 1200);
      yield* waitFlag(c, 'm_airIn');                     // the mistake: Air goes in first
      yield* intoWellFromChamber(c);
      yield* until(c, () => c.me.grounded === 1, 0, 300, 'land on Air');
      c.flag('waterIn');
      yield* waitFlag(c, 'm_airOut');
      yield* waitFoot(c);
      yield* leaveFoot(c);
      yield* upStep1(c);
      yield* go(c, 24);
      yield* wait(c, 120);
      if (c.ent('waterDoor').s.open > 0) throw new Error('the mistake did not happen: Water\'s door is open');
      c.flag('m_stuck');
      // recover: wait by the door for Earth to be put back at storey 2, on Air
      yield* until(c, () => c.ent('waterDoor').s.open >= 32, 0, 6000, 'Water\'s door to open again');
      yield* go(c, 31);
      c.flag('m_waterHome');
    },
    air: function* (c) {
      yield* waitFlag(c, 'doused');
      yield* waitFlag(c, 'fireGone');
      yield* dropIn(c);
      yield* leaveFoot(c);
      yield* go(c, 4);
      c.flag('airDown');
      c.flag('airReady');
      yield* waitFlag(c, 'waterAboard');
      yield* flyUp(c);
      c.flag('airInChamber');
      yield* wait(c, 40);                                // Water steps off
      yield* intoWellFromChamber(c);                     // the mistake: Air first
      yield* waitFoot(c, 300);
      c.flag('m_airIn');
      yield* waitFlag(c, 'fireHome');
      yield* leaveFoot(c);
      yield* upStep1(c);
      yield* upStep2(c);
      yield* go(c, 27);                                  // her door is open (the torch is lit)
      c.flag('m_airOut');
      yield* waitFlag(c, 'm_stuck');
      yield* go(c, 23);                                  // back out of her room, down to the left room
      yield* go(c, 21);
      yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * TILE, IN_LEFT, 200, 'down to step 1');
      yield* until(c, () => c.me.grounded === 1 && c.bottom === LOW, IN_LEFT, 200, 'down to the floor');
      yield* go(c, 4);
      c.flag('m_airBack');
      yield* waitFlag(c, 'm_earthAboard');
      yield* flyUp(c);                                   // Earth up, to wait in the pocket
      c.flag('m_airInChamber');
      yield* waitFlag(c, 'm_earthParked');
      yield* intoWellFromChamber(c);
      yield* waitFoot(c, 300);
      c.flag('m_airIn2');
      yield* waitFlag(c, 'm_waterHome');
      yield* leaveFoot(c);
      yield* upStep1(c);
      yield* upStep2(c);
      yield* go(c, 27);
      c.flag('m_airHome');
    },
    earth: function* (c) {
      yield* waitFlag(c, 'waterIn');
      yield* waitFlag(c, 'onLift');
      yield* dropIn(c);
      yield* waitFlag(c, 'm_stuck');
      yield* waitFoot(c);
      yield* leaveFoot(c);                               // out of the foot, to be flown up again
      yield* go(c, 6);
      yield* waitFlag(c, 'm_airBack');
      yield* climbAboard(c, 'air');
      c.flag('m_earthAboard');
      yield* ridePassenger(c, 'm_airInChamber', true);
      c.flag('m_earthParked');
      yield* waitFlag(c, 'm_airIn2');
      yield* intoWellFromChamber(c);                     // onto Air: storey 2
      yield* until(c, () => c.me.grounded === 1, 0, 300, 'land on Air');
      yield* waitFlag(c, 'm_airHome');
      yield* waitFoot(c);
      yield* leaveFoot(c);
      yield* go(c, 12);
    },
  },

  'Air flies up alone and drops into the well, leaving Water below': {
    fire: N.fire,
    water: function* (c) {
      yield* waitFlag(c, 'fireDown');
      yield* dropIn(c);
      yield* leaveFoot(c);
      yield* go(c, 4);
      c.flag('waterUnderTorch');
      yield* waitFlag(c, 'torch');
      yield* until(c, () => c.ent('flames').s.gone === 1, IN_LEFT, 200, 'douse the flames');
      yield* waitFlag(c, 'fireGone');
      yield* go(c, 6);
      c.flag('doused');
      yield* waitFlag(c, 'm_airBack');
      yield* climbAboard(c, 'air');
      c.flag('m_waterAboard');
      yield* ridePassenger(c, 'm_airInChamber');
      yield* intoWellFromChamber(c);
      yield* waitFoot(c, 300);
      c.flag('waterIn');
      yield* tail.water(c);
    },
    air: function* (c) {
      yield* waitFlag(c, 'doused');
      yield* dropIn(c);
      yield* leaveFoot(c);
      yield* go(c, 4);
      c.flag('airDown');
      yield* flyUp(c);                                   // the mistake: nobody aboard
      yield* intoWellFromChamber(c);
      yield* waitFoot(c, 300);                           // alone at the bottom of the well
      yield* wait(c, 60);
      yield* leaveFoot(c);                               // recover: out again, and fetch Water
      yield* go(c, 4);
      c.flag('m_airBack');
      yield* waitFlag(c, 'm_waterAboard');
      yield* flyUp(c);
      c.flag('m_airInChamber');
      yield* waitFlag(c, 'waterIn');
      yield* intoWellFromChamber(c);
      yield* yield_landed(c);
      c.flag('airIn');
      yield* tail.air(c);
    },
    earth: function* (c) {
      yield* waitFlag(c, 'airIn');
      yield* waitFlag(c, 'onLift');
      yield* dropIn(c);
      yield* tail.earth(c);
    },
  },
};

function* yield_landed(c) {
  yield* until(c, () => c.me.grounded === 1 && c.tx > 5.2 && c.tx < 6.8, 0, 300, 'land in the well');
}

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 16000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.players.some((p) => p.dead)) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => p.element[0] + (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
