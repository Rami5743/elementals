// Recovery proofs for Minute Hand: `node levels/minute_hand/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. The lake freezes for good once Water has stood on the pad, so nothing ever thaws under
// anyone; the dial is a loop that always comes back; and the back draught carries Air from the
// far hall back up to the crank. Exits non-zero if any case fails.
//
// 1. Air misses the stop and lets the hand sweep past B. Water takes the sweep through the gate
//    and freezes the lake; Fire crosses and waits at the gate; Air keeps cranking: the hand runs
//    to A (the hatch stays shut: no torch yet), turns, and sweeps back past B, and Fire takes that
//    sweep. Then Air cranks on to the far end and back to A.
// 2. Air turns the hand on towards A too early, after Water is through but before Fire is: the
//    gate shuts in Fire's face and the hatch stays shut. Air cranks on round A and stops on B
//    again on the way back.
// 3. Air goes home through the hatch and then wants to come back up (a gem left behind, or a
//    change of plan): the back draught in the far hall lifts him into the loft, and the hatch is
//    still open, so he can come down again.
// 4. Fire jumps on Air's head and rides up the breeze into the loft with him: the loft opens
//    straight onto the breeze, which lifts only Air, so Fire steps back into it and falls home.
// Also prints the measured windows: how long mark B is pressed and how long the gate is passable
// during one sweep of the hand.
import fs from 'node:fs';
import { Director, IN_INTERACT, IN_LEFT, TILE, go, jump, until, wait } from '../../kit.mjs';
import { solutions, on, gateOpen, upToLoft, backUp, stopOnB, airDown, waterToGate, waterToPad, fireCross, fireThrough } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
const crankUntil = (c, pred, what, max = 4000) => until(c, pred, IN_INTERACT, max, what);

