// Dead Even: one rope, two cages. Cage Q (2 wide) is the light players' side; cage P (1 wide) carries
// a crate that can never leave it (it sits a few pixels down in a one-tile well at both stops). On a
// rope Earth pulls 2, Water 1, the crate 1, Air 1/2. Equal sides stay where they are.
// The only door to cage Q's foot needs a body on the lowered cage (a plate over its bottom stop)
// and Air at the turbine upstairs, both at once.
//  1. Water and Air ride gale A up and step onto Q: 1.5 against the crate's 1, Q sinks.
//  2. At the foot Air steps off; Water stays, a tie with the crate, so the cage stays down.
//  3. Air rides gale B up (it opens into a loft that drops back into the hall) and turns the
//     turbine: the door opens, Earth walks onto the cage beside Water.
//  4. Water steps off (Earth's 2 holds it down) and rides gale B up.
//  5. Air, then Water on her head, step onto the crate on P: 2.5 against Earth's 2, Earth rides up.
//  6. They stay aboard until Earth has stepped off upstairs (the crate alone would let him sink back),
//     then ride gale A up. Everyone home.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';
import { climbOnto, rideAlong } from '../_lib.mjs';

export const TOP = 6 * TILE; // feet of anyone standing in the top hall
export const FOOT = 19 * TILE; // feet of anyone standing in the bottom rooms
const LOFT = 2 * TILE; // feet of anyone in the loft over cage Q
export const rope = (c) => c.ent('rope').s;
export const qDown = (c) => rope(c).d >= 13 * TILE - 1; // cage Q at its bottom stop (P at the top)
export const qUp = (c) => rope(c).d <= 1; // cage Q at the top (P at the foot)
const earthOnQ = (c) => {
  const e = c.player('earth');
  return e.x >= 16 * TILE - 4 && e.x + 26 <= 18 * TILE + 4 && e.y + 30 === FOOT;
};

/** Ride a gale up its one-wide shaft at `shaft`, then steer off onto the floor at `floor` toward `land`. */
export function* rideGale(c, shaft, land, floor = TOP) {
  const toward = shaft * TILE + TILE / 2 > c.cx ? IN_RIGHT : IN_LEFT;
  yield* until(c, () => Math.abs(c.cx - (shaft * TILE + TILE / 2)) < 4, toward, 300, `into the gale at ${shaft}`);
  yield* until(c, () => c.bottom <= floor - 2, 0, 400, 'the gale to lift me above the floor');
  // steer toward the landing tile and stop pushing once over it (Air floats a long way)
  const goal = land * TILE + TILE / 2;
  for (let t = 0; !(c.me.grounded === 1 && c.bottom === floor); t++) {
    if (t > 400) throw new Error(`${c.me.element} never landed off the gale toward ${land} (at ${c.tx.toFixed(2)})`);
    const d = goal - c.cx;
    yield Math.abs(d) < 4 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
  yield* go(c, land);
}

/** Gale B: up into the loft, back over cage Q and down the hole into the hall at x=14. */
export function* galeBToHall(c) {
  yield* rideGale(c, 19, 15, LOFT);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === TOP, IN_LEFT, 300, 'down the loft hole into the hall');
}

/** Hop a one-tile hole (or the crate in its well) in the direction of travel. */
export function* hopOver(c, dir, land) {
  yield* jump(c, dir, { hold: 12, steerUntil: land });
}

/** From the start room, over cage P's well, up gale A into the hall, landing at `land`. */
export function* upGaleA(c, land) {
  if (c.tx > 8.5) { yield* go(c, 9); yield* hopOver(c, -1, 7); }
  yield* go(c, 4);
  yield* rideGale(c, 3, land);
}

// ---- Air ------------------------------------------------------------------------------------
export function* airToCage(c) {
  yield* upGaleA(c, 5);
  yield* go(c, 7);
  yield* hopOver(c, 1, 9); // the hole over cage P's shaft
  yield* go(c, 17);
  yield* jump(c, 0); // Air's gem, under the ceiling over cage Q
  c.flag('air_on_q');
}
export function* airToTurbine(c) {
  yield* until(c, () => qDown(c), 0, 6000, 'cage Q to reach the foot');
  yield* go(c, 18); // off the cage: Water alone ties the crate, so it stays down
  yield* galeBToHall(c);
  yield* go(c, 11); // the turbine: with Water on the cage below, the door opens
  yield* until(c, () => earthOnQ(c), 0, 6000, 'Earth onto the cage');
}
export function* airBallast(c) {
  yield* go(c, 8); // down onto the crate in cage P's well: 1/2 + 1 is still less than Earth
  c.flag('air_on_p');
  yield* until(c, () => qUp(c) && c.me.grounded === 1 && c.bottom > 15 * TILE, 0, 6000, 'cage P to reach the foot');
  yield* until(c, () => c.player('water').x < 8 * TILE - 4, 0, 6000, 'Water to jump off');
  yield* jump(c, -1, { hold: 8, steerUntil: 7 });
  yield* upGaleA(c, 5);
}

