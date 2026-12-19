// Recovery proofs for Wading Home: `node levels/wading_home/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers in place, and must still win with nobody dead.
// Nothing in the level is ever spent: every owner can drop back into their own liquid from their
// own home, every partner lifted into the wrong home can drop back onto the head of the owner
// still standing below it, the door B-C latches for good, the turbine can be taken up again, and
// the freeze pad can be pressed again. Exits non-zero if any case fails.
//
// 1. Earth goes up first into Water's home (it is next to his own): the door B-C is shut and the
//    door A-B needs Air at the turbine, so he can go nowhere. He drops back through the shelf onto
//    Water's head, she carries him out, and they play it the right way.
// 2. Air goes up first into Fire's home: the door A-B is opened only by her own turbine, which is
//    in Earth's home, so she is shut in. She drops back onto Fire's head.
// 3. Fire stays below and is the ladder on the ice for Earth, and is stranded there (he cannot jump
//    three tiles out of the ice). Air leaves the turbine, comes down onto the ice, lifts Fire into
//    Water's home, jumps out after him and goes back to the turbine, so Fire can walk home.
import fs from 'node:fs';
import { Director, IN_JUMP, TILE, go, until } from '../../kit.mjs';
import { parts } from './solution.mjs';

const P = parts;
const { LAVA, POOL, AB, KITE, X, MID, SHELF } = P.K;
const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const then = (a, b) => function* (c) { yield* a(c); yield* b(c); };
const waitDone = function* (c) { yield* until(c, () => c.has('m-done'), 0, 4000, 'the mistake to be undone'); };

// ---- 1. Earth into Water's home first --------------------------------------------------------
function* earthIntoB(c) {
  yield* P.mount(c, 'water');
  c.flag('m-e-up');
  yield* P.ride(c, 'water', () => c.has('m-w-pool'), 2000, 'Water to wade in');
  yield* P.shelfJump(c);
  yield* P.bound(c, POOL + 3);
  yield* until(c, () => c.state.tick > 0 && !P.bcOpen(c), 0, 10, 'the door B-C (shut)');
  for (let t = 0; t < 60; t++) yield 0; // the door B-C is shut, A-B too: no way on
  yield* go(c, POOL);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === SHELF * TILE, 0, 120, 'the pool shelf');
  yield* P.dropOnto(c, 'water');
  c.flag('m-e-back');
  yield* P.ride(c, 'water', () => c.has('m-w-back'), 2000, 'Water to carry him out');
  yield* go(c, 9, { noHop: true });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  c.flag('m-done');
}
function* waterCatchesEarth(c) {
  yield* until(c, () => c.has('m-e-up'), 0, 600, 'Earth to climb on');
  yield* go(c, POOL, { noHop: true });
  c.flag('m-w-pool');
  yield* until(c, () => c.has('m-e-back'), 0, 2000, 'Earth to drop back down');
  yield* go(c, 8, { noHop: true });
  c.flag('m-w-back');
  yield* waitDone(c);
}

// ---- 2. Air into Fire's home first ------------------------------------------------------------
function* airIntoA(c) {
  yield* P.mount(c, 'fire');
  c.flag('m-a-up');
  yield* P.ride(c, 'fire', () => c.has('m-f-lava'), 2000, 'Fire to wade in');
  yield* P.shelfJump(c);
  yield* P.bound(c, 8);
  for (let t = 0; t < 60; t++) yield 0; // the door A-B is shut: only her own turbine opens it
  yield* go(c, LAVA);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === SHELF * TILE, 0, 120, 'the lava shelf');
  yield* P.dropOnto(c, 'fire');
  c.flag('m-a-back');
  yield* P.ride(c, 'fire', () => c.has('m-f-back'), 2000, 'Fire to carry her out');
  yield* go(c, 7, { noHop: true });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  c.flag('m-done');
}
function* fireCatchesAir(c) {
  yield* until(c, () => c.has('m-a-up'), 0, 600, 'Air to climb on');
  yield* go(c, LAVA, { noHop: true });
  c.flag('m-f-lava');
  yield* until(c, () => c.has('m-a-back'), 0, 2000, 'Air to drop back down');
  yield* go(c, 5, { noHop: true });
  c.flag('m-f-back');
  yield* waitDone(c);
}

