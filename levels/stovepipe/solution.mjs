import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, jump, until, wait, waitFlag, climbOnto, drop } from '../../kit.mjs';

// Drop through the wooden ledge underfoot: hold Down until we are below it.
function* down(c) {
  const from = c.bottom;
  yield 0;
  for (let t = 0; t < 60 && c.bottom <= from + 4; t++) yield IN_DOWN;
  yield* until(c, () => c.me.grounded === 1, 0, 240, 'landing after the drop');
}

// True while Fire stands squarely on Air's head.
const fireAboard = (c) => {
  const f = c.player('fire'), a = c.player('air');
  return f.grounded === 1 && Math.abs(f.y + 30 - a.y) <= 2 && Math.abs(f.x + 11 - (a.x + 10)) < 12;
};

const UPPER = 11 * TILE; // feet on the upper hall floor
const LOFT = 5 * TILE; // feet on the loft floor

// Keep a body centred on a flue column while the wind carries it.
function* centre(c, col, pred, max, what) {
  const mid = (col + 0.5) * TILE;
  for (let t = 0; t < max; t++) {
    if (pred()) return;
    yield c.cx > mid + 1.5 ? IN_LEFT : c.cx < mid - 1.5 ? IN_RIGHT : 0;
  }
  throw new Error(`${c.me.element} timed out: ${what} (at ${c.tx.toFixed(2)},${(c.bottom / TILE).toFixed(2)})`);
}

// A rider keeps itself over the carrier's centre until pred().
function* ride(c, pred, max, what) {
  for (let t = 0; t < max; t++) {
    if (pred()) return;
    const a = c.player('air');
    const mid = a.x + 10;
    yield c.cx > mid + 2 ? IN_LEFT : c.cx < mid - 2 ? IN_RIGHT : 0;
  }
  throw new Error(`${c.me.element} timed out riding: ${what} (at ${c.tx.toFixed(2)},${(c.bottom / TILE).toFixed(2)})`);
}

const fire = function* (c) {
  // 1. ride Air up the flue; his head melts the cap
  yield* waitFlag(c, 'airReady');
  yield* climbOnto(c, 'air');
  c.flag('mounted');
  yield* ride(c, () => c.player('air').x + 10 > 12.3 * TILE, 300, 'carried to the flue');
  yield* centre(c, 12, () => c.ent('lid').s.gone, 900, 'the cap to melt');
  yield* until(c, () => c.bottom < UPPER - 8, 0, 300, 'rise above the upper floor');
  yield* until(c, () => c.me.grounded === 1 && c.tx < 11.5, IN_LEFT, 300, 'step off west');
  yield* go(c, 10);
  c.flag('fireUp');
  // 2. push the crate down the flue
  yield* until(c, () => c.ent('crate').s.y > 12 * TILE, IN_RIGHT, 300, 'the crate to drop');
  yield* until(c, () => c.ent('crate').s.y >= 18 * TILE, 0, 300, 'the crate at the foot');
  // 3. follow it down and still the wind
  yield* go(c, 12, { noHop: true, tol: 2 });
  yield* until(c, () => c.bottom > 15 * TILE, 0, 300, 'fall down the flue');
  yield* until(c, () => c.me.grounded === 1, 0, 400, 'land at the foot');
  yield* go(c, 4, { noHop: true });
  yield* jump(c, 0); // the gem over the plate
  yield* go(c, 5, { noHop: true });
  c.flag('calm1');
  // 4. let the wind back once Air is under the crate
  yield* waitFlag(c, 'inCrawl');
  yield* go(c, 7, { noHop: true });
  // 5. still it again to let Air back down
  yield* waitFlag(c, 'airWantsDown');
  yield* go(c, 5, { noHop: true });
  c.flag('calm2');
  // 6. Air comes down empty; climb on and ride up last
  yield* waitFlag(c, 'airOut');
  yield* go(c, 8, { noHop: true });
  yield* climbOnto(c, 'air');
  c.flag('mounted2');
  yield* ride(c, () => c.player('air').x + 10 > 12.3 * TILE, 300, 'carried to the flue');
  yield* centre(c, 12, () => c.bottom < UPPER - 8, 900, 'second ride');
  yield* until(c, () => c.me.grounded === 1 && c.tx > 13.5, IN_RIGHT, 300, 'step off east');
  yield* waitFlag(c, 'airInTunnel');
  yield* go(c, 15, { noHop: true });
  yield* down(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom > 12 * TILE, 0, 100, 'into the pocket');
  yield* go(c, 19, { noHop: true });
  yield* jump(c, 1, { steerUntil: 21.5 });
  yield* go(c, 24, { noHop: true });
};

