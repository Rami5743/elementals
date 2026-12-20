// Recovery proofs for Cloakroom: `node levels/cloakroom/recovery.mjs` from the repo root.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. Nothing in the level is spent: the wind can be stilled as often as Earth likes, Air can
// always be brought down by a calm and goes up again on the wind, and a crate that ends up anywhere
// in the lower hall can be pushed in under the beam onto Air's rack, the one place it is fetched up
// from. Exits non-zero if any case fails.
//
// 1. Earth steps off the calm plate while Air is still falling: the wind comes back and blows her up
//    to the top again. Earth steps back on; she comes down on the second try.
// 2. Air carries Earth up early, standing on the crate on her head (the gale lifts all three):
//    nobody is left at the foot to make Water's calm. Earth jumps back down the wind, which he can
//    always do, and the level goes on.
// 3. Water wears the crate down the wind instead of leaving it on her rack: her gate stays shut. She
//    walks it under the beam, which scrapes it off in the hall; Earth pushes it back in under the
//    beam onto Air's rack; a calm brings Air down; she takes it up again; Water rides up bareheaded
//    and racks it properly this time.
import fs from 'node:fs';
import { Director, FOREVER, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, climbOnto, go, jump, until, wait } from '../../kit.mjs';
import {
  air, airFetches, airLiftsEarth, airTakesItUp, calm, crate, dropInCalm, earth, earthCalm1,
  earthCalm2AndRide, earthLetsAirUp, fallDown, fire, fireHandsOver, fireHome, keyed, onFloor, rideUp,
  underAndUp, water, waterHome, waterRacks,
} from './solution.mjs';

const T = TILE;
const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));

// ---- 1. Earth steps off the plate too early ------------------------------------------------------
const earthEarly = function* (c) {
  yield* earthCalm1(c);
  // the mistake: off the plate while Air is still on her way down
  yield* until(c, () => c.has('fireDown') && c.player('air').x > 29.8 * T && c.player('air').y > 8.6 * T && c.player('air').y < 10.5 * T && c.player('air').grounded === 0, 0, FOREVER, 'Air falling');
  yield* go(c, 34.6, { tol: 3 });
  yield* until(c, () => c.player('air').y < 9 * T && c.player('air').grounded === 1, 0, 1200, 'Air blown back up');
  c.flag('mistake1');
  // recovery: back onto the plate
  yield* go(c, 33);
  yield* earthLetsAirUp(c);
  yield* earthCalm2AndRide(c);
};

// ---- 2. Air lifts Earth up early on the crate -------------------------------------------------------
const earthRidesEarly = function* (c) {
  yield* earthCalm1(c);
  yield* until(c, () => c.has('airReadyUp'), 0, FOREVER, 'Air in the crate');
  // the mistake: onto the crate on Air's head, and up with her
  yield* climbOnto(c, 'air', 1);
  c.flag('earthOnCrate');
  yield* until(c, () => c.has('airUp'), 0, FOREVER, 'carried up');
  yield* jump(c, -1, { hold: 12, steerUntil: 22 });
  yield* go(c, 21.5);
  c.flag('earthOff');
  c.flag('mistake2');
  // recovery: once the crate is on Water's rack, back down the wind (he falls) to make her calm
  yield* until(c, () => keyed(c), 0, FOREVER, "the crate on Water's rack");
  yield* fallDown(c);
  yield* earthCalm2AndRide(c);
};
const airWithEarth = function* (c) {
  yield* airFetches(c);
  yield* until(c, () => c.has('earthOnCrate') && !calm(c), 0, FOREVER, 'Earth on the crate');
  yield* rideUp(c, 27, 4.3);
  c.flag('airUp');
  yield* until(c, () => c.has('earthOff'), 0, 600, 'Earth off');
  yield* dropAndOut(c);
  yield* airLiftsEarth(c);
};
function* dropAndOut(c) {
  // leave the crate on the trapdoor rack: stand on its middle, drop through, out on the east side
  const { IN_DOWN } = { IN_DOWN: 8 };
  yield* go(c, 25, { tol: 3 });
  yield* until(c, () => c.me.y > 9.5 * T, IN_DOWN, 60, 'down through the rack');
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'in the pocket');
  yield* go(c, 26, { tol: 3 });
  yield* jump(c, 0, { hold: 20 });
  yield* go(c, 27.5);
  c.flag('crateOnHandRack');
}

