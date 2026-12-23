// Recovery proofs for Long Fuse: `node levels/long_fuse/recovery.mjs` from the repo root.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody dead.
// Exits non-zero if any case fails.
//
// A. Fire dawdles after lighting the fuse and reaches the gate after it has shut. He walks back off
//    the ice to the landing; Air stills the wind, Water pushes the crate back up and returns to her
//    pad, Air relights it, and Fire crosses again while Water holds the ice.
// B. Water cuts her fuse too short (the crate only half way up the belt) and misses the gate. Air
//    stills the wind, she walks back over her pool and drops down the shaft, pushes the crate all
//    the way up, and Air relights it.
// C. Air steps off the turbine in the middle of Fire's race. The gale drops him and the belt stops
//    the crate where it is, so nothing is lost: she steps back on and the race goes on.
// D. Air walks into the crate at the start and shoves it off the foot plate. The wind dies and the
//    belt with it, so the crate stays at the top of the belt; Fire pushes it back onto the plate.
// E. Water goes up first (she walks her own pool) and through the gate while Fire holds the plate.
//    Air then cannot cross. Water takes the chute at the end of the room back down to her pad.
// F. Everybody rides the gale at the start. With the crate holding the wind on and nobody below to
//    move it, Fire and Water drop back down through the ledge on the landing.
// G. With the wind stilled for her, Water shoves the crate the wrong way, into the corner at the far
//    end of the belt, where nobody could get behind it. The little belt there always runs, and as
//    soon as she lets go it carries the crate back out, so she gets behind it and pushes it up.
import fs from 'node:fs';
import { Director, TILE, IN_LEFT, IN_RIGHT, FOREVER, drop, go, jump, until, wait, waitFlag } from '../../kit.mjs';
import { crate, galeOn, gateOpen, rideUp, throughGate, hopTo, holdPlate, fire, water, air } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const T = TILE;

function* kick(c) {
  yield* hopTo(c, 16);
  yield* until(c, () => crate(c).x < 15 * T - 2, IN_LEFT, 300, 'pushing the crate onto the belt');
}
// push the crate from wherever it lies at the bottom of the belt up to tile `to`
function* pushUp(c, to) {
  yield* go(c, 4);
  yield* hopTo(c, 1);
  yield* go(c, 1);
  yield* until(c, () => crate(c).x >= to * T + 8, IN_RIGHT, 900, 'pushing the crate up the belt');
}
function* fireToPlate(c) {
  yield* hopTo(c, 13);
  yield* go(c, 2);
  yield* jump(c, 0);
  yield* go(c, 5);
  yield* holdPlate(c, () => c.has('airCell'));
  yield* go(c, 13);
  yield* until(c, () => c.has('turbine'), 0, 2400, 'Air on the turbine');
}
function* airUpAndOn(c) {
  yield* rideUp(c);
  yield* go(c, 29);
  yield* throughGate(c, 'airCell');
  yield* go(c, 37);
  yield* jump(c, 0);
  yield* go(c, 36);
  c.flag('turbine');
}
// Air works the wind on request: off at 'calmN', on at 'lightN', for N = 1, 2, ...
function* airWorksTheWind(c, rounds) {
  for (let n = 1; n <= rounds; n++) {
    yield* waitFlag(c, 'calm' + n);
    yield* go(c, 35);
    yield* waitFlag(c, 'light' + n);
    yield* go(c, 36);
  }
  yield* waitFlag(c, 'waterThrough');
  yield* go(c, 35);
}
function* waterGem(c) {
  yield* go(c, 21);
  yield* jump(c, 0);
  yield* go(c, 23);
}
// Water's own last run, asking Air for round n of the wind
function* waterLastRun(c, n, to = 13) {
  c.flag('calm' + n);
  yield* until(c, () => !galeOn(c), 0, 600, 'the wind to stop');
  if (c.tx > 19) { yield* go(c, 18); }
  if (c.tx > 16) yield* hopTo(c, 16);
  yield* pushUp(c, to);
  yield* hopTo(c, 18);
  yield* go(c, 19);
  c.flag('light' + n);
  yield* until(c, () => galeOn(c), 0, 600, 'Air to light the fuse');
  yield* rideUp(c);
  yield* go(c, 29);
}