// ---- 3. Fire strands himself on the ice --------------------------------------------------------
function* fireStranded(c) {
  yield* until(c, () => c.has('e-on-f'), 0, 600, 'Earth to climb on');
  yield* go(c, LAVA, { noHop: true });
  c.flag('f-at-lava');
  yield* until(c, () => c.has('e-in-a'), 0, 600, 'Earth to go up');
  yield* go(c, 6, { noHop: true });
  yield* until(c, () => P.frozen(c) && c.has('w-in-c'), 0, 6000, 'the pool to freeze');
  yield* go(c, MID);
  c.flag('a-ready');
  yield* until(c, () => P.onHeadOf(c, 'earth'), 0, 900, 'Earth to climb on');
  yield* go(c, POOL, { noHop: true });
  c.flag('a-at-ice');
  yield* until(c, () => c.has('e-in-b'), 0, 900, 'Earth to go up');
  for (let t = 0; t < 60; t++) yield t < 30 ? IN_JUMP : 0; // too high: he is stuck on the ice
  if (c.bottom <= SHELF * TILE) throw new Error('fire jumped out of the ice?');
  // recovery: Air comes down for him
  yield* go(c, MID - 2);
  c.flag('f-stranded');
  yield* until(c, () => c.has('a-ready2'), 0, 3000, 'Air on the ice');
  yield* P.mount(c, 'air');
  yield* P.ride(c, 'air', () => c.has('a-at-ice2'), 2000, 'Air under the shelf');
  yield* P.shelfJump(c);
  c.flag('f-in-b');
  yield* until(c, () => P.abOpen(c), 0, 3000, 'Air back at the turbine');
  yield* P.bound(c, POOL - 2);
  yield* go(c, AB + 1);
  yield* P.hopTo(c, AB - 1);
  yield* go(c, X.fire);
  c.flag('f-home');
}
function* airRescues(c) {
  yield* P.airKeepsTheTurbine(c);
  yield* until(c, () => c.has('f-stranded'), 0, 6000, 'Fire stranded');
  if (!P.frozen(c)) throw new Error('the ice thawed');
  yield* P.cToB(c, POOL);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === SHELF * TILE, 0, 120, 'the pool shelf');
  yield* P.dropThrough(c);
  yield* go(c, MID);
  c.flag('a-ready2');
  yield* until(c, () => P.onHeadOf(c, 'fire'), 0, 900, 'Fire to climb on');
  yield* go(c, POOL, { noHop: true });
  c.flag('a-at-ice2');
  yield* until(c, () => c.has('f-in-b'), 0, 900, 'Fire to go up');
  yield* P.shelfJump(c);
  yield* P.bound(c, POOL + 3);
  yield* P.bToC(c, KITE); // back to the turbine, so the door A-B lets Fire home
  yield* until(c, () => c.has('f-home'), 0, 3000, 'Fire home');
  yield* go(c, X.air);
}

const cases = {
  'Earth goes up into Water\'s home first': {
    fire: then(waitDone, P.fire), water: then(waterCatchesEarth, P.water), earth: then(earthIntoB, P.makeEarth('air')), air: then(waitDone, P.air),
  },
  'Air goes up into Fire\'s home first': {
    fire: then(fireCatchesAir, P.fire), water: then(waitDone, P.water), earth: then(waitDone, P.makeEarth('air')), air: then(airIntoA, P.air),
  },
  'Fire is the ladder on the ice and is stranded there': {
    fire: fireStranded, water: P.waterLiftsOnlyAir, earth: P.makeEarth('fire'), air: airRescues,
  },
  'no mistake (the plain solution)': { fire: P.fire, water: P.water, earth: P.makeEarth('air'), air: P.air },
};
let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  try {
    d.run(scripts, { maxTicks: 15000 });
    const dead = d.state.players.some((p) => p.dead);
    const won = d.state.phase === 'won' || d.state.won;
    if (!won || dead) throw new Error(`won=${won} dead=${dead} phase=${d.state.phase}`);
    console.log(`  ok   ${name} (${(d.state.tick / 60).toFixed(1)} s)`);
  } catch (e) {
    failed++;
    console.log(`  FAIL ${name}: ${e.message}`);
  }
}
process.exit(failed ? 1 : 0);
