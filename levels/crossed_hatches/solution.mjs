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

function* spin(c) {
  yield* go(c, 10);
  yield* until(c, () => c.me.y < 6.9 * TILE, IN_JUMP, 60, 'Air up to the turbine');
  yield* landBelow(c, 8.5);
}

const fireBackInHall = (c) => lit(c) && c.player('fire').y < 9 * TILE && c.player('fire').x < 17 * TILE;

function* air(c) {
  yield* until(c, () => gone(c, 'ice'), 0, 1200, 'Fire to melt the ice');
  yield* spin(c); // opens the lava tunnel for Fire's first trip
  yield* go(c, 2);
  yield* until(c, () => lit(c), 0, 4000, 'Fire to light the torch');
  yield* spin(c); // with the torch lit, the turbine opens her hatch for a while
  yield* go(c, 1);
  yield* landBelow(c, 18.5);
  yield* go(c, 5); // her gem is up under the roof of her room: a jump only she has
  yield* until(c, () => c.me.y < 15.6 * TILE, IN_JUMP, 60, 'Air up to her gem');
  yield* landBelow(c, 18.5);
  yield* go(c, 8);
}

function* water(c) {
  yield* go(c, 12); // stand on the ice
  yield* until(c, () => gone(c, 'ice'), 0, 2000, 'Fire to melt the ice under Water');
  yield* landBelow(c, 10.5);
  yield* go(c, 28);
  yield* until(c, () => c.player('fire').x > 27.5 * TILE && c.player('fire').y < 9 * TILE, 0, 2000, 'Fire on his hatch');
  yield* until(c, () => gone(c, 'flames'), IN_JUMP, 60, 'the flames to go out'); // jump into them from below
  yield* landBelow(c, 10.5);
  yield* go(c, 27);
}

function* fire(c) {
  yield* until(c, () => c.player('water').x > 11.9 * TILE && c.player('water').grounded === 1, 0, 600, 'Water on her hatch');
  // Edge up beside Water on the rock: his toes are over the ice, and he stands still.
  yield* until(c, () => c.me.x + 22 >= 386, IN_RIGHT, 300, 'Fire to the edge of the ice');
  yield* until(c, () => gone(c, 'ice'), 0, 600, 'the ice to melt');
  yield* wait(c, 10);
  // His gem lies in the nook under the ice: the drop is harmless for him, and he jumps out.
  yield* until(c, () => c.player("water").x > 13.5 * TILE, 0, 300, "Water on into her crawl");
  yield* go(c, 12);
  yield* landBelow(c, 9.5);
  for (let t = 0; t < 120 && !(t > 5 && c.me.grounded === 1 && feet(c) < 9.1); t++) yield (t < 16 ? IN_JUMP : 0) | (t > 10 ? IN_RIGHT : 0);
  yield* until(c, () => isOpen(c, 'gate'), 0, 1200, 'the gate to the lava tunnel');
  yield* bound(c, 14); // over the open hatch
  yield* go(c, 28); // through the lava tunnel onto the flames
  yield* until(c, () => gone(c, 'flames'), 0, 2000, 'Water to put out the flames');
  yield* until(c, () => c.me.grounded === 1 && feet(c) > 10.5, 0, 200, 'Fire to come down');
  yield* until(c, () => c.player('water').x < 27.7 * TILE, 0, 600, 'Water out of the way');
  // Along the lava to the gale, up it, and back along the corridor past the torch.
  yield* until(c, () => c.me.y < 3.6 * TILE, IN_RIGHT, 600, 'Fire up the gale');
  yield* until(c, () => c.me.grounded === 1 && c.tx < 34.5, IN_LEFT, 200, 'Fire into the corridor');
  yield* go(c, 13);
  yield* landBelow(c, 8.5);
  yield* until(c, () => isOpen(c, 'gate'), 0, 2000, 'Air to open the tunnel again');
  yield* go(c, 28);
  yield* landBelow(c, 10.5);
  yield* go(c, 31);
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
