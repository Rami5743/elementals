// Astride: each pair of plates lies in a pit under a grating, over two tiles of one element's
// liquid, so only the pit's owner can drop in and stand on both at once (astride the join).
// Written as each player's steps.
import { FOREVER, IN_LEFT, IN_RIGHT, IN_DOWN, IN_JUMP, TILE, companionScript, go, gone, goHome, jump, leap, runJump, until } from '../../kit.mjs';

const openFull = (c, id) => c.ent(id).s.open >= 90;
const lit = (c) => c.ent('torch').s.on === 1;
const frozen = (c) => c.ent('ford').s.on === 1;
// standing on a pit's liquid: upstairs pits (feet at row 8), grated pits below (row 19), the wing's water pit (row 18)
const inPit = (c) => c.me.grounded === 1 && [8, 18, 19].some((r) => Math.abs(c.bottom - r * TILE) < 3);
const upstairs = (p) => p.y < 12 * TILE;
const pastA = (p) => p.x > 27 * TILE;
const wing = (p) => p.x < 9 * TILE;
const bothWest = (c) => wing(c.player('earth')) && wing(c.player('water'));
const earthOnWeight = (c) => c.ent('h').s.on === 1;

/** Into your own pit (through its grating) astride the join at `seam`. */
function* intoPit(c, seam) {
  if (inPit(c) && Math.abs(c.cx - seam * TILE) <= 6) return;
  if (!inPit(c)) {
    yield* go(c, seam - 0.5, { tol: 3 });
    yield* until(c, () => inPit(c), IN_DOWN, 120, 'dropping into the pit');
  }
  yield* go(c, seam - 0.5, { tol: 3 });
}
/** Up through the grating over your pit. */
function* outOfPit(c) {
  if (!inPit(c)) return;
  yield* jump(c, 0);
  if (inPit(c)) throw new Error(`${c.me.element} could not climb out of the pit`);
}

function straddle(say, seam, release) {
  return {
    say,
    done: (c) => release(c),
    *run(c) {
      yield* intoPit(c, seam);
      yield* until(c, () => release(c), 0, FOREVER, say);
    },
  };
}

function* rideUp(c) {
  if (upstairs(c.me)) return;
  yield* go(c, 37.5);
  yield* until(c, () => c.bottom < 4 * TILE, 0, 600, 'rising');
  yield* until(c, () => upstairs(c.me) && c.me.grounded === 1, IN_LEFT, 300, 'stepping off');
}
function* dropDown(c) {
  yield* outOfPit(c);
  yield* go(c, 35, { tol: 3 });
  yield* until(c, () => !upstairs(c.me), IN_DOWN, 120, 'dropping through the grating');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
}
/** West through Gate A from the east hall (hop the sludge under it). */
function* westThroughA(c, wait) {
  yield* until(c, () => openFull(c, 'gate_a') && wait(c), 0, FOREVER, 'gate A');
  yield* runJump(c, 29.5, 27.4, 24.5);
}
function* eastThroughA(c) {
  yield* until(c, () => openFull(c, 'gate_a'), 0, FOREVER, 'gate A');
  yield* go(c, 25);
  yield* leap(c, 27.5);
}

const gateBOpenForUs = (c) => openFull(c, 'gate_b') && pastA(c.player('fire')) && pastA(c.player('air'));

