// Recovery proofs for Storeys: `node levels/storeys/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers in place, and must still win with nobody dead.
// Nothing in the level is ever spent and nothing on the route kills: the lift can always be called
// back to the foot from the hall, gratings bring anybody down from the top tunnel and from Earth's
// room, the hall gate's lever only ever toggles, the torch stays lit, and the bridge comes out again
// whenever Earth stands on his plate. Exits non-zero if any case fails.
//
// 1. Earth rides up alone first. He arrives at the top (every lone rider does), walks out into the
//    top tunnel, finds nothing for him there, and drops back down the grating. Fire calls the lift
//    and the solution goes on.
// 2. Water stays upstairs after opening the gate, and Earth rides with only Fire on his head. He
//    stops one body too high and the low door stays shut. Water comes down the grating and calls
//    the lift; they climb off and build the stacks properly.
// 3. The wrong order: Earth goes to his room first (the obvious plan, since his plate is there).
//    Fire can then never get to the torch, because nobody is left to carry. Earth drops back down
//    the grating in his room, Fire and Water come down from the top tunnel, and they do it the
//    right way round: a whole extra ride, but nothing lost.
// 4. Earth steps off his plate as soon as Fire is across, with Water still in the top tunnel: the
//    bridge pulls in in front of her. He steps back on, the bridge comes out, she crosses.
import fs from 'node:fs';
import { Director, IN_LEFT, IN_RIGHT, TILE, climbOnto, go, interact, jump, until, wait } from '../../kit.mjs';
import { parts } from './solution.mjs';

const P = parts;
const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const then = (...gs) => function* (c) { for (const g of gs) yield* g(c); };

/** Call the lift to the foot from the hall and step aside to tile `aside`. */
function* callLift(c, aside) {
  yield* go(c, 20, { tol: 1.5 });
  yield* interact(c);
  yield* go(c, aside, { noHop: true });
  yield* until(c, () => P.lift(c).y === P.LIFT_FOOT, 0, 900, 'the lift at the foot');
}

// ---- 1. Earth rides alone first --------------------------------------------------------------
function* earthAloneFirst(c) {
  yield* until(c, () => c.ent('gate').s.open >= 4 * TILE && P.lift(c).y === P.LIFT_FOOT && c.player('fire').x < 18 * TILE, 0, 2500, 'the gate and the lift');
  yield* go(c, 20, { noHop: true, tol: 1.5 });
  yield* P.pullAndRide(c);
  if (c.bottom !== 5 * TILE - 2) throw new Error(`a lone rider should stop at the top (bottom ${c.bottom})`);
  yield* P.outWest(c);
  yield* until(c, () => c.has('water-down'), 0, 900, 'Water down first');
  yield* P.dropThrough(c, 18);
  yield* go(c, 22.5); // back east past the foot of the lift
  c.flag('earth-back');
}
function* fireCallsAgain(c) {
  yield* until(c, () => c.has('earth-back'), 0, 3000, 'Earth back down');
  yield* callLift(c, 17);
}

