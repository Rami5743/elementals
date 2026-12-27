// Recovery proofs for Turnout: `node levels/turnout/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. Every drop in the level is one way, so the way back is the updraft at the east end of the
// hub: it lifts Fire and Water (never Earth) to the roof corridor, which drops them home.
// Exits non-zero if any case fails.
//
// 1. "Everyone goes": Fire follows the others over the first pool instead of sitting down, and
//    falls through the open box into the hub. Nobody can open the gate. He rides the updraft home
//    and sits; the rest is the solution.
// 2. Water walks out over the open hatch with Earth and lands in the hub, with nobody left at the
//    pad. She rides the updraft home, comes back over the first pool (still ice: she is off the
//    pad) into the box, and takes up the pad.
// 3. Fire sits down before Earth is through the box: Earth lands on a shut hatch. Fire stands up,
//    Earth drops through, Fire sits again.
// 4. Fire gets up too soon, while Earth is still above the gate: it shuts in front of Earth. Fire
//    sits again and the gate opens.
// 5. Earth gets on the plate while Fire is already in the box: the hatch stays shut under Fire.
//    Earth steps off, the hatch opens.
import fs from 'node:fs';
import { Director, go, until, wait, waitFlag, TILE, IN_LEFT, IN_JUMP } from '../../kit.mjs';
import { earth, water, fire, dropTo, landed, open, frozen, tileX, tileY } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));

/** From the hub floor: into the updraft, up, west along the roof corridor, down into home. */
function* draughtHome(c) {
  yield* go(c, 19);
  yield* until(c, () => c.me.y / TILE < 9, IN_JUMP, 60, 'into the updraft');
  yield* until(c, () => c.me.y / TILE < 1.3, 0, 300, 'the top of the updraft');
  yield* until(c, () => c.me.grounded === 1 && tileX(c, c.me.element) < 17.5, IN_LEFT, 300, 'into the roof corridor');
  yield* go(c, 8);
  yield* until(c, () => landed(c, c.me.element, 6), 0, 300, 'home');
}

/** Fire's part of the solution from the moment he has sat down. */
function* fireFromSeat(c) {
  c.flag('fireSeated');
  yield* waitFlag(c, 'earthHp');
  yield* until(c, () => open(c, 's2') && frozen(c, 'p2'), 0, 1200, 'S2 and ice on P2');
  yield* dropTo(c, 15, 9, 'the box');
  yield* go(c, 16.5);
  c.flag('fireInBox');
  yield* until(c, () => landed(c, 'fire', 13), 0, 900, 'the hatch to open under him');
  yield* go(c, 27);
  c.flag('fireAtS1');
  yield* until(c, () => open(c, 's1') && frozen(c, 'p1'), 0, 3000, 'S1 and ice on P1');
  yield* dropTo(c, 32, 16, 'the far hall');
  yield* go(c, 35.5);
  c.flag('fireOnGate');
  yield* until(c, () => landed(c, 'fire', 20), 0, 900, 'the gate to open under him');
  yield* go(c, 37);
}

const cases = {
  'Fire goes over with the others instead of sitting down': {
    earth, water,
    fire: function* (c) {
      yield* until(c, () => landed(c, 'water', 9), 0, 1200, 'water into the box');
      yield* dropTo(c, 15, 9, 'the box');                       // the mistake: follows them over
      yield* dropTo(c, 16.5, 13, 'the hub, through the open hatch');
      yield* wait(c, 120);                                      // ...and the gate will not open for Earth
      yield* draughtHome(c);
      yield* go(c, 2);
      yield* fireFromSeat(c);
    },
  },
  'Water drops out of the box with Earth': {
    earth, fire,
    water: function* (c) {
      yield* until(c, () => tileX(c, 'earth') > 11.5, 0, 600, 'earth into the tunnel');
      yield* dropTo(c, 15, 9, 'the box');
      yield* until(c, () => tileY(c, 'earth') > 10, 0, 600, 'earth through the hatch');
      yield* dropTo(c, 16.5, 13, 'the hub');                    // the mistake: nobody left at the pad
      yield* draughtHome(c);
      yield* until(c, () => open(c, 's2') && frozen(c, 'p2'), 0, 600, 'S2 and ice on P2');
      yield* dropTo(c, 15, 9, 'the box again');
      yield* go(c, 14);
      yield* water.rest(c);
    },
  },
  'Fire sits down before Earth is through the box': {
    water,
    earth: function* (c) {
      yield* until(c, () => landed(c, 'fire', 6) && tileX(c, 'fire') < 2.6, 0, 600, 'fire on his seat');
      yield* dropTo(c, 15, 9, 'the box');
      yield* go(c, 16.5);                                       // the hatch is shut under him
      c.flag('m_earthStuck');
      yield* until(c, () => landed(c, 'earth', 13), 0, 900, 'the hatch to open');
      yield* earth.rest(c);
    },
    fire: function* (c) {
      yield* go(c, 2);                                          // the mistake: sits first
      yield* waitFlag(c, 'm_earthStuck');
      yield* go(c, 4);                                          // stands up: the hatch opens
      yield* until(c, () => tileY(c, 'earth') > 10 && landed(c, 'water', 9), 0, 900, 'earth through, water in the box');
      yield* go(c, 2);
      yield* fireFromSeat(c);
    },
  },
  'Fire gets up while Earth is still above the gate': {
    water, earth,
    fire: function* (c) {
      yield* until(c, () => tileY(c, 'earth') > 10 && landed(c, 'water', 9), 0, 1200, 'earth through the box, water in it');
      yield* go(c, 2);
      c.flag('fireSeated');
      yield* until(c, () => landed(c, 'earth', 16), 0, 3000, 'earth in the far hall');
      yield* go(c, 4);                                          // the mistake: the gate shuts
      yield* wait(c, 90);
      yield* go(c, 2);                                          // back on the seat: it opens again
      yield* fireFromSeat(c);
    },
  },
  'Earth holds the plate while Fire is in the box': {
    water,
    earth: function* (c) {
      yield* earth.toPlate(c);
      yield* waitFlag(c, 'fireInBox');
      yield* wait(c, 120);                                      // the mistake: stays on; the hatch stays shut
      yield* earth.fromRelease(c);
    },
    fire,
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
