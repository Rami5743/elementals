// Recovery proofs for Hop Scotch: `node levels/hop_scotch/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, recovers the way a player would, and must still win with nobody
// dying. Exits non-zero if any fails.
//
// 1. Air misses the parked ferry on her first glide and lands in the trench: she climbs the shaft
//    back to the landing outside the room door and glides again.
// 2. Fire falls off the ferry on the way to X: he climbs back out, Air rides the ferry round to
//    the near end and holds it there, and he drops on again.
// 3. Air parks on X herself and glides for the gate: it shuts in her face and she lands on the
//    far dock. Fire stops the ferry beside her when it comes round, she steps back on, and this
//    time he parks.
// 4. Fire hops off X too soon, while Air is still gliding: the gate shuts on her and she drops
//    into the trench. She climbs out, glides back onto the ferry, and Fire parks again.
// 5. Air leaves the turbine before Fire is through: he waits on the deck at the far end with the
//    gate shut until she goes back and touches it.
// 6. In the loft Fire walks back into the breeze shaft and drops to the far bank (the breeze never
//    lifts him). Air cannot sink through the breeze, so she takes the drop at the loft's far end
//    and carries him up again.
// And one check that a mistake cannot strand anyone: once Fire is past the gate, Air cannot get
// back through it to the ferry's side (the gate shuts before she reaches it), which would leave
// Fire on a side where nothing opens it.
import fs from 'node:fs';
import { Director, IN_LEFT, IN_RIGHT, IN_DOWN, IN_JUMP, TILE, go, until, waitFlag, climbOnto } from '../../kit.mjs';
import {
  NEAR, FAR, ferry, open, hopRide, steerDown, jumpTo,
  airOpening, airThroughToTurbine, airFinale, fireBoards, fireParks, fireCrosses,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const P = (c, el) => c.player(el);
const inTrench = (p) => p.y + 30 >= 15 * TILE;

/** From the trench floor: into the shaft, up the ledges and through the hatch onto the landing. */
function* climbOut(c) {
  yield* go(c, 7, { noHop: true });
  for (const x of [7, 4, 7, 4, 7, 7]) {
    yield* go(c, c.tx, { noHop: true, tol: 2 }); // settle
    if (x === 7 && c.bottom === 12 * TILE) yield* go(c, 7, { noHop: true, tol: 2 }); // centred under the hatch
    yield* jumpTo(c, x);
  }
  if (c.bottom !== 10 * TILE) throw new Error(`${c.me.element} did not climb out (feet at row ${(c.bottom / TILE).toFixed(2)})`);
  yield* go(c, 8, { noHop: true });
}

/** Glide off the lip onto the ferry's deck, wherever it is parked. */
function* glideOntoFerry(c, offset = 16) {
  yield* go(c, 9, { noHop: true });
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 60, 'Air to leave the lip');
  yield 0;
  const goal = () => (ferry(c).x + 1.5 * TILE + offset) / TILE - 0.5;
  for (let t = 0; t < 600; t++) {
    if (c.me.grounded === 1 && t > 2) break;
    const d = goal() * TILE + TILE / 2 - c.cx;
    yield IN_JUMP | (d > 4 ? IN_RIGHT : d < -4 ? IN_LEFT : 0);
  }
  if (c.bottom !== 14 * TILE) throw new Error('Air missed the ferry again');
}

/** Drop off the lip onto the held ferry, steering for its near half. */
function* dropOntoFerry(c) {
  yield* go(c, 9, { noHop: true });
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 60, 'Fire to leave the lip');
  for (let t = 0; !(c.me.grounded === 1 && c.bottom <= 14 * TILE); t++) {
    if (t > 120 || c.bottom > 14 * TILE + 4) throw new Error('Fire missed the ferry');
    const d = ferry(c).x + 1.5 * TILE - 16 - c.cx;
    yield d > 3 ? IN_RIGHT : d < -3 ? IN_LEFT : 0;
  }
}

const normalAir = function* (c) {
  yield* airOpening(c);
  yield* hopRide(c, () => c.has('fire-parked'), 16, 'to X with Fire');
  yield* airThroughToTurbine(c);
  yield* airFinale(c);
};
const normalFire = function* (c) {
  yield* fireBoards(c);
  yield* fireParks(c);
  yield* waitFlag(c, 'air-on-turbine');
  yield* fireCrosses(c);
};

