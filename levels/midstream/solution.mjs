// Midstream: both bridges to the island are the two platforms of one rope.
import { FOREVER, IN_LEFT, IN_RIGHT, IN_DOWN, IN_JUMP, TILE, go, until, wait, jump, drop } from '../../kit.mjs';

export const FLOOR = 16;             // pit floors and the tunnel under the island (feet at row 16)
export const BANK = 4;               // banks and the island (feet at row 4)
export const dropped = (c) => c.ent('rope').s.d;            // how far P2 has sunk (px); 288 = P2 down, P1 up
export const p2Down = (c) => dropped(c) >= 287;
export const p1Up = p2Down;
export const p2Up = (c) => dropped(c) <= 1;
const feetRow = (p) => (p.y + 30) / TILE;

// down a ladder of one-way ledges to the pit floor
export function* descend(c) {
  for (let i = 0; i < 12 && c.bottom < FLOOR * TILE; i++) {
    yield* drop(c);
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on the next ledge');
  }
  if (c.bottom < FLOOR * TILE) throw new Error(`${c.me.element} could not get down the ladder`);
}
// up a ladder of one-way ledges, standing at tile x, until the feet are at row `top`
export function* climb(c, x, top) {
  yield* go(c, x, { tol: 4 });
  for (let i = 0; i < 12 && c.bottom > top * TILE; i++) {
    yield* wait(c, 2, 0);
    yield* jump(c, 0, { hold: 20 });
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on the next ledge');
  }
  if (c.bottom > top * TILE) throw new Error(`${c.me.element} could not climb to row ${top} (at ${feetRow(c.me)})`);
}

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 3, { tol: 4 });
  yield* descend(c);                                   // down the pit-1 ladder
  yield* go(c, 36);                                    // pit-1 floor, the water tunnel, pit-2 floor
  yield* climb(c, 36, BANK);                           // up the pit-2 ladder to the far bank
  yield* go(c, 29);                                    // onto P2: it sinks with her, P1 rises
  yield* until(c, () => p2Down(c), 0, 600, 'P2 to sink');
  c.flag('p1-up');
  yield* until(c, () => c.player('fire').x < 26 * TILE && c.player('fire').y > 10 * TILE && c.player('fire').grounded === 1, 0, 1200, 'Fire on P2');
  yield* go(c, 33.5);                                  // off P2's far end, down to the pit-2 floor
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= FLOOR * TILE, IN_RIGHT, 120, 'the floor');
  yield* go(c, 3);                                     // back through the water tunnel to the pit-1 ladder
  yield* climb(c, 3, BANK);
  yield* go(c, 22);                                    // over P1, held up by Fire on P2
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 6);
  yield* until(c, () => p1Up(c), 0, 3000, 'P1 to rise');
  yield* go(c, 21);                                    // over P1 to the island
  yield* go(c, 23.4);
  yield* until(c, () => c.me.x > 24 * TILE, IN_RIGHT, 60, 'over the edge');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing on P2');
  yield* go(c, 25);
  yield* until(c, () => c.player('water').inDoor === 1, 0, 3000, 'Water home');
  yield* go(c, 20.5);                                  // off P2 through the lava, into the stairwell
  yield* climb(c, 19, BANK);
  yield* go(c, 21);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'water'], scripts: { fire, water } }],
  roles: { 'fire,water': { fire: 'Crosses first, then drops back onto the far bridge to hold the near one up, and walks home through the lava.', water: 'Wades round under the island to sink the far bridge, then goes round again and crosses last.' } },
};
