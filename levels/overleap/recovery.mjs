// Recovery proofs for Overleap: `node levels/overleap/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and then plays the ordinary
// solution from the starting layout, which must still win with nobody dead. There is no deadly
// tile on any route a mistake can take you: whoever misses the shuttle, is scraped off it, or sinks
// in the breeze falls into the pit or the tunnel under the wall, and the way back is always open:
// the gratings (x 5..6) for everyone, the breeze itself for Air. Exits non-zero if a case fails.
//
// 1. Air waits too long on the wall top: the shuttle is past the chamber, and she and Fire glide
//    down into the pit. Earth and Water let go, the shuttle goes home, Fire climbs the gratings,
//    Air rides the breeze, and they start again.
// 2. Earth tries to cross first. He does not hop at first, so Air sinks with him through the hole
//    under the breeze to the tunnel; hopping from there, they climb to the wall top, but with Earth
//    off his plate only one key is on at home and the shuttle never comes. They drop into the pit
//    and come back the same way.
// 3. Earth steps off his plate while Air and Fire are still riding: the shuttle turns for home and
//    the wall scrapes them off into the pit. They come back and start again.
import fs from 'node:fs';
import { Director, FOREVER, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, holdAt, until, wait, waitFlag } from '../../kit.mjs';
import {
  air, fire, water, earth, mountAir, ride, upAndOver, climbGratings, shuttle, shuttleX, atHome, onFloor,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const T = TILE;

/** Air: from the pit floor, up the breeze to the hall, back to her start spot. */
function* airBackUp(c) {
  yield* go(c, 10, { tol: 4 });
  yield* holdAt(c, 9.6, () => c.me.y < 7 * T, 900, 'up the breeze to the hall');
  yield* until(c, () => c.tx <= 8.3, IN_LEFT, 120, 'into the hall');
  yield* until(c, () => c.me.grounded === 1, 0, 240, 'down in the hall');
  if (!onFloor(c, 10)) throw new Error('air did not come down on the hall floor');
  yield* go(c, 8, { tol: 3 });
}
/** A walker in the pit or tunnel: back up the gratings and to a spot in the hall. */
function* walkerBackUp(c, spot) {
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * T - 1, 0, 600, 'the pit floor');
  yield* climbGratings(c);
  yield* go(c, spot, { tol: 3 });
}
/** Glide down into the chamber and land wherever (the pit), shuttle or no shuttle. */
function* glideDownLate(c) {
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 60, 'off the wall top');
  yield* until(c, () => c.tx >= 14, IN_JUMP | IN_RIGHT, 120, 'clear of the wall');
  yield* until(c, () => c.me.grounded === 1, 0, 900, 'landing');
}
/** A rider who is going down with Air on purpose: sit still until in the pit or tunnel. */
function* sitDown(c) {
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * T - 1, 0, 1500, 'the pit floor');
}
const then = (prefix, rest) => function* (c) { yield* prefix(c); yield* rest(c); };

