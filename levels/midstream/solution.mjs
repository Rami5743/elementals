// Midstream: both bridges to the island are the two platforms of one rope (P1 between the near bank
// and the island, P2 between the island and the far bank). A bridge holds a walker only while
// somebody stands on the other one, down at the bottom of its pit.
//
// Written as each player's steps (docs/SOLUTIONS.md, "Computer partners"): every step is read from
// the game, so the same steps also pick up after a mistake (recovery.mjs uses them that way).
import { FOREVER, IN_LEFT, IN_RIGHT, TILE, go, until, wait, jump, drop } from '../../kit.mjs';

export const FLOOR = 16;             // pit floors and the water tunnel (feet at row 16)
export const BANK = 4;               // the banks and the island (feet at row 4)
export const LOW = 13;               // a platform at its low stop (feet at row 13)
export const dropped = (c) => c.ent('rope').s.d;            // how far P2 has sunk, px: 288 = P2 down, P1 up
export const p2Down = (c) => dropped(c) >= 287;
export const p1Up = p2Down;
export const p2Up = (c) => dropped(c) <= 1;

const cxT = (p) => (p.x + 11) / TILE;        // Fire and Water are 22 x 30 px
const feet = (p) => (p.y + 30) / TILE;
const standing = (p, row) => p.grounded === 1 && Math.abs(feet(p) - row) < 0.05;
export const onL = (p) => standing(p, BANK) && cxT(p) < 7;
export const onI = (p) => standing(p, BANK) && cxT(p) >= 16 && cxT(p) < 24;
export const onR = (p) => standing(p, BANK) && cxT(p) >= 33;
export const onP2 = (p) => p.grounded === 1 && cxT(p) >= 24 && cxT(p) < 33 && feet(p) > BANK - 0.05 && feet(p) < LOW + 0.05;
export const onP2Low = (p) => standing(p, LOW) && cxT(p) >= 24 && cxT(p) < 33;
export const onP1Low = (p) => standing(p, LOW) && cxT(p) >= 7 && cxT(p) < 16;
export const below = (p) => feet(p) > BANK + 0.5 && (cxT(p) < 7 || cxT(p) >= 33 || (feet(p) > LOW + 0.5));  // in a ladder, the tunnels or on a pit floor
export const inStairwell = (p) => cxT(p) >= 17 && cxT(p) < 21 && feet(p) > BANK + 0.5 && feet(p) <= 14.05;

// down a ladder of one-way ledges to the pit floor
export function* descend(c) {
  for (let i = 0; i < 12 && c.bottom < FLOOR * TILE; i++) {
    yield* drop(c);
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on the next ledge');
  }
  if (c.bottom < FLOOR * TILE) throw new Error(`${c.me.element} could not get down the ladder`);
}
// up a ladder of one-way ledges, standing at tile x, until the feet are at row `top`
export function* climb(c, x, top = BANK) {
  yield* go(c, x, { tol: 4 });
  for (let i = 0; i < 12 && c.bottom > top * TILE; i++) {
    yield* wait(c, 2, 0);
    yield* jump(c, 0, { hold: 20 });
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on the next ledge');
  }
  if (c.bottom > top * TILE) throw new Error(`${c.me.element} could not climb to row ${top} (at ${feet(c.me).toFixed(2)})`);
}
// off a lowered platform through the side gap, down to the pit floor
export function* offToFloor(c) {
  const x = cxT(c.me) < 16 ? 5.5 : 33.5;
  yield* go(c, x);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= FLOOR * TILE, x < 16 ? IN_LEFT : IN_RIGHT, 120, 'the pit floor');
}
// from anywhere below ground (ladders, pit floors, tunnels, a lowered platform) up a ladder to a bank
export function* land(c) { yield* until(c, () => c.me.grounded === 1, 0, 300, 'something to stand on'); }
export function* roundTo(c, side) {
  yield* land(c);
  if (onP1Low(c.me) || onP2Low(c.me)) yield* offToFloor(c);
  if (onL(c.me) && side === 'R') { yield* go(c, 3, { tol: 4 }); yield* descend(c); }
  if (onR(c.me) && side === 'L') { yield* go(c, 36, { tol: 4 }); yield* descend(c); }
  yield* climb(c, side === 'L' ? 3 : 36);
}

/** @type {import('../../kit.mjs').Companion} */
export const water = [
  {
    say: 'Wading round under the island to the far bank',
    done: (c) => onR(c.me) || onP2(c.me) || (p2Down(c) && onP2(c.player('fire'))),
    *run(c) { yield* roundTo(c, 'R'); },
  },
  {
    say: 'Stepping onto the far bridge to sink it: that lifts yours',
    done: (c) => p2Down(c) && (onP2Low(c.me) || onP2Low(c.player('fire'))),
    *run(c) {
      yield* go(c, 29);
      yield* until(c, () => p2Down(c), 0, 300, 'P2 to sink');
    },
  },
  {
    say: 'Holding the far bridge down: cross, then come back down here to hold it for me',
    done: (c) => onP2Low(c.player('fire')),
    *run(c) { yield* until(c, () => onP2Low(c.player('fire')), 0, FOREVER, 'Fire on P2'); },
  },
  {
    say: 'Going round again, to the near bank',
    done: (c) => onL(c.me) || c.me.x >= 7 * TILE && standing(c.me, BANK),
    *run(c) { yield* roundTo(c, 'L'); },
  },
  {
    say: 'Crossing the near bridge while you hold it up',
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      yield* until(c, () => p1Up(c) && onP2(c.player('fire')), 0, FOREVER, 'Fire to hold P1 up');
      yield* go(c, 22);
    },
  },
];

/** @type {import('../../kit.mjs').Companion} */
export const fire = [
  {
    say: 'Waiting for the near bridge to come up, then crossing',
    done: (c) => onI(c.me) || onP2(c.me) || inStairwell(c.me),
    *run(c) {
      yield* land(c);
      if (!onL(c.me)) yield* roundTo(c, 'L');
      yield* go(c, 6);
      yield* until(c, () => p1Up(c), 0, FOREVER, 'P1 to rise');
      yield* go(c, 18);
    },
  },
  {
    say: 'Dropping back onto the far bridge, to hold the near one up for you',
    done: (c) => onP2Low(c.me) || inStairwell(c.me),
    *run(c) {
      yield* until(c, () => p2Down(c), 0, FOREVER, 'P2 to be down');
      yield* go(c, 23.4);
      yield* until(c, () => c.me.x > 24 * TILE, IN_RIGHT, 60, 'over the edge');
      yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing on P2');
      yield* go(c, 25);
    },
  },
  {
    say: 'Holding the far bridge down while you cross',
    done: (c) => c.player('water').inDoor === 1 || onI(c.player('water')) || inStairwell(c.me),
    *run(c) { yield* until(c, () => c.player('water').inDoor === 1 || onI(c.player('water')), 0, FOREVER, 'Water on the island'); },
  },
  {
    say: 'Home through the lava',
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      if (onP2Low(c.me)) yield* go(c, 20.5);       // off P2 through the lava, into the stairwell
      yield* climb(c, 19);
      yield* go(c, 21);
    },
  },
];

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'water'], companions: { fire, water } }],
  roles: { 'fire,water': { fire: 'Crosses first, then drops back onto the far bridge to hold the near one up, and walks home through the lava.', water: 'Wades round under the island to sink the far bridge, then goes round again and crosses last.' } },
};
