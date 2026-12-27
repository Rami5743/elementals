// Recovery proofs for Toll Gate: `node levels/toll_gate/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place and must still win. Nobody can die
// (there is no liquid), every fall lands somewhere with a way back, and every machine can be used
// again: the seesaws answer to whoever stands on them, the breeze to whoever weighs down toll A,
// and the breeze in the exit hall lifts Air back up beside gate B. Exits non-zero if a case fails.
//
// 1. Earth climbs back onto toll A before Air is through gate A: his 2 is now its toll and Air is
//    sealed out. He steps off again, she comes through, he climbs back on.
// 2. Earth steps off toll A while Air is still in the breeze: it stops and she falls back down.
//    He steps back on and she flies again.
// 3. Air walks off the end of the corridor without gliding: she falls down the pit into the toll
//    room. Earth weighs toll A down once more and she flies again.
// 4. Air drops off gate B's far end into the hall before Earth has come through: he is shut out.
//    The hall's breeze lifts her back up beside gate B and she pays again.
// 5. Earth walks right through Air's cell and off the pan before she is on gate C: two crates
//    outweigh her. He hops back onto the far end and holds it.
import fs from 'node:fs';
import { Director, go, leap, until, wait, waitFlag, TILE, IN_LEFT, IN_RIGHT } from '../../kit.mjs';
import {
  d, px, earth, air, earthGateA, earthMovesTheToll, earthPowersTheBreeze, earthGateB, earthToGateC,
  earthHoldsGateC, airGateA, airFlies, airPaysGateB, airGateC,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const grounded = (c) => c.me.grounded === 1;

/** Earth from "the stone is gone and Air is in the corridor" to the end. */
function* earthAfterTheFlight(c) {
  yield* go(c, 17.5);
  yield* earthGateB(c);
  yield* earthToGateC(c);
  yield* earthHoldsGateC(c);
}

const traps = {
  'Earth climbs back onto toll A before Air is through': {
    earth: function* (c) {
      yield* earthGateA(c);
      yield* earthMovesTheToll(c);
      yield* leap(c, 15);                                          // the mistake: too early
      yield* wait(c, 180);
      if (px(c, 'air') > 12) throw new Error('the mistake did not happen: Air got through');
      yield* go(c, 17.5);                                          // off again
      yield* earthPowersTheBreeze(c);
      yield* earthAfterTheFlight(c);
    },
    air,
  },
  'Earth steps off toll A while Air is in the breeze': {
    earth: function* (c) {
      yield* earthGateA(c);
      yield* earthMovesTheToll(c);
      yield* until(c, () => px(c, 'air') > 17.6, 0, 1500, 'Air through gate A');
      yield* leap(c, 15);
      yield* until(c, () => c.player('air').y < 9 * TILE, 0, 600, 'Air halfway up');
      yield* go(c, 17.5);                                          // the mistake: the breeze stops
      yield* until(c, () => c.player('air').grounded === 1 && c.player('air').y > 13 * TILE, 0, 600, 'Air back on the floor');
      yield* leap(c, 15);
      yield* until(c, () => c.player('air').y < 2.6 * TILE && px(c, 'air') > 20.5, 0, 900, 'Air along the corridor');
      yield* earthAfterTheFlight(c);
    },
    air: function* (c) {
      yield* airGateA(c);
      yield* until(c, () => c.ent('breezeM').s.on === 1, 0, 3000, 'the breeze');
      yield* go(c, 19);
      yield* until(c, () => c.ent('breezeM').s.on === 0, 0, 600, 'the breeze to stop under her');
      yield* until(c, () => grounded(c) && c.me.y > 13 * TILE, 0, 600, 'Air back on the floor');
      yield* airFlies(c);
      yield* airPaysGateB(c);
      yield* airGateC(c);
    },
  },
  'Air walks off the corridor without gliding': {
    earth: function* (c) {
      yield* earthGateA(c);
      yield* earthMovesTheToll(c);
      yield* earthPowersTheBreeze(c);
      yield* go(c, 17.5);
      yield* waitFlag(c, 'm_airFell');
      yield* leap(c, 15);                                          // weigh toll A down again
      yield* until(c, () => c.player('air').y < 2.6 * TILE && px(c, 'air') > 20.5, 0, 900, 'Air along the corridor again');
      yield* earthAfterTheFlight(c);
    },
    air: function* (c) {
      yield* airGateA(c);
      yield* until(c, () => c.ent('breezeM').s.on === 1, 0, 3000, 'the breeze');
      yield* go(c, 19);
      yield* until(c, () => c.me.y < 2.6 * TILE, 0, 600, 'the corridor');
      yield* go(c, 22);
      yield* until(c, () => grounded(c) && c.me.y > 12 * TILE, IN_RIGHT, 600, 'the fall down the pit'); // no glide
      if (c.tx > 26.5) throw new Error('the mistake did not happen: Air reached gate B');
      yield* leap(c, 24);                                          // out of the pit: step by step
      yield* go(c, 23);                                            // ...and down onto the step by gate B
      yield* until(c, () => grounded(c) && c.me.y > 13.5 * TILE, IN_LEFT, 300, 'down onto the step');
      yield* go(c, 21.6);
      yield* leap(c, 19);                                          // over the stone on toll B
      c.flag('m_airFell');
      yield* airFlies(c);
      yield* airPaysGateB(c);
      yield* airGateC(c);
    },
  },
  'Air drops into the hall before Earth has crossed gate B': {
    earth: function* (c) {
      yield* earthGateA(c);
      yield* earthMovesTheToll(c);
      yield* earthPowersTheBreeze(c);
      yield* go(c, 17.5);
      yield* waitFlag(c, 'm_airInHall');                           // he is slow to reach gate B
      yield* earthGateB(c);
      yield* earthToGateC(c);
      yield* earthHoldsGateC(c);
    },
    air: function* (c) {
      yield* airGateA(c);
      yield* airFlies(c);
      yield* go(c, 31);                                            // the mistake: off the far end, down
      yield* until(c, () => grounded(c) && c.me.y > 16 * TILE, 0, 300, 'Air down in the hall');
      if (d(c, 'gateB') === 0 || px(c, 'earth') > 25) throw new Error('the mistake did not happen');
      c.flag('m_airInHall');
      yield* go(c, 29);                                            // the hall's breeze
      yield* until(c, () => c.me.y < 15.2 * TILE, 0, 300, 'the breeze up beside gate B');
      yield* go(c, 28);
      yield* leap(c, 27);                                          // up onto the raised far end
      yield* until(c, () => grounded(c) && c.me.y > 13 * TILE, 0, 300, 'Air back on gate B');
      yield* airPaysGateB(c);
      yield* airGateC(c);
    },
  },
  'Earth steps off gate C before Air is on it': {
    earth: function* (c) {
      yield* earthGateA(c);
      yield* earthMovesTheToll(c);
      yield* earthPowersTheBreeze(c);
      yield* earthGateB(c);
      yield* earthToGateC(c);
      yield* go(c, 36, { noHop: true });
      yield* go(c, 38);                                            // the mistake: off before she is on
      c.flag('m_earthOff');
      yield* until(c, () => px(c, 'air') > 33.8 && c.player('air').grounded === 1, 0, 2000, 'Air at gate C');
      yield* wait(c, 90);
      if (px(c, 'air') > 34.6) throw new Error('the mistake did not happen: Air got in');
      yield* leap(c, 36);                                          // back onto the far end
      yield* until(c, () => d(c, 'gateC') === 0, 0, 300, 'gate C level under Earth');
      c.flag('earthAtFarC');
      yield* until(c, () => px(c, 'air') > 34.8, 0, 3000, 'Air into crawl C');
      yield* go(c, 38);
      yield* until(c, () => c.has('airHome'), 0, 900, 'Air in her door');
      yield* leap(c, 36);
      yield* until(c, () => d(c, 'gateC') === 0, 0, 300, 'gate C to level under Earth again');
      yield* go(c, 34, { noHop: true });
      yield* leap(c, 33);
      yield* go(c, 32);
    },
    air: function* (c) {
      yield* airGateA(c);
      yield* airFlies(c);
      yield* airPaysGateB(c);
      yield* go(c, 33);
      yield* waitFlag(c, 'm_earthOff');
      yield* go(c, 34);                                            // onto the near end: 1 against 2
      yield* waitFlag(c, 'earthAtFarC');
      yield* go(c, 35, { noHop: true });
      yield* until(c, () => px(c, 'earth') > 37.5, 0, 600, 'Earth off the far end');
      yield* go(c, 37, { noHop: true });
      c.flag('airHome');
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const dir = new Director(level, ['earth', 'air']);
  let err = null;
  try { dir.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && dir.state.phase !== 'won') err = `not won (phase ${dir.state.phase})`;
  if (!err && dir.state.players.some((p) => p.dead)) err = 'somebody died';
  if (err) { failed++; err += ' | ' + dir.state.players.map((p) => (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${dir.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
