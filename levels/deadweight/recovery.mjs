// Recovery proofs for Deadweight: `node levels/deadweight/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place (no restart), and must still win
// with nobody dead. Exits non-zero if any case fails.
//
// 1. Earth rides the lift up before cocking the stone: the stone is still on the shelf and only
//    Earth can move it. Earth drops back down through the gale's grating (no wind holds him),
//    walks back through the still-open gate and does it properly.
// 2. Water throws the lever back on before Earth is through: gate S shuts in his face. She throws
//    it off again, and Earth goes through.
// 3. Fire steps off his plate the moment the chute door starts to open: the door shuts again before
//    the stone is through. Fire stands back on the plate and the stone goes.
// 4. Earth pushes the stone the wrong way, up the slope at the shelf's far end: it rolls back out
//    against him. He hops over it and pushes it the right way.
// 5. Earth walks onto the lift while the lever is still on (from the chute side) before he has
//    cocked the stone: same as case 1, but reached from the other side, and the gate is shut behind
//    him, so Water must throw the lever off again before he can come back through.
import fs from 'node:fs';
import { Director, IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, interact, jump, until, wait, waitFlag } from '../../kit.mjs';
import { solutions, galeUp, intoPit, outOfPit, earthCross, earthCock, earthPushAndBack, earthUp, sx, liftTop, sealed, xOpen } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
const inHall = (c) => c.me.grounded === 1 && c.bottom === 19 * TILE && c.tx > 21.5;

/** Earth on the loft floor drops through the gale's grating and falls to the hall. */
function* earthBackDown(c) {
  yield* go(c, 23, { noHop: true });
  yield* until(c, () => inHall(c), IN_DOWN, 300, 'Earth back down in the hall');
}

/** Water, from her pit with the lever off, in the solution's order. */
function* waterRest(c) {
  yield* waitFlag(c, 'earthPast');
  yield* interact(c);
  c.flag('kOn');
  yield* waitFlag(c, 'sealed');
  yield* outOfPit(c);
  yield* until(c, () => xOpen(c), 0, 1500, 'the exit gate');
  yield* go(c, 37);
}

/** Fire straight to his pit, then as in the solution. */
function* fireSimple(c) {
  yield* wait(c, 40);
  yield* galeUp(c, 28);
  yield* intoPit(c, 28);
  yield* until(c, () => sealed(c), 0, 3000, 'the stone to ride up');
  c.flag('sealed');
  yield* outOfPit(c);
  yield* until(c, () => xOpen(c), 0, 1500, 'the exit gate');
  yield* go(c, 36);
}

/** Water straight to her pit, lever off. */
function* waterToLever(c) {
  yield* galeUp(c, 24);
  yield* intoPit(c, 26);
  yield* interact(c);
  c.flag('kOff');
}

