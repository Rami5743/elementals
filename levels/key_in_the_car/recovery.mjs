// Recovery proofs for Key in the Car: `node levels/key_in_the_car/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. Nothing in the level can be lost: the stone, once in the car, can never be pushed out of it
// (there is a wall beside both of the car's stops), and before that it lives on an apron with a slope
// behind it, so pushed the wrong way it only rolls back. Exits non-zero if any case fails.
//
// 1. Earth steps onto the landing before the car has come down: it stops on his head (the landing is
//    where it parks). He steps off, it comes down, he boards.
// 2. Earth pushes the stone the wrong way, up the slope: it rolls back down to him. He hops over it
//    and pushes it the right way, into the shaft. (It comes to rest on the level apron, never on the
//    slope: a stone left on a slope rolls.)
// 3. Fire walks out of his cell the moment the stone first comes down, with nobody at the lever:
//    nothing can send the car up now. He walks back in (the stone is still holding his gate open).
// 4. Fire lets go while Water is still on her way to the home gate: the car takes the stone back down
//    and the gate shuts in front of her. Fire holds again, the stone comes back up, she goes through.
import fs from 'node:fs';
import { Director, FOREVER, IN_INTERACT, IN_LEFT, TILE, go, jump, runJump, until, wait } from '../../kit.mjs';
import { BOTTOM, carDown, carY, earth, earthInCarBelow, fire, stone, stoneInCarBelow, water } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const GROUP = ['fire', 'water', 'earth'];

/** Fire from the hall into his cell, through the open cell gate. */
function* fireIn(c) {
  yield* go(c, 11);
  yield* until(c, () => c.ent('cell_gate').s.open >= 96, 0, FOREVER, 'the cell gate');
  yield* runJump(c, 11, 9.6, 6.5);
  yield* go(c, 2);
}

/** Fire from his button to the end: send Water up, come out on the stone, ride it home. */
function* fireFinish(c, holdUntil = () => c.has('waterPast')) {
  yield* until(c, () => stoneInCarBelow(c) && c.has('waterAboard'), 0, FOREVER, 'Water on the stone');
  yield* until(c, holdUntil, IN_INTERACT, FOREVER, 'Water through the home gate');
  yield* fireOut(c);
}

