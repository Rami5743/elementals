// Oarlock: Water + Air. The solution as two scripts that watch the game and a few flags.
// `node kit.mjs check oarlock` records the replay from these.
import { IN_LEFT, IN_RIGHT, TILE, climbOnto, drop, go, jump, leap, until, wait } from '../../kit.mjs';

// ---- reading the level
export const B = 17;     // first mist tile: where oar 1 leaves the stone
export const L = 31;     // last mist tile: the scale under the stone's last stop
export const BAY_W = 6, STAIR_W = 16, STAIR_A = 18, BAY_A = 19;
export const stoneX = (c) => c.ent('stone').s.x / TILE;
export const stoneAt = (c, x) => stoneX(c) >= x - 0.05;
export const grounded = (c) => c.me.grounded === 1;
export const onRow = (c, row) => grounded(c) && Math.abs(c.bottom - row * TILE) <= 1;

// down a stair: two gratings, then the liquid
export function* downStair(c, x) {
  yield* go(c, x, { noHop: true });
  yield* drop(c);
  yield* until(c, () => onRow(c, 11), 0, 120, 'the lower grating');
  yield* drop(c);
  yield* until(c, () => onRow(c, 13), 0, 120, 'the tunnel');
}
// up a stair: two jumps through the gratings
export function* upStair(c, x) {
  yield* go(c, x, { noHop: true });
  yield* jump(c, 0, { hold: 14 });
  yield* until(c, () => onRow(c, 11), 0, 120, 'the lower grating');
  yield* jump(c, 0, { hold: 14 });
  yield* until(c, () => onRow(c, 9), 0, 120, 'the floor');
}
// into a bay over the lake: one jump up through its grating, onto the seat
export function* sit(c, x) {
  yield* go(c, x, { noHop: true });
  yield* jump(c, 0, { hold: 14 });
  yield* until(c, () => onRow(c, 11), 0, 120, 'up into the bay');
}
// out of a bay: drop, and wait for the oar under it to draw back
export function* standUp(c) {
  yield* drop(c);
  yield* until(c, () => onRow(c, 13), 0, 600, 'the oar to draw back');
}

// ---- Water
export function* waterOverTheMist(c) {
  yield* until(c, () => c.has('airAtEdge'), 0, 2000, 'Air at the edge of the mist');
  yield* climbOnto(c, 'air');
  c.flag('waterAboard');
  yield* until(c, () => c.has('mistCrossed'), 0, 3000, 'Air across the mist');
  yield* leap(c, STAIR_W, 10);
  yield* until(c, () => grounded(c), 0, 120, 'off Air');
  c.flag('waterAshore');
}
export const wicketOpen = (c) => c.ent('wicket').s.open >= 60;
export function* waterRows(c) {
  yield* downStair(c, STAIR_W);
  yield* sit(c, BAY_W);
  // keep rowing until the stone is over and Air is through the wicket and rowing herself
  yield* until(c, () => stoneAt(c, B) && c.ent('seat2').s.on === 1, 0, 2400, 'the stone across and Air on her seat');
  yield* standUp(c);
  // the gem the stone sat beside: reachable only now that the stone has gone
  yield* until(c, () => c.ent('oar1').s.open >= (B - 2) * TILE - 1, 0, 600, 'the oar drawn right back');
  yield* go(c, 3, { noHop: true });
  yield* upStair(c, STAIR_W);
  yield* go(c, 19, { noHop: true });
  c.flag('waterThrough');
}
export function* waterOverTheWater(c) {
  yield* until(c, () => c.has('airUp'), 0, 3000, 'Air up from the mist');
  yield* go(c, 21, { noHop: true });
  c.flag('waterAtEdge');
  yield* until(c, () => c.has('airAboard'), 0, 4000, 'Air aboard');
  yield* go(c, 31, { noHop: true });
  c.flag('waterCrossed');
  yield* until(c, () => c.has('airAshore'), 0, 600, 'Air ashore');
}
export function* waterHome(c) {
  yield* until(c, () => c.ent('gate').s.open >= 60, 0, 1200, 'the gate');
  yield* go(c, 36);
}
const water = function* (c) {
  yield* waterOverTheMist(c);
  yield* waterRows(c);
  yield* waterOverTheWater(c);
  yield* waterHome(c);
};

