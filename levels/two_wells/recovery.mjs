// Recovery proofs for Two Wells: `node levels/two_wells/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, then hands over to the level's own companion steps (which pick
// up from wherever the players are), and must still win. Exits non-zero if any fails.
//
// 1. Water stays on the shelf until the lift is all the way up, and Fire walks onto the ice under
//    it. When she steps off, the lift comes down onto his head and stops there; he steps back into
//    the doorway, it goes on down, and the pump is done again.
// 2. Water floats the crate but leaves it overhanging the doorway, and Fire pulls the lever: the
//    lift jams with the crate caught on the rock over the doorway. Fire pulls the lever back, the
//    lift goes down, Water pushes the crate right in, and Fire pulls it again.
// 3. Fire pulls the lever as soon as the crate floats, before Water is on it: the crate rides up
//    alone and stays on the lift in the attic. Fire pushes it back down the chute, lets the lever
//    go, and Water floats it again.
// 4. Fire falls down the chute after the crate. He is back in the gallery with no way up but his
//    lava well, so Water works the shelf for him again.
import fs from 'node:fs';
import { Director, companionScript, until, wait, TILE, IN_LEFT, IN_RIGHT, IN_INTERACT, IN_JUMP } from '../../kit.mjs';
import { solutions } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const T = TILE;
const P = (c, el) => c.player(el);
const feet = (pl) => pl.y + 30;
const lw = (c) => c.ent('lift_w').s;
const ll = (c) => c.ent('lift_l').s;
const crate = (c) => c.ent('crate').s;
const lever = (c) => c.ent('lever').s.on === 1;
const inAttic = (pl) => feet(pl) <= 6 * T + 2;

function* walk(c, x, max = 1500) {
  const goal = x * T + T / 2;
  let stuck = 0, held = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 4 && c.me.grounded === 1) return;
    let bits = Math.abs(d) < 4 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
    if (c.me.grounded === 1 && Math.abs(c.me.vx) < 0.3 && bits) stuck++; else stuck = 0;
    if (stuck > 4 && held === 0) { held = 14; stuck = 0; }
    if (held > 0) { held--; if (held > 1) bits |= IN_JUMP; }
    yield bits;
  }
  throw new Error(`${c.me.element} could not walk to ${x}`);
}
/** Play the companion steps until `stop` holds, then return (the rest is the mistake). */
function* stepsUntil(c, el, stop) {
  const g = companionScript(set.companions[el])(c);
  for (;;) {
    if (stop(c)) return;
    const r = g.next();
    if (r.done) return;
    yield r.value;
  }
}
const then = (mistake, el) => function* (c) { yield* mistake(c); yield* companionScript(set.companions[el])(c); };
const normal = (el) => companionScript(set.companions[el]);
const pull = function* (c) { yield* wait(c, 2, 0); yield* wait(c, 3, IN_INTERACT); yield* wait(c, 2, 0); };

