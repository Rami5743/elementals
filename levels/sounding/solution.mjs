// Sounding: one rope. Fire's pan (the dial, with a weight of its own) hangs in his well over two lava
// steps; Air's cage hangs in the shaft opposite. Fire's lava catches him on the way down and the rope
// stops there, so the cage stops at the slot that matches his depth: the shallow step (four down) at
// the lower slot, the deep step (ten down) at the upper one. Each slot opens only while Fire stands
// on its step, and the lower one only once the upper one is full.
//
// The phases are exported so that recovery.mjs can play a mistake and then finish the level with
// the same pieces.
import { FOREVER, IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, wait, jump, runJump } from '../../kit.mjs';

export const d = (c) => c.ent('rope').s.d;          // how far the dial has dropped = how high the cage stands, px
export const cx = (c, id) => c.ent(id).s.x / TILE;  // a crate's left edge, in tiles
export const on = (c, id) => c.ent(id).s.on === 1;
export const LOW = 4 * TILE, HIGH = 10 * TILE, TOP = 14 * TILE;  // the cage at the lower slot / upper slot / top
export const SHALLOW = 9, DEEP = 15;                // rows of the two lava steps (Fire's feet)
const feetRow = (p) => (p.y + 30) / TILE;
export const fireOn = (c, row) => { const f = c.player('fire'); return f.grounded === 1 && Math.abs(feetRow(f) - row) < 0.1; };

// wait until the rope has come to rest near `target`
export function* settle(c, target, what, max = 2400) {
  let still = 0;
  for (let t = 0; t < max; t++) {
    still = Math.abs(d(c) - target) < 6 ? still + 1 : 0;
    if (still >= 20) return;
    yield 0;
  }
  throw new Error(`${c.me.element}: the rope never settled at ${what} (d=${d(c)})`);
}
// hop and steer to land centred on tile x
export function* hopTo(c, x, hold = 14) {
  const goal = x * TILE + TILE / 2;
  for (let t = 0; t < 120; t++) {
    const dx = goal - c.cx;
    yield (Math.abs(dx) < 3 ? 0 : dx > 0 ? IN_RIGHT : IN_LEFT) | (t < hold ? IN_JUMP : 0);
    if (t > 3 && c.me.grounded === 1) return;
  }
  throw new Error(`${c.me.element} could not hop to ${x}`);
}
// up a ladder of one-way ledges until the feet are at row `top`
export function* climb(c, top) {
  for (let i = 0; i < 10 && c.bottom > top * TILE + 2; i++) {
    yield* wait(c, 2, 0);
    yield* jump(c, 0, { hold: 20 });
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on the next ledge');
  }
  if (c.bottom > top * TILE + 2) throw new Error(`${c.me.element} could not climb to row ${top}`);
}
function* landOn(c, row, what, max = 600) {
  yield* until(c, () => c.me.grounded === 1 && Math.abs(c.bottom - row * TILE) < 3, 0, max, what);
}

// ---- Fire ----------------------------------------------------------------------------------------
export function* fireRideDeep(c) {                  // onto the dial and across to its right column: down to the deep step
  yield* go(c, 13.5, { tol: 3 });
  yield* landOn(c, DEEP, 'the deep step');
}
export function* fireRideShallow(c) {               // onto the dial's left column: down to the shallow step
  yield* go(c, 12.3, { tol: 3 });
  yield* landOn(c, SHALLOW, 'the shallow step');
}
export function* fireDeepToHall(c, gem = false) {    // tunnel B, (the gem), ladder B, the hall
  if (gem) yield* go(c, 20);
  yield* go(c, 17);
  yield* climb(c, 5);
}
export function* fireHallToShallow(c) {              // from the hall east of the well: over its mouth, down its left column
  if (d(c) < 5 * TILE) {                             // the dial is up at the mouth: walk on, keep to its left column
    yield* go(c, 12.3, { tol: 3 });
    yield* landOn(c, SHALLOW, 'the shallow step');
    return;
  }
  yield* runJump(c, 16.5, 14.4, 11);                 // a running jump over the open mouth to its west lip
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing west of the well');
  yield* go(c, 11.3, { tol: 3 });
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 60, 'stepping into the left column');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'the shallow step');
  if (Math.abs(c.bottom - SHALLOW * TILE) > 3) throw new Error(`fire landed at ${c.tx.toFixed(2)},${(c.bottom / TILE).toFixed(2)}`);
}
export function* fireHome(c) {                       // from the shallow step along tunnel A, through DF
  yield* until(c, () => on(c, 'slot1') && on(c, 'slot2'), 0, FOREVER, 'both slots full');
  yield* go(c, 2);
}

