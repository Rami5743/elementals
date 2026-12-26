// Recovery proofs for Firebreak: `node levels/firebreak/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody dead.
// Nothing in the level can be lost: there are no liquids and nothing to push; the lift loops for ever,
// so every ride comes round again; the flames go out only when Water meets them, and Water cannot reach
// the shaft until Fire and Earth have both used them; the pit under the bottom stop is two tiles deep,
// so the platform never comes down on anyone who falls in. Exits non-zero if any case fails.
//
// 1. Earth steps off the post as soon as Water's door moves. It shuts again with her inside. He goes
//    down the chute, rides up again (the flames still stand) and keeps the post until she is out.
// 2. Fire throws the lever back before Earth is out of his cell. Earth is shut in again; Fire throws it
//    once more, waits for Earth, and throws it back.
// 3. Fire steps back onto the flames while the platform is above him. It comes down onto his head and
//    waits there; he steps back into the loft, lets it pass below, and steps on again.
// 4. Earth, waiting in the bottom hall, walks into the shaft while the platform is away and falls into
//    the pit. The platform comes back over his head without touching him; when it leaves he jumps out.
// 5. Water, let out of her cell, walks into the shaft mouth while the platform is away. She falls, puts
//    the flames out as she passes them, lands in the pit, climbs out and carries on from the bottom.
import fs from 'node:fs';
import { Director, go, until, wait, interact, jump, TILE, IN_LEFT, IN_RIGHT, IN_JUMP } from '../../kit.mjs';
import {
  solutions, TOP, BOT, liftY, isOpen, flamesGone, board, rideToTop,
  fireDownToLoft, fireUpFromFlames, earthUpToCellar, earthDownChute, waterDown,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const T = TILE;
const N = solutions.sets[0].scripts;
const W = 4000;

/** Fire's normal job in the loft, then up and home. */
function* fireJob(c) {
  yield* fireDownToLoft(c);
  yield* go(c, 26);
  yield* interact(c);
  yield* until(c, () => c.player('earth').x > 7 * T, 0, W, 'Earth out of his cell');
  yield* interact(c);
  yield* fireUpFromFlames(c);
  yield* go(c, 36);
}
/** Earth's end: from the bottom hall, once the flames are out and Water is off the lift, up and home. */
function* earthHome(c) {
  yield* until(c, () => flamesGone(c), 0, W, 'the flames out');
  yield* go(c, 18);
  yield* until(c, () => c.player('water').x < 19 * T && c.player('water').grounded === 1, 0, W, 'Water off the lift');
  yield* board(c, BOT, 'the bottom');
  yield* rideToTop(c);
  yield* go(c, 33);
}
/** Water's end: from the bottom hall, after Earth, up and home. */
function* waterHome(c) {
  yield* go(c, 8);
  yield* jump(c, 0);
  yield* go(c, 16);
  yield* until(c, () => c.player('earth').y < 10 * T, 0, W, 'Earth on his way up');
  yield* go(c, 18);
  yield* board(c, BOT, 'the bottom');
  yield* rideToTop(c);
  yield* go(c, 30);
}
/** Earth on the post until Water is out, then down the chute. */
function* earthPost(c) {
  yield* go(c, 15);
  yield* jump(c, 0, { hold: 8 });
  yield* go(c, 17);
  yield* until(c, () => c.player('water').x > 6 * T, 0, W, 'Water out of her cell');
  yield* earthDownChute(c);
}

const cases = {
  'Earth leaves the post too soon and Water is shut in again': {
    fire: N.fire,
    water: N.water,
    earth: function* (c) {
      yield* until(c, () => isOpen(c, 'earthgate'), 0, W, 'his cell door');
      yield* earthUpToCellar(c);
      yield* go(c, 17);
      yield* wait(c, 6);                                   // the door barely moves
      yield* earthDownChute(c);
      yield* until(c, () => c.ent('cellgate').s.open === 0, 0, 200, 'her door shut again');
      yield* earthUpToCellar(c);                           // the flames still stand: ride up again
      yield* earthPost(c);
      yield* earthHome(c);
    },
  },
  'Fire throws the lever back before Earth is out': {
    fire: function* (c) {
      yield* fireDownToLoft(c);
      yield* go(c, 26);
      yield* interact(c);
      yield* wait(c, 4);
      yield* interact(c);                                  // too soon: Earth's door shuts again
      yield* until(c, () => c.ent('earthgate').s.open === 0, 0, 200, 'his door shut again');
      yield* interact(c);
      yield* until(c, () => c.player('earth').x > 7 * T, 0, W, 'Earth out of his cell');
      yield* interact(c);
      yield* fireUpFromFlames(c);
      yield* go(c, 36);
    },
    water: N.water,
    earth: N.earth,
  },
  'Fire steps onto the flames with the platform above him': {
    fire: function* (c) {
      yield* fireDownToLoft(c);
      yield* go(c, 26);
      yield* interact(c);
      yield* until(c, () => c.player('earth').x > 7 * T, 0, W, 'Earth out of his cell');
      yield* interact(c);
      yield* go(c, 21.4);
      yield* until(c, () => liftY(c) < 9 * T, 0, W, 'the platform above the flames');
      yield* go(c, 20);
      yield* until(c, () => liftY(c) > 9 * T && liftY(c) < 10.5 * T, 0, W, 'the platform down on his head');
      yield* wait(c, 60);
      if (liftY(c) > 11 * T) throw new Error('the platform did not wait on his head');
      yield* go(c, 22);                                    // step aside into the loft
      yield* fireUpFromFlames(c);
      yield* go(c, 36);
    },
    water: N.water,
    earth: N.earth,
  },
  'Earth falls into the pit under the bottom stop': {
    fire: fireJob,
    water: N.water,
    earth: function* (c) {
      yield* until(c, () => isOpen(c, 'earthgate'), 0, W, 'his cell door');
      yield* earthUpToCellar(c);
      yield* earthPost(c);
      yield* until(c, () => flamesGone(c), 0, W, 'the flames out');
      yield* go(c, 18);
      yield* until(c, () => c.player('water').x < 19 * T && c.player('water').grounded === 1 && liftY(c) < 15 * T, 0, W, 'the platform away');
      yield* until(c, () => c.me.grounded === 1 && c.bottom === 21 * T, IN_RIGHT, 200, 'into the pit');
      yield* until(c, () => Math.abs(liftY(c) - BOT) < 1, 0, W, 'the platform back over the pit');
      yield* wait(c, 20);
      if (c.bottom !== 21 * T) throw new Error('Earth moved under the platform');
      yield* until(c, () => liftY(c) < 16 * T, 0, W, 'the platform gone again');
      for (let t = 0; t < 120; t++) {                      // jump out to the left
        yield IN_LEFT | (t < 20 ? IN_JUMP : 0);
        if (t > 5 && c.me.grounded === 1 && c.bottom === 19 * T && c.tx < 19.6) break;
      }
      yield* go(c, 18);
      yield* board(c, BOT, 'the bottom');
      yield* rideToTop(c);
      yield* go(c, 33);
    },
  },
  'Water walks into the shaft mouth with the platform away': {
    fire: fireJob,
    water: function* (c) {
      yield* until(c, () => isOpen(c, 'cellgate'), 0, W, 'her cell door');
      yield* go(c, 18);
      yield* until(c, () => liftY(c) > 8 * T && liftY(c) < 14 * T, 0, W, 'the platform down the shaft');
      yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 120, 'into the mouth');
      yield* until(c, () => c.me.grounded === 1 && c.bottom > 12 * T, 0, 600, 'fallen down the shaft');
      if (!flamesGone(c)) throw new Error('the flames are still there');
      if (c.bottom === 21 * T) {                           // in the pit: wait for the platform to leave, jump out
        yield* until(c, () => liftY(c) < 16 * T, 0, W, 'the platform away from the pit');
        for (let t = 0; t < 120; t++) {
          yield IN_LEFT | (t < 20 ? IN_JUMP : 0);
          if (t > 5 && c.me.grounded === 1 && c.bottom === 19 * T && c.tx < 19.6) break;
        }
      } else {
        yield* until(c, () => c.bottom === BOT && c.me.grounded === 1, 0, 900, 'down to the bottom');
      }
      yield* waterHome(c);
    },
    earth: N.earth,
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth']);
  let err = null;
  try { d.run(scripts, { maxTicks: 14000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