/** Water, in the wing: through her own pit (one deep) and out of it onto the pad at x=1. */
function* toThePad(c) {
  if (c.tx < 1.6 && c.me.grounded === 1) return;
  if (!inPit(c)) yield* go(c, 2.5, { tol: 4 });
  for (let t = 0; t < 120 && !(c.me.grounded === 1 && c.tx < 1.7 && c.bottom <= 17 * TILE); t++) yield IN_LEFT | (t < 14 ? IN_JUMP : 0);
  if (c.tx > 1.7) throw new Error('water could not climb out onto the pad');
}

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  straddle('Holding both mud plates for Gate A', 15, (c) => wing(c.me) || c.tx > 16.5 || gateBOpenForUs(c)),
  {
    say: 'On the heavy plate: my weight opens the wing gate for Water',
    done: (c) => wing(c.me) || c.player('water').x < 5 * TILE,
    *run(c) {
      yield* outOfPit(c);
      yield* go(c, 23);
      yield* until(c, () => c.player('water').x < 5 * TILE, 0, FOREVER, 'Water inside the wing gate');
    },
  },
  {
    say: 'Back west over the ford Water froze, through Gate B',
    done: (c) => wing(c.me),
    *run(c) {
      yield* go(c, 13.2);
      yield* until(c, () => frozen(c) && openFull(c, 'gate_b'), 0, FOREVER, 'the ford frozen and Gate B open');
      yield* go(c, 8.4);
    },
  },
  {
    say: 'Taking my gem',
    done: (c) => gone(c, 'gem_earth'),
    *run(c) {
      yield* go(c, 8);
      yield* jump(c, 0);
    },
  },
  straddle('Holding both mud plates in the wing: Gate A again', 7, (c) => c.player('fire').inDoor === 1 && c.player('air').inDoor === 1),
  {
    say: 'Out of the pit and home',
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      yield* outOfPit(c);
      yield* goHome(8).run(c);
    },
  },
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  straddle('Holding both water plates for Gate A', 19, (c) => wing(c.me) || c.tx < 16.5 || (earthOnWeight(c) && openFull(c, 'gate_w'))),
  {
    say: 'Through Gate B and the wing gate Earth holds, onto the freeze pad',
    done: (c) => c.tx < 1.6 || c.player('earth').x < 9 * TILE,
    *run(c) {
      yield* outOfPit(c);
      yield* until(c, () => openFull(c, 'gate_w') && openFull(c, 'gate_b'), 0, FOREVER, 'the wing gate');
      yield* toThePad(c);
    },
  },
  {
    say: 'On the freeze pad until Earth is over the ford',
    done: (c) => c.player('earth').x < 9 * TILE,
    *run(c) {
      yield* toThePad(c);
      yield* until(c, () => c.player('earth').x < 9 * TILE, 0, FOREVER, 'Earth over the ford');
    },
  },
  {
    say: 'Taking my gem',
    done: (c) => gone(c, 'gem_water'),
    *run(c) {
      yield* toThePad(c);
      yield* jump(c, 0);
    },
  },
  straddle('Holding both water plates in the wing: Gate A again', 3, (c) => c.player('fire').inDoor === 1 && c.player('air').inDoor === 1),
  {
    say: 'Out of the pit and home',
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      if (inPit(c)) yield* leap(c, 4);
      yield* go(c, 4);
      yield* until(c, () => c.me.inDoor === 1, 0, FOREVER, 'home');
    },
  },
];

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Standing on the rock plate until the torch burns',
    done: (c) => lit(c) || pastA(c.me),
    *run(c) {
      yield* go(c, 21);
      yield* until(c, () => lit(c), 0, FOREVER, 'the torch');
    },
  },
  {
    say: 'Through Gate A',
    done: (c) => pastA(c.me) || bothWest(c),
    *run(c) {
      yield* eastThroughA(c);
    },
  },
  {
    say: 'Up the updraft and over to my gem',
    done: (c) => gone(c, 'gem_air') || bothWest(c),
    *run(c) {
      yield* rideUp(c);
      yield* go(c, 23);
      yield* jump(c, 0);
    },
  },
  {
    say: 'Holding both mist plates for Gate B',
    done: (c) => bothWest(c),
    *run(c) {
      yield* rideUp(c);
      yield* intoPit(c, 28);
      yield* until(c, () => bothWest(c), 0, FOREVER, 'Earth and Water through Gate B');
    },
  },
  {
    say: 'Down the grating and back through Gate A',
    done: (c) => !pastA(c.me),
    *run(c) {
      if (upstairs(c.me)) {
        yield* until(c, () => !upstairs(c.player('fire')), 0, FOREVER, 'Fire down first');
        yield* dropDown(c);
      }
      yield* westThroughA(c, (c) => c.player('fire').x < 24 * TILE);
    },
  },
  goHome(16),
];

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Through Gate A while three hold it',
    done: (c) => pastA(c.me) || bothWest(c),
    *run(c) {
      yield* eastThroughA(c);
    },
  },
  {
    say: 'Up the updraft to light the torch',
    done: (c) => lit(c),
    *run(c) {
      yield* rideUp(c);
      yield* until(c, () => lit(c), IN_LEFT, 600, 'the torch');
    },
  },
  {
    say: 'Taking my gem',
    done: (c) => gone(c, 'gem_fire'),
    *run(c) {
      yield* go(c, 20.4, { tol: 4 });
      yield* jump(c, 0);
    },
  },
  {
    say: 'Holding both lava plates for Gate B',
    done: (c) => bothWest(c),
    *run(c) {
      yield* rideUp(c);
      yield* intoPit(c, 32);
      yield* until(c, () => bothWest(c), 0, FOREVER, 'Earth and Water through Gate B');
    },
  },
  {
    say: 'Down the grating and back through Gate A',
    done: (c) => !pastA(c.me),
    *run(c) {
      if (upstairs(c.me)) yield* dropDown(c);
      yield* westThroughA(c, () => true);
    },
  },
  goHome(13),
];

