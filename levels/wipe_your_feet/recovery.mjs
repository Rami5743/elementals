// Recovery proofs for Wipe Your Feet: `node levels/wipe_your_feet/recovery.mjs` from the repo root.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody dead.
// Exits non-zero if any case fails.
//
// 1. Fire, wearing the stone, drops back through the bridge. The stone is left lying on the bridge,
//    exactly where it was (the gate comes down on whoever is in its doorway and pins them there), and
//    Fire is back in his lava under it: he simply jumps up and lifts it again.
// 2. Earth steps off his post before Fire is through the lintel. It drops in front of Fire; Earth
//    steps back on and Fire goes through.
// 3. Earth tries to walk over the mat himself once the stone is lifted (the gate shuts in his face and
//    opens again when he steps back onto the landing), and Fire, tired of waiting, walks the stone up
//    to the lintel first. Water carries Earth up after him; Earth jumps over Fire into the alcove; the
//    lintel opens with Fire in front, and the stone, scraped off, rolls down into Water and parks
//    against her on the slope. She hops over it and goes on through; it rolls on home behind her.
// 5. Water carries Earth through the gate and up to the alcove, then goes back to the landing, so
//    when the stone rolls home she is shut out on the west side. Fire walks back from the island
//    through the lava lake and the lava corridor to the pit under the bridge, lifts the stone again,
//    Water comes through, and Fire walks it up to the lintel a second time while Earth keeps his post.
// 4. Water ferries Fire over the ditch before Earth has loaded the bridge. Fire drops into the shaft
//    and waits on the shut hatch; it opens under him the moment the stone is on the mat.
import fs from 'node:fs';
import { Director, TILE, IN_LEFT, IN_RIGHT, go, jump, drop, until, wait } from '../../kit.mjs';
import {
  scripts as N, hopSill, fireToBridge, fireLifts, firePosts, fireIslandTail, waterFerries, waterUpTheSlope,
  waterIslandTail, earthBoards, earthLoadsTheBridge, earthToAlcove, earthPoundsDown, earthIslandTail, downToIsland,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const T = TILE;
const isOpen = (c, id, px) => c.ent(id).s.open >= px;
const lifted = (c) => c.ent('stone').s.y < 11.5 * T;
const stoneHome = (c) => c.ent('stone').s.x <= 13.6 * T && c.ent('stone').s.y >= 12 * T;
const landed = (c, row) => c.me.grounded === 1 && c.bottom === row * T;
const mistake = (ok, what) => { if (!ok) throw new Error(`the mistake went wrong: ${what}`); };

/** Fire as in the solution, without the gem detour, up to the lift. */
function* fireToLift(c) {
  yield* fireToBridge(c);
  yield* go(c, 13, { noHop: true });
  yield* until(c, () => c.has('water_on_mat'), 0, 3000, 'Water waiting on the mat');
  yield* fireLifts(c);
}

const cases = {
  'Fire drops back through the bridge wearing the stone': {
    fire: function* (c) {
      yield* fireToLift(c);
      yield* drop(c);                                                           // the mistake
      yield* until(c, () => landed(c, 15), 0, 120, 'Fire back in the lava');
      yield* until(c, () => stoneHome(c), 0, 60, 'the stone back on the bridge');
      yield* wait(c, 30);
      yield* fireLifts(c);                                                      // and again
      yield* until(c, () => c.has('water_in_tunnel'), 0, 3000, 'Water in the tunnel');
      yield* firePosts(c);
      yield* fireIslandTail(c);
    },
    water: N.water,
    earth: N.earth,
  },

  'Earth steps off his post before Fire is through the lintel': {
    fire: function* (c) {
      yield* fireToLift(c);
      yield* until(c, () => c.has('water_in_tunnel'), 0, 3000, 'Water in the tunnel');
      yield* hopSill(c);
      yield* go(c, 20, { noHop: true });
      c.flag('fire_at_lintel');
      yield* until(c, () => c.has('earth_back'), 0, 3000, 'Earth back on his post');
      yield* firePosts(c);
      yield* fireIslandTail(c);
    },
    water: N.water,
    earth: function* (c) {
      yield* earthBoards(c);
      yield* earthLoadsTheBridge(c);
      yield* earthToAlcove(c);
      yield* earthPoundsDown(c);
      yield* until(c, () => c.has('fire_at_lintel'), 0, 3000, 'Fire at the lintel');
      yield* go(c, 25, { noHop: true });                                        // the mistake
      yield* until(c, () => c.ent('lintel').s.open === 0, 0, 60, 'the lintel shut');
      mistake(c.player('fire').x < 21 * T, 'Fire got through anyway');
      yield* wait(c, 60);
      yield* go(c, 26, { noHop: true });
      c.flag('earth_back');
      yield* until(c, () => c.player('fire').x > 22 * T, 0, 3000, 'Fire past the lintel');
      yield* earthIslandTail(c);
    },
  },
  'Earth tries the mat on foot, and Fire goes up first': {
    fire: function* (c) {
      yield* fireToBridge(c);
      yield* go(c, 13, { noHop: true });
      yield* until(c, () => c.has('both_on_landing'), 0, 3000, 'Water and Earth on the landing');
      yield* fireLifts(c);
      yield* hopSill(c);
      yield* go(c, 20, { noHop: true });                                        // up first, and waits
      c.flag('fire_at_lintel');
      yield* until(c, () => isOpen(c, 'lintel', 32), 0, 3000, 'the lintel open');
      yield* until(c, () => c.tx >= 26.5, IN_RIGHT, 300, 'Fire through the tunnel');
      yield* downToIsland(c);
      yield* go(c, 28.3, { noHop: true, tol: 3 });                              // out of Water's way
      c.flag('ferry_water');
      yield* until(c, () => c.has('water_aboard'), 0, 3000, 'Water aboard');
      yield* until(c, () => isOpen(c, 'exitdoor', 120), 0, 3000, 'the exit door');
      yield* go(c, 33.5, { noHop: true, tol: 3 });
      c.flag('ferry_water_over');
      yield* until(c, () => c.has('water_off'), 0, 600, 'Water off');
      yield* go(c, 28, { noHop: true });
      yield* go(c, 27.6, { noHop: true, tol: 3 });
      c.flag('ferry_earth');
      yield* until(c, () => c.has('aboard_fire'), 0, 3000, 'Earth aboard');
      yield* go(c, 33.5, { noHop: true, tol: 3 });
      c.flag('ferry_earth_over');
      yield* until(c, () => c.has('earth_off'), 0, 600, 'Earth off');
      yield* go(c, 34, { noHop: true });
    },
    water: function* (c) {
      yield* go(c, 8);
      c.flag('ladder');
      yield* until(c, () => c.has('aboard'), 0, 3000, 'Earth aboard');
      yield* go(c, 10, { noHop: true });
      c.flag('in_ditch');
      yield* until(c, () => c.has('loaded'), 0, 3000, 'the stone on the bridge');
      yield* go(c, 8, { noHop: true });
      c.flag('ladder_fire');
      yield* until(c, () => c.has('fire_aboard'), 0, 3000, 'Fire aboard');
      yield* go(c, 10, { noHop: true });
      c.flag('fire_in_ditch');
      yield* until(c, () => c.has('fire_down'), 0, 3000, 'Fire down the hatch');
      yield* go(c, 11.2, { noHop: true });
      c.flag('both_on_landing');
      yield* until(c, () => c.has('aboard_again'), 0, 3000, 'Earth aboard again');
      yield* until(c, () => c.has('fire_at_lintel'), 0, 3000, 'Fire at the top');
      yield* go(c, 15, { noHop: true });
      yield* hopSill(c);
      yield* go(c, 19, { noHop: true, tol: 4 });
      c.flag('water_at_top');
      yield* until(c, () => c.player('earth').grounded && c.player('earth').x > 20.9 * T, 0, 300, 'Earth in the alcove');
      yield* until(c, () => c.player('fire').x > 22 * T, 0, 3000, 'Fire through the lintel');
      yield* until(c, () => c.ent('stone').s.x < 20.5 * T && Math.abs(c.ent('stone').s.vx ?? 0) < 0.01 && c.state.tick % 1 === 0, 0, 300, 'the stone come to rest');
      yield* wait(c, 20);
      mistake(c.ent('stone').s.x > 18.5 * T, 'the stone did not stop against Water');
      yield* jump(c, 1, { steerUntil: 20.6 });                                  // over the parked stone
      yield* until(c, () => c.tx >= 20.2, IN_RIGHT, 120, 'Water at the top');
      yield* until(c, () => isOpen(c, 'lintel', 32), 0, 600, 'the lintel');
      yield* go(c, 25, { noHop: true });
      c.flag('water_in_tunnel');
      yield* downToIsland(c);
      yield* until(c, () => c.has('ferry_water') && c.player('fire').grounded, 0, 3000, 'Fire waiting');
      yield* jump(c, 1, { steerUntil: c.player('fire').x / T + 0.4 });
      if (c.bottom !== c.player('fire').y) throw new Error('Water missed Fire\'s head');
      c.flag('water_aboard');
      yield* until(c, () => c.has('ferry_water_over'), 0, 3000, 'over the lava');
      yield* until(c, () => c.tx >= 35.2, IN_RIGHT, 120, 'Water off');
      c.flag('water_off');
      yield* go(c, 36, { noHop: true });
    },
    earth: function* (c) {
      yield* earthBoards(c);
      yield* until(c, () => c.has('in_ditch') && c.player('water').grounded, 0, 3000, 'Water in the ditch');
      yield* until(c, () => c.tx >= 11.2 && c.me.grounded === 1 && c.bottom === 12 * T, IN_RIGHT, 120, 'Earth onto the landing');
      yield* until(c, () => stoneHome(c), IN_RIGHT, 600, 'the stone onto the bridge');
      yield* go(c, 12.3, { noHop: true, tol: 4 });
      c.flag('loaded');
      yield* until(c, () => lifted(c) && c.player('fire').x > 16 * T, 0, 3000, 'Fire gone up with the stone');
      yield* until(c, () => c.tx >= 13.6 && c.me.grounded === 1, IN_RIGHT, 120, 'Earth onto the mat'); // the mistake
      yield* until(c, () => c.ent('gate').s.open === 0, 0, 60, 'the gate shut in his face');
      yield* wait(c, 30);
      mistake(c.ent('gate').s.open === 0, 'the gate opened under Earth');
      yield* jump(c, -1, { steerUntil: 12.4 });                                 // back up the step
      yield* until(c, () => landed(c, 12) && isOpen(c, 'gate', 90), 0, 120, 'the gate open again');
      yield* jump(c, -1, { steerUntil: c.player('water').x / T + 0.4 });
      if (c.bottom !== c.player('water').y) throw new Error('Earth missed Water\'s head');
      c.flag('aboard_again');
      yield* until(c, () => c.has('water_at_top') && c.player('water').grounded, 0, 3000, 'Water near the top');
      yield* jump(c, 1, { steerUntil: 22 });                                    // over Fire into the alcove
      if (!landed(c, 6)) yield* jump(c, 1, { steerUntil: 22 });                // (off the stone on his head)
      yield* until(c, () => landed(c, 6), 0, 90, 'Earth in the alcove');
      yield* earthPoundsDown(c);
      yield* until(c, () => c.has('water_in_tunnel') && c.player('fire').x > 22 * T, 0, 3000, 'both through the lintel');
      yield* earthIslandTail(c);
    },
  },

  'Water ferries Fire before Earth has loaded the bridge': {
    fire: function* (c) {
      yield* until(c, () => c.player('water').x >= 7.6 * T && c.player('water').grounded, 0, 3000, 'Water standing for Fire');
      yield* go(c, 6.7, { tol: 3 });
      yield* jump(c, 1, { steerUntil: c.player('water').x / T + 0.4 });
      if (c.bottom !== c.player('water').y) throw new Error('Fire missed Water\'s head');
      c.flag('fire_aboard');
      yield* until(c, () => c.has('fire_in_ditch') && c.player('water').grounded, 0, 3000, 'Water in the ditch');
      yield* until(c, () => c.tx >= 10.9 && c.me.grounded === 1 && c.bottom === 12 * T, IN_RIGHT, 120, 'Fire onto the landing');
      yield* go(c, 11, { noHop: true, tol: 3 });
      yield* drop(c);
      yield* until(c, () => c.me.grounded === 1 && c.bottom === 14 * T, 0, 120, 'Fire on the shut hatch');
      mistake(c.ent('hatch').s.open === 0, 'the hatch was open');
      c.flag('fire_waiting');
      yield* until(c, () => landed(c, 15), 0, 3000, 'Fire in the lava');
      c.flag('fire_down');
      yield* go(c, 13, { noHop: true });
      yield* until(c, () => c.has('water_on_mat'), 0, 3000, 'Water on the mat');
      yield* fireLifts(c);
      yield* until(c, () => c.has('water_in_tunnel'), 0, 3000, 'Water in the tunnel');
      yield* firePosts(c);
      yield* fireIslandTail(c);
    },
    water: function* (c) {
      yield* go(c, 8);                                                          // for Fire first
      yield* until(c, () => c.has('fire_aboard'), 0, 3000, 'Fire aboard');
      yield* go(c, 10, { noHop: true });
      c.flag('fire_in_ditch');
      yield* until(c, () => c.has('fire_waiting'), 0, 3000, 'Fire in the shaft');
      yield* go(c, 8, { noHop: true });
      c.flag('ladder');
      yield* until(c, () => c.has('aboard'), 0, 3000, 'Earth aboard');
      yield* go(c, 10, { noHop: true });
      c.flag('in_ditch');
      yield* until(c, () => c.has('loaded') && c.has('fire_down'), 0, 3000, 'the stone on the bridge');
      yield* go(c, 11.2, { noHop: true });
      yield* until(c, () => c.has('aboard_again'), 0, 3000, 'Earth aboard again');
      yield* go(c, 15, { noHop: true });
      c.flag('water_on_mat');
      yield* waterUpTheSlope(c);
      yield* waterIslandTail(c);
    },
    earth: function* (c) {
      yield* until(c, () => c.has('fire_waiting'), 0, 3000, 'Fire in the shaft');
      yield* earthBoards(c);
      yield* earthLoadsTheBridge(c);
      yield* earthToAlcove(c);
      yield* earthPoundsDown(c);
      yield* until(c, () => c.player('fire').x > 22 * T, 0, 3000, 'Fire past the lintel');
      yield* earthIslandTail(c);
    },
  },
  'Water goes back west and the stone comes home behind her': {
    fire: function* (c) {
      yield* fireToBridge(c);
      yield* go(c, 13, { noHop: true });
      yield* until(c, () => c.has('both_on_landing'), 0, 3000, 'Water and Earth on the landing');
      yield* fireLifts(c);
      yield* hopSill(c);
      yield* go(c, 20, { noHop: true });
      c.flag('fire_at_lintel');
      yield* until(c, () => isOpen(c, 'lintel', 32) && c.has('water_west'), 0, 3000, 'the lintel open');
      yield* until(c, () => c.tx >= 26.5, IN_RIGHT, 300, 'Fire through the tunnel');  // the stone rolls home
      yield* downToIsland(c);
      yield* until(c, () => stoneHome(c) && c.ent('gate').s.open === 0, 0, 300, 'the stone home, the gate shut');
      mistake(c.player('water').x < 13 * T, 'Water was not shut out');
      yield* go(c, 24.5);                                                       // over Earth on his post
      yield* go(c, 13, { noHop: true });                                        // back through the lava
      yield* until(c, () => landed(c, 15), 0, 60, 'under the bridge');
      yield* fireLifts(c);
      yield* until(c, () => c.has('water_in_tunnel'), 0, 3000, 'Water in the tunnel at last');
      yield* firePosts(c);
      c.flag('fire_through_again');
      yield* fireIslandTail(c);
    },
    water: function* (c) {
      yield* go(c, 8);
      c.flag('ladder');
      yield* until(c, () => c.has('aboard'), 0, 3000, 'Earth aboard');
      yield* go(c, 10, { noHop: true });
      c.flag('in_ditch');
      yield* until(c, () => c.has('loaded'), 0, 3000, 'the stone on the bridge');
      yield* go(c, 8, { noHop: true });
      c.flag('ladder_fire');
      yield* until(c, () => c.has('fire_aboard'), 0, 3000, 'Fire aboard');
      yield* go(c, 10, { noHop: true });
      c.flag('fire_in_ditch');
      yield* until(c, () => c.has('fire_down'), 0, 3000, 'Fire down the hatch');
      yield* go(c, 11.2, { noHop: true });
      c.flag('both_on_landing');
      yield* until(c, () => c.has('aboard_again') && c.has('fire_at_lintel'), 0, 3000, 'Earth aboard, Fire up');
      yield* go(c, 15, { noHop: true });
      yield* hopSill(c);
      yield* go(c, 19, { noHop: true, tol: 4 });
      c.flag('set_down');
      yield* until(c, () => c.player('earth').grounded && c.player('earth').x > 20.9 * T, 0, 600, 'Earth in the alcove');
      yield* go(c, 13.6);                                                       // the mistake: back west
      yield* jump(c, -1, { steerUntil: 12.5 });
      yield* until(c, () => landed(c, 12), 0, 120, 'Water on the landing');
      c.flag('water_west');
      yield* until(c, () => c.has('fire_through_again') || (lifted(c) && isOpen(c, 'gate', 90) && c.player('fire').x < 14 * T), 0, 5000, 'Fire lifting it again');
      yield* go(c, 15);
      yield* hopSill(c);
      yield* until(c, () => c.tx >= 20.2, IN_RIGHT, 300, 'Water to the top');
      yield* until(c, () => isOpen(c, 'lintel', 32), 0, 3000, 'the lintel');
      yield* go(c, 25, { noHop: true });
      c.flag('water_in_tunnel');
      yield* waterIslandTail(c);
    },
    earth: function* (c) {
      yield* earthBoards(c);
      yield* earthLoadsTheBridge(c);
      yield* until(c, () => c.has('set_down') && c.player('water').grounded, 0, 3000, 'Water near the top');
      yield* jump(c, 1, { steerUntil: 22 });                                    // over Fire into the alcove
      if (!landed(c, 6)) yield* jump(c, 1, { steerUntil: 22 });                // (off the stone on his head)
      yield* until(c, () => landed(c, 6), 0, 90, 'Earth in the alcove');
      yield* until(c, () => c.has('water_west'), 0, 600, 'Water gone west');
      yield* earthPoundsDown(c);
      yield* until(c, () => c.has('fire_through_again'), 0, 5000, 'Fire through the lintel the second time');
      yield* earthIslandTail(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.players.some((p) => p.dead)) err = 'somebody died';
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `recovered and won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