const traps = {
  'A. Fire dawdles and misses the gate': {
    air: function* (c) { yield* airUpAndOn(c); yield* airWorksTheWind(c, 2); },
    fire: function* (c) {
      yield* fireToPlate(c);
      yield* kick(c);
      yield* wait(c, 260); // the mistake
      yield* hopTo(c, 18);
      yield* rideUp(c);
      yield* go(c, 29);
      yield* wait(c, 200);
      if (gateOpen(c) || c.tx > 30) throw new Error('the mistake went wrong: Fire made the gate');
      yield* go(c, 22); // back off the ice before Water leaves her pad
      c.flag('fireOnLanding');
      yield* waitFlag(c, 'relit');
      yield* go(c, 29);
      yield* throughGate(c, 'fireThrough');
      yield* go(c, 34);
    },
    water: function* (c) {
      yield* waterGem(c);
      yield* waitFlag(c, 'fireOnLanding');
      c.flag('calm1');
      yield* until(c, () => !galeOn(c), 0, 600, 'the wind to stop');
      yield* go(c, 18);
      yield* hopTo(c, 16);
      yield* pushUp(c, 13);
      yield* hopTo(c, 18);
      yield* go(c, 23); // back onto the pad
      c.flag('light1');
      yield* until(c, () => galeOn(c), 0, 600, 'the wind');
      c.flag('relit');
      yield* waitFlag(c, 'fireThrough');
      yield* waterLastRun(c, 2);
      yield* throughGate(c, 'waterThrough');
      yield* go(c, 33);
    },
  },
  'B. Water cuts her fuse too short': {
    air: function* (c) { yield* airUpAndOn(c); yield* airWorksTheWind(c, 2); },
    fire,
    water: function* (c) {
      yield* waterGem(c);
      yield* waitFlag(c, 'fireThrough');
      yield* waterLastRun(c, 1, 8); // the mistake: only half way up
      yield* wait(c, 240);
      if (gateOpen(c) || c.tx > 30) throw new Error('the mistake went wrong: Water made the gate');
      c.flag('calm2');
      // back over her own pool and down the shaft once the wind has stopped
      yield* go(c, 22);
      yield* until(c, () => !galeOn(c), 0, 600, 'the wind to stop');
      yield* until(c, () => c.tx <= 20.6 && c.bottom === 19 * T && c.me.grounded === 1, IN_LEFT, 600, 'down the shaft');
      yield* go(c, 18);
      yield* hopTo(c, 16);
      yield* pushUp(c, 13);
      yield* hopTo(c, 18);
      yield* go(c, 19);
      c.flag('light2');
      yield* until(c, () => galeOn(c), 0, 600, 'Air to light the fuse');
      yield* rideUp(c);
      yield* go(c, 29);
      yield* throughGate(c, 'waterThrough');
      yield* go(c, 33);
    },
  },
  'C. Air leaves the turbine during Fire\'s race': {
    fire,
    water,
    air: function* (c) {
      yield* airUpAndOn(c);
      yield* until(c, () => c.player('fire').y < 14 * T, 0, 2400, 'Fire in the shaft');
      yield* go(c, 35); // the mistake: the wind and the belt stop
      yield* wait(c, 120);
      yield* go(c, 36);
      yield* waitFlag(c, 'calm');
      yield* go(c, 35);
      yield* waitFlag(c, 'light');
      yield* go(c, 36);
      yield* waitFlag(c, 'waterThrough');
      yield* go(c, 35);
    },
  },
  'D. Air shoves the crate off the foot plate': {
    water,
    air: function* (c) {
      yield* go(c, 18);
      for (let t = 0; t < 4; t++) yield IN_LEFT | 16; // a little hop over the step
      yield* until(c, () => c.me.grounded === 1 && c.tx < 17, IN_LEFT, 120, 'over the step');
      yield* until(c, () => !galeOn(c), IN_LEFT, 300, 'the wind to die'); // the mistake: into the crate
      yield* go(c, 18);
      c.flag('crateOff');
      yield* until(c, () => galeOn(c), 0, 1200, 'the crate back on the foot plate');
      yield* go(c, 19);
      yield* air(c);
    },
    fire: function* (c) {
      yield* waitFlag(c, 'crateOff');
      yield* hopTo(c, 13);
      yield* until(c, () => c.ent('foot').s.on === 1, IN_RIGHT, 300, 'pushing the crate back onto the foot plate');
      yield* go(c, 13);
      yield* fire(c);
    },
  },
  'E. Water goes first and comes back down the chute': {
    fire: function* (c) {
      yield* hopTo(c, 13);
      yield* go(c, 5);
      yield* holdPlate(c, () => c.has('waterIn'));
      yield* go(c, 9);
      yield* waitFlag(c, 'waterHome');
      yield* go(c, 13);
      yield* fire(c);
    },
    air: function* (c) {
      yield* waitFlag(c, 'waterHome');
      yield* air(c);
    },
    water: function* (c) {
      yield* go(c, 20, { tol: 4 });
      yield* rideUp(c);
      yield* go(c, 29);
      yield* throughGate(c, 'waterIn'); // the mistake: nobody is left to hold the ice
      yield* until(c, () => c.bottom === 19 * T && c.me.grounded === 1, IN_RIGHT, 900, 'down the chute');
      yield* go(c, 23);
      c.flag('waterHome');
      yield* water(c);
    },
  },
  'F. Everybody rides the gale at the start': {
    fire: function* (c) {
      yield* hopTo(c, 19);
      yield* rideUp(c); // the mistake
      yield* go(c, 22);
      yield* drop(c);
      yield* until(c, () => c.bottom === 19 * T && c.me.grounded === 1, 0, 300, 'down in the alcove');
      yield* go(c, 19);
      yield* fireToPlate(c);
      yield* kick(c);
      yield* hopTo(c, 18);
      yield* rideUp(c);
      yield* go(c, 29);
      yield* throughGate(c, 'fireThrough');
      yield* go(c, 34);
    },
    water: function* (c) {
      yield* go(c, 20, { tol: 4 });
      yield* rideUp(c); // the mistake
      yield* until(c, () => c.player('fire').y > 15 * T, 0, 600, 'Fire gone down');
      yield* go(c, 22);
      yield* drop(c);
      yield* until(c, () => c.bottom === 19 * T && c.me.grounded === 1, 0, 300, 'down in the alcove');
      yield* waterGem(c);
      yield* waitFlag(c, 'fireThrough');
      yield* waterLastRun(c, 1);
      yield* throughGate(c, 'waterThrough');
      yield* go(c, 33);
    },
    air: function* (c) {
      yield* rideUp(c); // the mistake, though harmless for her
      yield* go(c, 21);
      yield* until(c, () => c.has('onPlateF') || c.player('fire').x < 7 * T, 0, 2400, 'Fire on the plate');
      yield* until(c, () => c.player('water').x > 22.5 * T && c.player('water').y > 17 * T, 0, 2400, 'Water on her pad');
      yield* go(c, 29);
      yield* throughGate(c, 'airCell');
      yield* go(c, 37);
      yield* jump(c, 0);
      yield* go(c, 36);
      c.flag('turbine');
      yield* airWorksTheWind(c, 1);
    },
  },
  'G. Water shoves the crate into the far corner': {
    fire,
    air: function* (c) { yield* airUpAndOn(c); yield* airWorksTheWind(c, 1); },
    water: function* (c) {
      yield* waterGem(c);
      yield* waitFlag(c, 'fireThrough');
      c.flag('calm1');
      yield* until(c, () => !galeOn(c), 0, 600, 'the wind to stop');
      yield* go(c, 18);
      yield* hopTo(c, 16);
      yield* go(c, 4);
      yield* until(c, () => crate(c).x <= T + 6, IN_LEFT, 300, 'shoving the crate into the corner'); // the mistake
      yield* go(c, 5); // let go
      yield* until(c, () => crate(c).x >= 2 * T + 30, 0, 300, 'the end belt to carry the crate out of the corner');
      yield* hopTo(c, 1);
      yield* go(c, 1);
      yield* until(c, () => crate(c).x >= 13 * T + 8, IN_RIGHT, 900, 'pushing the crate up the belt');
      yield* hopTo(c, 18);
      yield* go(c, 19);
      c.flag('light1');
      yield* until(c, () => galeOn(c), 0, 600, 'Air to light the fuse');
      yield* rideUp(c);
      yield* go(c, 29);
      yield* throughGate(c, 'waterThrough');
      yield* go(c, 33);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ['fire', 'water', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 9000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.players.some((p) => p.dead)) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
