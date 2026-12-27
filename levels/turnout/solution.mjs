// Turnout: the intended solution, and the shortcuts that must fail.
// Water's one freeze pad is a set of points: on it, the far pool P1 is ice and the near pool P2
// water; off it, the other way round. The far gate opens from home (Fire's lava seat) or from the
// far side (Earth's heavy plate), so Fire holds it from home while Earth goes over, and Water
// throws the points back to fetch Fire and forward again to send him on.
import { IN_DOWN, TILE, go, until, wait, waitFlag } from '../../kit.mjs';

const tileX = (c, who) => c.player(who).x / TILE;
const tileY = (c, who) => c.player(who).y / TILE;
const landed = (c, who, row) => c.player(who).grounded === 1 && Math.abs(c.player(who).y + 30 - row * TILE) < 2;
const open = (c, id) => { const e = c.ent(id); return e.s.open >= Math.max(e.def.w, e.def.h) - 2; };
const shut = (c, id) => c.ent(id).s.open === 0;
const frozen = (c, id) => c.ent(id).s.on === 1;

/** Walk to x and fall through whatever hole is there, until standing on row `floor`. */
function* dropTo(c, x, floor, what) {
  yield* go(c, x);
  yield* until(c, () => landed(c, c.me.element, floor), 0, 300, what);
}

/** Earth: over the near pool once Water has frozen it, straight through the open box below, over
 * the far pool while Fire holds the gate from home, down through it onto the heavy plate; then the
 * keeper of both trapdoors: off the plate whenever somebody must drop out of the box, on whenever
 * somebody must drop through the gate. */
export const earth = function* (c) {
  yield* until(c, () => open(c, 's2') && frozen(c, 'p2'), 0, 1200, 'S2 and ice on P2');
  yield* dropTo(c, 15, 13, 'the hub, through the open box');
  yield* go(c, 27);                                                        // wait in front of S1
  c.flag('earthAtS1');
  yield* until(c, () => open(c, 's1') && frozen(c, 'p1') && open(c, 'gate'), 0, 3000, 'S1, ice on P1 and the gate');
  yield* dropTo(c, 32, 16, 'the far hall');
  yield* dropTo(c, 35.5, 20, 'the exit room, through the gate');
  yield* go(c, 30);                                                        // the heavy plate
  c.flag('earthHp');
  yield* waitFlag(c, 'fireInBox');
  yield* go(c, 31);                                                        // let go: the box opens under Fire
  yield* waitFlag(c, 'fireOnGate');
  yield* go(c, 30);                                                        // hold: the gate opens under Fire
  yield* until(c, () => tileY(c, 'fire') > 16 && c.has('waterReady'), 0, 3000, 'fire down, water ready');
  yield* go(c, 31);                                                        // let go: the box opens for Water
  yield* waitFlag(c, 'waterOnGate');
  yield* go(c, 30);                                                        // hold: the gate opens under Water
  yield* waitFlag(c, 'waterHome');
  yield* go(c, 31);                                                        // home
};

/** Water: alone through her own crawl into the box, and the signalman from then on. */
export const water = function* (c) {
  yield* go(c, 10);                                                        // onto the grating at home
  yield* until(c, () => c.me.y / TILE > 7, IN_DOWN, 120, 'the grating');   // down into her crawl
  yield* go(c, 13);                                                        // ON: P2 ice, S2 open; P1 thaws
  yield* waitFlag(c, 'earthAtS1');
  yield* waitFlag(c, 'fireSeated');
  yield* go(c, 14);                                                        // OFF: P1 ice, S1 open
  yield* waitFlag(c, 'earthHp');
  yield* go(c, 13);                                                        // ON: P2 ice again for Fire
  yield* waitFlag(c, 'fireAtS1');
  yield* go(c, 14);                                                        // OFF: P1 ice for Fire
  c.flag('waterReady');
  yield* until(c, () => open(c, 'hatch'), 0, 3000, 'Earth to let go of the gate');
  yield* dropTo(c, 15.5, 13, 'the hub, through the box');
  yield* go(c, 27);
  yield* until(c, () => open(c, 's1') && frozen(c, 'p1'), 0, 600, 'S1 and ice on P1');
  yield* dropTo(c, 32, 16, 'the far hall');
  yield* go(c, 35.5);                                                      // onto the shut gate
  c.flag('waterOnGate');
  yield* until(c, () => landed(c, 'water', 20), 0, 600, 'the gate to open under her');
  yield* go(c, 33);
  c.flag('waterHome');
};

/** Fire: home on the lava seat while Earth goes over, then into the box, out of it, and over. */
export const fire = function* (c) {
  yield* until(c, () => tileY(c, 'earth') > 10, 0, 1200, 'earth through the box');
  yield* go(c, 2);                                                         // the seat: the gate opens, the box shuts
  c.flag('fireSeated');
  yield* waitFlag(c, 'earthHp');                                           // Earth has the gate now
  yield* until(c, () => open(c, 's2') && frozen(c, 'p2'), 0, 1200, 'S2 and ice on P2');
  yield* dropTo(c, 15, 9, 'the shut box');
  c.flag('fireInBox');
  yield* until(c, () => landed(c, 'fire', 13), 0, 600, 'the box to open under him');
  yield* go(c, 27);
  c.flag('fireAtS1');
  yield* until(c, () => open(c, 's1') && frozen(c, 'p1'), 0, 3000, 'S1 and ice on P1');
  yield* dropTo(c, 32, 16, 'the far hall');
  yield* go(c, 35.5);                                                      // onto the shut gate
  c.flag('fireOnGate');
  yield* until(c, () => landed(c, 'fire', 20), 0, 600, 'the gate to open under him');
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth': {
      fire: 'Sits on the lava seat at home to open the far gate, and is fetched across last.',
      water: 'The signalman: her pad freezes one pool and thaws the other.',
      earth: 'Goes over first and takes the far gate over on the heavy plate.',
    },
  },
};
