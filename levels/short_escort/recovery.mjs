// Recovery proofs for Short Escort: `node levels/short_escort/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody dead.
// Why nothing can be lost: the crate and the stone can only be pushed, and neither can be pushed up a
// step, so neither can reach the pad, Fire's seat or the exit gate's sludge sill; the plate stands a
// tile off the wall, so a crate pushed onto it can be hopped and pushed off again; a crate pushed onto
// the unfrozen lake rests on it at floor level and is pushed on once the lake is frozen. And the one
// release that used to strand people between the gates (letting go of the plate with the doorstops
// wrong) is undone by the light plate in room 1, which lifts gate 1 so the stranded can walk back to
// the plate. Exits non-zero if any case fails.
//
// 1. Air lets go of the plate while Earth is standing in room 2 instead of in gateway 2, and pushes the
//    crate into room 1. Gate 2 is shut in front of them. Air parks the crate on the room-1 plate (gate 1
//    goes up), walks back and takes the plate again; Earth comes back into gateway 2; Air lets go, walks
//    through the still-open gate 1, and pushes the crate off the room-1 plate into gate 2's train.
// 2. Water steps off her pad before Air has crossed the lake. The lake thaws in front of Air, who waits
//    on the shore (with gates 1 and 2 resting on the crate and on Earth, nothing is lost by waiting);
//    Water goes back to the pad and Air crosses.
// 3. Fire leaves his seat while Earth is still in gateway 2. Gate 3 shuts in front of the train; Fire
//    sits down again and the train goes on.
// 4. The doorstops the wrong way round: Earth in gateway 1 and the crate in gateway 2. Earth is shut
//    in room 1 behind the crate. Air stands on the room-1 plate, Earth walks back to the main plate,
//    hands it to Air again, fetches the crate back into gateway 1, and the release is done right.
import fs from 'node:fs';
import { Director, go, until, wait, jump, TILE, IN_LEFT, IN_RIGHT } from '../../kit.mjs';
import {
  solutions, at, px, FOREVER, G1, G2, G3, PAD, SEAT, lakeFrozen, gatesUp, hopOver, home,
  fireSits, waterToPad, earthHandsOver, airTakesPlate, earthFromGate2, airEscorts,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
const BACK = 14; // the light plate in room 1 that lifts gate 1

/** Air takes the plate again from the east side: over the lake, onto the plate. */
function* airBackToPlate(c) {
  yield* until(c, () => lakeFrozen(c), 0, FOREVER, 'the lake frozen');
  yield* go(c, 2, { noHop: true });
}

const cases = {
  'Air lets go with Earth in room 2, not in gateway 2, and pushes the crate into room 1': {
    fire: N.fire,
    water: N.water,
    earth: function* (c) {
      yield* earthHandsOver(c, G1);
      yield* hopOver(c, G1 + 1.6);
      yield* go(c, G2 + 2, { noHop: true }); // too far: room 2, not the gateway
      c.flag('earthInGate2'); // Air thinks he is in place
      yield* until(c, () => c.has('retry'), 0, FOREVER, 'Air back on the plate');
      yield* go(c, G2, { noHop: true }); // back into the gateway this time
      c.flag('earthReally');
      yield* earthFromGate2(c);
    },
    air: function* (c) {
      yield* airTakesPlate(c);
      yield* until(c, () => c.has('earthInGate2'), 0, FOREVER, 'Earth "in gate 2"');
      yield* go(c, 4.4, { noHop: true });
      yield* go(c, G1 - 1.4, { noHop: true });
      // push the crate through gate 1 into room 1, onto the room-1 plate: gate 2 is shut ahead
      yield* until(c, () => at(c, 'crate').x >= px(BACK) - 1, IN_RIGHT, 900, 'the crate onto the room-1 plate');
      if (at(c, 'gate2').open > 0) throw new Error('gate 2 should be shut');
      yield* until(c, () => at(c, 'gate1').open >= 90, 0, 200, 'gate 1 lifted by the crate');
      yield* airBackToPlate(c);
      c.flag('retry');
      yield* until(c, () => c.has('earthReally') && gatesUp(c), 0, FOREVER, 'Earth in gateway 2');
      // let go: gate 2 comes down on Earth, gate 1 stays up while the crate sits on the room-1 plate
      yield* go(c, G1 + 0.5, { noHop: true });
      yield* until(c, () => at(c, 'crate').x >= px(21) - 1 && at(c, 'crate').y >= px(19) - 1, IN_RIGHT, 1500, 'the crate onto the light plate');
      yield* until(c, () => c.has('earthHome'), 0, FOREVER, 'Earth home');
      yield* home(c, 35);
    },
  },
  'Water steps off her pad before Air has crossed the lake': {
    fire: N.fire,
    water: function* (c) {
      yield* waterToPad(c);
      yield* until(c, () => c.has('earthInGate2'), 0, FOREVER, 'Earth in gateway 2');
      yield* go(c, PAD + 1, { noHop: true }); // off the pad too soon
      yield* until(c, () => !lakeFrozen(c), 0, 300, 'the lake to thaw');
      yield* wait(c, 60);
      yield* go(c, PAD, { noHop: true }); // back on
      yield* until(c, () => c.player('air').x > px(G1), 0, FOREVER, 'Air over the lake');
      yield* until(c, () => c.has('fireHome') && at(c, 'exitgate').open >= 90, 0, FOREVER, 'the exit gate');
      yield* home(c, 37);
      c.flag('waterHome');
    },
    earth: N.earth,
    air: N.air,
  },
  'Fire leaves his seat while the train is still on its way': {
    fire: function* (c) {
      yield* fireSits(c);
      yield* until(c, () => c.has('earthInGate2') && at(c, 'gate1').on === 0, 0, FOREVER, 'the release');
      yield* go(c, SEAT - 1, { noHop: true }); // off the seat: gate 3 shuts
      yield* until(c, () => at(c, 'gate3').open === 0, 0, 200, 'gate 3 shut');
      yield* wait(c, 90);
      yield* go(c, SEAT, { noHop: true }); // back on
      yield* until(c, () => at(c, 'light').on === 1 && at(c, 'heavy').on === 1 && c.player('air').x > px(G3 + 0.5), 0, FOREVER, 'the train through');
      yield* until(c, () => at(c, 'exitgate').open >= 90, 0, FOREVER, 'the exit gate');
      yield* home(c, 38);
      c.flag('fireHome');
    },
    water: N.water,
    earth: N.earth,
    air: N.air,
  },
  'Earth in gateway 1 and the crate in gateway 2': {
    fire: N.fire,
    water: N.water,
    earth: function* (c) {
      yield* earthHandsOver(c, G2);
      yield* hopOver(c, G2 - 2.6, -1);
      yield* go(c, G1, { noHop: true });
      c.flag('earthInGate2'); // the wrong way round
      yield* until(c, () => c.player('air').x + 24 >= c.me.x, 0, FOREVER, 'Air behind');
      yield* go(c, G2 - 1, { noHop: true });
      yield* until(c, () => at(c, 'gate2').on === 0, 0, FOREVER, 'gate 2 let go');
      yield* wait(c, 40); // it rests on the crate: Earth is shut in room 1
      c.flag('stuck');
      yield* until(c, () => at(c, 'gate1').open >= 90, 0, FOREVER, 'Air on the room-1 plate');
      yield* hopOver(c, G1 + 1.2, -1); // over Air on the room-1 plate
      yield* go(c, 2, { noHop: true }); // back over the lake: Earth holds the plate
      c.flag('earthOnPlate');
      yield* until(c, () => c.player('air').x < px(1.6) && c.player('air').grounded === 1 && c.has('airWest'), 0, FOREVER, 'Air beside the plate');
      yield* go(c, 3.2, { noHop: true }); // hand it to Air
      yield* until(c, () => gatesUp(c) && c.player('air').x > px(1.6), 0, FOREVER, 'Air on the plate');
      // fetch the crate out of gateway 2 back into gateway 1
      yield* go(c, G2 - 1, { noHop: true });
      yield* hopOver(c, G2 + 1.4);
      yield* until(c, () => at(c, 'crate').x <= px(G1) + 1, IN_LEFT, 900, 'the crate back into gateway 1');
      yield* go(c, G2, { noHop: true });
      c.flag('earthReally');
      yield* earthFromGate2(c);
    },
    air: function* (c) {
      yield* airTakesPlate(c);
      yield* until(c, () => c.has('earthInGate2'), 0, FOREVER, 'Earth in gate 1');
      yield* go(c, 4.4, { noHop: true });
      yield* go(c, G1 - 1.4, { noHop: true });
      yield* until(c, () => c.has('stuck'), IN_RIGHT, 900, 'the botch');
      yield* go(c, BACK, { noHop: true }); // the room-1 plate: gate 1 goes up
      yield* until(c, () => c.has('earthOnPlate'), 0, FOREVER, 'Earth on the plate');
      yield* go(c, 3.6, { noHop: true });
      yield* hopOver(c, 1.4, -1);
      c.flag('airWest');
      yield* until(c, () => c.player('earth').x > px(2.6) && c.player('earth').grounded === 1, 0, FOREVER, 'Earth off the plate');
      yield* go(c, 2, { noHop: true });
      yield* until(c, () => c.has('earthReally'), 0, FOREVER, 'Earth in gateway 2');
      yield* airEscorts(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 14000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
