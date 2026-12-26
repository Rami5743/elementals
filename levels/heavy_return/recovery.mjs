// Recovery proofs for Heavy Return: `node levels/heavy_return/recovery.mjs` from the repo root.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody dead.
// Exits non-zero if any case fails.
//
// 1. Earth steps off the stone rope's pan first at the foot. What is left on it (Fire and Air, 1 1/2)
//    is lighter than the stone, so the stone takes the two lights back up and leaves Earth in the
//    yard, with the hatch already open between the lights and his rope. The far gale, which starts
//    with the hatch, is the way round: the lights drop down the empty shaft of his counterweight
//    pan, cross the yard, fly the far gale to his pan and pull him up a second time.
// 2. The three lights try the stone rope first. Two and a half against three: nothing moves. They
//    walk back over the gale and do it the right way.
import fs from 'node:fs';
import { Director, TILE, IN_LEFT, IN_JUMP, go, jump, until, wait } from '../../kit.mjs';
import {
  solutions, fly, ptx, pbot, hatchOpen, inPit, LOFT, YARD,
  waterStart, fireStart, airStart, earthStart, waterRest, fireRest, airRest, earthRest,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
const FAR = 20.5; // the far gale
const stranded = (c) => hatchOpen(c) && pbot(c, 'earth') === YARD && pbot(c, 'air') === LOFT && pbot(c, 'fire') === LOFT;

/** A light's way from the left loft round to Earth's pan: down the empty counterweight shaft,
 *  across the yard, up the far gale, onto the pan at `spot`. */
function* roundToHisPan(c, spot) {
  yield* go(c, 6);
  yield* jump(c, -1, { steerUntil: 4.3 }); // over the left gale
  yield* go(c, 3); // and down the open shaft onto the counterweight pan
  yield* until(c, () => c.bottom === YARD && c.me.grounded === 1, 0, 300, 'down the shaft');
  yield* go(c, 19);
  yield* fly(c, 1, () => true, FAR);
  yield* go(c, spot);
}
/** From the foot of Earth's pan up the far gale and down into the pit to the exit at `x`. */
function* homeFromHisPan(c, x) {
  yield* until(c, () => c.bottom === YARD, 0, 900, 'ride down');
  yield* until(c, () => inPit(c, 'earth') && ptx(c, 'earth') > 17, 0, 2000, 'Earth home');
  yield* until(c, () => c.tx <= FAR + 0.15, IN_LEFT, 600, 'into the far tunnel');
  yield* until(c, () => c.bottom < 17 * TILE, IN_JUMP, 60, 'jump into the wind');
  yield* until(c, () => c.bottom <= 10.6 * TILE, 0, 600, 'rise up the far gale');
  yield* until(c, () => c.tx < 18.6, IN_LEFT, 300, 'out over the pit');
  yield* go(c, x);
}

const traps = {
  'Earth steps off the stone rope\'s pan first': {
    water: function* (c) {
      yield* waterStart(c);
      yield* until(c, () => c.bottom === YARD, 0, 900, 'ride down');
      yield* until(c, () => pbot(c, 'fire') < 12 * TILE, 0, 900, 'Fire and Air off the pan');
      yield* go(c, 3);
      yield* jump(c, 0); // her gem
      yield* until(c, () => stranded(c), 0, 3000, 'Earth stranded');
      yield* go(c, 18); // off the counterweight pan and across the yard (hopping Earth in the open)
      yield* until(c, () => c.has('earth_on_b'), 0, 1500, 'Earth on the counterweight pan');
      yield* go(c, 19);
      yield* fly(c, 1, () => true, FAR);
      yield* go(c, 24);
      yield* homeFromHisPan(c, 12);
    },
    fire: function* (c) {
      yield* fireStart(c);
      yield* until(c, () => c.bottom === YARD, 0, 900, 'ride down');
      yield* until(c, () => pbot(c, 'air') < 12 * TILE, 0, 900, 'Air up the gale');
      yield* fly(c, 1);
      yield* go(c, 7);
      yield* until(c, () => stranded(c), 0, 3000, 'Earth stranded and us back up');
      yield* until(c, () => c.has('earth_on_b') && ptx(c, 'water') > 7, 0, 1500, 'Earth on the pan, Water gone');
      yield* roundToHisPan(c, 23);
      yield* homeFromHisPan(c, 14);
    },
    air: function* (c) {
      yield* airStart(c);
      yield* until(c, () => c.bottom === YARD, 0, 900, 'ride down');
      yield* fly(c, 1);
      yield* go(c, 8);
      yield* until(c, () => stranded(c), 0, 3000, 'Earth stranded and us back up');
      yield* until(c, () => ptx(c, 'fire') > 7 && pbot(c, 'fire') === YARD, 0, 1500, 'Fire across the yard');
      yield* roundToHisPan(c, 22);
      yield* homeFromHisPan(c, 16);
    },
    earth: function* (c) {
      yield* earthStart(c);
      yield* go(c, 21);
      yield* jump(c, -1, { steerUntil: 19.4 });
      yield* go(c, 13);
      yield* jump(c, 0); // his gem
      yield* go(c, 9);
      yield* until(c, () => c.bottom === YARD && hatchOpen(c), 0, 1500, 'down with the stone going up');
      yield* go(c, 12); // the mistake: off the pan while Fire and Air are still on it
      if (pbot(c, 'air') === YARD) yield* until(c, () => pbot(c, 'air') === LOFT, 0, 600, 'the stone takes the lights back up');
      yield* until(c, () => ptx(c, 'water') > 13, 0, 900, 'Water past');
      yield* go(c, 1); // the counterweight pan of his own rope, through the tunnel
      c.flag('earth_on_b');
      yield* until(c, () => c.bottom === LOFT, 0, 4000, 'pulled up a second time');
      yield* go(c, 4);
      yield* jump(c, 1, { steerUntil: 6.6 }); // over the left gale
      yield* go(c, 18);
    },
  },
  'The three lights try the stone rope first': {
    water: function* (c) {
      yield* waterStart(c); // she is already on the counterweight pan; she just waits there
      yield* waterRest(c);
    },
    fire: function* (c) {
      yield* go(c, 9);
      yield* jump(c, 0);
      yield* go(c, 13);
      yield* until(c, () => pbot(c, 'water') < 12 * TILE, 0, 900, 'Water up');
      yield* fly(c, 1);
      yield* go(c, 9); // the mistake: onto the stone rope's pan
      yield* until(c, () => pbot(c, 'air') === LOFT && ptx(c, 'air') > 6, 0, 900, 'Air on it too');
      yield* wait(c, 120);
      if (c.bottom !== LOFT) throw new Error('the mistake went wrong: the stone rope moved');
      yield* go(c, 6);
      yield* jump(c, -1, { steerUntil: 4.3 });
      yield* go(c, 2);
      c.flag('fire_back');
      yield* fireRest(c);
    },
    air: function* (c) {
      yield* until(c, () => pbot(c, 'fire') < 12 * TILE, 0, 1200, 'Fire up the gale');
      yield* fly(c, 1);
      yield* go(c, 8); // the mistake
      yield* until(c, () => c.has('fire_back'), 0, 900, 'Fire back over the gale');
      yield* go(c, 6);
      yield* jump(c, -1, { steerUntil: 4.3 });
      yield* go(c, 3);
      yield* airRest(c);
    },
    earth: N.earth,
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.players.some((p) => p.dead)) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => p.element[0] + (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
