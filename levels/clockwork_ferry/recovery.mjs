// Recovery proofs for Clockwork Ferry: `node levels/clockwork_ferry/recovery.mjs` from the repo root.
// Each case plays a plausible mistake, recovers from it in place (default mode: no checkpoints, no
// restart), and must still win with nobody dead. Exits non-zero if any case fails.
//
// 1. Air misses the turbine on the way out. The starter lapses with only the home key on, the ferry
//    drifts home, and on the way back it carries her under the notch again: she winds it there, two
//    keys are on, and it turns round and sails on to the far dock.
// 2. All four board at once. With nobody on a bank the starter is the ferry's only key and it never
//    moves; Earth gets off, drops onto his plate, and the others press the starter again.
// 3. Air gets off at the far dock after the first crossing. The ferry goes home without her; she drops
//    into the chasm, walks home along its floor, climbs the ledges back to the home bank, and rides
//    with Earth.
// 4. Earth walks off the home dock into the chasm while the ferry is away. The floor breaks his fall;
//    he climbs the ledges back up and takes his plate.
import fs from 'node:fs';
import { Director, TILE, IN_LEFT, IN_RIGHT, IN_INTERACT, go, jump, until, wait, waitFlag, interact } from '../../kit.mjs';
import { solutions, wind, arrived, docked, on, ferryX, HOME_X, FAR_X, waterAcross, airFromDeck, fireAcross } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
const T = TILE;

/** Climb the ledges in the shaft under the home bank (x = 5..6) from the chasm floor. */
function* climbHome(c) {
  yield* go(c, 5.5);
  for (let i = 0; i < 8 && c.bottom > 12 * T; i++) yield* jump(c, 0);
  if (c.bottom !== 12 * T) throw new Error(`${c.me.element} did not climb back to the home bank`);
}

/** Earth's script from the moment he is on the home bank: plate, then the ordinary plan. */
function* earthFromBank(c) {
  yield* go(c, 2);
  yield* until(c, () => on(c, 'homekey'), IN_LEFT, 120, 'Earth on the home key');
  c.flag('homekey');
  yield* waitFlag(c, 'fireOnKey');
  yield* jump(c, 1, { steerUntil: 3.5 });
  yield* until(c, () => docked(c) && c.has('airForward'), 0, 3000, 'the ferry home with Air at the front');
  yield* go(c, 11);
  c.flag('earthAboard');
  yield* until(c, () => arrived(c) && c.player('air').x > 29 * T, 0, 1500, 'the far dock and Air off');
  yield* go(c, 31);
}

/** Air's second half: from the home dock, the ordinary plan. */
function* airSecondHalf(c) {
  yield* go(c, 13);
  c.flag('airForward');
  yield* until(c, () => c.has('earthAboard') && c.player('earth').grounded === 1, 0, 2000, 'Earth aboard');
  yield* interact(c);
  yield* until(c, () => ferryX(c) > HOME_X + 4, 0, 2000, 'the ferry to leave');
  yield* wind(c, 16.9, false, 3.5);
  yield* until(c, () => arrived(c), 0, 1500, 'the far dock');
  yield* go(c, 32);
}