// ---- Air
export function* airOverTheMist(c) {
  yield* go(c, 7);
  c.flag('airAtEdge');
  yield* until(c, () => c.has('waterAboard'), 0, 2000, 'Water aboard');
  yield* go(c, 15, { noHop: true });
  c.flag('mistCrossed');
  yield* until(c, () => c.has('waterAshore'), 0, 600, 'Water ashore');
}
export function* airRows(c) {
  yield* until(c, () => wicketOpen(c), 0, 3000, 'the wicket');
  yield* downStair(c, STAIR_A);
  yield* go(c, 21, { noHop: true });   // her gem, a few steps along the mist
  yield* until(c, () => stoneAt(c, B), 0, 3000, 'the stone at the mist');
  yield* sit(c, BAY_A);
  // keep the wicket open until Water is through it
  yield* until(c, () => stoneAt(c, L) && c.has('waterThrough'), 0, 2400, 'the stone across and Water through');
  yield* standUp(c);
  yield* upStair(c, STAIR_A);
  c.flag('airUp');
}
export function* airOverTheWater(c) {
  yield* until(c, () => c.has('waterAtEdge') && c.player('water').vx === 0, 0, 3000, 'Water at the edge of the water');
  yield* climbOnto(c, 'water');
  c.flag('airAboard');
  yield* until(c, () => c.has('waterCrossed'), 0, 3000, 'Water across the water');
  yield* jump(c, 1, { hold: 8, steerUntil: 33 });
  yield* until(c, () => grounded(c), 0, 120, 'off Water');
  c.flag('airAshore');
}
export function* airHome(c) {
  yield* until(c, () => c.ent('gate').s.open >= 60, 0, 1200, 'the gate');
  yield* go(c, 37);
}
const air = function* (c) {
  yield* airOverTheMist(c);
  yield* airRows(c);
  yield* airOverTheWater(c);
  yield* airHome(c);
};

// ---- shortcuts that must fail
// 1. Air props the wicket on her head so that Water can follow her through without Air rowing.
//    A shutting door rests at the height of whoever holds it: 28 px under Air, and Water is 30.
const waterUnderThePropAir = function* (c) {
  yield* waterOverTheMist(c);
  yield* downStair(c, STAIR_W);
  yield* sit(c, BAY_W);
  yield* until(c, () => stoneAt(c, B) && c.has('airProps'), 0, 2400, 'Air under the wicket');
  yield* standUp(c);
  yield* upStair(c, STAIR_W);
  yield* go(c, 19, { noHop: true });                       // under the propped wicket: too low
};
const airPropsTheWicket = function* (c) {
  yield* airOverTheMist(c);
  yield* until(c, () => wicketOpen(c), 0, 3000, 'the wicket');
  yield* go(c, 17, { noHop: true });
  c.flag('airProps');
  yield* wait(c, 3000);
};
// 2. Air goes to row first: the wicket is shut until somebody sits.
const waterWaitsAshore = function* (c) {
  yield* waterOverTheMist(c);
  yield* go(c, 15, { noHop: true });
  yield* wait(c, 3000);
};
const airRowsFirst = function* (c) {
  yield* airOverTheMist(c);
  yield* go(c, STAIR_A, { noHop: true, max: 600 });         // the wicket is in the way
};
// 3. Air glides over Water's strip alone, from the tall middle hall into the low roof.
const waterRowsAndWaits = function* (c) {
  yield* waterOverTheMist(c);
  yield* downStair(c, STAIR_W);
  yield* sit(c, BAY_W);
  yield* wait(c, 3000);
};
const airGlidesTheWater = function* (c) {
  yield* airOverTheMist(c);
  yield* until(c, () => wicketOpen(c), 0, 3000, 'the wicket');
  yield* go(c, 19, { noHop: true });
  yield* until(c, () => c.tx >= 21.6, IN_RIGHT, 200, 'a run-up');
  yield* jump(c, 1, { hold: 30, steerUntil: 31 });           // glide as far as the roof allows
  yield* until(c, () => grounded(c) && c.tx >= 30, IN_RIGHT | 16, 400, 'the far bank');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['water', 'air'],
      scripts: { water, air },
      shortcuts: [
        { name: 'Air props the wicket for Water', scripts: { water: waterUnderThePropAir, air: airPropsTheWicket } },
        { name: 'Air goes to row before Water sits', scripts: { water: waterWaitsAshore, air: airRowsFirst } },
        { name: 'Air glides over the water strip alone', scripts: { water: waterRowsAndWaits, air: airGlidesTheWater } },
      ],
    },
  ],
  roles: {
    'water,air': {
      water: 'Rides Air over the mist, rows the stone across her lake from the bay beyond it, then carries Air over her water.',
      air: 'Carries Water over her mist, rows the stone across the mist from her own bay, and rides Water over the water.',
    },
  },
};
