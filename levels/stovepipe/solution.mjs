import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, jump, until, wait, waitFlag, climbOnto, steerTo } from '../../kit.mjs';

// keep a body centred on the flue column while the wind carries it
function* centre(c, pred, max, what) {
  const mid = 12.5 * TILE;
  for (let t = 0; t < max; t++) {
    if (pred()) return;
    yield c.cx > mid + 1.5 ? IN_LEFT : c.cx < mid - 1.5 ? IN_RIGHT : 0;
  }
  throw new Error(`${c.me.element} timed out: ${what}`);
}

const fire = function* (c) {
  yield* waitFlag(c, 'airReady');
  yield* climbOnto(c, 'air');
  c.flag('mounted');
  yield* centre(c, () => c.ent('lid').s.gone, 900, 'the lid to melt');
  yield* until(c, () => c.bottom < 10 * TILE - 8, 0, 300, 'rise above floor');
  yield* until(c, () => c.me.grounded === 1 && c.tx < 11.5, IN_LEFT, 300, 'step off west');
  yield* go(c, 10);
  c.flag('fireUp');
  // push the crate into the flue: it falls to the wooden foot
  yield* until(c, () => c.ent('crate').s.y > 11 * TILE, IN_RIGHT, 300, 'the crate to drop');
  yield* go(c, 10);
  yield* until(c, () => c.ent('crate').s.y >= 18 * TILE - 8 && c.ent('crate').s.y < 19 * TILE, 0, 300, 'crate at the foot');
  // calm the flue
  yield* go(c, 9);
  c.flag('calm');
  yield* waitFlag(c, 'inPocket');
  yield* go(c, 10);
  yield* waitFlag(c, 'crateOnP');
  yield* go(c, 11);
  yield* jump(c, 1, { steerUntil: 13.5 });
  yield* go(c, 31);
};

const air = function* (c) {
  yield* go(c, 11);
  c.flag('airReady');
  yield* waitFlag(c, 'mounted');
  yield* until(c, () => c.tx >= 12.3, IN_RIGHT, 120, 'into the flue');
  yield* centre(c, () => c.bottom < 13 * TILE, 300, 'into the shaft');
  yield* until(c, () => c.bottom < 10 * TILE - 8 && c.ent('lid').s.gone, 0, 900, 'rise');
  yield* waitFlag(c, 'fireUp');
  yield* until(c, () => c.me.grounded === 1 && c.tx > 13.5, IN_RIGHT, 300, 'step off east');
  yield* go(c, 15);
  yield* waitFlag(c, 'calm');
  // down the still flue
  yield* until(c, () => c.bottom > 15 * TILE, IN_LEFT, 300, 'drop into the flue');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'land on the crate');
  yield* go(c, 13, { noHop: true, tol: 3 });
  yield* until(c, () => c.bottom > 20 * TILE, 0, 100, 'into the dip');
  yield* until(c, () => c.me.grounded === 1, 0, 100, 'land in the dip');
  yield* go(c, 12, { noHop: true });
  c.flag('inPocket');
  yield* until(c, () => c.ent('flue').s.on === 1, 0, 300, 'wind back');
  yield* wait(c, 12, IN_JUMP);
  yield* centre(c, () => c.bottom < 10 * TILE - 4, 400, 'flight with the crate');
  yield* until(c, () => c.me.grounded === 1 && c.tx > 13.5, IN_RIGHT, 300, 'step off east with crate');
  yield* until(c, () => c.ent('key').s.on === 1, IN_RIGHT, 400, 'crate onto the key');
  c.flag('crateOnP');
  yield* go(c, 35);
};

export const solutions = {
  sets: [{ elements: ['fire', 'air'], scripts: { fire, air } }],
};
