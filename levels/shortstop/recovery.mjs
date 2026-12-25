// Recovery proofs for Shortstop: `node levels/shortstop/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in the default mode (no checkpoint, no
// restart), and must still win with nobody dead. Exits non-zero if any case fails.
//
// Why nothing can be lost:
// - There is no liquid and no sludge anywhere, and falls do not kill: nobody can die.
// - The stone can only ever lie on the crest, the slope, the valley floor, Air's head or the plate,
//   and Earth can always get behind it: the lintel's top is a bridge over the low passage, so he
//   can drop onto either side of a stone lying under or beside it. The two places where it could
//   have been wedged against a wall are ramps: a stone pushed up the ramp before Earth's door or
//   the ramp under the lift rolls back down when let go.
// - Air with the stone on her head can always put it down: walking under the lintel knocks it
//   off onto the valley floor.
// - The turbine can be spun again at any time, and the lift comes down again for it.
//
// 1. Earth tips the stone before Air is on the slope: it rolls down into the valley. Earth climbs
//    over the lintel, pushes it back up, and Air spins again once it is ready.
// 2. Air waits for the stone on the flat at the slope's foot: it stops beside her and stays on
//    the floor when she jumps. Earth fetches it back up; Air spins again.
// 3. Air takes the stone before spinning, and the breeze will not lift her with it. She walks
//    under the lintel to knock it off, Earth fetches it back up, and they do it in order.
// 4. Air catches the stone but dawdles, and the lift goes back up without her. Same recovery.
import fs from 'node:fs';
import { Director, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, until, wait } from '../../kit.mjs';
import {
  earthLoads, earthTips, airUp, airSpins, airToTheSlope, airHops, airDelivers, leapTo, rise,
  stone, liftLow, liftHigh, onAir, LEDGE,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const loadedNow = (c) => stone(c).x <= 6.3 * TILE && stone(c).x >= 5 * TILE && c.player('earth').x < stone(c).x && c.player('earth').y + 30 === 11 * TILE;
const turbineStill = (c) => c.ent('turbine').s.on === 0;

/** Earth from the crest down the slope, over the lintel, to the east side of the stone. */
function* earthOverTheLintel(c) {
  yield* go(c, 17.5, { noHop: true, tol: 3 });
  for (let t = 0; t < 120; t++) {
    if (t > 4 && c.me.grounded === 1) break;
    const high = c.bottom < 18 * TILE - 2;
    yield (t < 30 ? IN_JUMP : 0) | (high || t > 40 ? IN_RIGHT : 0);
  }
  if (c.bottom !== 18 * TILE) throw new Error(`Earth did not get onto the lintel (bottom ${c.bottom}, x ${c.tx.toFixed(2)})`);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE && c.cx > 21 * TILE + 4, IN_RIGHT, 200, 'down east of the lintel');
}
/** Earth fetches the stone back up from the valley and stands behind it on the crest. */
function* earthFetchesBack(c) {
  yield* earthOverTheLintel(c);
  yield* earthLoads(c);
}
/** Air knocks the stone off her head: east under the lintel from its west side. */
function* airKnocksItOff(c) {
  if (c.cx > 19 * TILE) {                                    // get back to the west side over the lintel top
    yield* until(c, () => c.me.grounded === 1, 0, 200, 'standing');
    yield* leapTo(c, 17.4, 30, 400);
  }
  yield* until(c, () => c.cx > 21 * TILE, IN_RIGHT, 200, 'east under the lintel');
  if (onAir(c)) throw new Error('the lintel did not knock the stone off');
  c.flag('knocked');
  yield* rise(c, 6 * TILE, 400, 'rising in the breeze');     // and straight up, out of Earth's way
  yield* until(c, () => c.me.grounded === 1 && c.bottom === LEDGE && c.cx > 24 * TILE + 6, IN_RIGHT, 300, 'the far ledge');
}
/** Air, once Earth has the stone back on the crest: up again, spin, and the intended run. */
function* airAgain(c) {
  yield* until(c, () => loadedNow(c), 0, 3000, 'the stone back on the crest');
  if (c.bottom !== LEDGE) yield* airUp(c);
  yield* until(c, () => turbineStill(c), 0, 1500, 'the turbine to run down');
  c.dir.flags.delete('ready');
  yield* airSpins(c);
  yield* airToTheSlope(c);
  yield* airHops(c);
  yield* airDelivers(c);
}
function* earthWaitsAndTips(c) {
  c.dir.flags.delete('ready');
  yield* until(c, () => turbineStill(c), 0, 1500, 'the old clock to run out');
  yield* until(c, () => c.has('ready'), 0, 3000, 'Air on the slope');
  yield* earthTips(c);
  yield* until(c, () => c.ent('home').s.open >= 90, 0, 3000, 'his door');
  yield* go(c, 1, { tol: 4 });
}

