// Recovery proofs for Request Stop: `node levels/request_stop/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, then finishes the level with the solution's own phases; it
// must win with nobody dying. Exits non-zero if any case fails.
//
// Why nothing can be lost:
// - Nobody's road crosses a liquid. The only liquids are the floors of the two clock alcoves, each a
//   dead end one tile high that only its owner has any reason to walk into. Every fall lands on
//   rock: the bus sinking down the warm air when its clock runs out, the back stairs.
// - Both clocks can be pressed again at any time, from where their owner already stands, and
//   pressing a running clock winds it back to full. A ride that runs out only sets the bus (and
//   whoever is still on it) back down at the foot, where it is boarded again.
// - The stop's tunnel and the back stairs are a loop: whoever is upstairs by mistake drops down the
//   stairs to the foot, and anybody can ride again as long as Earth rides under the light ones.
// - The stone can only ever go one way, onto the scale: it sits at the mouth of a dead-end corridor
//   one tile high, so nobody can get past it to push it back, and the scale is at the far end.
//   Once there it holds Water's alcove open for good.
//
// 1. Fire starts the wind before the tower is built. Most of the clock is gone by the time the bus
//    walks in, it runs out with Water still aboard, and the bus sinks back. Fire presses again.
// 2. Earth stays aboard on the first ride (the ballast's first lesson, applied once too often).
//    Water is up but her alcove is shut. Fire runs the bus again, Earth gets off, sets the stone
//    and takes the back stairs, and the second ride goes as planned.
// 3. Water presses her clock the moment she reaches her alcove, long before the bus is loaded. It
//    runs out part-way through the second ride, the bus sinks with Air still aboard, and Water
//    presses again.
// 4. Water takes the back stairs instead of going to her alcove. Earth sets the stone anyway and
//    comes down too; the first ride is made again with Water on top, and this time Earth rides
//    back down under nobody (he is already done upstairs), and the second ride goes as planned.
import fs from 'node:fs';
import { Director, FOREVER, IN_RIGHT, TILE, go, until, wait, interact, jump, drop } from '../../kit.mjs';
import {
  BAY, FOOT, HOME, feet, onHead, windOn, upstairs, parked, mount, alight, toGallery,
  airToBay, airRide, airSecondRide,
  earthBoard, earthSetsTheStone, earthBoardAgain, earthHome,
  waterBoard, waterToAlcove, waterDrives,
  fireDrive, fireBoard, fireUp,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const atFoot = (c) => !windOn(c) && c.player('air').grounded === 1 && feet(c, 'air') > 19.9;

// Air, after the first ride: wait until whoever has to get off is off and the bus is back down
function* airBackToBay(c, off) {
  yield* until(c, () => off.every((w) => upstairs(c, w)), 0, FOREVER, `${off.join(' and ')} off`);
  yield* until(c, () => atFoot(c), 0, FOREVER, 'back at the foot');
  yield* go(c, 16, { tol: 3 });
  yield* jump(c, 0);
  c.flag('air-waiting');
}
// a driver who presses whenever the bus is loaded at the foot and the wind is still
function* driver(c, loaded, done) {
  while (!done()) {
    yield* until(c, () => done() || (loaded() && !windOn(c)), 0, FOREVER, 'the bus loaded and becalmed');
    if (done()) return;
    yield* interact(c);
    yield* until(c, () => done() || !windOn(c), 0, FOREVER, 'the ride to end');
  }
}

const cases = {
  'Fire starts the wind before the tower is built': {
    air: function* (c) {
      yield* airToBay(c);
      yield* airRide(c, 'water', 'stack1');
      yield* airBackToBay(c, ['water', 'earth']);
      yield* airSecondRide(c);
    },
    earth: function* (c) {
      yield* earthBoard(c);
      yield* until(c, () => upstairs(c, 'water'), 0, FOREVER, 'Water off');
      yield* alight(c, FOREVER);
      yield* go(c, 31, { tol: 3 });
      yield* until(c, () => c.ent('stone').s.x >= 35 * TILE - 1, IN_RIGHT, 600, 'the stone onto the scale');
      yield* go(c, 28, { tol: 3 });
      yield* drop(c);
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE - 1, 0, 300, 'down the back stairs');
      yield* earthBoardAgain(c);
      yield* earthHome(c);
    },
    water: function* (c) {
      yield* waterBoard(c);
      yield* alight(c, FOREVER);
      yield* go(c, 30, { tol: 3 });
      yield* jump(c, 1, { hold: 30, steerUntil: 31.5 });
      yield* until(c, () => c.ent('alcove_gate').s.open >= 30, 0, FOREVER, 'the stone on the scale');
      yield* go(c, 34, { tol: 3 });
      yield* waterDrives(c);
    },
    fire: function* (c) {
      yield* go(c, 2, { tol: 3 });
      yield* interact(c);                                  // far too early: nobody is aboard yet
      yield* driver(c, () => c.has('stack1') && onHead(c, 'earth', 'air'), () => upstairs(c, 'water') && upstairs(c, 'earth'));
      yield* fireBoard(c);
      yield* fireUp(c);
    },
  },

  'Earth stays aboard on the first ride': {
    air: function* (c) {
      yield* airToBay(c);
      yield* airRide(c, 'water', 'stack1');
      yield* until(c, () => upstairs(c, 'water'), 0, FOREVER, 'Water off');
      yield* until(c, () => atFoot(c), 0, FOREVER, 'back at the foot, Earth still aboard');
      c.flag('bus-down-again');
      yield* airBackToBay(c, ['earth']);                    // Fire runs it again; Earth gets off this time
      yield* airSecondRide(c);
    },
    earth: function* (c) {
      yield* earthBoard(c);
      yield* until(c, () => c.has('bus-down-again'), 0, FOREVER, 'riding back down');
      yield* until(c, () => windOn(c), 0, FOREVER, 'the wind again');
      yield* alight(c, FOREVER);
      yield* go(c, 31, { tol: 3 });
      yield* until(c, () => c.ent('stone').s.x >= 35 * TILE - 1, IN_RIGHT, 600, 'the stone onto the scale');
      yield* go(c, 28, { tol: 3 });
      yield* drop(c);
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE - 1, 0, 300, 'down the back stairs');
      yield* earthBoardAgain(c);
      yield* earthHome(c);
    },
    water: function* (c) { yield* waterBoard(c); yield* waterToAlcove(c); yield* waterDrives(c); },
    fire: function* (c) {
      yield* fireDrive(c);
      yield* until(c, () => c.has('bus-down-again'), 0, FOREVER, 'the bus back with Earth on it');
      yield* interact(c);
      yield* fireBoard(c);
      yield* fireUp(c);
    },
  },

  "Water presses her clock long before the bus is loaded": {
    air: function* (c) {
      yield* airToBay(c);
      yield* airRide(c, 'water', 'stack1');
      yield* airBackToBay(c, ['water', 'earth']);
      yield* until(c, () => onHead(c, 'fire', 'earth') && onHead(c, 'earth', 'air'), 0, FOREVER, 'Earth and Fire aboard');
      yield* go(c, BAY, { tol: 3 });
      yield* airRide(c, 'fire', 'stack2');
      yield* until(c, () => c.player('earth').x < 27 * TILE && c.player('earth').y < 4 * TILE, 0, FOREVER, 'Earth into the gallery');
      yield* until(c, () => upstairs(c, 'air'), IN_RIGHT, FOREVER, 'Air through the stop');
      yield* toGallery(c, HOME.air);
    },
    earth: function* (c) {
      yield* earthBoard(c);
      yield* earthSetsTheStone(c);
      yield* earthBoardAgain(c);
      yield* until(c, () => upstairs(c, 'fire'), 0, FOREVER, 'Fire off');
      // he dawdles at the top: Water's early clock runs out under him and the bus sinks
      yield* until(c, () => !windOn(c), 0, FOREVER, 'the clock to run out');
      yield* until(c, () => windOn(c) && c.me.grounded === 1 && feet(c, 'air') < 10, 0, FOREVER, 'the bus going up again');
      yield* alight(c, FOREVER);
      yield* toGallery(c, HOME.earth);
    },
    water: function* (c) {
      yield* waterBoard(c);
      yield* waterToAlcove(c);
      yield* interact(c);                                  // the bus is nowhere near ready
      yield* driver(c, () => c.has('stack2') && (onHead(c, 'earth', 'air') || onHead(c, 'fire', 'earth')),
        () => upstairs(c, 'air') && upstairs(c, 'earth'));
      yield* go(c, 30, { tol: 3 });
      yield* toGallery(c, HOME.water);
    },
    fire: function* (c) { yield* fireDrive(c); yield* fireBoard(c); yield* fireUp(c); },
  },

  'Water takes the back stairs instead of going to her alcove': {
    air: function* (c) {
      yield* airToBay(c);
      yield* airRide(c, 'water', 'stack1');
      yield* until(c, () => upstairs(c, 'water') && upstairs(c, 'earth'), 0, FOREVER, 'Water and Earth off');
      yield* until(c, () => atFoot(c), 0, FOREVER, 'back at the foot');
      c.flag('air-in-bay2');
      yield* go(c, BAY, { tol: 3 });
      // the first ride again: Earth under Water once more
      yield* until(c, () => onHead(c, 'water', 'earth') && onHead(c, 'earth', 'air'), 0, FOREVER, 'Earth and Water aboard');
      c.flag('stack1b');
      yield* until(c, () => windOn(c), 0, FOREVER, 'the wind');
      yield* go(c, FOOT, { tol: 2 });
      yield* until(c, () => upstairs(c, 'water'), 0, FOREVER, 'Water off');
      yield* until(c, () => atFoot(c), 0, FOREVER, 'back at the foot with Earth');
      yield* go(c, 16, { tol: 3 });
      c.flag('air-waiting2');
      yield* airSecondRide(c);
    },
    earth: function* (c) {
      yield* earthBoard(c);
      yield* earthSetsTheStone(c);
      yield* until(c, () => c.has('air-in-bay2'), 0, FOREVER, 'Air back in the bay');
      yield* mount(c, 'air', 1);
      // rides under Water again and stays aboard: his work upstairs is done
      yield* until(c, () => c.has('air-waiting2'), 0, FOREVER, 'back down');
      yield* until(c, () => windOn(c) && feet(c, 'air') < 10, 0, FOREVER, 'the second ride');
      yield* earthHome(c);
    },
    water: function* (c) {
      yield* waterBoard(c);
      yield* alight(c);
      yield* go(c, 28, { tol: 3 });
      yield* drop(c);                                      // the wrong way: down the back stairs
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE - 1, 0, 300, 'down the back stairs');
      yield* until(c, () => atFoot(c) || !windOn(c), 0, FOREVER, 'the wind to die before crossing the foot');
      yield* go(c, 14.4, { tol: 3 });                       // along to the bay, out of the corridor
      yield* until(c, () => onHead(c, 'earth', 'air') && c.player('air').x > 17 * TILE, 0, FOREVER, 'Earth on Air again');
      yield* mount(c, 'earth', -1);
      yield* waterToAlcove(c);
      yield* waterDrives(c);
    },
    fire: function* (c) {
      yield* fireDrive(c);
      yield* until(c, () => c.has('stack1b'), 0, FOREVER, 'the bus loaded again');
      yield* interact(c);
      yield* fireBoard(c);
      yield* fireUp(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const dir = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  const trace = process.env.TRACE && name.includes(process.env.TRACE);
  const onTick = trace ? () => {
    const st = dir.state;
    if (st.tick % 20 === 0) console.log(st.tick, st.players.map((p, i) => `${'fwea'[i]}(${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}${p.grounded ? 'g' : ''})`).join(' '), 'wind', dir.state.ents ? '' : '');
  } : undefined;
  try { dir.run(scripts, { maxTicks: 16000, onTick }); } catch (e) { err = e.message; }
  if (!err && dir.state.phase !== 'won') err = `not won (phase ${dir.state.phase})`;
  if (!err && dir.state.players.some((p) => p.dead)) err = 'won, but somebody died';
  if (!err && dir.state.deaths) err = `won, but with ${dir.state.deaths} death(s)`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${dir.state.tick} (${(dir.state.tick / 60).toFixed(1)} s), nobody died`}`);
}
process.exit(failed ? 1 : 0);