// ---- 2. Two high, Water upstairs ---------------------------------------------------------------
function* waterUpThenLate(c) {
  // Water's first trip without coming down
  yield* go(c, 20, { noHop: true, tol: 1.5 });
  yield* P.pullAndRide(c);
  yield* P.outWest(c);
  c.flag('water-up');
  yield* until(c, () => c.ent('fw').s.gone === 1, IN_LEFT, 300, 'the firewall');
  yield* go(c, 14, { noHop: true });
  yield* interact(c);
  yield* go(c, 15, { noHop: true });
  yield* until(c, () => c.has('two-high-parked'), 0, 3000, 'the two-high ride');
  // now she sees it: down, gem, call the lift, aside
  yield* P.dropThrough(c, 18);
  yield* go(c, 13);
  yield* jump(c, 0);
  yield* callLift(c, 15);
  c.flag('water-down');
}
function* fireTwoHigh(c) {
  yield* until(c, () => c.has('earth-on'), 0, 2500, 'Earth on the platform');
  yield* climbOnto(c, 'earth');
  yield* P.centre(c);
  c.flag('f-on-e');
  yield* until(c, () => c.has('two-high-parked'), 0, 1500, 'the ride');
  yield* until(c, () => P.lift(c).y === P.LIFT_FOOT && c.has('water-down'), 0, 2000, 'back at the foot');
  yield* go(c, 17.5, { noHop: true }); // off Earth's head, to the west
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * TILE, IN_LEFT, 120, 'the hall floor');
  c.flag('fire-off-earth');
}
function* earthTwoHigh(c) {
  yield* until(c, () => c.ent('gate').s.open >= 4 * TILE && P.lift(c).y === P.LIFT_FOOT && c.player('fire').x < 18 * TILE, 0, 2500, 'the gate and the lift');
  yield* go(c, 20, { noHop: true, tol: 1.5 });
  c.flag('earth-on');
  yield* until(c, () => c.has('f-on-e'), 0, 1500, 'Fire on my head');
  yield* P.pullAndRide(c);
  for (let t = 0; t < 90; t++) yield IN_RIGHT; // the low door stays shut
  if (c.tx > 21) throw new Error('two high should not get Earth out at the low door');
  yield* P.centre(c);
  c.flag('two-high-parked');
  yield* until(c, () => c.has('fire-off-earth'), 0, 2500, 'Fire off my head');
  yield* go(c, 22.5, { noHop: true });
}

// ---- 3. Earth's room first ------------------------------------------------------------------------
function* waterEarthFirst(c) {
  yield* until(c, () => c.has('fire-on-earth'), 0, 1500, 'Fire on Earth');
  yield* climbOnto(c, 'fire');
  yield* P.centre(c);
  c.flag('w-top');
  yield* until(c, () => c.has('earth-in-early'), 0, 1500, 'Earth in his room');
  yield* P.liftStill(c, 'the lift to park');
  yield* P.outWest(c);
  c.flag('water-out-early');
  yield* until(c, () => c.has('fire-out-early'), 0, 600, 'Fire out too');
  yield* P.dropThrough(c, 18); // I am nearer the grating: down first
  yield* go(c, 15);
}
function* fireEarthFirst(c) {
  yield* until(c, () => c.has('water-down') && c.has('earth-on'), 0, 2000, 'Earth on the platform');
  yield* climbOnto(c, 'earth');
  yield* P.centre(c);
  c.flag('fire-on-earth');
  yield* until(c, () => c.has('water-out-early'), 0, 2000, 'Water out on top');
  yield* P.liftStill(c, 'the lift to park with me');
  yield* until(c, () => c.tx <= 18.9 && c.me.grounded === 1 && c.bottom === 6 * TILE, IN_LEFT, 300, 'the top tunnel');
  c.flag('fire-out-early');
  // nobody is left to carry me to the torch: back down, and call the lift
  yield* until(c, () => c.player('water').y > 10 * TILE, 0, 600, 'Water down the grating first');
  yield* P.dropThrough(c, 18);
  yield* until(c, () => c.has('earth-down-early'), 0, 900, 'Earth down');
  yield* callLift(c, 17);
}
function* earthFirst(c) {
  yield* until(c, () => c.ent('gate').s.open >= 4 * TILE && c.has('water-down') && P.lift(c).y === P.LIFT_FOOT && c.player('fire').x < 18 * TILE, 0, 2500, 'the gate and the lift');
  yield* go(c, 20, { noHop: true, tol: 1.5 });
  c.flag('earth-on');
  yield* until(c, () => c.has('w-top'), 0, 1500, 'both on my head');
  yield* P.pullAndRide(c);
  yield* until(c, () => c.tx >= 22.3, IN_RIGHT, 200, 'the low door');
  c.flag('earth-in-early');
  yield* P.dropThrough(c, 25); // the torch is no use to me: back down
  c.flag('earth-down-early');
}

