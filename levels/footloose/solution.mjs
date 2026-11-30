// Footloose: the ferry halts whenever anyone stands on it, so it is crossed by hopping.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, waitFlag } from '../../kit.mjs';

const NEAR = 9 * TILE; // ferry x at the near dock
const FAR = 25 * TILE; // ferry x at the far dock

const ferry = (c) => c.ent('ferry').s;

/** Wait on the near bank until the empty ferry is docked here, then step aboard. */
function* board(c, at = 10) {
  // wait for it to come in: the empty ferry never stops shuttling
  if (ferry(c).x === NEAR) yield* until(c, () => ferry(c).x !== NEAR, 0, 3000, 'the ferry to leave');
  yield* until(c, () => ferry(c).x === NEAR, 0, 3000, 'the ferry at the near dock');
  yield* go(c, at, { noHop: true });
}

/**
 * Ride the ferry to the far dock by hopping: jump whenever standing on it, and steer back over
 * the middle of the deck (plus `offset` px) while in the air. Returns standing on it at the far dock.
 */
function* hopRide(c, offset = 0) {
  let released = true;
  for (let t = 0; t < 3000; t++) {
    const f = ferry(c);
    const target = f.x + 1.5 * TILE + offset;
    if (c.me.grounded === 1) {
      if (f.x >= FAR) return;
      if (released) { released = false; yield IN_JUMP; continue; }
      released = true;
      yield 0;
      continue;
    }
    const d = target + 2 * 8 - c.cx; // lead the moving deck a little
    let bits = 0;
    if (d > 4) bits = IN_RIGHT; else if (d < -4) bits = IN_LEFT;
    yield bits | IN_JUMP;
  }
  throw new Error(`${c.me.element} never reached the far dock (ferry at ${(ferry(c).x / TILE).toFixed(2)})`);
}

/** Step off the docked ferry onto the far bank. */
function* land(c, x) {
  yield* go(c, x, { noHop: true });
}

const earth = function* (c) {
  yield* board(c, 10);
  yield* hopRide(c, 0);
  yield* land(c, 31);
  c.flag('earth-over');
  yield* until(c, () => c.ent('gate').s.open >= 5 * TILE, 0, 6000, 'the gate to open for Earth');
  yield* go(c, 37, { noHop: true });
  c.flag('earth-on-plate');
  yield* waitFlag(c, 'water-home');
  yield* go(c, 36, { noHop: true });
};

const water = function* (c) {
  yield* go(c, 7, { noHop: true });
  yield* waitFlag(c, 'earth-over');
  yield* board(c, 10);
  yield* hopRide(c, 0);
  yield* land(c, 29);
  c.flag('water-over');
  yield* waitFlag(c, 'fire-docked');
  yield* go(c, 27.5, { noHop: true, tol: 4 });
  c.flag('water-on-dock');
  yield* waitFlag(c, 'earth-on-plate');
  yield* go(c, 34, { noHop: true });
  c.flag('water-home');
};

const fire = function* (c) {
  yield* go(c, 5, { noHop: true });
  yield* waitFlag(c, 'water-over');
  yield* board(c, 10);
  yield* hopRide(c, 0);
  yield* go(c, 25.4, { noHop: true, tol: 4 });
  c.flag('fire-docked');
  yield* waitFlag(c, 'water-home');
  yield* go(c, 30, { noHop: true });
};

/** A missed hop: down in the trench, the belt carries you back to the ledges under the near dock. */
function* climbBack(c) {
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE, 0, 600, 'the trench floor');
  yield* until(c, () => c.tx <= 9.8, IN_LEFT, 600, 'the near wall of the trench');
  yield* jump(c, 0); // onto the lower ledge
  yield* until(c, () => c.ent('ferry').s.x > 12 * TILE, 0, 3000, 'the ferry to clear the ledges');
  yield* jump(c, 0); // onto the upper ledge
  yield* jump(c, -1); // back onto the near bank
  if (c.bottom !== 14 * TILE) throw new Error(`${c.me.element} did not get back up (at ${c.tx.toFixed(1)}, ${(c.bottom / TILE).toFixed(1)})`);
}

// Shortcuts that must fail.
const stand = (x) => function* (c) { yield* board(c, x); yield* until(c, () => false, 0, 1400, 'the ferry to move with everyone standing'); };
const idle = function* (c) { yield* until(c, () => false, 0, 6000, 'nothing'); };
const earthAtGate = function* (c) {
  yield* board(c, 10);
  yield* hopRide(c, 0);
  yield* land(c, 31);
  c.flag('earth-over');
  yield* until(c, () => c.ent('gate').s.open >= 5 * TILE, 0, 5000, 'the gate to open for Earth');
  yield* go(c, 37, { noHop: true });
};
const waterStraddles = function* (c) {
  yield* go(c, 7, { noHop: true });
  yield* waitFlag(c, 'earth-over');
  yield* board(c, 10);
  yield* hopRide(c, 0);
  yield* go(c, 26.5, { noHop: true, tol: 3 }); // one body across the middle of the docked ferry
  yield* until(c, () => false, 0, 5000, 'the gate');
};
const waterWalksTheTrench = function* (c) {
  yield* go(c, 8.6, { noHop: true });
  yield* until(c, () => c.bottom >= 20 * TILE && c.me.grounded === 1, IN_RIGHT, 300, 'the trench');
  for (let i = 0; i < 40; i++) {
    yield* until(c, () => c.tx >= 26.5, IN_RIGHT, 200, 'the far wall of the trench');
    yield* jump(c, 1);
  }
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [
        { name: 'everybody stands on the ferry and waits for it to cross', scripts: { fire: stand(9.5), water: stand(10.5), earth: stand(11.5) }, maxTicks: 1500 },
        { name: 'one rider straddles the docked ferry to open the gate', scripts: { fire: idle, water: waterStraddles, earth: earthAtGate } },
        { name: 'Water walks the trench and jumps out on the far side', scripts: { fire: idle, water: waterWalksTheTrench, earth: idle }, maxTicks: 1500 },
      ],
    },
  ],
  roles: {
    'fire,water,earth': {
      fire: 'Crosses last and is the ferry-end that stays: his door is the only one on the near side of the gate.',
      water: 'Holds the other end of the docked ferry so Earth can pass, then walks through on Fire and Earth.',
      earth: 'Crosses first, goes through on the two riders, and holds the heavy plate for Water.',
    },
  },
};