// ---- Water ----------------------------------------------------------------------------------
export function* waterToCage(c) {
  yield* waitFlag(c, 'air_on_q');
  yield* go(c, 9);
  yield* hopOver(c, -1, 7);
  yield* go(c, 6);
  yield* jump(c, 0); // Water's gem, under the start room's ceiling
  yield* upGaleA(c, 6);
  yield* go(c, 7);
  yield* hopOver(c, 1, 9);
  yield* go(c, 16); // 1 + 1/2 against the crate: cage Q sinks
}
export function* waterTie(c) {
  yield* until(c, () => qDown(c), 0, 6000, 'cage Q to reach the foot');
  yield* until(c, () => c.player('air').x > 18 * TILE, 0, 3000, 'Air to step off');
  yield* go(c, 17); // still aboard: Water against the crate is a tie
  yield* until(c, () => earthOnQ(c), 0, 6000, 'Earth onto the cage');
  yield* wait(c, 10);
  yield* go(c, 18); // off: Earth's 2 holds the cage down now
  yield* galeBToHall(c);
}
export function* waterBallast(c) {
  yield* waitFlag(c, 'air_on_p');
  yield* go(c, 9);
  yield* climbOnto(c, 'air'); // crate + Air + Water: 2 1/2 against Earth's 2, cage P sinks
  yield* until(c, () => qUp(c) && c.me.grounded === 1 && c.bottom > 15 * TILE, 0, 6000, 'cage P to reach the foot');
  // stay aboard until Earth is off cage Q upstairs: the crate alone would let him sink straight back
  yield* until(c, () => c.has('earth_off_q'), 0, 6000, 'Earth off the cage upstairs');
  yield* jump(c, -1, { hold: 14, steerUntil: 6 });
  yield* upGaleA(c, 6);
}

// ---- Earth ----------------------------------------------------------------------------------
export function* earthBoard(c) {
  yield* go(c, 13);
  yield* until(c, () => c.ent('door').s.open >= 90, 0, 9000, 'the cage door');
  yield* go(c, 16);
}
export function* earthUp(c) {
  yield* until(c, () => qUp(c), 0, 9000, 'cage Q to carry me up');
  yield* jump(c, 0); // Earth's gem, at the top of the ride
  yield* go(c, 15);
  c.flag('earth_off_q');
  yield* go(c, 13);
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* airToCage(c);
  yield* airToTurbine(c);
  yield* airBallast(c);
};
/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waterToCage(c);
  yield* waterTie(c);
  yield* waterBallast(c);
};
/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* earthBoard(c);
  yield* earthUp(c);
};