const air = function* (c) {
  // 1. carry Fire up the flue
  yield* go(c, 10);
  c.flag('airReady');
  yield* waitFlag(c, 'mounted');
  yield* until(c, () => fireAboard(c), 0, 300, 'Fire aboard');
  yield* until(c, () => c.tx >= 12.3, IN_RIGHT, 120, 'into the flue');
  yield* centre(c, 12, () => c.bottom < UPPER - 8 && c.ent('lid').s.gone, 900, 'rise');
  yield* waitFlag(c, 'fireUp');
  yield* until(c, () => c.me.grounded === 1 && c.tx > 13.5, IN_RIGHT, 300, 'step off east');
  yield* go(c, 14);
  // 2. down the still flue
  yield* waitFlag(c, 'calm1');
  yield* go(c, 12, { noHop: true, tol: 2 });
  yield* until(c, () => c.bottom > 15 * TILE, 0, 300, 'drop into the flue');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'land on the crate');
  // 3. under the floor, up under the crate, and up the flue with it
  yield* go(c, 11, { noHop: true });
  yield* down(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom > 20 * TILE, 0, 100, 'into the crawl');
  yield* go(c, 12, { noHop: true });
  c.flag('inCrawl');
  yield* until(c, () => c.ent('flue').s.on === 1, 0, 300, 'the wind back');
  yield* wait(c, 12, IN_JUMP);
  yield* centre(c, 12, () => c.bottom < UPPER - 4, 600, 'flight with the crate');
  yield* until(c, () => c.me.grounded === 1 && c.tx > 13.5, IN_RIGHT, 300, 'step off east with the crate');
  // 4. leave the crate on the key ledge and climb back out of the pocket
  yield* go(c, 16, { noHop: true });
  yield* down(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom > 12 * TILE, 0, 100, 'into the pocket');
  yield* go(c, 15, { noHop: true });
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= UPPER, 0, 100, 'back on the floor');
  c.flag('airWantsDown');
  // 5. down again, and home under the floor
  yield* waitFlag(c, 'calm2');
  yield* until(c, () => c.ent('flue').s.on === 0, 0, 300, 'still');
  yield* go(c, 12, { noHop: true, tol: 2 });
  yield* until(c, () => c.bottom > 15 * TILE, 0, 300, 'drop into the flue again');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'land at the foot');
  // 6. step out of the column, carry Fire up last
  yield* go(c, 10, { noHop: true });
  c.flag('airOut');
  yield* waitFlag(c, 'mounted2');
  yield* until(c, () => fireAboard(c), 0, 300, 'Fire aboard');
  yield* until(c, () => c.tx >= 12.3, IN_RIGHT, 120, 'into the flue');
  yield* centre(c, 12, () => c.bottom < UPPER - 8, 900, 'second ride');
  yield* until(c, () => c.me.grounded === 1 && c.tx > 15.2, IN_RIGHT, 300, 'step off east');
  // 7. through the pocket and the gate
  yield* go(c, 15, { noHop: true });
  yield* down(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom > 12 * TILE, 0, 100, 'into the pocket');
  yield* until(c, () => c.ent('gate').s.open >= 3 * TILE - 2, 0, 300, 'the gate');
  yield* go(c, 19, { noHop: true });
  yield* jump(c, 1, { steerUntil: 21.5 });
  c.flag('airInTunnel');
  yield* go(c, 29, { noHop: true });
  yield* jump(c, 0); // the gem in the corner
  yield* go(c, 27, { noHop: true });
};

export const solutions = {
  sets: [{ elements: ['fire', 'air'], scripts: { fire, air } }],
};
