// Oarlock: Water + Air. The solution as two scripts, synchronised by watching the game (and a
// few flags). `node kit.mjs check oarlock` records the replay from these.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, climbOnto, drop, go, jump, until, wait, waitFlag } from '../../kit.mjs';

// ---- reading the level
export const LAND = 24;   // the wooden ledge at the tunnel's east end
export const BAY = 10;    // Water's bay (the oar's seat) over the lake
export const stoneX = (c) => c.ent('stone').s.x / TILE;
export const stoneLanded = (c) => stoneX(c) >= LAND - 0.05;
export const oarOpen = (c) => c.ent('oar').s.open;
export const hatted = (c) => {
  const s = c.ent('stone').s;
  return Math.abs(s.x + 15 - c.cx) < 14 && s.y + 32 <= c.me.y + 4 && s.y + 32 >= c.me.y - 4;
};

// ---- Water
export function* waterBoardsAir(c) {
  yield* until(c, () => c.has('airAtEdge'), 0, 2000, 'Air at the edge of the mist');
  yield* climbOnto(c, 'air');
  c.flag('aboard');
}
export function* waterDismounts(c) {
  yield* until(c, () => c.has('ferried'), 0, 3000, 'Air across the mist');
  yield* jump(c, 1, { hold: 12, steerUntil: 21.5 });
  c.flag('ashore');
}
export function* waterDropsIn(c) {
  yield* go(c, LAND, { noHop: true });
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 15 * TILE - 1, 0, 200, 'landing on the ledge');
}
export function* waterRows(c) {
  yield* go(c, BAY, { noHop: true });
  yield* jump(c, 0, { hold: 14 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 13 * TILE + 1, 0, 120, 'up into the bay');
  c.flag('rowing');
  yield* until(c, () => stoneLanded(c), 0, 1200, 'the stone to reach the ledge');
}
export function* waterGoesHome(c) {
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 15 * TILE - 1, 0, 600, 'the oar to draw back');
  yield* go(c, 7, { noHop: true });
  yield* jump(c, -1, { hold: 14, steerUntil: 6 });
  yield* until(c, () => c.has('airHome'), 0, 4000, 'Air through her gate');
  yield* jump(c, 0, { hold: 14 });
  yield* go(c, 5);
}
const water = function* (c) {
  yield* waterBoardsAir(c);
  yield* waterDismounts(c);
  yield* waterDropsIn(c);
  yield* waterRows(c);
  yield* waterGoesHome(c);
};

// ---- Air
export function* airFerries(c) {
  yield* go(c, 11);
  c.flag('airAtEdge');
  yield* until(c, () => c.has('aboard'), 0, 2000, 'Water aboard');
  yield* go(c, 20, { noHop: true });
  c.flag('ferried');
  yield* until(c, () => c.has('ashore'), 0, 600, 'Water ashore');
  yield* wait(c, 20);
}
export function* airToTheCellar(c) {
  yield* until(c, () => c.player('water').x < (LAND - 1.5) * TILE && c.player('water').y > 14 * TILE, 0, 600, 'Water into the tunnel');
  yield* go(c, LAND, { noHop: true });
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 15 * TILE - 1, 0, 200, 'landing on the ledge');
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 18 * TILE - 1, 0, 200, 'down into the cellar');
}
export function* airTakesTheStone(c) {
  yield* until(c, () => stoneLanded(c) && c.ent('stone').s.y >= 14 * TILE - 2, 0, 3000, 'the stone on the ledge');
  yield* wait(c, 10);
  yield* jump(c, 0, { hold: 30 });
  yield* until(c, () => hatted(c), 0, 60, 'the stone on her head');
  yield* jump(c, 0, { hold: 30 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'back on the floor');
}
export function* airCarriesItHome(c) {
  yield* go(c, 12.5, { noHop: true });
  yield* jump(c, -1, { hold: 14, steerUntil: 10.5 });
  yield* go(c, 2, { noHop: true });
  yield* until(c, () => c.ent('gate').s.open >= 60, IN_LEFT, 300, 'the gate');
  yield* go(c, 1, { noHop: true });
  c.flag('airHome');
}
const air = function* (c) {
  yield* airFerries(c);
  yield* airToTheCellar(c);
  yield* airTakesTheStone(c);
  yield* airCarriesItHome(c);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['water', 'air'],
      scripts: { water, air },
      shortcuts: [],
    },
  ],
  roles: {
    'water,air': {
      water: 'Rides Air over the mist, drops into the tunnel beyond the stone and rows it out from the bay.',
      air: 'Ferries Water over her mist, takes the rowed stone on her head and carries it back under the lintel onto the scale.',
    },
  },
};
