// Recovery proofs for Wind Storeys: `node levels/wind_storeys/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place (default mode, nobody dies, no restart),
// and must still win. Nothing in the level can be used up: the winds come back whenever the calm plate is
// left, so anyone at the foot can always ride up again; Earth can always dive back down to make a calm, and
// a calm brings down everyone hanging in the shaft; the kiln door latches and the torch stays lit; the vault
// clock and the inside button can be pressed again. Exits non-zero if any case fails.
//
// 1. Air stays up after spinning the turbine and Fire rides up under her. The middle wind stops him a storey
//    short of the crawl. Earth makes a calm: both drop to the foot; Fire stays in the column, Air steps
//    aside into the bay; Earth steps off and Fire goes up first, Air under him.
// 2. Earth dives while Fire is still in the niche. The gate shuts on Fire and the clock runs out; the calm
//    drops Air to the foot. Earth steps off, rides up to his post again (the gate opens), Air rides back to
//    the roof, Fire presses the clock again and comes out, and Earth dives again.
// 3. Earth dives too late. The clock has run out when Air and Fire reach the foot. Fire stays in the
//    column, Air steps into the bay, Earth steps off: the whole second round again.
// 4. Fire dawdles in the crawl and comes down after the vault door has shut. Earth keeps the calm; Air,
//    already home, presses the inside button and lets him in.
import fs from 'node:fs';
import { Director, go, until, wait, waitFlag, interact, TILE, IN_LEFT, IN_RIGHT } from '../../kit.mjs';
import {
  SH, calmOn, feet, rideTo, dropDownShaft, diveToCalm, earthUp,
  fireTorch, fireUpFirst, fireOffAir, fireClock, fireDown,
  airTurbine, airDownToBay, airCarry, airHome,
  earthFirstCalm, earthToPost, earthHome,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const T = TILE;
const landed = (c) => c.bottom / T >= 19.9 && c.me.grounded === 1;
const earthOnStorey = (c) => { const p = c.player('earth'); return p.grounded === 1 && feet(c, 'earth') < 15.2 && p.x < 18.5 * T; };

/** Fire, back from the kiln: to the foot hall beside the shaft, once Air is in the bay and the wind blows. */
function* fireToShaft(c, flag = 'air_down') {
  yield* waitFlag(c, flag);
  yield* go(c, 17);
  yield* until(c, () => !calmOn(c), 0, 1200, 'the wind back');
}
/** Fire, fallen to the foot in a calm: stay in the column until Air is in the bay and the wind is back. */
function* fireWaitsInColumn(c, airFlag) {
  yield* until(c, () => landed(c), 0, 600, 'fire to the foot');
  yield* go(c, SH, { tol: 3, noHop: true });
  yield* waitFlag(c, airFlag);
  yield* until(c, () => c.bottom / T <= 8.2, 0, 900, 'fire up first again');
}
/** Air, fallen to the foot in a calm: off Fire's head (if she landed on it) into the bay. */
function* airToBay(c, flag) {
  yield* until(c, () => calmOn(c), 0, 3000, 'a calm');
  yield* until(c, () => c.me.grounded === 1 && c.bottom / T > 17, 0, 600, 'air down');
  yield* go(c, 20, { tol: 3, noHop: true });
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'air in the bay');
  c.flag(flag);
}