// ---- 4. Earth steps off his plate too soon -------------------------------------------------------
function* earthLeavesEarly(c) {
  yield* go(c, 28, { noHop: true });
  yield* jump(c, 0);
  // earthB up to the plate, then off it as soon as Fire is home
  yield* until(c, () => c.ent('gate').s.open >= 4 * TILE && c.has('fire-on'), 0, 2500, 'the gate and Fire on the lift');
  yield* climbOnto(c, 'fire', 1);
  yield* P.centre(c);
  c.flag('earth-on-fire');
  yield* until(c, () => c.has('fire-on-top'), 0, 3000, 'Fire on top of Water');
  yield* P.pullAndRide(c);
  yield* until(c, () => c.tx >= 22.3, IN_RIGHT, 200, 'the low door');
  c.flag('earth-off');
  yield* go(c, 23, { noHop: true });
  yield* until(c, () => c.has('fire-home'), 0, 3000, 'Fire home');
  yield* go(c, 27, { noHop: true }); // too soon: Water is still in the top tunnel
  yield* until(c, () => c.ent('bridge').s.open >= 4 * TILE, 0, 120, 'the bridge to pull in');
  c.flag('bridge-gone');
  yield* wait(c, 60);
  yield* go(c, 23, { noHop: true }); // back on
  yield* until(c, () => c.has('water-home'), 0, 3000, 'Water home');
  yield* P.earthHome(c);
}
function* waterWaitsForBridge(c) {
  yield* P.waterA(c);
  // waterB, but she only starts across once Earth has stepped off and back on
  yield* until(c, () => c.has('earth-on-fire'), 0, 1500, 'Earth on Fire');
  yield* climbOnto(c, 'earth');
  yield* P.centre(c);
  c.flag('water-on-earth');
  yield* until(c, () => c.has('earth-off'), 0, 3000, 'Earth off at the low door');
  yield* P.liftStill(c, 'the lift to park again');
  yield* P.outWest(c);
  c.flag('water-out');
  yield* until(c, () => c.has('bridge-gone'), 0, 3000, 'the bridge pulled in');
  yield* until(c, () => c.ent('bridge').s.open === 0, 0, 1200, 'the bridge back');
  yield* go(c, 6, { noHop: true });
  c.flag('water-home');
}

const cases = [
  ['plain solution', { fire: then(P.fireA, P.fireB), water: then(P.waterA, P.waterB), earth: then(P.earthA, P.earthB) }],
  ['1. Earth rides alone first', { fire: then(P.fireA, fireCallsAgain, P.fireB), water: then(P.waterA, P.waterB), earth: then(P.earthA, earthAloneFirst, P.earthB) }],
  ['2. Water stays up; two high', { fire: then(P.fireA, fireTwoHigh, P.fireB), water: then(waterUpThenLate, P.waterB), earth: then(P.earthA, earthTwoHigh, P.earthB) }],
  ['3. Earth to his room first', { fire: then(P.fireA, fireEarthFirst, P.fireB), water: then(P.waterA, waterEarthFirst, P.waterB), earth: then(P.earthA, earthFirst, P.earthB) }],
  ['4. Earth off his plate too soon', { fire: then(P.fireA, P.fireB), water: waterWaitsForBridge, earth: earthLeavesEarly }],
];

let failed = 0;
for (const [name, scripts] of cases) {
  const d = new Director(level, ['fire', 'water', 'earth']);
  try {
    d.run(scripts, { maxTicks: 15000 });
    const dead = d.state.players.some((p) => p.dead);
    const won = d.state.phase === 'won' || d.state.won;
    if (!won || dead) throw new Error(`won=${won} dead=${dead} phase=${d.state.phase}`);
    console.log(`  ok   ${name} (${(d.state.tick / 60).toFixed(1)} s)`);
  } catch (e) {
    failed++;
    const T = 32;
    const where = d.state.players.map((p) => `${p.element}(${(p.x / T).toFixed(1)},${(p.y / T).toFixed(1)}${p.dead ? ' dead' : ''})`).join(' ');
    const li = d.state.ents[level.entities.findIndex((e) => e.id === 'lift')];
    console.log(`  FAIL ${name}: ${e.message}\n       t${d.state.tick} ${where} lift y=${(li.y / T).toFixed(2)}`);
  }
}
process.exit(failed ? 1 : 0);
