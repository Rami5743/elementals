import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE } from '../../kit.mjs';
import { go, until } from '../../kit.mjs';

/** Up a ledge: jump and steer onto the step whose top is row `rowTop`, centred on tile x. */
export function* up(c, x, rowTop, hold = 16) {
  const goal = x * TILE;
  yield 0; yield 0;                                  // let go of jump first: it is edge-triggered
  let t = 0;
  for (;;) {
    const d = goal - c.cx;
    const steer = Math.abs(d) < 3 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
    yield (t < hold ? IN_JUMP : 0) | (t > 2 ? steer : 0);
    t++;
    if (t > 6 && c.me.grounded === 1) break;
    if (t > 240) throw new Error(`${c.me.element} never landed going up to ${x}`);
  }
  if (c.bottom !== rowTop * TILE) throw new Error(`${c.me.element} missed the step at ${x} (bottom ${c.bottom})`);
}

/** From the yard floor up the stair to the landing in front of gate B. */
export function* climb(c) {
  yield* up(c, 10.5, 16);
  yield* up(c, 12.5, 14);
  yield* up(c, 14.5, 12);
  yield* up(c, 16.5, 11);
}

/** Through a gate: wait in front of it until it is open, then walk on. */
export function* through(c, gate, gx, back = 1) {
  yield* go(c, gx - back);
  yield* until(c, () => c.ent(gate).s.open >= 40, 0, 2000, `${gate} to open`);
  yield* go(c, gx + 1);
}

export const home = (c) => c.ent('stoneT').s.x <= 1 * TILE + 2 && c.ent('stoneL').s.x <= 4 * TILE;

/** Drop through the lid into the water pocket: the seat opens the brake. */
export function* sit(c) {
  yield* go(c, 8, { tol: 3 });
  yield* until(c, () => c.ent('seat').s.on === 1, IN_DOWN, 60, 'the seat');
}

/** Climb back out of the pocket onto the landing. */
export function* standUp(c) {
  yield* up(c, 8.6, 16);
}

/** Air: up to the turbine, spin it once the stones are home, then the three gates in turn. */
export function* airToTheTurbine(c) {
  yield* go(c, 5.7);
  yield* up(c, 7.6, 16);                             // over the seat block
  yield* go(c, 9.6);
  yield* climb(c);
  yield* go(c, 20);
}
export function* airSpins(c) {
  yield* until(c, () => c.ent('turbine').s.on === 1, IN_JUMP, 40, 'the turbine');   // jump to spin it
  c.flag('spun');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
}
export function* airGates(c, gem = true) {
  yield* through(c, 'gateB', 22);
  yield* through(c, 'gateA', 28);
  yield* through(c, 'gateC', 34);
  if (gem) {
    yield* go(c, 37);
    yield* until(c, () => c.ent('gem_air').s.gone === 1, IN_JUMP, 60, 'the air gem');
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  }
  yield* go(c, 38);
}

/** @type {import('../../kit.mjs').Script} */
export const air = function* (c) {
  yield* airToTheTurbine(c);
  yield* until(c, () => c.has('home'), 0, 900, 'the stones to come home');
  yield* airSpins(c);
  yield* airGates(c);
};

/** Water: the gem, then onto the seat block. */
export function* waterToTheSeat(c) {
  yield* until(c, () => c.player('air').x > 5 * TILE, 0, 120, 'air to move off');
  yield* go(c, 2);
  yield* until(c, () => c.ent('gem_water').s.gone === 1, IN_JUMP, 60, 'the water gem');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  yield* go(c, 5);
  yield* until(c, () => c.player('air').x > 11 * TILE, 0, 600, 'air to clear the block');
  yield* go(c, 5.6);
  yield* up(c, 7.4, 16);                             // onto the seat block
}
/** The stones are pressed against the shut brake from the wrong side: sit until they are home. */
export function* waterLetsThemHome(c) {
  yield* sit(c);
  yield* until(c, () => home(c), 0, 1500, 'the stones to come home');
  yield* standUp(c);
  c.flag('home');
  yield* go(c, 7.4);
}
/** Sit when `cue` says, let the trailing stone under the brake, then sprint for the gates. */
export function* waterReleasesAndRuns(c, cue) {
  yield* until(c, () => c.has('spun'), 0, 1500, 'the turbine');
  yield* until(c, cue, 0, 1500, 'the moment to sit');
  yield* sit(c);
  yield* until(c, () => c.ent('stoneT').s.x > 2 * TILE + 4, 0, 60, 'the trailing stone to slip under the brake');
  yield* standUp(c);
  yield* go(c, 9.6);
  yield* climb(c);
  yield* waterGates(c);
}
/** Water through the three gates, queueing a tile behind Air. */
export function* waterGates(c) {
  yield* through(c, 'gateB', 22, 2);
  yield* through(c, 'gateA', 28, 2);
  yield* through(c, 'gateC', 34, 2);
  yield* go(c, 36);
}
/** The cue: the lead stone reaches plate A, so gate A flickers open for nobody. */
export const leadOnPlateA = (c) => c.ent('gateA').s.open > 0;

