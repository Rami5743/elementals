// Crossed Hatches: every way down is a hatch that only somebody else can open.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait } from '../../kit.mjs';

const gone = (c, id) => c.ent(id).s.gone === 1;
const feet = (c) => c.bottom / TILE;
const isOpen = (c, id) => c.ent(id).s.open >= TILE - 4;
const lit = (c) => c.ent('torch').s.on === 1;

/** Walk to tile x, hopping over anything in the way (a step, a one-tile hole). */
function* bound(c, x, hold = 14, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 6 && c.me.grounded === 1) return;
    if (c.me.grounded === 1) h = hold;
    yield (d > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(1)})`);
}

/** Stand still until feet are on a floor deeper than row y. */
function* landBelow(c, y, max = 300) {
  yield* until(c, () => c.me.grounded === 1 && feet(c) > y, 0, max, `${c.me.element} to land below row ${y}`);
}

function* air(c) {
  yield* go(c, 4);
  yield* until(c, () => isOpen(c, 'gate'), IN_JUMP, 120, 'the gate to open'); // spin the turbine overhead
  yield* landBelow(c, 8.5);
  yield* go(c, 2);
  yield* until(c, () => lit(c), 0, 4000, 'Fire to light the torch');
  yield* until(c, () => isOpen(c, 'hatch'), 0, 200, 'the hatch to open');
  yield* go(c, 1);
  yield* landBelow(c, 18.5);
  yield* go(c, 7);
}

function* water(c) {
  yield* go(c, 9); // stand on the ice
  yield* until(c, () => gone(c, 'ice'), 0, 2000, 'Fire to melt the ice under Water');
  yield* landBelow(c, 10.5);
  yield* go(c, 21);
  yield* until(c, () => c.player('fire').x > 20.5 * TILE && c.player('fire').y < 9 * TILE, 0, 2000, 'Fire on his hatch');
  yield* until(c, () => gone(c, 'flames'), IN_JUMP, 60, 'the flames to go out'); // jump into them from below
  yield* landBelow(c, 10.5);
  yield* go(c, 20);
}

function* fire(c) {
  yield* until(c, () => c.player('water').x > 8.9 * TILE && c.player('water').grounded === 1, 0, 600, 'Water on her hatch');
  // Edge up beside Water on the rock: his toes are over the ice, and he stands still.
  yield* until(c, () => c.me.x + 22 >= 290, IN_RIGHT, 200, 'Fire to the edge of the ice');
  yield* until(c, () => gone(c, 'ice'), 0, 600, 'the ice to melt');
  yield* wait(c, 10);
  if (feet(c) > 9.5) yield* until(c, () => c.me.grounded === 1 && feet(c) < 9.1, IN_JUMP | IN_LEFT, 120, 'Fire out of the nook');
  yield* until(c, () => isOpen(c, 'gate'), 0, 1200, 'the gate to the lava tunnel');
  yield* bound(c, 11); // over the open hatch
  yield* go(c, 21);
  yield* until(c, () => gone(c, 'flames'), 0, 2000, 'Water to put out the flames');
  yield* until(c, () => c.me.grounded === 1 && feet(c) > 10.5, 0, 200, 'Fire to come down');
  yield* until(c, () => c.player('water').x < 20.7 * TILE, 0, 600, 'Water out of the way');
  yield* until(c, () => lit(c), IN_RIGHT, 900, 'the torch to light');
  yield* go(c, 26);
}

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'air'],
      scripts: { fire, water, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,air': {
      fire: 'Melts the ice under Water from the hall, waits on his flames, and lights the torch that opens Air\'s hatch.',
      water: 'Goes down first and puts out the flames under Fire by jumping into them from underneath.',
      air: 'Opens the lava tunnel for Fire with the turbine, and is the last one let down.',
    },
  },
};
