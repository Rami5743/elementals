// Recovery proofs for Snuffer: `node levels/snuffer/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. Nothing in the level can be lost: the stone cannot reach Fire's lava (a bump stops it) and
// cannot pass the sludge notch (the far lip stops it); the window opens only with Earth on the
// bridge, so the douse always drops Earth, and the vault always has its stairwell back up to the
// start side, where Air can always fetch anybody over the open shaft. Exits non-zero on a failure.
//
// 1. Air is standing on the bridge when Water puts it out: she falls into the vault with Earth,
//    climbs the stairwell, and flies the other two over as usual.
// 2. Earth leaves the stone on the bridge's plate (the wrong plan): the window stays shut, so he
//    pushes it on into the sludge notch and takes its place.
// 3. Fire crosses to the far side before the douse: the window stays shut without him, so he walks
//    back over the bridge (still there) into his lava pocket.
// 4. Fire tries to jump the open shaft and falls into the vault: he climbs the stairwell and Air
//    flies him over.
// 5. Air glides over before Fire is on her head: she flies back and fetches him.
import fs from 'node:fs';
import { Director, go, jump, runJump, until, wait, waitFlag, TILE, IN_RIGHT } from '../../kit.mjs';
import { solutions, earthParks, climbStairs, flyOver, hopTo, glideTo } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
const gone = (c, id) => c.ent(id).s.gone === 1;
const stoneX = (c) => c.ent('stone').s.x / TILE;
const waterBelow = (c) => c.player('water').y > 15 * TILE;
const inVault = (c) => c.bottom === 19 * TILE && c.me.grounded === 1;

/** Air's two flights, from wherever she is on the start side. */
function* airFlights(c) {
  yield* go(c, 11);
  yield* hopTo(c, 15);
  yield* go(c, 16);
  c.flag('ferryFire');
  yield* waitFlag(c, 'ferryFireAboard');
  yield* wait(c, 10);
  yield* glideTo(c, 23);
  c.flag('ferryFireLanded');
  yield* wait(c, 30);
  yield* glideTo(c, 16, -1);
  yield* until(c, () => c.player('earth').x > 13 * TILE && c.player('earth').y < 9 * TILE, 0, 4000, 'Earth up the stairwell');
  c.flag('ferryEarth');
  yield* waitFlag(c, 'ferryEarthAboard');
  yield* wait(c, 10);
  yield* glideTo(c, 23);
  c.flag('ferryEarthLanded');
  yield* wait(c, 30);
  yield* go(c, 29);
  yield* jump(c, 0);
  yield* go(c, 37);
}

/** Earth after the fall: out by the stairwell, then flown over after Fire. */
function* earthHome(c, before = () => true) {
  yield* until(c, () => gone(c, 'pillar') && inVault(c), 0, 4000, 'the fall into the vault');
  yield* until(c, () => c.player('water').x > 20 * TILE && before(), 0, 1200, 'the way to the stairwell');
  yield* climbStairs(c);
  yield* go(c, 10);
  yield* until(c, () => c.has('ferryFireLanded'), 0, 4000, 'Fire flown over');
  yield* go(c, 11);
  yield* hopTo(c, 14);
  yield* go(c, 14);
  yield* flyOver(c, 'ferryEarth');
  yield* go(c, 33);
}

/** Fire from his lava plate onwards. */
function* fireFromPlate(c) {
  yield* go(c, 2);
  yield* until(c, () => waterBelow(c), 0, 4000, 'Water through the window');
  yield* go(c, 11);
  yield* hopTo(c, 14);
  yield* go(c, 14);
  yield* jump(c, 0);
  yield* flyOver(c, 'ferryFire');
  yield* go(c, 35);
}

