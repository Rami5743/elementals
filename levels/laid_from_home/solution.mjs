// Laid From Home: the bridge home only grows under whoever walks out from home, and only Water
// can get home without it, by the flooded crawl under the floor.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';
import { clear } from '../_lib.mjs';

/** Walk toward tile `x`, hopping, so a partner in the way is no obstacle. */
function* bound(c, x, hold = 14, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 10 && c.me.grounded === 1) return;
    if (c.me.grounded === 1) h = hold;
    yield (d > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(1)})`);
}

const FLOOR = 14 * TILE;            // the halls' floor
const CRAWL = 16 * TILE;            // the water surface in the crawl
const stoneX = (c) => c.ent('stone').s.x / TILE;

/** Water: home by the crawl, lays the bridge for Fire, goes back out for the flames, comes home over Fire's bridge. */
const water = function* (c) {
  yield* go(c, 24);                                                        // onto the trapdoor ledge
  yield* until(c, () => c.me.grounded === 1 && c.bottom === CRAWL, IN_DOWN, 120, 'the crawl');
  yield* go(c, 11);                                                        // swim home under the floor
  yield* jump(c, 0);                                                       // up through the home ledge
  if (c.bottom !== FLOOR) throw new Error(`water is not home (bottom ${c.bottom})`);
  yield* go(c, 14);                                                        // out onto the deck: it grows under her
  c.flag('water_holds');
  yield* until(c, () => c.player('fire').x < 13 * TILE, 0, 1200, 'fire across');
  yield* until(c, () => c.ent('cell').s.open >= 90, 0, 1200, 'the cell door');
  yield* go(c, 30);                                                        // back out, through both cell doors
  yield* clear(c, 'flames', IN_RIGHT);
  c.flag('flames_out');
  yield* go(c, 19);                                                        // wait by the east gate, ahead of the stone
  c.flag('water_at_gate');
  yield* until(c, () => c.ent('eg').s.open >= 90, 0, 1500, 'fire on the bridge');
  yield* bound(c, 7);                                                      // home over Fire's bridge, hopping him
  c.flag('water_home');
  yield* until(c, () => c.ent('g').s.open >= 90, 0, 3000, 'the gate');
  yield* bound(c, 2);
};

/** Fire: crosses on Water's bridge, lights the torch, then holds the bridge for the stone. */
const fire = function* (c) {
  yield* waitFlag(c, 'water_holds');
  yield* bound(c, 8);                                                      // over the deck, hopping Water, to the torch
  yield* until(c, () => c.ent('torch').s.on === 1, IN_LEFT, 60, 'the torch');
  yield* go(c, 10);                                                        // off the deck: it would shut the cell
  yield* waitFlag(c, 'stone_out');
  yield* go(c, 14);                                                        // now hold the bridge
  yield* until(c, () => stoneX(c) < 16.2, 0, 4000, 'the stone on the bridge');
  yield* go(c, 9);                                                         // step home ahead of it
  yield* until(c, () => c.ent('g').s.open >= 90, 0, 3000, 'the gate');
  yield* bound(c, 3);
};

/** Earth: pushes the stone home once the flames are out and somebody holds the bridge. */
const earth = function* (c) {
  yield* waitFlag(c, 'flames_out');
  yield* waitFlag(c, 'water_at_gate');
  yield* until(c, () => stoneX(c) <= 21, IN_LEFT, 2000, 'the stone out of the cell');
  c.flag('stone_out');
  yield* waitFlag(c, 'water_home');
  yield* until(c, () => c.ent('stone').s.x <= 12 * TILE + 2, IN_LEFT, 3000, 'the stone onto the scale');
  yield* until(c, () => c.ent('g').s.open >= 90, 0, 600, 'the gate');
  yield* bound(c, 8);                                                      // hop the stone
  yield* go(c, 7);
  yield* jump(c, -1, { steerUntil: 4.5 });                                 // over the sludge under the gate
  yield* go(c, 4);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'water', 'earth'], scripts: { fire, water, earth } }],
  roles: {
    'fire,water,earth': {
      water: 'Swims home under the floor, lays the bridge for Fire, then goes back out to put out the flames.',
      fire: 'Lights the torch at home that opens the cell, then holds the bridge for the stone.',
      earth: 'Pushes the stone home onto the heavy plate that opens the exits.',
    },
  },
};