// ---- 1 ---------------------------------------------------------------------------------------
const airMissesTheFerry = function* (c) {
  yield* until(c, () => open(c, 'door', 30), 0, 300, 'Fire to open the door');
  yield* go(c, 9, { noHop: true });
  c.flag('air-out');
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 60, 'Air to leave the lip');
  yield 0;
  yield* steerDown(c, 13, false); // no glide: she drops short, into the trench
  if (!inTrench(c.me)) throw new Error('Air was meant to miss the ferry');
  yield* climbOut(c);
  yield* glideOntoFerry(c);
  // and on as usual from the deck: push the crate, fetch Fire, ...
  for (let t = 0; c.ent('crate').s.y <= 14.5 * TILE; t++) {
    if (t > 300) throw new Error('the crate never fell');
    yield c.tx < 19.75 ? IN_RIGHT : 0;
  }
  yield* go(c, 18.5, { noHop: true });
  yield* hopRide(c, () => ferry(c).x <= NEAR + TILE, 16, 'to the near end');
  c.flag('ferry-at-Y');
  yield* waitFlag(c, 'fire-aboard');
  yield* hopRide(c, () => c.has('fire-parked'), 16, 'to X with Fire');
  yield* airThroughToTurbine(c);
  yield* airFinale(c);
};

// ---- 2 ---------------------------------------------------------------------------------------
const fireFallsOff = function* (c) {
  yield* fireBoards(c);
  yield* hopRide(c, () => ferry(c).x >= 13 * TILE, -16, 'a little way east');
  // one hop steered the wrong way, behind the deck
  for (let t = 0; t < 16; t++) yield IN_JUMP | IN_LEFT;
  yield* until(c, () => c.me.grounded === 1, IN_LEFT, 200, 'the fall');
  if (!inTrench(c.me)) throw new Error('Fire was meant to fall off');
  c.flag('fire-fell');
  yield* climbOut(c);
  yield* go(c, 9, { noHop: true, tol: 4 });
  yield* waitFlag(c, 'ferry-at-Y-again');
  yield* dropOntoFerry(c);
  c.flag('fire-aboard-again');
  yield* fireParks(c);
  yield* waitFlag(c, 'air-on-turbine');
  yield* fireCrosses(c);
};
const airFetchesFireAgain = function* (c) {
  yield* airOpening(c);
  yield* hopRide(c, () => c.has('fire-fell'), 16, 'until Fire falls');
  // keep the ferry going round to the near end and hold it there for him
  yield* hopRide(c, () => ferry(c).x <= NEAR + TILE && P(c, 'fire').y + 30 === 10 * TILE, 16, 'back to the near end');
  c.flag('ferry-at-Y-again');
  yield* waitFlag(c, 'fire-aboard-again');
  yield* hopRide(c, () => c.has('fire-parked'), 16, 'to X with Fire');
  yield* airThroughToTurbine(c);
  yield* airFinale(c);
};

// ---- 3 ---------------------------------------------------------------------------------------
const airParksAndFails = function* (c) {
  yield* airOpening(c);
  yield* hopRide(c, () => ferry(c).x >= 15.6 * TILE && ferry(c).x <= 19 * TILE, 16, 'Air to X');
  yield* until(c, () => open(c, 'gate', 5 * TILE), 0, 300, 'the gate to open');
  yield* jumpTo(c, 29, true);
  if (c.tx > 26) throw new Error('Air got through: the mistake did not happen');
  c.flag('air-shut-out');
  // on the far dock: wait for Fire to stop the ferry beside her, then step back aboard
  yield* until(c, () => c.has('ferry-held-at-dock'), 0, 3000, 'the ferry at the far dock');
  yield* jumpTo(c, (ferry(c).x + 1.5 * TILE + 16) / TILE - 0.5);
  c.flag('air-aboard-again');
  yield* hopRide(c, () => c.has('fire-parked'), 16, 'to X with Fire');
  yield* airThroughToTurbine(c);
  yield* airFinale(c);
};
const fireHopsThenHolds = function* (c) {
  yield* fireBoards(c);
  yield* hopRide(c, () => c.has('air-shut-out') && ferry(c).x >= FAR - 12, -16, 'Fire hopping to the far end');
  c.flag('ferry-held-at-dock');
  yield* waitFlag(c, 'air-aboard-again');
  yield* fireParks(c);
  yield* waitFlag(c, 'air-on-turbine');
  yield* fireCrosses(c);
};