const cases = {
  'Air is standing on the bridge when it goes out': {
    air: function* (c) {
      yield* waitFlag(c, 'earthSet');
      yield* go(c, 11);
      yield* hopTo(c, 15);
      yield* go(c, 20);                                     // the mistake: out on the bridge
      yield* until(c, () => gone(c, 'pillar') && inVault(c), 0, 4000, 'the fall into the vault');
      yield* until(c, () => c.player('water').x > 21 * TILE, 0, 1200, 'Water past');
      yield* climbStairs(c);
      yield* airFlights(c);
    },
    earth: function* (c) {
      yield* earthParks(c);
      yield* earthHome(c, () => c.player('air').y < 9 * TILE);   // Air goes up the stairwell first
    },
    fire: N.fire, water: N.water,
  },

  'Earth leaves the stone on the bridge plate': {
    earth: function* (c) {
      yield* jump(c, 0);
      yield* until(c, () => stoneX(c) >= 18.2, IN_RIGHT, 900, 'the stone onto the bridge plate');
      yield* wait(c, 300);                                  // the window stays shut: the far plate is empty
      if (c.ent('window').s.open > 0) throw new Error('the window opened without the far plate');
      yield* until(c, () => stoneX(c) >= 21.95, IN_RIGHT, 900, 'the stone into the notch');
      yield* go(c, 18);
      c.flag('earthSet');
      yield* earthHome(c);
    },
    fire: function* (c) {
      yield* go(c, 2);                                      // Fire is in his pocket from the start
      yield* fireFromPlate(c);
    },
    water: N.water, air: N.air,
  },

  'Fire crosses to the far side before the douse': {
    fire: function* (c) {
      yield* until(c, () => stoneX(c) >= 21.95, 0, 900, 'the stone in the notch');
      yield* go(c, 11);
      yield* hopTo(c, 14);
      yield* until(c, () => c.player('earth').x < 19 * TILE && c.player('earth').grounded === 1, 0, 600, 'Earth on the bridge');
      yield* go(c, 26);                                     // over Earth to the far side
      yield* wait(c, 200);                                  // nothing happens without him in his lava
      if (gone(c, 'pillar')) throw new Error('the bridge went out without Fire');
      yield* go(c, 13);                                     // back over Earth, the bridge is still there
      yield* hopTo(c, 10);
      yield* fireFromPlate(c);
    },
    earth: N.earth, water: N.water, air: N.air,
  },

  'Fire tries to jump the open shaft': {
    fire: function* (c) {
      yield* waitFlag(c, 'earthSet');
      yield* go(c, 2);
      yield* until(c, () => waterBelow(c), 0, 4000, 'Water through the window');
      yield* go(c, 11);
      yield* hopTo(c, 13);
      yield* runJump(c, 13, 16, 22);                        // falls short, into the vault
      yield* until(c, () => inVault(c), 0, 300, 'Fire in the vault');
      yield* until(c, () => c.player('earth').y < 9 * TILE && c.player('earth').grounded === 1, 0, 2000, 'Earth up first');
      yield* climbStairs(c);
      yield* go(c, 11);
      yield* hopTo(c, 14);
      yield* go(c, 14);
      yield* flyOver(c, 'ferryFire');
      yield* go(c, 35);
    },
    earth: function* (c) {
      yield* earthParks(c);
      yield* until(c, () => gone(c, 'pillar') && inVault(c), 0, 4000, 'the fall into the vault');
      yield* until(c, () => c.player('water').x > 20 * TILE && c.player('fire').bottom !== 0, 0, 1200, 'Water past');
      yield* climbStairs(c);
      yield* go(c, 9);                                      // out of Fire's way, west of the bump
      yield* until(c, () => c.has('ferryFireLanded'), 0, 4000, 'Fire flown over');
      yield* go(c, 11);
      yield* hopTo(c, 14);
      yield* go(c, 14);
      yield* flyOver(c, 'ferryEarth');
      yield* go(c, 33);
    },
    air: function* (c) {
      yield* until(c, () => c.player('fire').y > 15 * TILE, 0, 4000, 'Fire to fall');
      yield* airFlights(c);
    },
    water: N.water,
  },

  'Air glides over before Fire is on her head': {
    air: function* (c) {
      yield* until(c, () => gone(c, 'pillar') && waterBelow(c), 0, 4000, 'the bridge to go out');
      yield* go(c, 11);
      yield* hopTo(c, 15);
      yield* go(c, 16);
      yield* glideTo(c, 23);                                // the mistake: alone
      yield* wait(c, 30);
      yield* glideTo(c, 16, -1);                            // back for him
      yield* airFlights(c);
    },
    fire: N.fire, earth: N.earth, water: N.water,
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  const trace = process.env.TRACE && name.startsWith(process.env.TRACE) ? (t) => {
    if (t % 20) return;
    console.log(t, d.state.players.map((p) => `${p.element[0]} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join(' '));
  } : undefined;
  try { d.run(scripts, { maxTicks: 12000, onTick: trace }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
