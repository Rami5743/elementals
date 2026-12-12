import { FOREVER, IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, wait, jump } from '../../kit.mjs';

const d = (c) => c.ent('rope').s.d;               // how far the dial has dropped = how high the cage stands, px
const cx = (c, id) => c.ent(id).s.x / TILE;        // a crate's left edge, in tiles
const on = (c, id) => c.ent(id).s.on === 1;
const H4 = 4 * TILE, H7 = 8 * TILE, TOP = 12 * TILE; // d when the cage stands at slot 1 / slot 2 / the top

function* settle(c, target, what) {                 // wait until the rope has come to rest near `target`
  let last = -1, still = 0;
  for (let t = 0; t < 1500; t++) {
    const now = d(c);
    still = Math.abs(now - target) < 6 ? still + 1 : 0;
    if (still >= 20) return;
    last = now;
    yield 0;
  }
  throw new Error(`${c.me.element}: the rope never settled at ${what} (d=${d(c)})`);
}

// hop and steer to land centred on tile x (stops steering inside a small deadzone)
function* hopTo(c, x, hold = 14) {
  const goal = x * TILE + TILE / 2;
  for (let t = 0; t < 120; t++) {
    const dx = goal - c.cx;
    const steer = Math.abs(dx) < 3 ? 0 : dx > 0 ? IN_RIGHT : IN_LEFT;
    yield steer | (t < hold ? IN_JUMP : 0);
    if (t > 3 && c.me.grounded === 1) return;
  }
  throw new Error(`${c.me.element} could not hop to ${x}`);
}

const fire = function* (c) {
  yield* go(c, 12.3, { tol: 3 });                   // onto the dial's left column: it sinks under him
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 9 * TILE - 3, 0, 400, 'the shallow step');
  if (Math.abs(c.bottom - 9 * TILE) > 3) throw new Error(`fire landed at ${c.tx.toFixed(2)},${(c.bottom / TILE).toFixed(2)}`);
  // second descent: the cage stops at slot 1 again (it is full); step onto the deep column
  yield* until(c, () => on(c, 'slot1') && cx(c, 'crate2') > 26.5 && cx(c, 'crate2') < 28.6 && Math.abs(d(c) - H4) < 8, 0, FOREVER, 'the second crate at the halt');
  yield* until(c, () => c.tx >= 13.5, IN_RIGHT, 120, 'the deep column');
  yield* until(c, () => c.me.grounded === 1 && Math.abs(c.bottom - 13 * TILE) < 3, 0, 300, 'the deep step');
  yield* until(c, () => on(c, 'slot2'), 0, FOREVER, 'the second crate in its slot');
  yield* go(c, 20);
};

const air = function* (c) {
  yield* settle(c, H4, 'crate 1 lifted to slot 1');  // Fire rides his dial down: crate 1 comes up and stops
  yield* go(c, 27.2, { tol: 4 });                   // drop down the shaft onto the cage
  yield* until(c, () => c.me.grounded === 1 && c.bottom > 10 * TILE, 0, 300, 'landing on the cage');
  yield* settle(c, H4, 'slot 1');
  yield* until(c, () => cx(c, 'crate1') >= 28.97 && on(c, 'slot1'), IN_RIGHT, 300, 'crate 1 into slot 1');
  yield* until(c, () => c.tx <= 27.9, IN_LEFT, 30, 'a step back from the slot');
  yield* until(c, () => d(c) >= TOP - 1, 0, 900, 'the ride up');
  yield* go(c, 32);                                  // through the gate
  yield* hopTo(c, 34);                               // over crate 2
  yield* go(c, 34.2, { tol: 4 });
  yield* until(c, () => cx(c, 'crate2') <= 28.2, IN_LEFT, 500, 'crate 2 onto the cage');
  yield* wait(c, 10);
  yield* hopTo(c, 27);                               // over it, onto the cage's other column
  yield* settle(c, H7, 'slot 2');
  yield* until(c, () => cx(c, 'crate2') >= 28.97 && on(c, 'slot2'), IN_RIGHT, 300, 'crate 2 into slot 2');
  yield* until(c, () => c.tx <= 27.9, IN_LEFT, 30, 'a step back from the slot');
  yield* until(c, () => d(c) >= TOP - 1, 0, 900, 'the ride up');
  yield* go(c, 37);
};

export const solutions = {
  sets: [{ elements: ['fire', 'air'], scripts: { fire, air } }],
  roles: { 'fire,air': { fire: 'Stands in his lava to stop the cage, and steps deeper to stop it higher.', air: 'Rides each crate down and tips it into its slot.' } },
};