// ---- 4 ---------------------------------------------------------------------------------------
const fireUnparksTooSoon = function* (c) {
  yield* fireBoards(c);
  yield* fireParks(c);
  // as soon as Air leaves the deck, he hops: the ferry moves on and the gate starts to shut
  yield* until(c, () => P(c, 'air').grounded === 0, 0, 600, 'Air to jump');
  yield* hopRide(c, () => c.has('air-back-on-lip'), -16, 'Fire riding on');
  // park again where Air can glide to him from the lip: early on X
  // (on the deck's far half, so that she lands on the near half without landing on him)
  yield* hopRide(c, () => ferry(c).x >= 16.4 * TILE && ferry(c).x <= 17.3 * TILE, 20, 'back to X');
  c.flag('fire-parked-again');
  yield* waitFlag(c, 'air-on-turbine');
  yield* fireCrosses(c);
};
const airShutOutMidGlide = function* (c) {
  yield* airOpening(c);
  yield* hopRide(c, () => c.has('fire-parked'), 16, 'to X with Fire');
  yield* until(c, () => open(c, 'gate', 5 * TILE), 0, 300, 'the gate to open');
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT | IN_JUMP, 30, 'Air to jump');
  for (let t = 0; t < 30; t++) yield IN_RIGHT | IN_JUMP;
  // the gate is coming down: she gives up and drops into the trench
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'Air to come down');
  if (!inTrench(c.me)) throw new Error('Air was meant to drop into the trench');
  yield* climbOut(c);
  c.flag('air-back-on-lip');
  yield* waitFlag(c, 'fire-parked-again');
  yield* glideOntoFerry(c, -20);
  // Fire stands beside her on the deck: straight up first, then over him and away
  yield* until(c, () => open(c, 'gate', 5 * TILE), 0, 300, 'the gate to open');
  yield 0; // let go of Jump after the glide: a jump needs a fresh press
  for (let t = 0; t < 10; t++) yield IN_JUMP;
  yield* steerDown(c, 29, true);
  yield* go(c, 31, { noHop: true, tol: 4 });
  c.flag('air-on-turbine');
  yield* airFinale(c);
};

// ---- 5 ---------------------------------------------------------------------------------------
const airLeavesTheTurbine = function* (c) {
  yield* airOpening(c);
  yield* hopRide(c, () => c.has('fire-parked'), 16, 'to X with Fire');
  yield* airThroughToTurbine(c);
  yield* go(c, 32, { noHop: true }); // off it too soon
  yield* until(c, () => ferry(c).x >= FAR - TILE && P(c, 'fire').grounded === 1 && c.ent('gate').s.open === 0, 0, 3000, 'Fire waiting at a shut gate');
  yield* go(c, 31, { noHop: true, tol: 4 });
  yield* airFinale(c);
};
const fireWaitsForTheGate = function* (c) {
  yield* fireBoards(c);
  yield* fireParks(c);
  yield* waitFlag(c, 'air-on-turbine');
  yield* hopRide(c, () => ferry(c).x >= FAR - TILE, -16, 'to the far end');
  yield* go(c, (ferry(c).x + 2.5 * TILE) / TILE - 0.5, { noHop: true, tol: 4 });
  yield* until(c, () => open(c, 'gate', 5 * TILE), 0, 3000, 'the gate to open again');
  yield* jumpTo(c, 27.5);
  if (c.tx < 26.6) throw new Error('fire could not get through the far gate');
  c.flag('fire-through');
  yield* jumpTo(c, 28);
  yield* waitFlag(c, 'air-at-shaft');
  yield* climbOnto(c, 'air', -1);
  c.flag('fire-on-head');
  yield* until(c, () => c.has('stack-up'), 0, 600, 'the ride up');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 5 * TILE && c.tx < 31.2, IN_LEFT, 120, 'Fire to step off');
  c.flag('fire-off');
  yield* go(c, 30, { noHop: true });
};