const cases = {
  'Air stays up after the turbine; Fire rides up under her and stops a storey short': {
    air: function* (c) {
      yield* airTurbine(c, false);                          // she stays at the roof
      yield* waitFlag(c, 'stuck');
      yield* airToBay(c, 'air_down');
      yield* airCarry(c);
      yield* airHome(c);
    },
    fire: function* (c) {
      yield* fireTorch(c);
      yield* go(c, 17);                                     // (over Earth)
      yield* rideTo(c, 8.2, 'fire up the middle wind');
      yield* wait(c, 120);                                  // the crawl is out of reach
      c.flag('stuck');
      yield* until(c, () => calmOn(c), 0, 1200, 'the calm');
      yield* fireWaitsInColumn(c, 'air_down');
      c.flag('fire_waiting');
      yield* fireOffAir(c);
      yield* fireClock(c);
      yield* fireDown(c);
    },
    earth: function* (c) {
      yield* waitFlag(c, 'stuck');
      yield* go(c, 18, { tol: 4, noHop: true });            // the calm brings both down
      yield* waitFlag(c, 'air_down');
      yield* go(c, 14, { noHop: true });
      yield* earthToPost(c);
      yield* waitFlag(c, 'fire_out');
      yield* diveToCalm(c);
      yield* earthHome(c);
    },
  },

  'Earth dives while Fire is still in the niche': {
    fire: function* (c) {
      yield* fireTorch(c);
      yield* fireToShaft(c);
      yield* fireUpFirst(c, false);
      yield* fireOffAir(c);
      yield* until(c, () => c.ent('niche_gate').s.open >= 30, 0, 2000, 'the niche gate');
      yield* go(c, 26, { noHop: true });
      yield* interact(c);
      c.flag('fire_in');
      yield* until(c, () => c.ent('niche_gate').s.open === 0, 0, 600, 'the gate shut on him');
      yield* waitFlag(c, 'air_top2');
      yield* until(c, () => c.ent('niche_gate').s.open >= 30 && c.ent('clock').s.on === 0, 0, 3000, 'the gate again');
      yield* interact(c);                                   // the clock again
      yield* fireClock(c);                                  // (pressing a running clock only restarts it)
      yield* fireDown(c);
    },
    earth: function* (c) {
      yield* earthFirstCalm(c);
      yield* earthToPost(c);
      yield* waitFlag(c, 'fire_in');
      yield* diveToCalm(c);                                 // too soon: Fire is behind the gate
      yield* waitFlag(c, 'air_down2');
      yield* earthUp(c, 'earth back up to his post');
      yield* go(c, 15, { noHop: true });
      yield* waitFlag(c, 'fire_out');
      yield* diveToCalm(c);
      yield* earthHome(c);
    },
    air: function* (c) {
      yield* airTurbine(c, false);
      yield* airDownToBay(c);
      yield* airCarry(c);
      yield* waitFlag(c, 'fire_in');
      yield* airToBay(c, 'air_down2');
      yield* until(c, () => earthOnStorey(c), 0, 1200, 'Earth off the wind at his storey');
      yield* rideTo(c, 2.0, 'air back up to the roof');
      c.flag('air_top2');
      yield* airHome(c);
    },
  },

  'Earth dives too late and the clock runs out': {
    fire: function* (c) {
      yield* fireTorch(c);
      yield* fireToShaft(c);
      yield* fireUpFirst(c, false);
      yield* fireOffAir(c);
      yield* fireClock(c);
      yield* until(c, () => calmOn(c) && feet(c, 'air') > 5, 0, 1200, 'the calm');
      yield* dropDownShaft(c, 'fire down');
      yield* until(c, () => c.ent('vault_door').s.open === 0, 0, 300, 'the vault door shut');
      yield* fireWaitsInColumn(c, 'air_down2');
      c.flag('fire_waiting2');
      yield* until(c, () => c.bottom / T <= 2.0, 0, 600, 'Air to carry fire up again');
      yield* until(c, () => c.tx >= 20.6, IN_RIGHT, 120, 'fire into the crawl');
      c.flag('fire_up2');
      yield* until(c, () => c.ent('niche_gate').s.open >= 30, 0, 2000, 'the niche gate');
      yield* go(c, 26, { noHop: true });
      yield* interact(c);
      yield* go(c, 20.3, { tol: 4, noHop: true });
      c.flag('fire_out2');
      yield* fireDown(c);
    },
    earth: function* (c) {
      yield* earthFirstCalm(c);
      yield* earthToPost(c);
      yield* waitFlag(c, 'fire_out');
      yield* until(c, () => c.ent('clock').s.on === 0, 0, 900, 'the clock to run out');
      yield* diveToCalm(c);                                 // far too late
      yield* waitFlag(c, 'air_down2');
      yield* go(c, 14, { noHop: true });                    // off the calm: the second round again
      yield* waitFlag(c, 'fire_up2');
      yield* earthUp(c, 'earth up again');
      yield* go(c, 15, { noHop: true });
      yield* waitFlag(c, 'fire_out2');
      yield* diveToCalm(c);
      yield* earthHome(c);
    },
    air: function* (c) {
      yield* airTurbine(c, false);
      yield* airDownToBay(c);
      yield* airCarry(c);
      yield* waitFlag(c, 'fire_out');
      yield* airToBay(c, 'air_down2');
      yield* waitFlag(c, 'fire_waiting2');
      yield* rideTo(c, 2.9, 'air carrying fire up again');
      yield* waitFlag(c, 'fire_out2');
      yield* until(c, () => calmOn(c), 0, 3000, 'the calm');
      yield* until(c, () => landed(c), 0, 300, 'air down');
      yield* go(c, 28, { noHop: true });
    },
  },

  'Fire dawdles and the vault door shuts on him': {
    fire: function* (c) {
      yield* fireTorch(c);
      yield* fireToShaft(c);
      yield* fireUpFirst(c, false);
      yield* fireOffAir(c);
      yield* fireClock(c);
      yield* until(c, () => c.ent('vault_door').s.open === 0 && calmOn(c), 0, 1200, 'the door to shut');
      yield* dropDownShaft(c, 'fire down late');
      yield* go(c, 20, { tol: 3, noHop: true });
      c.flag('fire_late');
      yield* until(c, () => c.ent('vault_door').s.open >= 64, 0, 600, 'Air to open the door');
      yield* go(c, 25, { noHop: true });
    },
    earth: function* (c) {
      yield* earthFirstCalm(c);
      yield* earthToPost(c);
      yield* waitFlag(c, 'fire_out');
      yield* diveToCalm(c);                                 // and he keeps the calm until Fire is in
      yield* earthHome(c);
    },
    air: function* (c) {
      yield* airTurbine(c, false);
      yield* airDownToBay(c);
      yield* airCarry(c);
      yield* airHome(c);
      yield* waitFlag(c, 'fire_late');
      yield* go(c, 31, { noHop: true });
      yield* interact(c);                                   // the inside button
      yield* go(c, 28, { noHop: true });
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'earth', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