/** With the stone on her head: up onto the lintel, then a full jump that comes down into the breeze from above. */
export function* intoTheBreezeFromAbove(c) {
  yield* go(c, 17.6, { noHop: true, tol: 3 });
  yield* leapTo(c, 19.6, 30, 400, 6);
  const mid = 21 * TILE + TILE / 2;
  let lowest = 0, inWind = 0;
  for (let t = 0; t < 200; t++) {
    if (t > 4 && c.me.grounded === 1) break;
    const d = mid - c.cx;
    if (Math.abs(d) < 8 && onAir(c)) { inWind++; if (c.me.vy < -0.5 && inWind > 20) throw new Error('the breeze lifted her with the stone on her head'); }
    yield (t < 30 ? IN_JUMP : 0) | (Math.abs(d) < 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT);
  }
  if (inWind < 10) throw new Error('she never hung in the breeze with the stone: this proves nothing');
}

const cases = {
  'Earth tips the stone before Air is on the slope': {
    earth: function* (c) {
      yield* earthLoads(c);
      yield* until(c, () => c.has('spun'), 0, 2000, 'the turbine');
      yield* earthTips(c);                                    // too soon: Air is still up on the ledge
      yield* until(c, () => stone(c).y + 30 === 20 * TILE && stone(c).x > 17 * TILE, 0, 400, 'the stone in the valley');
      yield* wait(c, 30);
      if (onAir(c)) throw new Error('Air caught it anyway: this case proves nothing');
      yield* earthFetchesBack(c);
      yield* earthWaitsAndTips(c);
    },
    air: function* (c) {
      yield* airUp(c);
      yield* until(c, () => c.has('loaded'), 0, 2000, 'Earth on the crest');
      yield* airSpins(c);
      yield* go(c, 33, { noHop: true });                       // she lingers on the ledge
      yield* until(c, () => stone(c).y + 30 === 20 * TILE, 0, 600, 'the stone in the valley');
      c.dir.flags.delete('loaded');
      yield* airAgain(c);
    },
  },
  'Air waits for the stone at the foot of the slope': {
    earth: function* (c) {
      yield* earthLoads(c);
      yield* until(c, () => c.has('atFoot'), 0, 3000, 'Air at the foot');
      yield* earthTips(c);
      yield* until(c, () => c.has('missed'), 0, 600, 'Air to give up');
      yield* earthFetchesBack(c);
      yield* earthWaitsAndTips(c);
    },
    air: function* (c) {
      yield* airUp(c);
      yield* until(c, () => c.has('loaded'), 0, 2000, 'Earth on the crest');
      yield* airSpins(c);
      yield* go(c, 24.5, { noHop: true });
      yield* leapTo(c, 17.6);
      yield* go(c, 17.6, { noHop: true, tol: 3 });            // on the flat, not the slope
      c.flag('atFoot');
      yield* until(c, () => stone(c).x > 16 * TILE && stone(c).y + 30 >= 19 * TILE, 0, 400, 'the stone at her feet');
      yield* wait(c, 20);
      for (let t = 0; t < 90; t++) { if (t > 4 && c.me.grounded === 1) break; yield t < 20 ? IN_JUMP : 0; }
      if (onAir(c)) throw new Error('the stone came aboard at the foot: this case proves nothing');
      yield* leapTo(c, 19.6, 30, 400);                          // out of Earth's way, onto the lintel
      yield* until(c, () => c.me.grounded === 1, 0, 200, 'standing on the lintel');
      c.flag('missed');
      yield* rise(c, 6 * TILE, 400, 'rising in the breeze');
      yield* until(c, () => c.me.grounded === 1 && c.bottom === LEDGE && c.cx > 24 * TILE + 6, IN_RIGHT, 300, 'the far ledge');
      c.dir.flags.delete('loaded');
      yield* airAgain(c);
    },
  },
  'Air takes the stone first and the breeze will not lift her': {
    earth: function* (c) {
      yield* earthLoads(c);
      yield* until(c, () => c.has('ready'), 0, 3000, 'Air on the slope');
      yield* earthTips(c);
      yield* until(c, () => c.has('knocked'), 0, 3000, 'the stone knocked off');
      yield* earthFetchesBack(c);
      yield* earthWaitsAndTips(c);
    },
    air: function* (c) {
      yield* leapTo(c, 19.6, 30, 400);
      yield* until(c, () => c.has('loaded'), 0, 2000, 'Earth on the crest');
      yield* go(c, 13, { noHop: true, tol: 3 });
      c.flag('ready');
      yield* airHops(c);
      yield* go(c, 17.6, { noHop: true, tol: 3 });
      yield* intoTheBreezeFromAbove(c);
      yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
      yield* airKnocksItOff(c);
      yield* airAgain(c);
    },
  },
  'Air catches the stone but misses the lift': {
    earth: function* (c) {
      yield* earthLoads(c);
      yield* until(c, () => c.has('ready'), 0, 3000, 'Air on the slope');
      yield* earthTips(c);
      yield* until(c, () => c.has('knocked'), 0, 3000, 'the stone knocked off');
      yield* earthFetchesBack(c);
      yield* earthWaitsAndTips(c);
    },
    air: function* (c) {
      yield* airUp(c);
      yield* until(c, () => c.has('loaded'), 0, 2000, 'Earth on the crest');
      yield* airSpins(c);
      yield* airToTheSlope(c);
      yield* airHops(c);
      yield* until(c, () => !liftLow(c) && turbineStill(c), 0, 1200, 'the lift to leave');   // too slow
      yield* airKnocksItOff(c);
      yield* airAgain(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const dir = new Director(level, ['earth', 'air']);
  let err = null;
  const trace = process.env.TRACE && name.includes(process.env.TRACE);
  const onTick = trace ? () => {
    const st = dir.state;
    if (st.tick % (+process.env.EVERY || 30) === 0) console.log(st.tick, st.players.map((p) => `${p.element[0]}(${(p.x / TILE).toFixed(2)},${(p.y / TILE).toFixed(2)}${p.grounded ? 'g' : ''})`).join(' '), `st(${(st.ents[0].x / TILE).toFixed(2)},${(st.ents[0].y / TILE).toFixed(2)}) lift ${(st.ents[1].y / TILE).toFixed(2)} turb ${st.ents[2].on}`);
  } : undefined;
  try { dir.run(scripts, { maxTicks: 20000, onTick }); } catch (e) { err = e.message; }
  if (!err && dir.state.phase !== 'won') err = `not won (phase ${dir.state.phase})`;
  if (!err && dir.state.players.some((p) => p.dead)) err = 'won, but somebody died';
  if (!err && dir.state.deaths) err = `won, but with ${dir.state.deaths} death(s)`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${dir.state.tick} (${(dir.state.tick / 60).toFixed(1)} s), nobody died`}`);
}
process.exit(failed ? 1 : 0);
