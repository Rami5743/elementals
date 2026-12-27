// Recovery proofs for Hang Fire: `node levels/hang_fire/recovery.mjs` from the repo root.
// Each plays a plausible mistake, then carries on, and must still win. Nothing in the level is
// lost for good: the turbine can be spun again, the breeze always runs, the lava always leads
// Fire home under the bank, and a way out of Air's home leads back to the start of every loop.
// Exits non-zero if any fails.
//
// 1. Air spins the turbine on her first trip (it is right there). The wind in her shaft blows her
//    back up until the clock runs out; then she glides down for Fire, and later spins again.
// 2. Fire jumps into the thermal instead of walking off the bank: he sails over the keys and the
//    hatch stays shut. He drops into his lava, walks home under the bank, climbs back to the bank,
//    and Air spins once more for a walk-off.
// 3. Air glides down the second time before Fire is back at his door. She lands in her home and his
//    door opens for nobody. She jumps out of her home, rides the breeze up and glides again.
// 4. Fire dawdles in the hall and misses his door on the way out. Air rides up and glides again.
// 5. Coming home, Fire walks past his door's pocket into the open hatch and falls into Air's home.
//    He walks out along the bottom tunnel, climbs back beside his door, and Air glides again.
import fs from 'node:fs';
import { Director, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait } from '../../kit.mjs';
import { solutions, rideUp, glideDown, glideUntilDown, climbToBank, spin, on, open } from './solution.mjs';

const T = TILE;
const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const { fire, air } = set.scripts;
const fireX = (c) => c.player('fire').x / T + 0.34;

// ---- shared pieces ---------------------------------------------------------------------------
/** Air at the foot of her shaft (on the hatch, or in her home under it) back to the breeze. */
function* airBackToTheHall(c) {
  if (c.bottom > 17 * T) {                       // in her home: jump out and step into the tunnel
    yield* wait(c, 3);                           // let go of Jump first: jumps are edge-triggered
    yield* until(c, () => c.bottom < 16 * T - 2, 16, 40, 'Air up out of her home');
    yield* until(c, () => c.me.grounded === 1 && c.tx < 10.6, IN_LEFT | 16, 60, 'Air into the tunnel');
  }
  yield* go(c, 3);
}
/** Air from the gallery, waits for Fire beside his door (left side x≈12 or right side x≈14.6), glides. */
function* airGlidesFor(c, ready) {
  yield* until(c, () => ready(c), 0, 4000, 'Fire beside his door');
  yield* glideDown(c, 12.2 > c.tx ? 9.5 : 12.2);
}
/** Fire: from the bank, cross by walking off when the thermal blows, then home along the lava. */
function* fireCrossesAndComesBack(c) {
  yield* until(c, () => on(c, 'thermal'), 0, 4000, 'the thermal');
  yield* until(c, () => c.me.grounded === 1 && c.tx > 35, IN_RIGHT, 600, 'Fire across the pit');
  yield* fireHomeAlongTheLava(c);
}
function* fireHomeAlongTheLava(c) {
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * T - 1, IN_LEFT, 300, 'Fire into the lava');
  yield* go(c, 17);
  yield* jump(c, -1, { hold: 8, steerUntil: 16 });
  yield* jump(c, -1, { hold: 14, steerUntil: 14.6 });
  yield* go(c, 14.6);
}
function* fireIntoHome(c) {
  yield* until(c, () => open(c, 'fdoor') >= 31, 0, 4000, "Fire's door, going home");
  yield* go(c, 13, { noHop: true });
  yield* jump(c, 0, { hold: 14 });
}
const atDoorRight = (c) => fireX(c) > 14.2 && fireX(c) < 15.4 && c.player('fire').grounded;
const atDoorLeft = (c) => fireX(c) > 11.6 && fireX(c) < 12.95;

// ---- 1 ---------------------------------------------------------------------------------------
function* airSpinsFirst(c) {
  yield* rideUp(c);
  yield* spin(c);
  yield* until(c, () => atDoorLeft(c), 0, 2000, 'Fire beside his door');
  yield* glideUntilDown(c);                         // blown up until the clock runs out, then down
  yield* airBackToTheHall(c);
  yield* rideUp(c);
  yield* until(c, () => c.has('fireOnBank'), 0, 4000, 'Fire on the bank');
  yield* spin(c);
  yield* until(c, () => !on(c, 'shaftwind') && open(c, 'hatch') > 30 && c.has('fireBack'), 0, 4000, 'calm, hatch, Fire');
  yield* glideDown(c, 12.2);
}

