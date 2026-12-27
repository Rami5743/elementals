// Turnout: the intended solution, and the shortcuts that must fail.
// Water's one freeze pad is a set of points: on it, the far pool P1 is ice and the near pool P2
// water; off it, the other way round. The far gate opens from home (Fire's lava seat) or from the
// far side (Earth's heavy plate), so Fire holds it from home while Earth goes over, and Water
// throws the points back to fetch Fire and forward again to send him on.
import { IN_DOWN, TILE, go, until, wait, waitFlag } from '../../kit.mjs';

const at = (c, who, x) => Math.abs(c.player(who).x / TILE + 0.35 - x) < 0.6;
const tileX = (c, who) => c.player(who).x / TILE;
const open = (c, id) => c.ent(id).s.open > 0 && c.ent(id).s.open >= c.ent(id).def.h - 2;
const frozen = (c, id) => c.ent(id).s.on === 1;

/** Earth: over the near pool behind... no, in front of Water, waits at the far pool, goes over it
 * while Fire holds the gate from home, and takes the gate over on the heavy plate. */
export const earth = function* (c) {
  yield* go(c, 16);                                                        // over P2, drop into the hub
  yield* go(c, 27);                                                        // wait in front of S1
  c.flag('earthAtS1');
  yield* until(c, () => open(c, 's1') && frozen(c, 'p1') && open(c, 'gate'), 0, 3000, 'S1, ice on P1 and the gate');
  yield* go(c, 38);                                                        // over P1, drop into E, through the gate, onto the plate
  c.flag('earthHp');
  yield* waitFlag(c, 'waterHome');
  yield* go(c, 37);                                                        // home last: the gate shuts behind nobody
};

/** Water: over the near pool behind Earth, into the alcove, and the signalman from then on. */
export const water = function* (c) {
  yield* until(c, () => tileX(c, 'earth') > 12, 0, 600, 'earth into the tunnel');
  yield* go(c, 16);                                                        // over P2 behind Earth
  yield* go(c, 14);                                                        // into the alcove, beside the pad
  yield* waitFlag(c, 'earthAtS1');
  yield* waitFlag(c, 'fireSeated');
  yield* go(c, 13);                                                        // ON: P1 ice, S1 open; P2 thaws
  yield* waitFlag(c, 'earthHp');
  yield* go(c, 14);                                                        // OFF: P2 ice again, S2 open
  c.flag('pointsBack');
  yield* until(c, () => tileX(c, 'fire') > 18 && c.player('fire').grounded === 1, 0, 3000, 'fire into the hub');
  yield* go(c, 13);                                                        // ON again: P1 ice for Fire
  c.flag('pointsForward');
  yield* until(c, () => tileX(c, 'fire') > 33.5, 0, 3000, 'fire through the gate');
  yield* go(c, 14);
  yield* until(c, () => c.me.y / TILE > 11, IN_DOWN, 120, 'the grating');  // down into her crawl
  yield* go(c, 34);                                                        // along the crawl, through the gate, home
  c.flag('waterHome');
};

/** Fire: home on the lava seat while Earth goes over, then fetched across by the points. */
export const fire = function* (c) {
  yield* go(c, 2);                                                         // the seat: the gate opens
  c.flag('fireSeated');
  yield* waitFlag(c, 'earthHp');                                           // Earth has the gate now
  yield* waitFlag(c, 'pointsBack');
  yield* until(c, () => open(c, 's2') && frozen(c, 'p2'), 0, 600, 'S2 and ice on P2');
  yield* go(c, 16);                                                        // over P2, drop into the hub
  yield* go(c, 27);
  yield* until(c, () => open(c, 's1') && frozen(c, 'p1'), 0, 3000, 'S1 and ice on P1');
  yield* go(c, 35);                                                        // over P1, through the gate, home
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
