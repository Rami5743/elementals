import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, jump, until, wait, waitFlag, climbOnto } from '../../kit.mjs';

const FLUE = 24;
const LOFT = 6 * TILE; // feet on the loft floor

// True while `who` stands squarely on Air's head.
export const aboard = (c, who) => {
  const p = c.player(who), a = c.player('air');
  return p.grounded === 1 && Math.abs(p.y + 30 - a.y) <= 2 && Math.abs(p.x + (who === 'earth' ? 13 : 11) - (a.x + 10)) < 12;
};

// Keep a body centred on the flue while the wind carries it.
export function* centre(c, pred, max, what) {
  const mid = (FLUE + 0.5) * TILE;
  for (let t = 0; t < max; t++) {
    if (pred()) return;
    yield c.cx > mid + 1.5 ? IN_LEFT : c.cx < mid - 1.5 ? IN_RIGHT : 0;
  }
  throw new Error(`${c.me.element} timed out: ${what} (at ${c.tx.toFixed(2)},${(c.bottom / TILE).toFixed(2)})`);
}

// A rider keeps itself over the carrier's centre until pred().
export function* ride(c, pred, max, what) {
  for (let t = 0; t < max; t++) {
    if (pred()) return;
    const mid = c.player('air').x + 10;
    yield c.cx > mid + 2 ? IN_LEFT : c.cx < mid - 2 ? IN_RIGHT : 0;
  }
  throw new Error(`${c.me.element} timed out riding: ${what} (at ${c.tx.toFixed(2)},${(c.bottom / TILE).toFixed(2)})`);
}

const T = { };
const mark = (c, k) => { if (T[k] === undefined) { T[k] = c.state.tick; console.error(`[t] ${k} ${c.state.tick}`); } };

const fire = function* (c) {
  yield* waitFlag(c, 'airReady');
  yield* climbOnto(c, 'air');
  c.flag('fireOn');
  yield* ride(c, () => c.player('air').x + 10 > (FLUE + 0.3) * TILE, 300, 'carried into the flue');
  yield* centre(c, () => c.ent('plug').s.gone, 900, 'the plug to melt');
  mark(c, 'plugGone');
  yield* until(c, () => c.bottom < LOFT - 8, 0, 300, 'rise above the loft floor');
  yield* until(c, () => c.me.grounded === 1 && c.tx < 23.5, IN_LEFT, 300, 'step off west');
  mark(c, 'fireUp');
  c.flag('fireUp');
  yield* go(c, 2);
  c.flag('latchHeld');
  yield* waitFlag(c, 'earthUp');
  yield* go(c, 14);
  yield* jump(c, 0); // Fire's gem over the loft floor
  yield* go(c, 22.5);
  yield* jump(c, 1, { steerUntil: 26 }); // over the hole the plug left
  yield* go(c, 29);
};

const air = function* (c) {
  yield* go(c, 23);
  c.flag('airReady');
  yield* waitFlag(c, 'fireOn');
  yield* until(c, () => aboard(c, 'fire') && c.ent('flue').s.on === 1, 0, 600, 'Fire aboard and the wind on');
  mark(c, 'phase1ride');
  yield* until(c, () => c.tx >= FLUE + 0.3, IN_RIGHT, 120, 'into the flue');
  yield* centre(c, () => c.bottom < LOFT - 8 && c.ent('plug').s.gone, 900, 'rise');
  yield* waitFlag(c, 'fireUp');
  yield* until(c, () => c.me.grounded === 1 && c.tx > 25.4, IN_RIGHT, 300, 'step off east');
  // Air's gem, up the nook in the loft roof
  yield* go(c, 20);
  yield* jump(c, 0);
  yield* waitFlag(c, 'latchHeld');
  // 2. wind the turbine and dive down the hatch
  yield* go(c, 9);
  mark(c, 'turbine');
  c.flag('wound');
  yield* until(c, () => c.ent('hatch').s.open >= 30, 0, 300, 'the hatch');
  yield* go(c, 5, { tol: 3 });
  yield* until(c, () => c.bottom > 15 * TILE, 0, 300, 'into the shaft');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'land in the hall');
  mark(c, 'landed');
  yield* go(c, 22);
  mark(c, 'atMount');
  c.flag('airDown');
  yield* until(c, () => aboard(c, 'earth'), 0, 300, 'Earth aboard');
  mark(c, 'earthOn');
  yield* until(c, () => c.tx >= FLUE + 0.3, IN_RIGHT, 120, 'into the flue');
  yield* centre(c, () => c.bottom < LOFT - 8, 900, 'rise with Earth');
  mark(c, 'airUp2');
  yield* waitFlag(c, 'earthUp');
  yield* until(c, () => c.me.grounded === 1 && c.tx > 25.4, IN_RIGHT, 300, 'step off east');
  yield* go(c, 32);
};

const earth = function* (c) {
  yield* go(c, 1);
  yield* jump(c, 0); // Earth's gem in the corner
  yield* go(c, 10);
  yield* waitFlag(c, 'wound');
  yield* go(c, 23);
  yield* waitFlag(c, 'airDown');
  yield* climbOnto(c, 'air', 1);
  yield* ride(c, () => c.player('air').x + 10 > (FLUE + 0.3) * TILE, 300, 'carried into the flue');
  yield* centre(c, () => c.bottom < LOFT - 8, 900, 'ride up');
  yield* until(c, () => c.me.grounded === 1 && c.tx > 25.4, IN_RIGHT, 300, 'step off east');
  mark(c, 'earthUp');
  c.flag('earthUp');
  yield* go(c, 26);
};

export const solutions = {
  sets: [{ elements: ['fire', 'earth', 'air'], scripts: { fire, earth, air } }],
  roles: { 'fire,earth,air': { fire: 'Melts the plug from Air\'s head, then holds the hatch.', earth: 'Holds the wind from below, then rides up last.', air: 'Carries both up the flue and winds the turbine.' } },
};