// ---- Shortcuts that must fail -------------------------------------------------------------------
/** Stand at x for ever; into the pit there first if `pit`. */
const hold = (x, pit = false) => function* (c) {
  yield* go(c, x, { tol: 3 });
  if (pit) yield* until(c, () => inPit(c), IN_DOWN, 120, 'dropping into the pit');
  yield* until(c, () => false, 0, FOREVER, 'nothing');
};

/** Fire stands at the sludge's edge under Gate A so it shuts on his head; Air leaves the rock plate and tries to follow him east (no torch). */
const fireDoorstop = function* (c) {
  yield* until(c, () => openFull(c, 'gate_a'), 0, 600, 'gate A');
  yield* go(c, 24.6, { tol: 2 });
  for (let t = 0; t < 600 && c.cx < 822; t++) yield t % 4 === 0 ? IN_RIGHT : 0; // creep to the sludge's lip
  if (c.me.dead) throw new Error('fire fell in the sludge (the script, not the block)');
  yield* until(c, () => c.ent('gate_a').s.open < 90, 0, 900, 'gate A to come down on his head');
  for (let t = 0; t < 200; t++) yield 0;
  yield* go(c, 32); // try to pass under it
};
const airFollows = function* (c) {
  yield* go(c, 21);
  yield* until(c, () => c.player('fire').x > 24.5 * TILE, 0, 900, 'Fire under the gate');
  for (let t = 0; t < 60; t++) yield 0;
  yield* go(c, 32); // off the rock plate and after him
};

/** Water leaves board A for the far side as soon as the torch burns, while Air stays on the rock plate. */
const waterLeavesEarly = function* (c) {
  yield* go(c, 18.5, { tol: 3 });
  yield* until(c, () => inPit(c), IN_DOWN, 120, 'dropping into the pit');
  yield* until(c, () => lit(c), 0, 3000, 'the torch');
  yield* outOfPit(c);
  yield* go(c, 25);
  yield* leap(c, 27.5);
  yield* go(c, 32);
};

/** The wrong first plan: everybody on one plate each (Earth and Water in the middle of a plate, not astride). */
const fireTriesTheGate = function* (c) {
  for (let t = 0; t < 300; t++) yield 0;
  yield* go(c, 25);
  yield* leap(c, 27.5);
  yield* go(c, 32);
};

/** Water skips the ford job: once in the wing she goes straight to her pit, never to the freeze pad. */
const waterAlone = function* (c) {
  yield* companionScript(water.slice(0, 1))(c);
  yield* outOfPit(c);
  yield* until(c, () => openFull(c, 'gate_w') && openFull(c, 'gate_b'), 0, 3000, 'the wing gate');
  yield* go(c, 2.5, { tol: 4 });
  yield* until(c, () => false, 0, FOREVER, 'nothing');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      companions: { fire, water, earth, air },
      shortcuts: [
        {
          name: 'Fire holds Gate A on his head and Air follows him, so the torch is never needed',
          scripts: { earth: hold(14.5, true), water: hold(18.5, true), fire: fireDoorstop, air: airFollows },
          maxTicks: 3000,
        },
        {
          name: 'Water leaves for the far side once the torch burns (Air stays on the rock plate)',
          scripts: { earth: hold(14.5, true), water: waterLeavesEarly, fire: companionScript(fire), air: hold(21) },
          maxTicks: 4000,
        },
        {
          name: 'One body per plate: Earth and Water stand in the middle of one plate each',
          scripts: { earth: hold(14, true), water: hold(18, true), fire: fireTriesTheGate, air: hold(21) },
          maxTicks: 2000,
        },
        {
          name: 'Water goes west without freezing the ford for Earth',
          scripts: { earth: companionScript(earth), water: waterAlone, fire: companionScript(fire), air: companionScript(air) },
          maxTicks: 6000,
        },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Runs through Gate A while the others hold it, rides the updraft to light the torch (a key that never lets go), holds both lava plates for Gate B, then comes back through Gate A.',
      water: 'Holds both water plates for Gate A, freezes the ford so Earth can cross it, goes through Gate B and the wing gate Earth holds for her, and holds both water plates in the wing that open Gate A again.',
      earth: 'Holds both mud plates for Gate A, crosses the ford Water froze, holds the wing gate open for Water with his weight, and holds both mud plates in the wing that open Gate A again.',
      air: 'Holds the rock plate until the torch takes over its key, holds both mist plates for Gate B, then comes back through Gate A.',
    },
  },
};