/** Out of the cell on the stone, up, and home behind Earth. */
function* fireOut(c) {
  yield* until(c, () => stoneInCarBelow(c) && c.ent('cell_gate').s.open >= 96, 0, FOREVER, 'the stone at the bottom');
  yield* runJump(c, 5, 7.2, 10.5);
  yield* go(c, 24.5);
  yield* jump(c, 1, { steerUntil: 26 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on the stone');
  c.flag('fireAboard');
  yield* until(c, () => carY(c) <= 7 * TILE, 0, FOREVER, 'the top');
  yield* go(c, 25);
  yield* go(c, 21);
  yield* jump(c, -1, { steerUntil: 18 });
  yield* until(c, () => c.player('earth').x < 8 * TILE, 0, FOREVER, 'Earth through the gate');
  yield* go(c, 12);
  yield* runJump(c, 12, 10.3, 7.5);
  yield* go(c, 7);
}

const cases = {
  'Earth stands on the landing before the car comes down': {
    earth: function* (c) {
      yield* go(c, 26); // too early: the car is still on its way down
      let last = -1, n = 0;
      yield* until(c, () => { const y = carY(c); n = y === last ? n + 1 : 0; last = y; return n > 20; }, 0, 900, 'the car to stop');
      if (carY(c) >= BOTTOM) throw new Error('the car reached the landing under Earth');
      yield* go(c, 24.5); // step off: the car comes down
      yield* earth(c); // and board it properly
    },
    fire, water,
  },

  'Earth pushes the stone up the slope': {
    earth: function* (c) {
      yield* go(c, 24.5);
      yield* until(c, () => carDown(c), 0, FOREVER, 'the car to come down');
      yield* go(c, 26);
      yield* until(c, () => carY(c) <= 7 * TILE, 0, FOREVER, 'the top');
      yield* go(c, 25);
      c.flag('earthOff');
      yield* until(c, () => stone(c).x < 21.5 * TILE, IN_LEFT, 600, 'the stone up the slope'); // the wrong way
      yield* go(c, 25); // let go and back off: it rolls down after him
      let last = -1, n = 0;
      yield* until(c, () => { const x = stone(c).x; n = x === last ? n + 1 : 0; last = x; return n > 30; }, 0, 900, 'the stone to settle');
      if (stone(c).x < 22 * TILE) throw new Error(`the stone stayed up the slope (x ${stone(c).x / TILE})`);
      const sx = stone(c).x / TILE;
      yield* runJump(c, 25, sx + 1.5, sx - 1.3); // over it to the slope side
      yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
      if (c.cx > stone(c).x) throw new Error('Earth did not get past the stone');
      yield* until(c, () => carDown(c), 0, FOREVER, 'the car to go down');
      yield* until(c, () => stone(c).y > 7 * TILE - 28, 2, 600, 'the stone to fall');
      yield* until(c, () => stone(c).y >= BOTTOM - 31, 0, 600, 'the stone to land in the car');
      yield* go(c, 21);
      yield* jump(c, -1, { steerUntil: 18 });
      yield* go(c, 18);
      yield* jump(c, 0);
      yield* go(c, 16);
      yield* until(c, () => c.has('fireAboard') && carY(c) <= 7 * TILE, 0, FOREVER, 'Fire on the stone');
      yield* go(c, 12);
      yield* until(c, () => c.ent('home_gate').s.open >= 96, 0, FOREVER, 'the home gate');
      yield* runJump(c, 12, 10.3, 7.5);
      yield* go(c, 6);
    },
    fire, water,
  },

  'Fire leaves his cell as soon as the stone comes down': {
    fire: function* (c) {
      yield* fireIn(c);
      yield* until(c, () => earthInCarBelow(c), 0, FOREVER, 'Earth in the car');
      yield* until(c, () => c.has('earthOff'), IN_INTERACT, FOREVER, 'Earth off the car');
      yield* until(c, () => stoneInCarBelow(c) && c.ent('cell_gate').s.open >= 96, 0, FOREVER, 'the stone');
      yield* runJump(c, 5, 7.2, 10.5); // out, too soon: nobody is at the lever
      yield* wait(c, 60);
      yield* fireIn(c); // back in: the stone is still holding his gate open
      yield* fireFinish(c);
    },
    water, earth,
  },

  'Fire lets go before Water is through the home gate': {
    fire: function* (c) {
      yield* fireIn(c);
      yield* until(c, () => earthInCarBelow(c), 0, FOREVER, 'Earth in the car');
      yield* until(c, () => c.has('earthOff'), IN_INTERACT, FOREVER, 'Earth off the car');
      yield* until(c, () => stoneInCarBelow(c) && c.has('waterAboard'), 0, FOREVER, 'Water on the stone');
      const w = () => c.player('water');
      yield* until(c, () => w().x < 25 * TILE && w().grounded === 1, IN_INTERACT, FOREVER, 'Water off the car');
      yield* until(c, () => c.ent('home_gate').s.open === 0 && carDown(c), 0, 900, 'the stone back down'); // the mistake
      yield* until(c, () => c.has('waterPast'), IN_INTERACT, FOREVER, 'Water through the home gate'); // hold again
      yield* fireOut(c);
    },
    water, earth,
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, GROUP);
  let err = null;
  const trace = process.env.TRACE && name.startsWith(process.env.TRACE) ? (t) => {
    if (t % 10) return;
    const e = (id) => d.state.ents[d.world.ents.findIndex((x) => x.id === id)];
    console.log(t, d.state.players.map((p) => `${p.element[0]} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join(' '),
      'car', (e('car').y / TILE).toFixed(1), 'stone', (e('stone').x / TILE).toFixed(1), (e('stone').y / TILE).toFixed(1),
      'cell', e('cell_gate').open, 'home', e('home_gate').open);
  } : undefined;
  try { d.run(scripts, { maxTicks: 12000, onTick: trace }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