const cases = {
  'Earth rides up before cocking the stone': {
    fire: fireSimple,
    water: function* (c) { yield* waterToLever(c); yield* waterRest(c); },
    earth: function* (c) {
      yield* waitFlag(c, 'kOff');
      yield* until(c, () => c.ent('s_gate').s.open >= 90, 0, 400, 'gate S');
      yield* go(c, 20, { noHop: true }); // the mistake: onto the lift, which carries him off at once
      yield* until(c, () => liftTop(c), 0, 600, 'the lift to the top');
      yield* go(c, 22, { noHop: true });
      if (sx(c) > 9) throw new Error('the mistake did not happen: the stone moved');
      yield* earthBackDown(c);
      yield* earthCross(c);
      yield* earthCock(c, false);
      yield* earthUp(c);
    },
  },
  'Water throws the lever back on too soon': {
    fire: fireSimple,
    water: function* (c) {
      yield* waterToLever(c);
      yield* wait(c, 30);
      yield* interact(c); // the mistake: back on, gate S shuts
      yield* until(c, () => c.ent('s_gate').s.open === 0, 0, 200, 'gate S to shut');
      yield* wait(c, 200);
      yield* interact(c); // off again
      c.flag('m_reopened');
      yield* waterRest(c);
    },
    earth: function* (c) {
      yield* waitFlag(c, 'kOff');
      yield* go(c, 22.6, { noHop: true });
      yield* until(c, () => c.ent('s_gate').s.open === 0, 0, 200, 'gate S to shut in his face');
      yield* waitFlag(c, 'm_reopened');
      yield* earthCross(c);
      yield* earthCock(c, false);
      yield* earthUp(c);
    },
  },
  'Fire steps off his plate as the chute door opens': {
    water: N.water,
    earth: N.earth,
    fire: function* (c) {
      yield* wait(c, 40);
      yield* galeUp(c, 28);
      yield* intoPit(c, 28);
      yield* until(c, () => c.ent('c_door').s.open > 0, 0, 3000, 'the chute door to start opening');
      yield* outOfPit(c); // the mistake: out at once
      yield* wait(c, 60);
      if (sealed(c)) throw new Error('the mistake did not happen: the stone got up anyway');
      yield* intoPit(c, 28); // back on the plate
      yield* until(c, () => sealed(c), 0, 1200, 'the stone to ride up');
      c.flag('sealed');
      yield* outOfPit(c);
      yield* until(c, () => xOpen(c), 0, 1500, 'the exit gate');
      yield* go(c, 36);
    },
  },
  'Earth pushes the stone the wrong way': {
    fire: fireSimple,
    water: function* (c) { yield* waterToLever(c); yield* waterRest(c); },
    earth: function* (c) {
      yield* earthCross(c);
      yield* go(c, 10.5, { noHop: true });
      yield* until(c, () => sx(c) < 4.6, IN_LEFT, 600, 'the stone up the end slope'); // the mistake
      // it rolls back and parks against Earth, who is now its brake: he hops, it rolls out under him
      // and stops with him riding it; he steps off behind it and pushes it the right way
      yield* wait(c, 40);
      yield* jump(c, 0);
      yield* until(c, () => c.me.grounded === 1 && Math.abs(c.ent('stone').s.vx || 0) < 0.05, 0, 300, 'the stone to stop');
      yield* until(c, () => c.tx < sx(c) - 0.6 && c.me.grounded === 1, IN_LEFT, 200, 'off the stone, behind it');
      yield* earthPushAndBack(c);
      yield* earthUp(c);
    },
  },
  'Earth boards the lift from the chute before cocking the stone': {
    fire: fireSimple,
    water: function* (c) {
      yield* waterToLever(c);
      yield* waitFlag(c, 'earthPast');
      yield* interact(c); // on: gate S shuts behind Earth
      yield* waitFlag(c, 'm_earthDown');
      yield* interact(c); // off again so he can come back through
      yield* waitFlag(c, 'm_past2');
      yield* interact(c);
      c.flag('kOn');
      yield* waitFlag(c, 'sealed');
      yield* outOfPit(c);
      yield* until(c, () => xOpen(c), 0, 1500, 'the exit gate');
      yield* go(c, 37);
    },
    earth: function* (c) {
      yield* earthCross(c);
      yield* wait(c, 30);
      yield* go(c, 18.6, { noHop: true });
      yield* jump(c, 1, { steerUntil: 19.5 }); // the mistake: back over door C, onto the lift
      yield* go(c, 20, { noHop: true });
      yield* until(c, () => liftTop(c), 0, 600, 'the lift to the top');
      yield* go(c, 22, { noHop: true });
      yield* earthBackDown(c);
      c.flag('m_earthDown');
      yield* until(c, () => c.ent('s_gate').s.open >= 90, 0, 600, 'gate S');
      yield* go(c, 18.6, { noHop: true });
      yield* jump(c, -1, { steerUntil: 15.5 });
      c.flag('m_past2');
      yield* earthCock(c, false);
      yield* earthUp(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.players.some((p) => p.dead)) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