// ---- 6 ---------------------------------------------------------------------------------------
const fireDropsBack = function* (c) {
  yield* fireBoards(c);
  yield* fireParks(c);
  yield* waitFlag(c, 'air-on-turbine');
  yield* fireCrosses(c); // ends at his door in the loft
  yield* go(c, 34, { noHop: true }); // into the shaft: the breeze does not hold him
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 14 * TILE, 0, 300, 'Fire to land on the far bank');
  c.flag('fire-fell-back');
  yield* go(c, 30, { noHop: true });
  yield* waitFlag(c, 'air-at-shaft-again');
  yield* climbOnto(c, 'air', -1);
  c.flag('fire-on-head-again');
  yield* until(c, () => c.has('stack-up-again'), 0, 600, 'the second ride up');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 5 * TILE && c.tx < 31.2, IN_LEFT, 120, 'Fire to step off');
  c.flag('fire-off-again');
  yield* go(c, 30, { noHop: true });
};
const airComesDownForHim = function* (c) {
  yield* airOpening(c);
  yield* hopRide(c, () => c.has('fire-parked'), 16, 'to X with Fire');
  yield* airThroughToTurbine(c);
  yield* airFinale(c); // ends at her door in the loft
  yield* waitFlag(c, 'fire-fell-back');
  yield* go(c, 38, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 14 * TILE, IN_DOWN, 300, 'Air down the drop');
  yield* go(c, 32, { noHop: true });
  c.flag('air-at-shaft-again');
  yield* waitFlag(c, 'fire-on-head-again');
  yield* until(c, () => c.tx >= 34.3, IN_RIGHT, 120, 'Air into the breeze');
  yield* until(c, () => c.bottom <= 5 * TILE - 6, 0, 400, 'the breeze to lift the pair');
  yield* steerDown(c, 31.5, false);
  c.flag('stack-up-again');
  yield* waitFlag(c, 'fire-off-again');
  yield* go(c, 37, { noHop: true });
};

const traps = {
  'Air misses the parked ferry on her first glide': { fire: normalFire, air: airMissesTheFerry },
  'Fire falls off the ferry on the way to X': { fire: fireFallsOff, air: airFetchesFireAgain },
  'Air parks on X herself and the gate shuts in her face': { fire: fireHopsThenHolds, air: airParksAndFails },
  'Fire stops parking while Air is still gliding': { fire: fireUnparksTooSoon, air: airShutOutMidGlide },
  'Air leaves the turbine before Fire is through': { fire: fireWaitsForTheGate, air: airLeavesTheTurbine },
  'Fire drops back down the breeze shaft from the loft': { fire: fireDropsBack, air: airComesDownForHim },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ['fire', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 15000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.players.some((p) => p.dead)) err = 'somebody died';
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}

// The stranding check: Fire past the gate, Air steps off the turbine and runs for the gate.
{
  const d = new Director(level, ['fire', 'air']);
  const airRunsBack = function* (c) {
    yield* airOpening(c);
    yield* hopRide(c, () => c.has('fire-parked'), 16, 'to X with Fire');
    yield* airThroughToTurbine(c);
    yield* waitFlag(c, 'fire-through');
    yield* until(c, () => c.tx <= 25.2, IN_LEFT, 120, 'Air back through the gate');
  };
  const fireThrough = function* (c) {
    yield* fireBoards(c);
    yield* fireParks(c);
    yield* waitFlag(c, 'air-on-turbine');
    yield* hopRide(c, () => ferry(c).x >= FAR - TILE, -16, 'to the far end');
    yield* go(c, (ferry(c).x + 2.5 * TILE) / TILE - 0.5, { noHop: true, tol: 4 });
    yield* jumpTo(c, 27.5);
    c.flag('fire-through');
    for (let t = 0; t < 300; t++) yield 0;
  };
  let err = null;
  try { d.run({ fire: fireThrough, air: airRunsBack }, { maxTicks: 6000 }); } catch (e) { err = e.message; }
  const blocked = err && /Air back through the gate/.test(err);
  if (!blocked) failed++;
  console.log(`${blocked ? '✓' : '✗'} Air cannot run back through the gate once Fire is over: ${err ?? 'she got through'}`);
}
process.exit(failed ? 1 : 0);