const cases = {
  'Air misses the turbine on the way out and winds it on the drift home': {
    ...N,
    air: function* (c) {
      yield* go(c, 10);
      // the mistake: she does not jump while the deck passes under the notch
      yield* until(c, () => on(c, 'start') === false && ferryX(c) > 15 * T, 0, 600, 'the starter to lapse');
      if (on(c, 'clock')) throw new Error('the mistake went wrong: the clock is running');
      // the ferry drifts home; she jumps as it carries her back under the notch
      yield* until(c, () => c.tx <= 19.5, 0, 600, 'the drift home to reach the notch');
      for (let t = 0; t < 120 && !on(c, 'clock'); t++) {
        const d = 18.5 * T - c.cx;
        yield (t < 30 ? 16 : 0) | (d > 4 ? IN_RIGHT : d < -4 ? IN_LEFT : 0);
      }
      if (!on(c, 'clock')) throw new Error('air missed the turbine on the drift home');
      for (let k = 0; k < 200 && c.me.grounded !== 1; k++) {
        const d = ferryX(c) + 0.5 * T - c.cx;
        yield d > 4 ? IN_RIGHT : d < -4 ? IN_LEFT : 0;
      }
      yield* until(c, () => docked(c), 0, 3000, 'the ferry home');
      yield* airSecondHalf(c);
    },
  },
  'All four board, nothing moves, Earth goes back to his plate': {
    ...N,
    earth: function* (c) {
      yield* until(c, () => c.player('air').x >= 10.6 * T && c.player('air').grounded === 1, 0, 600, 'Air aboard');
      yield* go(c, 10);                                        // the mistake: Earth boards too
      c.flag('fourAboard');
      yield* until(c, () => c.has('pressedAlone'), 0, 900, 'the starter pressed with all four aboard');
      yield* wait(c, 90);
      if (ferryX(c) !== HOME_X) throw new Error('the mistake went wrong: the ferry moved on the starter alone');
      yield* go(c, 3.5);                                       // off again (the others stand aside on the deck)
      yield* earthFromBank(c);
    },
    water: function* (c) {
      yield* go(c, 13);
      yield* until(c, () => c.has('fourAboard') && c.player('earth').grounded === 1, 0, 900, 'all aboard');
      yield* interact(c);
      c.flag('pressedAlone');
      yield* until(c, () => c.has('homekey') && on(c, 'start') === false, 0, 900, 'Earth on his plate and the starter run out');
      yield* interact(c);
      yield* waterAcross(c);
    },
    fire: function* (c) {
      yield* go(c, 12);
      yield* fireAcross(c);
    },
    air: function* (c) {
      yield* until(c, () => c.player('fire').x >= 11.6 * T, 0, 600, 'Fire to move up');
      yield* go(c, 11);
      yield* airFromDeck(c);
    },
  },
  'Air gets off at the far dock and walks home through the chasm': {
    ...N,
    air: function* (c) {
      yield* go(c, 10);
      yield* wind(c);
      yield* until(c, () => arrived(c) && c.has('fireOnKey'), 0, 1500, 'Fire on his key');
      yield* go(c, 30);                                        // the mistake: Air gets off
      yield* until(c, () => ferryX(c) < FAR_X - 3 * T, 0, 1500, 'the ferry to leave without her');
      yield* go(c, 26);                                        // off the far dock into the chasm
      yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * T, IN_LEFT, 300, 'the chasm floor');
      yield* climbHome(c);
      yield* until(c, () => docked(c), 0, 1500, 'the ferry home');
      yield* go(c, 13);
      c.flag('airForward');
      yield* until(c, () => c.has('earthAboard') && c.player('earth').grounded === 1, 0, 2000, 'Earth aboard');
      yield* interact(c);
      yield* until(c, () => ferryX(c) > HOME_X + 4, 0, 2000, 'the ferry to leave');
      yield* wind(c, 16.9, false, 3.5);
      yield* until(c, () => arrived(c), 0, 1500, 'the far dock');
      yield* go(c, 32);
    },
  },
  'Earth walks off the home dock into the chasm and climbs back': {
    ...N,
    earth: function* (c) {
      yield* go(c, 2);
      yield* until(c, () => on(c, 'homekey'), IN_LEFT, 120, 'Earth on the home key');
      c.flag('homekey');
      yield* waitFlag(c, 'fireOnKey');
      yield* jump(c, 1, { steerUntil: 3.5 });
      yield* until(c, () => ferryX(c) > HOME_X + 3 * T, 0, 900, 'the ferry away');
      yield* go(c, 9.5);
      yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * T, IN_RIGHT, 300, 'the chasm floor'); // the mistake
      yield* climbHome(c);
      yield* until(c, () => docked(c) && c.has('airForward'), 0, 3000, 'the ferry home with Air at the front');
      yield* go(c, 11);
      c.flag('earthAboard');
      yield* until(c, () => arrived(c) && c.player('air').x > 29 * T, 0, 1500, 'the far dock and Air off');
      yield* go(c, 31);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.players.some((p) => p.dead)) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => p.element + ' ' + (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