const cases = {
  'Air leaves the wall top too late and drops into the pit with Fire': {
    air: then(function* (c) {
      c.flag('r1AirReady');
      yield* waitFlag(c, 'r1Fire');
      yield* upAndOver(c, true);
      c.flag('r1Perch');
      yield* until(c, () => shuttleX(c) >= 21, 0, FOREVER, 'the shuttle well past');   // the mistake
      yield* glideDownLate(c);
      if (!onFloor(c, 20)) throw new Error('air was meant to miss');
      c.flag('r1Missed');
      yield* airBackUp(c);
      yield* until(c, () => atHome(c) && c.has('r1FireBack'), 0, FOREVER, 'the shuttle home, Fire back');
    }, air),
    fire: then(function* (c) {
      yield* waitFlag(c, 'r1AirReady');
      yield* mountAir(c);
      c.flag('r1Fire');
      yield* sitDown(c);
      yield* walkerBackUp(c, 6);
      yield* until(c, () => c.player('air').grounded === 1 && c.player('air').y < 10 * T && c.player('air').x > 7.9 * T, 0, FOREVER, 'Air back');
      yield* go(c, 7, { tol: 3 });
      c.flag('r1FireBack');
    }, fire),
    water: then(function* (c) {
      yield* waitFlag(c, 'r1Perch');
      yield* go(c, 1, { tol: 3 });
      yield* waitFlag(c, 'r1Missed');
      yield* go(c, 2, { tol: 3 });
    }, water),
    earth: then(function* (c) {
      yield* waitFlag(c, 'r1Perch');
      yield* go(c, 3, { tol: 3 });
      yield* waitFlag(c, 'r1Missed');
      yield* go(c, 4, { tol: 3 });
    }, earth),
  },

  'Earth tries to go first, sinks in the breeze, and the shuttle never comes': {
    air: then(function* (c) {
      yield* go(c, 7.5, { tol: 3 });
      c.flag('r2AirReady');
      yield* waitFlag(c, 'r2Earth');
      // into the breeze with Earth sitting still: they sink through the hole to the tunnel
      yield* until(c, () => c.tx >= 9.6, IN_RIGHT, 120, 'into the breeze');
      yield* until(c, () => c.me.y > 16 * T, 0, 300, 'sinking to the tunnel');
      c.flag('r2Sunk');
      yield* until(c, () => c.me.y <= 2.0 * T + 2, 0, 1200, 'the top, Earth hopping');
      yield* until(c, () => c.tx >= 11.9, IN_RIGHT, 240, 'over the wall');
      yield* until(c, () => c.me.grounded === 1, 0, 240, 'down on the wall top');
      yield* wait(c, 240);                                       // Water alone is one key: nothing comes
      if (shuttle(c).x > 11 * T + 1) throw new Error('the shuttle should not have moved');
      yield* glideDownLate(c);
      c.flag('r2Down');
      yield* until(c, () => c.player('earth').y + 30 !== c.me.y, 0, 300, 'Earth off her head');
      yield* wait(c, 30);
      yield* airBackUp(c);
      yield* until(c, () => c.has('r2EarthBack'), 0, FOREVER, 'Earth back');
    }, air),
    earth: then(function* (c) {
      yield* waitFlag(c, 'r2AirReady');
      yield* go(c, 6.5, { tol: 3 });
      yield* mountAir(c);
      c.flag('r2Earth');
      yield* ride(c, () => c.has('r2Sunk'));
      const climbing = () => c.player('air').grounded === 0 && c.player('air').y > 2.1 * T;
      yield* ride(c, () => c.has('r2Down'), { hopping: climbing });
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * T - 1, IN_LEFT, 300, 'off her head onto the pit floor');
      yield* walkerBackUp(c, 4);
      c.flag('r2EarthBack');
    }, earth),
    water: then(function* (c) {
      yield* go(c, 1, { tol: 3 });
      yield* waitFlag(c, 'r2EarthBack');
      yield* go(c, 2, { tol: 3 });
    }, water),
    fire: then(function* (c) {
      yield* go(c, 6, { tol: 3 });
      yield* waitFlag(c, 'r2EarthBack');
      yield* until(c, () => c.has('r2Down') && c.player('air').grounded === 1 && c.player('air').y < 10 * T && c.player('air').x > 7.9 * T, 0, FOREVER, 'Air back');
      yield* go(c, 7, { tol: 3 });
    }, fire),
  },

  'Earth lets go while Air and Fire are still riding': {
    air: then(function* (c) {
      c.flag('r3AirReady');
      yield* waitFlag(c, 'r3Fire');
      yield* upAndOver(c, true);
      c.flag('r3Perch');
      // the ordinary drop onto the shuttle
      yield* until(c, () => shuttleX(c) >= 12.5, 0, FOREVER, 'the shuttle at the slit');
      yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 60, 'off the wall top');
      for (let t = 0; t < 600; t++) {
        const d = Math.max(13.6 * T, shuttle(c).x + T / 2) - c.cx;
        yield (Math.abs(d) < 10 && shuttle(c).x >= 12.5 * T ? 0 : IN_JUMP) | (Math.abs(d) < 3 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT);
        if (t > 2 && c.me.grounded === 1) break;
      }
      if (!onFloor(c, 10)) throw new Error('air missed the shuttle');
      c.flag('r3Aboard');
      yield* until(c, () => onFloor(c, 20), 0, FOREVER, 'scraped off into the pit');
      c.flag('r3Scraped');
      yield* airBackUp(c);
      yield* until(c, () => atHome(c) && c.has('r3FireBack'), 0, FOREVER, 'the shuttle home, Fire back');
    }, air),
    fire: then(function* (c) {
      yield* waitFlag(c, 'r3AirReady');
      yield* mountAir(c);
      c.flag('r3Fire');
      yield* ride(c, () => c.has('r3Aboard'));
      yield* sitDown(c);
      yield* walkerBackUp(c, 6);
      yield* until(c, () => c.player('air').grounded === 1 && c.player('air').y < 10 * T && c.player('air').x > 7.9 * T, 0, FOREVER, 'Air back');
      yield* go(c, 7, { tol: 3 });
      c.flag('r3FireBack');
    }, fire),
    water: then(function* (c) {
      yield* waitFlag(c, 'r3Perch');
      yield* go(c, 1, { tol: 3 });
      yield* waitFlag(c, 'r3Scraped');
      yield* go(c, 2, { tol: 3 });
    }, water),
    earth: then(function* (c) {
      yield* waitFlag(c, 'r3Perch');
      yield* go(c, 3, { tol: 3 });
      yield* until(c, () => c.has('r3Aboard') && shuttleX(c) >= 18, 0, FOREVER, 'them aboard');
      yield* go(c, 4, { tol: 3 });                                // the mistake: off the plate too soon
    }, earth),
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  const trace = process.env.TRACE && name.startsWith(process.env.TRACE) ? (t) => {
    if (t % 20) return;
    const L = d.state.ents[d.world.ents.findIndex((x) => x.id === 'shuttle')];
    console.log(t, d.state.players.map((p) => `${p.element[0]} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join(' '), 'shuttle', (L.x / TILE).toFixed(1), (L.y / TILE).toFixed(1));
  } : undefined;
  try { d.run(scripts, { maxTicks: 12000, onTick: trace }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