const traps = {
  'Water stays on the shelf and Fire walks onto the ice under the raised lift': {
    water: then(function* (c) {
      yield* stepsUntil(c, 'water', (c) => c.ent('well').s.on === 1 && c.ent('pk').s.on === 1);
      // she stays on the shelf until the lift is all the way up and Fire is on the ice
      yield* until(c, () => lw(c).y <= 12 * T + 2 && Math.abs(P(c, 'fire').x + 11 - 6.5 * T) < 10, 0, 1200, 'the lift up and Fire on the ice');
      yield* walk(c, 14); // then steps off: the lift comes down onto Fire
    }, 'water'),
    fire: then(function* (c) {
      yield* stepsUntil(c, 'fire', (c) => c.state.gems.fire >= 1 && c.ent('well').s.on === 1 && lw(c).y <= 12 * T + 2);
      yield* walk(c, 7);
      yield* walk(c, 6);
      yield* until(c, () => lw(c).y > 17 * T, 0, 900, 'the lift to come down');
      yield* wait(c, 60, 0);
      if (lw(c).y > 19.5 * T) throw new Error('the mistake did not happen: the lift got past Fire');
      yield* walk(c, 7); // step back into the doorway; the companion steps take it from here
    }, 'fire'),
  },
  'Water leaves the crate overhanging the doorway and Fire pulls the lever': {
    water: then(function* (c) {
      yield* stepsUntil(c, 'water', (c) => crate(c).y > 11 * T - 30 && crate(c).y < 12 * T && crate(c).x > 23 * T + 12 && crate(c).x < 24 * T + 2 && feet(crate(c)) !== 0);
      // stop pushing as soon as it is over the lava, then hop onto it
      yield* wait(c, 10, 0);
      if (crate(c).x >= 24 * T + 2) throw new Error('the mistake did not happen: the crate went all the way in');
      yield* walk(c, 23);
      yield* wait(c, 2, 0);
      for (let t = 0; t < 60; t++) { yield (t > 6 ? IN_RIGHT : 0) | (t < 14 ? IN_JUMP : 0); if (t > 6 && c.me.grounded === 1) break; }
      yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on the crate');
      yield* until(c, () => lever(c), 0, 3000, 'Fire to pull the lever');
      yield* wait(c, 120, 0);
      if (inAttic(c.me)) throw new Error('the mistake did not happen: the lift went up');
      yield* until(c, () => !lever(c) && ll(c).y > 13 * T - 3, 0, 900, 'Fire to let the lift down');
      yield* walk(c, 22); // off the crate; the companion steps push it right in and ride it
    }, 'water'),
    fire: then(function* (c) {
      yield* stepsUntil(c, 'fire', (c) => c.ent('crate').s.y > 7 * T && Math.abs(c.cx - 20.5 * T) < 6);
      yield* walk(c, 28);
      yield* until(c, () => crate(c).y > 10 * T && crate(c).x > 23 * T && Math.abs(P(c, 'water').x + 11 - crate(c).x - 14) < 30 && P(c, 'water').grounded === 1 && feet(P(c, 'water')) < 12 * T - 20, 0, 3000, 'Water on the crate');
      yield* pull(c);
      yield* wait(c, 150, 0);
      yield* pull(c); // the lift is stuck: let it back down
    }, 'fire'),
  },
  'Fire pulls the lever before Water is on the crate': {
    fire: then(function* (c) {
      yield* stepsUntil(c, 'fire', (c) => crate(c).x >= 24 * T + 2 && crate(c).y > 10 * T && crate(c).y < 13 * T && c.tx > 27);
      yield* walk(c, 28);
      yield* pull(c);
      yield* until(c, () => crate(c).y < 6 * T, 0, 900, 'the crate to arrive alone');
      if (inAttic(P(c, 'water'))) throw new Error('the mistake did not happen: Water rode up');
      yield* walk(c, 26);
      yield* walk(c, 25);
      yield* until(c, () => crate(c).y > 7 * T, IN_LEFT, 600, 'the crate back down the chute');
      yield* walk(c, 28);
      yield* pull(c); // let the lift down again
    }, 'fire'),
    water: then(function* (c) {
      yield* stepsUntil(c, 'water', (c) => c.ent('crate').s.x >= 24 * T + 2 && c.ent('crate').s.y > 10 * T && c.ent('crate').s.y < 13 * T);
      yield* walk(c, 21); // she steps back to look, and Fire does not wait for her
      yield* wait(c, 120, 0);
    }, 'water'),
  },
  'Fire falls down the chute after the crate': {
    fire: then(function* (c) {
      yield* stepsUntil(c, 'fire', (c) => crate(c).y > 7 * T);
      yield* until(c, () => feet(c.me) > 11 * T, IN_LEFT, 300, 'down the chute');
      yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
      if (inAttic(c.me)) throw new Error('the mistake did not happen');
    }, 'fire'),
    water: normal('water'),
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ['fire', 'water']);
  let err = null;
  try { d.run(scripts, { maxTicks: 9000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' ') + ' crate ' + (d.state.ents[level.entities.findIndex((e) => e.id === 'crate')].x / TILE).toFixed(2) + ',' + (d.state.ents[level.entities.findIndex((e) => e.id === 'crate')].y / TILE).toFixed(2); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