// ---- cheats that must not work ----------------------------------------------------------------
// 1. The wrong tie: Air stays aboard at the foot and Water goes up for the key. Air's half cannot
//    hold the crate, so the cage rides back up with Air the moment Water steps off; and the turbine
//    turns only for Air anyway. The cage door never opens and Earth never boards.
const airStaysAboard = function* (c) {
  yield* upGaleA(c, 5);
  yield* go(c, 7);
  yield* hopOver(c, 1, 9);
  yield* go(c, 16); // the left tile this time, so Water can step off to the right
  c.flag('air_on_q');
  yield* until(c, () => qDown(c), 0, 6000, 'cage Q to reach the foot');
  yield* until(c, () => c.bottom <= TOP, 0, 600, 'the cage to carry me back up'); // it does: 1/2 < 1
  yield* wait(c, 1800);
};
const waterGoesForTheKey = function* (c) {
  yield* waitFlag(c, 'air_on_q');
  yield* upGaleA(c, 6);
  yield* go(c, 7);
  yield* hopOver(c, 1, 9);
  yield* go(c, 17);
  yield* until(c, () => qDown(c), 0, 6000, 'cage Q to reach the foot');
  yield* go(c, 18); // off: Air alone is lighter than the crate, the cage rides back up with her
  yield* galeBToHall(c);
  yield* go(c, 11); // the turbine turns only for Air
  yield* wait(c, 1800);
};
// 2. Earth stands on cage P beside the crate and lets the light pair ride cage Q down to lift him:
//    1/2 + 1 against 2 + 1, nothing moves.
const earthOnTheCrate = function* (c) {
  yield* go(c, 8);
  yield* until(c, () => c.bottom > FOOT, 0, 60, 'down onto the crate');
  yield* until(c, () => c.bottom <= TOP, 0, 3000, 'cage P to lift me');
  yield* go(c, 13);
};
const waterRidesDown = function* (c) {
  yield* waterToCage(c);
  yield* until(c, () => qDown(c), 0, 1200, 'cage Q to sink');
  yield* wait(c, 1200);
};
// 3. Earth climbs onto Air in the start room and she walks him into gale A, which lifts her with a
//    rider. The gale's doorway is one tile high: it scrapes him off.
/** Jump straight up beside a standing partner and steer onto their head once above it. */
function* climbFromBeside(c, partner) {
  const p = () => c.player(partner);
  for (let t = 0; t < 240; t++) {
    const top = p().y, d = p().x + 10 - c.cx;
    const above = c.bottom < top - 2;
    yield (t < 30 ? IN_JUMP : 0) | (above && Math.abs(d) > 2 ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0);
    if (t > 4 && c.me.grounded === 1) break;
  }
  if (c.bottom !== p().y) throw new Error(`${c.me.element} did not land on ${partner}`);
}
const airCarriesEarth = function* (c) {
  yield* go(c, 5);
  yield* until(c, () => c.player('earth').grounded === 1 && c.player('earth').y + 30 === c.me.y, 0, 600, 'Earth on my head');
  yield* wait(c, 30);
  yield* go(c, 4);
  yield* rideGale(c, 3, 5);
  yield* wait(c, 600);
};
const earthRidesAir = function* (c) {
  yield* until(c, () => c.player('air').x < 7 * TILE, 0, 600, 'Air at the gale');
  yield* go(c, 9);
  yield* hopOver(c, -1, 7);
  yield* go(c, 7);
  yield* climbFromBeside(c, 'air');
  yield* rideAlong(c, 'air', () => c.bottom <= TOP, 900);
  yield* go(c, 13);
};
const waterWaits = function* (c) { yield* wait(c, 3000); };
// 4. Earth is thrown up cage Q's shaft off Water's head while the cage door is open. Six tiles of
//    boost against thirteen of shaft.
const waterThrows = function* (c) {
  yield* waterToCage(c);
  yield* until(c, () => qDown(c), 0, 6000, 'cage Q to reach the foot');
  yield* until(c, () => c.player('air').x > 18 * TILE, 0, 3000, 'Air to step off');
  yield* go(c, 17);
  yield* until(c, () => { const e = c.player('earth'); return e.y + 30 === c.me.y; }, 0, 1500, 'Earth on my head');
  for (let i = 0; i < 6; i++) { yield* jump(c, 0); yield* wait(c, 20); }
  yield* wait(c, 600);
};
const earthThrown = function* (c) {
  yield* earthBoard(c);
  yield* climbOnto(c, 'water');
  let best = c.bottom;
  for (let i = 0; i < 6; i++) {
    yield* until(c, () => c.player('water').vy < 0, 0, 200, 'Water to jump');
    yield* wait(c, 14);
    for (let t = 0; t < 30; t++) { yield 16; best = Math.min(best, c.bottom); } // IN_JUMP held
    for (let t = 0; t < 200 && c.me.grounded !== 1; t++) { yield 0; best = Math.min(best, c.bottom); }
  }
  if (c.bottom > TOP) throw new Error(`Earth topped out ${((FOOT - best) / TILE).toFixed(1)} tiles above the cage, the hall is 13 up`);
  yield* go(c, 13);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['water', 'earth', 'air'],
    scripts: { water, earth, air },
    shortcuts: [
      { name: 'Air stays aboard as the tie and Water goes up for the key', scripts: { water: waterGoesForTheKey, earth: earthBoard, air: airStaysAboard } },
      { name: 'Earth stands on the crate and the light pair try to lift him', scripts: { water: waterRidesDown, earth: earthOnTheCrate, air: airToCage } },
      { name: 'Air carries Earth up gale A on her head', scripts: { water: waterWaits, earth: earthRidesAir, air: airCarriesEarth } },
      { name: 'Water throws Earth up cage Q\'s shaft', scripts: { water: waterThrows, earth: earthThrown, air: function* (c) { yield* airToCage(c); yield* airToTurbine(c); yield* wait(c, 1200); } } },
    ],
  }],
  roles: {
    'water,earth,air': {
      water: 'Rides cage Q down with Air and stays aboard as the tie (she weighs exactly the crate), then rides the crate\'s cage down to lift Earth.',
      earth: 'The cargo: no wind lifts him. He walks through the cage door onto the lowered cage and is lifted against the crate and both partners.',
      air: 'Rides down to sink the cage, climbs back up to turn the turbine that opens the cage door, then rides down again as the deciding half.',
    },
  },
};