// ---- 2 ---------------------------------------------------------------------------------------
function* fireJumpsThenWalks(c) {
  yield* go(c, 12);
  yield* until(c, () => open(c, 'fdoor') >= 31, 0, 3000, "Fire's door");
  yield* go(c, 14.6);
  yield* climbToBank(c);
  c.flag('fireOnBank');
  yield* until(c, () => on(c, 'thermal'), 0, 4000, 'the thermal');
  yield* jump(c, 1, { hold: 30, steerUntil: 36 });  // the mistake: a full jump sails over the keys
  yield* until(c, () => c.me.grounded === 1 && c.tx > 35, IN_RIGHT, 600, 'Fire across the pit');
  if (open(c, 'hatch') > 0) throw new Error('the jump opened the hatch');
  yield* fireHomeAlongTheLava(c);
  yield* climbToBank(c);
  yield* until(c, () => !on(c, 'thermal'), 0, 900, 'the thermal to die down');
  c.flag('fireOnBankAgain');
  yield* fireCrossesAndComesBack(c);
  c.flag('fireBack');
  yield* fireIntoHome(c);
}
function* airSpinsTwice(c) {
  yield* rideUp(c);
  yield* until(c, () => atDoorLeft(c), 0, 2000, 'Fire beside his door');
  yield* glideDown(c, 9.5);
  yield* airBackToTheHall(c);
  yield* rideUp(c);
  yield* until(c, () => c.has('fireOnBank'), 0, 4000, 'Fire on the bank');
  yield* spin(c);
  yield* until(c, () => c.has('fireOnBankAgain'), 0, 4000, 'Fire back on the bank');
  yield* go(c, 13);                                  // spin again
  yield* until(c, () => c.tx <= 12.2, IN_LEFT, 120, 'Air off the turbine');
  yield* until(c, () => !on(c, 'shaftwind') && open(c, 'hatch') > 30 && c.has('fireBack'), 0, 4000, 'calm, hatch, Fire');
  yield* glideDown(c, 12.2);
}

// ---- 3 ---------------------------------------------------------------------------------------
function* airGlidesTooEarly(c) {
  yield* rideUp(c);
  yield* until(c, () => atDoorLeft(c), 0, 2000, 'Fire beside his door');
  yield* glideDown(c, 9.5);
  yield* airBackToTheHall(c);
  yield* rideUp(c);
  yield* until(c, () => c.has('fireOnBank'), 0, 4000, 'Fire on the bank');
  yield* spin(c);
  yield* until(c, () => !on(c, 'shaftwind') && open(c, 'hatch') > 30, 0, 4000, 'calm and the hatch');
  if (c.has('fireBack')) throw new Error('Fire was already back: no mistake to make');
  yield* glideDown(c, 12.2);                         // the mistake: Fire is still on his way home
  if (c.bottom < 18 * T) throw new Error('Air did not reach her home');
  yield* airBackToTheHall(c);
  yield* rideUp(c);
  yield* go(c, 9.5);
  yield* jump(c, 1, { hold: 12, steerUntil: 12.4 });
  yield* until(c, () => c.tx <= 12.2, IN_LEFT, 120, 'Air beside the hole');
  yield* until(c, () => atDoorRight(c), 0, 4000, 'Fire beside his door');
  yield* glideDown(c, 12.2);
}

function* fireLingersAcross(c) {
  yield* go(c, 12);
  yield* until(c, () => open(c, 'fdoor') >= 31, 0, 3000, "Fire's door");
  yield* go(c, 14.6);
  yield* climbToBank(c);
  c.flag('fireOnBank');
  yield* until(c, () => on(c, 'thermal'), 0, 4000, 'the thermal');
  yield* until(c, () => c.me.grounded === 1 && c.tx > 35, IN_RIGHT, 600, 'Fire across the pit');
  yield* go(c, 37);
  yield* until(c, () => c.player('air').y > 17 * T, 0, 2000, 'Air to glide home without him');
  yield* fireHomeAlongTheLava(c);
  c.flag('fireBack');
  yield* fireIntoHome(c);
}

// ---- 4 ---------------------------------------------------------------------------------------
function* fireDawdles(c) {
  yield* go(c, 5);
  yield* until(c, () => open(c, 'fdoor') > 0, 0, 3000, 'the door to open');
  yield* until(c, () => open(c, 'fdoor') === 0, 0, 600, 'the door to shut again');
  yield* fire(c);
}
function* airGlidesTwiceAtFirst(c) {
  yield* rideUp(c);
  yield* glideDown(c, 9.5);                          // Fire is not at his door: wasted
  yield* airBackToTheHall(c);
  yield* rideUp(c);
  yield* until(c, () => atDoorLeft(c), 0, 2000, 'Fire beside his door');
  yield* glideDown(c, 9.5);
  yield* airBackToTheHall(c);
  yield* rideUp(c);
  yield* until(c, () => c.has('fireOnBank'), 0, 4000, 'Fire on the bank');
  yield* spin(c);
  yield* until(c, () => !on(c, 'shaftwind') && open(c, 'hatch') > 30 && c.has('fireBack'), 0, 4000, 'calm, hatch, Fire');
  yield* glideDown(c, 12.2);
}

