import { FOREVER, IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, wait, jump, runJump } from '../../kit.mjs';

const d = (c) => c.ent('rope').s.d;               // how far the dial has dropped = how high the cage stands, px
const cx = (c, id) => c.ent(id).s.x / TILE;        // a crate's left edge, in tiles
const on = (c, id) => c.ent(id).s.on === 1;
const H4 = 4 * TILE, H7 = 10 * TILE, TOP = 14 * TILE;  // H4 / H7: the lower and upper slots (four and ten up) // d when the cage stands at slot 1 / slot 2 / the top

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

// up a ladder of one-way ledges until the feet are at row `top`
function* climb(c, top) {
  for (let i = 0; i < 10 && c.bottom > top * TILE + 2; i++) {
    yield* wait(c, 2, 0);
    yield* jump(c, 0, { hold: 20 });
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on the next ledge');
  }
  if (c.bottom > top * TILE + 2) throw new Error(`${c.me.element} could not climb to row ${top}`);
}
const fireOn = (c, row) => { const f = c.player('fire'); return f.grounded === 1 && Math.abs(f.y + 30 - row * TILE) < 3; };

const fire = function* (c) {
  // 1. onto the dial and across to its right-hand column: he rides down past the shallow step to the deep one
  yield* go(c, 13.5, { tol: 3 });
  yield* until(c, () => c.me.grounded === 1 && Math.abs(c.bottom - 15 * TILE) < 3, 0, 600, 'the deep step');
  // 2. stay there until crate 1 is in the upper slot
  yield* until(c, () => on(c, 'slot2'), 0, FOREVER, 'crate 1 in the upper slot');
  // 3. round to the shallow step: tunnel B, ladder B, the hall, over the well mouth, down the left column
  yield* go(c, 20);                                   // the gem at the end of tunnel B
  yield* go(c, 17);
  yield* climb(c, 5);
  yield* runJump(c, 16.5, 14.4, 11);                  // a running jump over the open well mouth to its west lip
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing west of the well');
  yield* go(c, 11.3, { tol: 3 });
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 60, 'stepping into the left column');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'the shallow step');
  if (Math.abs(c.bottom - 9 * TILE) > 3) throw new Error(`fire landed at ${c.tx.toFixed(2)},${(c.bottom / TILE).toFixed(2)}`);
  // 4. stay until crate 2 is in the lower slot, then home along tunnel A
  yield* until(c, () => on(c, 'slot1'), 0, FOREVER, 'crate 2 in the lower slot');
  yield* go(c, 2);
};

const air = function* (c) {
  yield* go(c, 21.4, { tol: 4 });                    // her gem, high in the corner, while Fire gets going
  yield* jump(c, 0, { hold: 20 });
  yield* go(c, 25);
  yield* settle(c, H7, 'crate 1 lifted to the upper slot'); // Fire rides his dial deep: crate 1 comes up and stops
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 120, 'stepping into the shaft');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing on the cage');
  yield* go(c, 27, { tol: 4 });
  yield* settle(c, H7, 'the upper slot');
  yield* until(c, () => cx(c, 'crate1') >= 28.97 && on(c, 'slot2'), IN_RIGHT, 300, 'crate 1 into the upper slot');
  yield* until(c, () => c.tx <= 27.6, IN_LEFT, 40, 'a step back from the slot');
  yield* until(c, () => d(c) >= TOP - 1, 0, 900, 'the ride up');
  // wait on the east column (off the plate) until Fire is on the shallow step
  yield* go(c, 28, { tol: 4 });
  yield* until(c, () => fireOn(c, 9), 0, FOREVER, 'Fire on the shallow step');
  yield* go(c, 27, { tol: 4 });                       // onto the plate: the shelf drops crate 2 beside her
  yield* until(c, () => cx(c, 'crate2') > 27.5 && c.ent('crate2').s.y > 3.5 * TILE && d(c) < TOP - 8, 0, 400, 'crate 2 aboard and the cage going down');
  yield* settle(c, H4, 'the lower slot');
  yield* until(c, () => cx(c, 'crate2') >= 28.97 && on(c, 'slot1'), IN_RIGHT, 300, 'crate 2 into the lower slot');
  yield* until(c, () => c.tx <= 27.6, IN_LEFT, 40, 'a step back from the slot');
  yield* until(c, () => d(c) >= TOP - 1, 0, 900, 'the ride up');
  yield* go(c, 28, { tol: 4 });                       // under the open shelf, where there is headroom
  yield* hopTo(c, 29.5, 14);                          // up out of the pit, east
  yield* go(c, 37);
};

export const solutions = {
  sets: [{ elements: ['fire', 'air'], scripts: { fire, air } }],
  roles: { 'fire,air': { fire: 'Stands in his lava to stop the cage, and steps deeper to stop it higher.', air: 'Rides each crate down and tips it into its slot.' } },
};