// ---- Air -----------------------------------------------------------------------------------------
export function* airGem(c) {                         // her gem, high in the corner of the landing
  yield* go(c, 21.4, { tol: 4 });
  yield* jump(c, 0, { hold: 20 });
}
export function* airDropIn(c) {                      // off the landing into the shaft, onto the cage
  yield* go(c, 26, { tol: 4 });
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 120, 'stepping into the shaft');
  yield* until(c, () => c.me.grounded === 1, 0, 600, 'landing on the cage');
  yield* go(c, 27, { tol: 4 });
}
export function* airTip(c, crate, slot, at) {        // tip the crate beside her into the slot, step back
  yield* settle(c, at, slot);
  yield* until(c, () => cx(c, crate) >= 28.97 && on(c, slot), IN_RIGHT, 300, `${crate} into ${slot}`);
  yield* until(c, () => c.tx <= 28.55, IN_LEFT, 40, 'a step back from the slot (a body under its lip stalls the rope)');
}
export function* airRideUp(c) { yield* until(c, () => d(c) >= TOP - 1, 0, 1200, 'the ride up'); }
export function* airCallCrate2(c, ready) {           // at the top: wait off the plate, then step on it and crate 2 drops in
  yield* until(c, () => ready(c), 0, FOREVER, 'Fire ready');
  yield* go(c, 27, { tol: 4 });
  yield* until(c, () => cx(c, 'crate2') > 27.5 && c.ent('crate2').s.y > 3.5 * TILE && d(c) < TOP - 8, 0, 600, 'crate 2 aboard and the cage going down');
}
export function* airHome(c) {
  yield* go(c, 28, { tol: 4 });                      // under the open shelf, where there is headroom
  yield* hopTo(c, 29.5, 14);                         // up out of the pit, east
  yield* go(c, 37);
}

/** @type {import('../../kit.mjs').Script} */
export const fire = function* (c) {
  yield* fireRideDeep(c);                            // crate 1 comes up to the upper slot and stops there
  yield* until(c, () => on(c, 'slot2'), 0, FOREVER, 'crate 1 in the upper slot');
  yield* fireDeepToHall(c, true);                    // he cannot climb from the deep step to the shallow one: round
  yield* fireHallToShallow(c);
  yield* fireHome(c);
};

/** @type {import('../../kit.mjs').Script} */
export const air = function* (c) {
  yield* airGem(c);
  yield* settle(c, HIGH, 'crate 1 lifted to the upper slot');
  yield* airDropIn(c);                               // her weight would sink it, but Fire's lava holds it
  yield* airTip(c, 'crate1', 'slot2', HIGH);
  yield* airRideUp(c);                               // half a body against the dial's whole one: up she goes
  yield* airCallCrate2(c, (x) => fireOn(x, SHALLOW));
  yield* airTip(c, 'crate2', 'slot1', LOW);
  yield* airRideUp(c);
  yield* airHome(c);
};

// ---- shortcuts that must fail ----------------------------------------------------------------
// 1. The obvious plan: Fire stops on the shallow step first, so crate 1 comes up only to the lower
//    slot. Its lid stays shut until the upper slot is full: Air cannot tip it in.
const fireShallowFirst = function* (c) {
  yield* fireRideShallow(c);
  yield* wait(c, 3000);
};
const airTipsLow = function* (c) {
  yield* settle(c, LOW, 'crate 1 at the lower slot');
  yield* airDropIn(c);
  yield* until(c, () => on(c, 'slot1'), IN_RIGHT, 1500, 'crate 1 into the lower slot');
};
// 2. A pass-by: with crate 1 in the upper slot, Fire waits in the hall instead of on the shallow
//    step, and Air rides crate 2 all the way down holding right, to push it into the lower slot as
//    the cage goes past. The lid is held by Fire's step, not by the cage.
const fireWaitsInHall = function* (c) {
  yield* fireRideDeep(c);
  yield* until(c, () => on(c, 'slot2'), 0, FOREVER, 'crate 1 in the upper slot');
  yield* fireDeepToHall(c);
  yield* go(c, 15.5);
  yield* wait(c, 3000);
};
const airPassBy = function* (c) {
  yield* settle(c, HIGH, 'crate 1 lifted to the upper slot');
  yield* airDropIn(c);
  yield* airTip(c, 'crate1', 'slot2', HIGH);
  yield* airRideUp(c);
  yield* airCallCrate2(c, (x) => x.player('fire').y < 6 * TILE);
  yield* until(c, () => on(c, 'slot1'), IN_RIGHT, 1500, 'crate 2 into the lower slot in passing');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'air'],
    scripts: { fire, air },
    shortcuts: [
      { name: 'Fire stops on the shallow step first (the lower slot before the upper)', scripts: { fire: fireShallowFirst, air: airTipsLow }, maxTicks: 3000 },
      { name: 'Air pushes crate 2 into the lower slot as the cage goes past, Fire off his step', scripts: { fire: fireWaitsInHall, air: airPassBy }, maxTicks: 4000 },
    ],
  }],
  roles: {
    'fire,air': {
      fire: 'The weight on the rope: rides his pan down so his lava stops Air\'s cage at a slot, deep for the upper one, shallow for the lower one.',
      air: 'Rides each crate to its slot and tips it in; light enough that the cage then carries her home.',
    },
  },
};