// ---- 3. Water wears the crate down ---------------------------------------------------------------
const waterWearsItDown = function* (c) {
  yield* go(c, 20);
  yield* until(c, () => c.has('crateOnHandRack'), 0, FOREVER, 'the crate upstairs');
  yield* underAndUp(c, 24, 25);
  yield* go(c, 26, { tol: 3 });
  yield* until(c, () => c.player('fire').y < 9 * T && c.player('fire').x < 26 * T, 0, FOREVER, 'Fire up');
  yield* go(c, 28.6, { tol: 3 });
  yield* jump(c, 1, { hold: 8, steerUntil: 31 });
  yield* until(c, () => onFloor(c, 18), 0, 900, 'down in the crate');
  yield* go(c, 33.6, { tol: 4 });
  if (c.ent('gate').s.open > 0) throw new Error('the gate opened without the key');
  c.flag('mistake3');
  // recovery: walk it under the beam, which scrapes it off in the hall
  yield* go(c, 10);
  yield* until(c, () => c.tx < 7.5, IN_LEFT, 240, 'under the beam');
  if (crate(c).y > c.me.y - 20 && Math.abs(crate(c).x / T + 0.44 - c.tx) < 0.5) throw new Error('the crate is still on her head');
  // back out (the crate is pushed along ahead of her), then hop over it to its east side
  yield* until(c, () => c.tx > 10.5, IN_RIGHT, 240, 'back out into the hall');
  yield* jump(c, 1, { hold: 24, steerUntil: 14 });
  yield* go(c, 16);
  c.flag('waterOutOfTheWay');
  // and up again bareheaded once the wind is back, to rack it properly
  yield* until(c, () => c.has('airReadyUp2'), 0, FOREVER, 'Air with the crate again');
  yield* until(c, () => !calm(c), 0, FOREVER, 'the wind');
  yield* until(c, () => c.player('air').y < 9 * T && c.player('air').grounded === 1, 0, FOREVER, 'Air up first');
  yield* rideUp(c, 28);
  yield* waterRacks(c, 'crateOnHandRack2', 26);
  yield* waterHome(c);
};
const earthPushesItBack = function* (c) {
  yield* earthCalm1(c);
  yield* earthLetsAirUp(c);
  yield* until(c, () => c.has('waterOutOfTheWay'), 0, FOREVER, 'the crate in the hall');
  // push it west, in under the beam, onto Air's rack
  yield* go(c, Math.max(crate(c).x / T + 2, 13));
  yield* until(c, () => crate(c).x / T <= 7.05, IN_LEFT, 600, "the crate onto Air's rack");
  yield* go(c, 12);
  c.flag('crateOnAirsRack');
  // a calm to bring Air down for it
  yield* go(c, 33);
  yield* until(c, () => c.has('airReadyUp2'), 0, FOREVER, 'Air in the crate again');
  yield* go(c, 34.6, { tol: 3 });
  yield* earthCalm2AndRide(c);
};
const airTwice = function* (c) {
  yield* airFetches(c);
  yield* airTakesItUp(c);
  // second time round
  yield* until(c, () => c.has('mistake3') && c.has('crateOnAirsRack') && Math.abs(crate(c).x / T - 7) < 0.3, 0, FOREVER, 'the crate back on her rack');
  yield* go(c, 27.5);
  yield* airFetches(c, 'airReadyUp2');
  yield* airTakesItUp(c, 'crateOnHandRack2');
  yield* airLiftsEarth(c);
};

const fireWaitsForWater = function* (c) {
  yield* fireHandsOver(c);
  // Earth goes back down this shaft for Water's calm: Fire rides up last, after Air has lifted Earth
  yield* until(c, () => c.has('stackLanded') && c.player('earth').x < 25 * T, 0, FOREVER, 'Earth carried up');
  yield* fireHome(c);
};

const cases = {
  'no mistake (the plain solution)': { fire, water, earth, air },
  'Earth steps off the calm plate while Air is still falling': { fire, water, earth: earthEarly, air },
  'Air carries Earth up early on the crate': { fire: fireWaitsForWater, water, earth: earthRidesEarly, air: airWithEarth },
  'Water wears the crate down instead of racking it': { fire, water: waterWearsItDown, earth: earthPushesItBack, air: airTwice },
};
let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  try {
    const tr = process.env.TRACE && name.startsWith(process.env.TRACE);
    const ci = d.world.ents.findIndex((e) => (e.def?.id ?? e.id) === 'crate');
    d.run(scripts, { maxTicks: 18000, onTick: (k) => { if (tr && k % 30 === 0) console.log(k, d.state.players.map((p, i) => ['f', 'w', 'e', 'a'][i] + '(' + (p.x / T).toFixed(1) + ',' + (p.y / T).toFixed(1) + ')').join(' '), 'crate', (d.state.ents[ci].x / T).toFixed(1), (d.state.ents[ci].y / T).toFixed(1), [...d.flags].join(',')); } });
    const dead = d.state.players.some((p) => p.dead);
    if (dead) throw new Error('somebody died');
    console.log(`  ok   ${name} (${(d.state.tick / 60).toFixed(1)} s)`);
  } catch (e) {
    failed++;
    console.log(`  FAIL ${name}: ${e.message}`);
  }
}
process.exit(failed ? 1 : 0);