/** @type {import('../../kit.mjs').Script} */
export const water = function* (c) {
  yield* waterToTheSeat(c);
  yield* waterLetsThemHome(c);
  yield* waterReleasesAndRuns(c, () => leadOnPlateA(c));
};

// ---- cheats that must not work ------------------------------------------------
// 1. Both stones at once: Water sits the moment the turbine spins. The stones are only three tiles
//    apart, closer than plates A and B, so gate A opens for the trailing stone before gate B has
//    opened at all, and is shut again by the time anybody is through B.
const waterReleasesAtOnce = function* (c) {
  yield* waterToTheSeat(c);
  yield* waterLetsThemHome(c);
  yield* waterReleasesAndRuns(c, () => true);
};
// 2. One stone only: Water stays out of her seat. The lead stone opens A (too early), then B, then
//    C, and nothing opens A again.
const waterKeepsTheBrake = function* (c) {
  yield* waterToTheSeat(c);
  yield* waterLetsThemHome(c);
  yield* until(c, () => c.has('spun'), 0, 1500, 'the turbine');
  yield* standUp(c);
  yield* go(c, 9.6);
  yield* climb(c);
  yield* waterGates(c);
};
// 3. Skip the homecoming: Air spins at once, with the trailing stone still outside the brake. All
//    three ride out together and nothing holds the second one back.
const airSpinsAtOnce = function* (c) {
  yield* airToTheTurbine(c);
  yield* airSpins(c);
  yield* airGates(c, false);
};
const waterRunsAtOnce = function* (c) {
  yield* waterToTheSeat(c);
  yield* until(c, () => c.has('spun'), 0, 1500, 'the turbine');
  yield* go(c, 9.6);
  yield* climb(c);
  yield* waterGates(c);
};
const airNoGem = function* (c) {
  yield* airToTheTurbine(c);
  yield* until(c, () => c.has('home'), 0, 900, 'the stones to come home');
  yield* airSpins(c);
  yield* airGates(c, false);
};
// 4. Too late: Water waits until gate B has opened for the lead stone before she lets the second
//    one go, so that it is certainly behind. Gate A then comes, but the lead stone has left plate C
//    long before the trailing one reaches it, and the turbine has run down by then.
const waterReleasesLate = function* (c) {
  yield* waterToTheSeat(c);
  yield* waterLetsThemHome(c);
  yield* waterReleasesAndRuns(c, () => c.ent('gateB').s.open > 0);
};

// 5. A little too late: Water lets go when the lead stone is past tile 19.6 (about 420 ticks after
//    the turbine starts). She still makes gate B and the trailing stone still opens A for her, but by
//    the time anyone is through A the lead stone has left plate C: gate C is the upper bound.
const waterReleasesJustLate = function* (c) {
  yield* waterToTheSeat(c);
  yield* waterLetsThemHome(c);
  yield* waterReleasesAndRuns(c, () => c.ent('stoneL').s.x >= 19.6 * TILE);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['water', 'air'],
      scripts: { water, air },
      shortcuts: [
        { name: 'Both stones let go at once', scripts: { water: waterReleasesAtOnce, air: airNoGem } },
        { name: 'Only the lead stone goes', scripts: { water: waterKeepsTheBrake, air: airNoGem } },
        { name: 'Air spins before the stones are home', scripts: { water: waterRunsAtOnce, air: airSpinsAtOnce } },
        { name: 'Second stone let go once gate B opens', scripts: { water: waterReleasesLate, air: airNoGem } },
        { name: 'Second stone let go a little too late', scripts: { water: waterReleasesJustLate, air: airNoGem } },
      ],
    },
  ],
  roles: {
    'water,air': {
      air: 'Spins the turbine that drives the belt, then runs for the gates.',
      water: 'Lets the second stone go from her seat in the water, at the right moment, then runs.',
    },
  },
};
