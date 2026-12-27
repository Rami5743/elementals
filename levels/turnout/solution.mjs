// Turnout: the intended solution, and the shortcuts that must fail.
// Water's one freeze pad is a set of points: on it, the far pool P1 is ice and the near pool P2
// water; off it, the other way round. The far gate opens from home (Fire's lava seat) or from the
// far side (Earth's heavy plate), so Fire holds it from home while Earth goes over, and Water
// throws the points back to fetch Fire and forward again to send him on.
import { IN_DOWN, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

export const tileX = (c, who) => c.player(who).x / TILE;
export const tileY = (c, who) => c.player(who).y / TILE;
export const landed = (c, who, row) => c.player(who).grounded === 1 && Math.abs(c.player(who).y + 30 - row * TILE) < 2;
export const open = (c, id) => { const e = c.ent(id); return e.s.open >= Math.max(e.def.w, e.def.h) - 2; };
export const shut = (c, id) => c.ent(id).s.open === 0;
export const frozen = (c, id) => c.ent(id).s.on === 1;

/** Walk to x and fall through whatever hole is there, until standing on row `floor`. */
export function* dropTo(c, x, floor, what) {
  yield* go(c, x);
  yield* until(c, () => landed(c, c.me.element, floor), 0, 300, what);
}

/** Earth: over the near pool (ice from the start) and straight through the open box, over the far
 * pool while Fire holds the gate from home, down through it onto the heavy plate; then the keeper
 * of both trapdoors: off the plate whenever somebody must drop out of the box, on whenever
 * somebody must drop through the gate. */
function* earthFromHub(c) {
  yield* go(c, 27);                                                        // wait in front of S1
  c.flag('earthAtS1');
  yield* until(c, () => open(c, 's1') && frozen(c, 'p1') && open(c, 'gate'), 0, 3000, 'S1, ice on P1 and the gate');
  yield* dropTo(c, 32, 16, 'the far hall');
  yield* dropTo(c, 35.5, 20, 'the exit room, through the gate');
  yield* go(c, 30);                                                        // the heavy plate
  c.flag('earthHp');
}
function* earthFromRelease(c) {
  yield* go(c, 31);                                                        // let go: the hatch opens under Fire
  yield* waitFlag(c, 'fireOnGate');
  yield* go(c, 30);                                                        // hold: the gate opens under Fire
  yield* waitFlag(c, 'waterOnHatch');
  yield* until(c, () => landed(c, 'fire', 20), 0, 600, 'fire down');
  yield* go(c, 31);                                                        // let go: the hatch opens under Water
  yield* waitFlag(c, 'waterOnGate');
  yield* go(c, 30);                                                        // hold: the gate opens under Water
  yield* waitFlag(c, 'waterHome');
  yield* go(c, 31);                                                        // home
}
function* earthToPlate(c) {
  yield* dropTo(c, 15, 9, 'the box');
  yield* dropTo(c, 16.5, 13, 'the hub, through the open hatch');
  yield* go(c, 13);                                                        // his gem, at the dead end of the hub
  yield* earthFromHub(c);
}
export const earth = Object.assign(function* (c) {
  yield* earthToPlate(c);
  yield* waitFlag(c, 'fireInBox');
  yield* earthFromRelease(c);
}, {
  toPlate: earthToPlate,
  fromRelease: earthFromRelease,
  rest: function* (c) { yield* earthFromHub(c); yield* waitFlag(c, 'fireInBox'); yield* earthFromRelease(c); },
});

/** Water: over the near pool behind Earth, into the box, and the signalman from then on. */
function* waterAtPad(c) {
  yield* waitFlag(c, 'earthAtS1');
  yield* waitFlag(c, 'fireSeated');
  yield* go(c, 13);                                                        // ON: P1 ice, S1 open; P2 thaws
  yield* waitFlag(c, 'earthHp');
  yield* go(c, 14);                                                        // OFF: P2 ice again for Fire
  yield* waitFlag(c, 'fireAtS1');
  yield* go(c, 13);                                                        // ON: P1 ice for Fire
  yield* until(c, () => landed(c, 'fire', 20), 0, 3000, 'fire through the gate');
  yield* go(c, 16.5);                                                      // onto the shut hatch
  c.flag('waterOnHatch');
  yield* until(c, () => landed(c, 'water', 13), 0, 3000, 'the hatch to open under her');
  yield* go(c, 25);
  yield* until(c, () => c.me.y / TILE > 13.2, IN_DOWN, 120, 'the grating');
  yield* until(c, () => landed(c, 'water', 16), 0, 120, 'the crawl');
  yield* dropTo(c, 32, 16, 'the far hall');
  yield* go(c, 38);                                                        // her gem, past the gate
  yield* go(c, 35.5);                                                      // onto the shut gate
  c.flag('waterOnGate');
  yield* until(c, () => landed(c, 'water', 20), 0, 600, 'the gate to open under her');
  yield* go(c, 33);
  c.flag('waterHome');
}
export const water = Object.assign(function* (c) {
  yield* until(c, () => tileX(c, 'earth') > 11.5, 0, 600, 'earth into the tunnel');
  yield* dropTo(c, 15, 9, 'the box');
  yield* go(c, 14);                                                        // beside the pad (OFF)
  yield* waterAtPad(c);
}, { rest: waterAtPad });

/** Fire: home on the lava seat while Earth goes over, then into the box, out of it, and over. */
export const fire = function* (c) {
  yield* until(c, () => tileY(c, 'earth') > 10 && landed(c, 'water', 9), 0, 1200, 'earth through the box, water in it');
  yield* go(c, 2);                                                         // the seat: the gate opens, the hatch shuts
  c.flag('fireSeated');
  yield* waitFlag(c, 'earthHp');                                           // Earth has the gate now
  yield* until(c, () => open(c, 's2') && frozen(c, 'p2'), 0, 1200, 'S2 and ice on P2');
  yield* dropTo(c, 15, 9, 'the box');
  yield* go(c, 16.5);                                                      // onto the shut hatch
  c.flag('fireInBox');
  yield* until(c, () => landed(c, 'fire', 13), 0, 600, 'the hatch to open under him');
  yield* go(c, 27);
  c.flag('fireAtS1');
  yield* until(c, () => open(c, 's1') && frozen(c, 'p1'), 0, 3000, 'S1 and ice on P1');
  yield* dropTo(c, 32, 16, 'the far hall');
  yield* go(c, 35.5);                                                      // onto the shut gate
  c.flag('fireOnGate');
  yield* until(c, () => landed(c, 'fire', 20), 0, 600, 'the gate to open under him');
  yield* go(c, 38);
  yield* jump(c, 0);                                                       // his gem, up in the corner
  yield* go(c, 37);
};

// ---- Shortcuts that must fail ----

/** Nobody stays home: Fire follows the others over, and everyone waits at the gate for good. */
const fireComesAlong = function* (c) {
  yield* until(c, () => landed(c, 'water', 9), 0, 1200, 'water into the box');
  yield* dropTo(c, 15, 9, 'the box');
  yield* dropTo(c, 16.5, 13, 'the hub');
  yield* go(c, 26);
  yield* until(c, () => open(c, 's1') && frozen(c, 'p1') && tileY(c, 'earth') > 14, 0, 3000, 'S1, after Earth');
  yield* dropTo(c, 32, 16, 'the far hall');
  yield* go(c, 34);
  yield* until(c, () => landed(c, 'fire', 20), 0, 3000, 'the gate to open by itself');
  yield* go(c, 37);
};
const earthWaitsAtTheGate = function* (c) {
  yield* dropTo(c, 15, 9, 'the box');
  yield* dropTo(c, 16.5, 13, 'the hub');
  yield* go(c, 27);
  c.flag('earthAtS1');
  yield* until(c, () => open(c, 's1') && frozen(c, 'p1'), 0, 3000, 'S1 and ice on P1');
  yield* dropTo(c, 32, 16, 'the far hall');
  yield* go(c, 35.5);
  yield* until(c, () => landed(c, 'earth', 20), 0, 3000, 'the gate to open under him');
  yield* go(c, 31);
};
const waterSignals = function* (c) {
  yield* until(c, () => tileX(c, 'earth') > 11.5, 0, 600, 'earth into the tunnel');
  yield* dropTo(c, 15, 9, 'the box');
  yield* go(c, 14);
  yield* until(c, () => landed(c, 'fire', 13) && landed(c, 'earth', 13), 0, 1200, 'both in the hub');
  yield* go(c, 13);                                                        // ON and stays: P1 ice for everyone
  yield* until(c, () => landed(c, 'earth', 20), 0, 3000, 'earth through the gate');
};

/** Earth never lets go of the plate: the hatch stays shut under Fire, and Water is boxed in. */
const earthNeverLetsGo = function* (c) {
  yield* earth.toPlate(c);
  yield* until(c, () => false, 0, 6000, 'ever letting go');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [
        { name: 'Nobody stays home: Fire comes along and the gate is waited for', scripts: { fire: fireComesAlong, water: waterSignals, earth: earthWaitsAtTheGate } },
        { name: 'Earth keeps the plate down and never lets the hatch open', scripts: { fire, water, earth: earthNeverLetsGo } },
      ],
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