const cases = {
  'Air lets the hand sweep past B': {
    air: function* (c) {
      yield* upToLoft(c);
      yield* until(c, () => c.has('waterAtGate'), 0, 1200, 'Water at the gate');
      yield* crankUntil(c, () => on(c, 'markB'), 'the hand to reach B');
      yield* crankUntil(c, () => !on(c, 'markB'), 'the hand to leave B'); // the miss
      yield* crankUntil(c, () => on(c, 'markA'), 'the hand to reach A (no torch: the hatch stays shut)');
      yield* crankUntil(c, () => c.has('fireThrough'), 'the hand to sweep back past B for Fire');
      yield* crankUntil(c, () => on(c, 'markA') && c.ent('hatch').s.open >= 30, 'the hand round to A again', 6000);
      yield* airDown(c);
    },
    water: N.water,
    fire: function* (c) {
      yield* fireCross(c);
      yield* fireThrough(c); // waits at the gate for the sweep back past B
    },
  },

  'Air turns the hand on before Fire is through': {
    air: function* (c) {
      yield* upToLoft(c);
      yield* until(c, () => c.has('waterAtGate'), 0, 1200, 'Water at the gate');
      yield* stopOnB(c);
      yield* until(c, () => c.has('waterPast'), 0, 2000, 'Water through the gate');
      yield* crankUntil(c, () => on(c, 'markA'), 'the hand to reach A'); // the mistake: too early
      yield* until(c, () => c.ent('hatch').s.open === 0, 0, 60, 'the hatch to stay shut');
      yield* crankUntil(c, () => !on(c, 'markA'), 'the hand to leave A');
      yield* stopOnB(c); // and stop it on B on the way back
      yield* until(c, () => c.has('fireThrough'), 0, 3000, 'Fire through the gate');
      yield* crankUntil(c, () => on(c, 'markA'), 'the hand round to A again', 6000);
      yield* airDown(c);
    },
    water: function* (c) {
      yield* waterToGate(c);
      yield* go(c, 24);
      c.flag('waterPast');
      yield* waterToPad(c);
    },
    fire: N.fire,
  },

  'Air comes down and goes back up the back draught': {
    air: function* (c) {
      yield* upToLoft(c);
      yield* until(c, () => c.has('waterAtGate'), 0, 1200, 'Water at the gate');
      yield* stopOnB(c);
      yield* until(c, () => c.has('fireThrough'), 0, 3000, 'Fire through the gate');
      yield* crankUntil(c, () => on(c, 'markA'), 'the hand to reach A');
      yield* until(c, () => c.ent('hatch').s.open >= 30, 0, 300, 'the hatch to open');
      yield* go(c, 28); // down at once, the gem forgotten
      yield* until(c, () => c.bottom >= 12 * TILE && c.me.grounded === 1, 0, 300, 'to land in the far hall');
      yield* backUp(c); // back up the draught
      c.flag('airUpAgain');
      yield* go(c, 28); // and straight back down the open hatch
      yield* until(c, () => c.bottom >= 12 * TILE && c.me.grounded === 1, 0, 300, 'to land in the far hall');
      yield* go(c, 30);
    },
    water: function* (c) {
      yield* waterToGate(c);
      yield* go(c, 36);
      c.flag('waterOnPad');
      yield* go(c, 35);
      yield* jump(c, 0);
      yield* until(c, () => c.has('fireOffIce'), 0, 4000, 'Fire off the ice');
      yield* go(c, 26.6); // waits short of the exits while Air goes round
      yield* until(c, () => c.has('airUpAgain'), 0, 4000, 'Air back up');
      yield* go(c, 32);
    },
    fire: function* (c) {
      yield* fireCross(c);
      yield* until(c, () => gateOpen(c), 0, 4000, 'the gate');
      yield* go(c, 25);
      yield* jump(c, 0);
      c.flag('fireThrough');
      yield* go(c, 28);
      yield* jump(c, 0);
      yield* go(c, 24.5); // waits short of the exits while Air goes round
      yield* until(c, () => c.has('airUpAgain'), 0, 4000, 'Air back up');
      yield* go(c, 31);
    },
  },
  'Fire rides up the breeze on Air\'s head': {
    air: function* (c) {
      yield* go(c, 4);
      c.flag('ready');
      yield* until(c, () => c.has('on'), 0, 600, 'Fire on my head');
      yield* upToLoft(c);
      yield* until(c, () => c.has('waterAtGate') && c.has('fireDown'), 0, 1500, 'Water at the gate, Fire back down');
      yield* stopOnB(c);
      yield* until(c, () => c.has('fireThrough'), 0, 3000, 'Fire through the gate');
      yield* crankUntil(c, () => on(c, 'markA'), 'the hand to reach A');
      yield* airDown(c);
    },
    fire: function* (c) {
      yield* until(c, () => c.has('ready'), 0, 600, 'Air');
      yield* go(c, 5.5);
      yield* jump(c, -1, { steerUntil: 4.1 });
      yield* until(c, () => c.me.grounded === 1, 0, 120, 'to land on Air');
      c.flag('on');
      yield* until(c, () => c.bottom <= 7 * TILE && c.me.grounded === 1 && c.tx > 4.5, 0, 900, 'to reach the loft');
      yield* until(c, () => c.bottom >= 12 * TILE && c.me.grounded === 1, IN_LEFT, 300, 'to fall back down the breeze');
      c.flag('fireDown');
      yield* fireCross(c);
      yield* fireThrough(c);
    },
    water: N.water,
  },

};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}

// Measure one sweep: crank from the start and count mark B and the passable gate.
{
  const d = new Director(level, ['fire', 'water', 'air']);
  let markB = 0, gate = 0;
  const idx = (id) => d.world.ents.findIndex((x) => x.id === id);
  const air = function* (c) {
    yield* upToLoft(c);
    yield* crankUntil(c, () => on(c, 'markA'), 'the hand to reach A');
  };
  const idle = function* (c) { yield* wait(c, 3000); };
  try {
    d.run({ air, fire: idle, water: idle }, {
      maxTicks: 3000,
      onTick: () => {
        if (d.state.ents[idx('markB')].on) markB++;
        if (d.state.ents[idx('gate')].open >= 30) gate++;
      },
    });
  } catch (e) { /* the idle partners time out; only the counts matter */ }
  console.log(`one sweep: mark B pressed ${markB} ticks (${(markB / 60).toFixed(2)} s); gate open 30 px or more ${gate} ticks (${(gate / 60).toFixed(2)} s)`);
}
process.exit(failed ? 1 : 0);
