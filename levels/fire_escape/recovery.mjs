// Recovery proofs for Fire Escape: `node levels/fire_escape/recovery.mjs` from the repo root.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody dead.
// Exits non-zero if any case fails.
//
// 1. Earth walks onto the trapdoor alone and jumps about on it before Fire has climbed on. It needs
//    heavy feet AND a rider a body higher, so it never opens; Fire climbs on and down they go.
// 2. Earth steps off the key while Fire is in the pit. The gate shuts with the pair behind it (and
//    the gale stays still, because the pit is not empty); he steps back on and they come out.
// 3. Fire tries the gale before fetching Water. It does not blow while anybody is in the pit, so
//    nobody can go home and leave her there; he walks back and fetches her.
// 4. Water tries to carry Fire into her crawl. It is one tile high: he is scraped off her head at
//    its mouth and lands on the hall floor, and she goes down alone.
import fs from 'node:fs';
import { Director, TILE, IN_LEFT, IN_RIGHT, climbOnto, go, jump, until, wait } from '../../kit.mjs';
import {
  solutions, upTheLedges, waterIntoThePit, earthToTheBank, earthOnTheKey, fireToTheBank,
  fireFetchesWater, fireHome,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
const T = TILE;
const grounded = (c) => c.me.grounded === 1;
const P = (c, el) => c.player(el);

/** Fire's own script from the moment he is on the bank, with an optional detour in the hall. */
function* fireRidesDown(c) {
  yield* until(c, () => c.has('earth_waiting'), 0, 2400, 'Earth waiting on the bank');
  yield* climbOnto(c, 'earth');
  yield* until(c, () => grounded(c) && c.bottom === P(c, 'earth').y, 0, 60, 'standing on Earth');
  c.flag('fire_aboard');
  yield* until(c, () => grounded(c) && c.bottom === 18 * T - 30, 0, 300, 'riding Earth down into the hall');
  yield* jump(c, -1, { steerUntil: 31 });
}

const traps = {
  'Earth jumps on the trapdoor alone first': {
    water: N.water,
    fire: N.fire,
    earth: function* (c) {
      yield* upTheLedges(c);
      yield* go(c, 12);
      yield* until(c, () => c.has('frozen'), 0, 1200, 'the lake to freeze');
      yield* go(c, 25, { noHop: true });
      yield* jump(c, 0);
      yield* go(c, 33.5, { noHop: true });                    // the mistake: onto the trapdoor alone
      for (let i = 0; i < 6; i++) { yield* jump(c, i % 2 ? 1 : -1); yield* wait(c, 5); }
      if (c.bottom !== 11 * T) throw new Error('the mistake went wrong: Earth fell through alone');
      yield* go(c, 29, { noHop: true });
      c.flag('earth_waiting');
      yield* until(c, () => c.has('fire_aboard'), 0, 1200, 'Fire on his head');
      yield* go(c, 33.5, { noHop: true });
      yield* earthOnTheKey(c);
    },
  },
  'Earth steps off the key while Fire is in the pit': {
    water: N.water,
    fire: N.fire,
    earth: function* (c) {
      yield* earthToTheBank(c);
      yield* until(c, () => c.has('fire_aboard'), 0, 1200, 'Fire on his head');
      yield* go(c, 33.5, { noHop: true });
      yield* until(c, () => grounded(c) && c.bottom === 18 * T, 0, 200, 'the lower hall floor');
      yield* until(c, () => c.has('fire_in_pit'), 0, 1200, 'Fire in the pit');
      yield* go(c, 36);                                        // the mistake: the gate shuts behind them
      yield* until(c, () => c.ent('gate').s.open === 0, 0, 120, 'the gate to shut');
      if (c.ent('gale').s.on) throw new Error('the gale blew with Water still in the pit');
      yield* wait(c, 90);
      yield* go(c, 33.5);                                      // back onto the key
      yield* earthOnTheKey(c);
    },
  },
  'Fire tries the gale before fetching Water': {
    water: N.water,
    earth: N.earth,
    fire: function* (c) {
      yield* fireToTheBank(c);
      yield* fireRidesDown(c);
      yield* go(c, 37);                                        // the mistake: over Earth, into the shaft
      yield* wait(c, 90);
      if (c.bottom !== 18 * T) throw new Error('the gale lifted Fire with Water still in the pit');
      yield* go(c, 30);                                        // back over Earth
      yield* fireFetchesWater(c);
      yield* fireHome(c);
    },
  },
  'Water tries to carry Fire into her crawl': {
    earth: N.earth,
    fire: function* (c) {
      yield* go(c, 10);
      yield* until(c, () => c.has('water_ready'), 0, 300, 'Water beside him');
      yield* climbOnto(c, 'water', -1);
      yield* until(c, () => grounded(c) && c.bottom === P(c, 'water').y, 0, 60, 'standing on Water');
      c.flag('fire_on_water');
      yield* until(c, () => grounded(c) && c.bottom === 15 * T, 0, 300, 'scraped off onto the hall floor');
      yield* go(c, 4);
      yield* fireToTheBank(c);
      yield* fireRidesDown(c);
      yield* fireFetchesWater(c);
      yield* fireHome(c);
    },
    water: function* (c) {
      yield* go(c, 11);
      c.flag('water_ready');
      yield* until(c, () => c.has('fire_on_water'), 0, 300, 'Fire on her head');
      yield* go(c, 13, { noHop: true });                      // the mistake: into the crawl with him aboard
      yield* N.water(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ['fire', 'water', 'earth']);
  let err = null;
  try { d.run(scripts, { maxTicks: 9000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.players.some((p) => p.dead)) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