// ---- 5 ---------------------------------------------------------------------------------------
function* fireFallsIntoAirsHome(c) {
  yield* go(c, 12);
  yield* until(c, () => open(c, 'fdoor') >= 31, 0, 3000, "Fire's door");
  yield* go(c, 14.6);
  yield* climbToBank(c);
  c.flag('fireOnBank');
  yield* fireCrossesAndComesBack(c);
  c.flag('fireBack');
  yield* until(c, () => open(c, 'fdoor') >= 31, 0, 4000, "Fire's door, going home");
  yield* until(c, () => c.bottom > 18 * T, IN_LEFT, 120, 'Fire to fall into the hole'); // the mistake
  c.flag('fireFell');
  yield* until(c, () => c.player('air').x / T < 10.8 || c.player('air').y < 14 * T, 0, 600, 'Air off his head');
  for (let i = 0; i < 4 && c.tx < 12.2; i++) {     // jump right, and slide into the tunnel on the way down
    yield* wait(c, 3);
    for (let t = 0; t < 50 && c.tx < 12.2; t++) yield IN_RIGHT | (t < 12 ? 16 : 0);
  }
  yield* until(c, () => c.tx >= 16.5, IN_RIGHT, 300, 'Fire out along the bottom tunnel');
  yield* go(c, 17);
  yield* jump(c, -1, { hold: 8, steerUntil: 16 });
  yield* jump(c, -1, { hold: 14, steerUntil: 14.6 });
  yield* go(c, 14.6);
  yield* fireIntoHome(c);
}
function* airGlidesAgainForFire(c) {
  yield* rideUp(c);
  yield* until(c, () => atDoorLeft(c), 0, 2000, 'Fire beside his door');
  yield* glideDown(c, 9.5);
  yield* airBackToTheHall(c);
  yield* rideUp(c);
  yield* until(c, () => c.has('fireOnBank'), 0, 4000, 'Fire on the bank');
  yield* spin(c);
  yield* until(c, () => !on(c, 'shaftwind') && open(c, 'hatch') > 30 && c.has('fireBack'), 0, 4000, 'calm, hatch, Fire');
  yield* glideDown(c, 12.2);
  if (!c.has('fireFell')) throw new Error('Fire did not fall in: no mistake to recover from');
  yield* airBackToTheHall(c);                       // off his head and out of her home first
  yield* rideUp(c);
  yield* go(c, 9.5);
  yield* jump(c, 1, { hold: 12, steerUntil: 12.4 });
  yield* until(c, () => c.tx <= 12.2, IN_LEFT, 120, 'Air beside the hole');
  yield* until(c, () => atDoorRight(c), 0, 4000, 'Fire beside his door');
  yield* glideDown(c, 12.2);
}

const traps = {
  'Air spins the turbine on her first trip': { fire, air: airSpinsFirst },
  'Fire jumps into the thermal instead of walking off': { fire: fireJumpsThenWalks, air: airSpinsTwice },
  'Air glides home before Fire is back at his door': { fire: fireLingersAcross, air: airGlidesTooEarly },
  'Fire misses his door on the way out': { fire: fireDawdles, air: airGlidesTwiceAtFirst },
  "Fire walks past his door into Air's home": { fire: fireFallsIntoAirsHome, air: airGlidesAgainForFire },
};

const only = process.argv[2];
let failed = 0;
for (let [name, scripts] of Object.entries(traps)) {
  if (only && !name.startsWith(only)) continue;
  const d = new Director(level, ['fire', 'air']);
  let err = null;
  if (process.env.RTRACE) {
    const inner = scripts.air;
    scripts = { ...scripts, air: function* (c) {
      const g = inner(c);
      for (;;) {
        if (c.state.tick % 30 === 0) console.log(`  t${c.state.tick} fd=${open(c, 'fdoor')} hatch=${open(c, 'hatch')} wind=${on(c, 'shaftwind')} ` + ['fire', 'air'].map((e) => { const p = c.player(e); return `${e[0]}(${(p.x / T + 0.34).toFixed(1)},${(p.y / T).toFixed(1)})`; }).join(' '));
        const r = g.next(); if (r.done) return; yield r.value;
      }
    } };
  }
  try { d.run(scripts, { maxTicks: 15000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = `won, but with ${d.state.deaths} death(s)`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s), no deaths`}`);
}
process.exit(failed ? 1 : 0);
