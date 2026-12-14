// Change of Hats: Fire + Air. The crate rides the updraft up only on Air's head, and down the
// downwell only on Fire's.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, climbOnto, drop, go, jump, until, wait } from '../../kit.mjs';

const crate = (c) => c.ent('crate').s;
const crateTx = (c) => (crate(c).x + 14) / TILE;
const crateTy = (c) => crate(c).y / TILE;
const feet = (c) => c.bottom / TILE;
const onStand = (c) => Math.abs(crateTx(c) - 23.5) < 0.3 && crateTy(c) > 13.5 && crateTy(c) < 14.5;
const onShelf = (c) => Math.abs(crateTx(c) - 12.5) < 0.8 && crateTy(c) > 8.5 && crateTy(c) < 9.5;
const stilled = (c) => c.ent('downwell').s.on === 0;

// Ride the updraft from the lava pocket and step off onto the balcony, then down into the hall.
function* rideUp(c) {
  yield* until(c, () => c.tx >= 25.2, IN_RIGHT, 300, 'the updraft');
  yield* until(c, () => feet(c) < 3.2, 0, 400, 'the top of the updraft');
  yield* until(c, () => c.tx <= 23.4 && c.me.grounded === 1, IN_LEFT, 200, 'the balcony');
}
function* offBalcony(c, x, glide = false) {
  yield* until(c, () => c.tx <= 21.3, IN_LEFT, 200, 'the balcony edge');
  if (glide) yield* wait(c, 1, IN_LEFT | IN_JUMP); // off the edge already: a fresh Jump press in the air is the glide
  if (glide) yield* until(c, () => c.tx <= 14.3, IN_LEFT | IN_JUMP, 300, 'the glide past the gem');
  yield* until(c, () => c.me.grounded === 1 && feet(c) > 11.5, glide ? 0 : IN_LEFT, 400, 'the hall floor');
  yield* go(c, x);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // 1. Up alone: across the lava, through the passage, into the updraft.
  yield* go(c, 22);
  yield* rideUp(c);
  yield* offBalcony(c, 16.5);
  // 2. Push the crate east through the crawl and down the chute onto the stand.
  yield* until(c, () => crateTy(c) > 11.4 || c.tx >= 22.9, IN_RIGHT, 600, 'the crate to the chute');
  yield* until(c, () => onStand(c), 0, 200, 'the crate on the stand');
  // 3. Back down to the lower hall through the trapdoor in the crawl.
  yield* until(c, () => c.tx <= 21.55, IN_LEFT, 100, 'the trapdoor');
  yield* until(c, () => feet(c) > 17.5 && c.me.grounded === 1, IN_DOWN, 200, 'the lower hall');
  c.flag('fireDown');
  // 4. Be Air's ladder: stand at the bank, carry her into the lava under the stand.
  yield* go(c, 21);
  yield* until(c, () => c.has('airOn'), 0, 1200, 'Air on my head');
  yield* until(c, () => c.tx >= 23.45, IN_RIGHT, 200, 'under the stand');
  yield* until(c, () => c.has('airHatted'), 0, 600, 'Air to take the crate');
  // 5. Up after her.
  yield* wait(c, 30);
  yield* rideUp(c);
  yield* until(c, () => onShelf(c), 0, 1500, 'the crate on the shelf');
  yield* until(c, () => c.player('air').x / TILE > 14.5 && c.player('air').grounded === 1, 0, 600, 'Air out of the way');
  yield* offBalcony(c, 15);
  yield* jump(c, 0); // the gem over the hall floor
  yield* until(c, () => Math.abs(c.tx - crateTx(c)) < 0.15, c.tx > crateTx(c) ? IN_LEFT : IN_RIGHT, 200, 'under the crate');
  yield* wait(c, 3);
  // 6. Take the crate off the shelf: jump up through it.
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1 && feet(c) < 10.1, 0, 100, 'landing on the shelf');
  // 7. West along the walkway and off its end into the downwell: the hat keeps the wind off.
  yield* until(c, () => c.tx < 7.6, IN_LEFT, 200, 'over the downwell');
  yield* until(c, () => feet(c) > 17.5 && c.me.grounded === 1, 0, 300, 'the bottom of the downwell');
  // 8. Into the crawl: the roof takes the hat off onto the plate.
  yield* until(c, () => stilled(c) && c.tx < 6, IN_LEFT, 200, 'the hat off');
  yield* go(c, 2);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 16);
  yield* until(c, () => c.has('fireDown'), 0, 3000, 'Fire back down');
  yield* until(c, () => c.player('fire').grounded === 1 && Math.abs(c.player('fire').x / TILE - 20.6) < 0.4, 0, 600, 'Fire at the bank');
  yield* climbOnto(c, 'fire');
  c.flag('airOn');
  yield* until(c, () => c.player('fire').x / TILE >= 23.1, 0, 300, 'under the stand');
  // Jump off Fire's head up through the stand: the crate lands on my head and I land on the stand.
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1 && feet(c) < 15.2, 0, 100, 'the stand');
  c.flag('airHatted');
  yield* rideUp(c);
  yield* offBalcony(c, 14, true);
  // Up through the shelf, and drop back through it: the crate stays on the shelf.
  yield* go(c, 12, { tol: 0.05 });
  yield* jump(c, 0);
  yield* until(c, () => feet(c) < 10.2 && c.me.grounded === 1, 0, 60, 'the shelf');
  yield* until(c, () => Math.abs(feet(c) - 10) < 0.02 && c.me.grounded === 1, 0, 60, 'standing on the shelf');
  yield* drop(c);
  yield* go(c, 18);
  // Wait for Fire to still the downwell from below, then follow him down.
  yield* until(c, () => stilled(c), 0, 3000, 'the downwell stilled');
  yield* go(c, 13);
  yield* jump(c, -1, { steerUntil: 10.5 });
  yield* until(c, () => c.tx < 7.6, IN_LEFT, 200, 'over the downwell');
  yield* until(c, () => feet(c) > 16.5 && c.me.grounded === 1, 0, 300, 'the crate at the bottom');
  yield* jump(c, -1, { steerUntil: 5.5 });
  yield* go(c, 5);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    { elements: ['fire', 'air'], scripts: { fire, air }, shortcuts: [] },
  ],
  roles: {
    'fire,air': {
      fire: 'Fetches the crate down to the hat stand, is the ladder over the lava, and wears the crate down the downwell.',
      air: 'Takes the crate from the stand and flies it up, then leaves it on the shelf and follows Fire down once the wind is stilled.',
    },
  },
};
