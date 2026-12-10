// Kite Line: the solution as each player's steps (see docs/SOLUTIONS.md).
//
// The gate (x=16, in a tunnel one tile high) is wired to one thing only: the kite plate hung
// at the very top of the breeze shaft (x=6, rows 4-17). Nobody but Air rides a 0.9 breeze, so
// the gate is open exactly while Air hangs up there AND the breeze blows. The breeze blows while
// something holds either of its two plates: the scale (x=11, heavy: Earth or the stone) or the
// lava key (x=1, over Fire's lava, so only Fire stands on it).
import { FOREVER, IN_LEFT, IN_RIGHT, TILE, go, goHome, jump, runJump, until } from '../../kit.mjs';

const P = (c, el) => c.player(el);
const W2 = { fire: 11, water: 11, earth: 13, air: 10 };
const tileX = (p) => (p.x + W2[p.element]) / TILE;
const iceGone = (c) => c.ent('ice').s.gone === 1;
const gateOpen = (c) => c.ent('gate').s.open >= 32;
const stoneX = (c) => c.ent('stone').s.x / TILE;
// The stone rests on the scale (x=11) or anywhere between it and the lava: it keeps the wind.
const stoneHome = (c) => stoneX(c) <= 11.5;
const onLavaKey = (p) => tileX(p) < 2 && p.grounded === 1;
const across = (p) => tileX(p) > 18.5;
// Stay in the middle of the breeze column (x=6) until pred(): Air rides to the top and hangs there.
function* hover(c, pred) {
  while (!pred()) {
    const d = 6.5 * TILE - c.cx;
    yield Math.abs(d) < 3 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
}

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Standing on the scale to keep the wind up',
    done: (c) => iceGone(c) || stoneHome(c),
    *run(c) {
      yield* go(c, 11);
      yield* until(c, () => iceGone(c), 0, FOREVER, 'Fire to melt the ice');
    },
  },
  {
    say: 'Staying on the scale until Fire keeps the wind from her lava',
    done: (c) => onLavaKey(P(c, 'fire')) || stoneHome(c),
    *run(c) {
      yield* until(c, () => onLavaKey(P(c, 'fire')), 0, FOREVER, 'Fire to stand in her lava');
    },
  },
  {
    say: 'Through the gate, and round behind the stone',
    done: (c) => tileX(c.me) > stoneX(c) + 1 || stoneHome(c),
    *run(c) {
      yield* until(c, () => gateOpen(c), 0, FOREVER, 'the gate to open');
      const sx = stoneX(c);
      yield* runJump(c, sx - 3, sx - 0.9, sx + 2.5); // a running hop over the stone
      if (tileX(c.me) < sx + 1) yield* go(c, sx + 2.5); // landed on top: walk off the far side
    },
  },
  {
    say: 'Pushing the stone back through the gate onto the scale',
    done: (c) => stoneHome(c),
    *run(c) {
      yield* until(c, () => gateOpen(c), 0, FOREVER, 'the gate to open');
      yield* until(c, () => stoneX(c) <= 11.1 || tileX(c.me) < 12.4, IN_LEFT, 1800, 'the stone to reach the scale');
    },
  },
  {
    say: 'Back through the gate to my door',
    done: (c) => across(c.me),
    *run(c) {
      yield* go(c, 20);
    },
  },
  goHome(37),
];

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Through the gate to melt the ice',
    done: (c) => iceGone(c),
    *run(c) {
      yield* until(c, () => gateOpen(c), 0, FOREVER, 'the gate to open');
      yield* go(c, 21);
      yield* until(c, () => iceGone(c), IN_RIGHT, 300, 'the ice to melt');
    },
  },
  {
    say: 'Back to my lava to keep the wind for Earth',
    done: (c) => onLavaKey(c.me) || stoneHome(c),
    *run(c) {
      yield* until(c, () => gateOpen(c), 0, FOREVER, 'the gate to open');
      yield* go(c, 1);
    },
  },
  {
    say: 'Keeping the wind up until the stone is on the scale',
    done: (c) => stoneHome(c),
    *run(c) {
      yield* until(c, () => stoneHome(c), 0, FOREVER, 'Earth to bring the stone');
    },
  },
  {
    say: 'Through the gate behind Earth',
    done: (c) => across(c.me),
    *run(c) {
      yield* until(c, () => across(P(c, 'earth')) && gateOpen(c), 0, FOREVER, 'Earth to get through');
      yield* go(c, 20);
    },
  },
  goHome(36),
];

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Holding the gate up in the wind until Fire and Earth are through',
    done: (c) => across(P(c, 'fire')) && across(P(c, 'earth')) && stoneHome(c),
    *run(c) {
      yield* hover(c, () => across(P(c, 'fire')) && across(P(c, 'earth')) && stoneHome(c));
    },
  },
  goHome(4),
];

// ---- Shortcuts that must fail -------------------------------------------------------------

// Nobody fetches the stone: Earth keeps the wind, Fire melts the ice and comes back to keep it,
// Earth goes home, and then Fire runs from her lava for the gate.
const noStoneEarth = function* (c) {
  yield* go(c, 11);
  yield* until(c, () => iceGone(c) && onLavaKey(P(c, 'fire')), 0, 3000, 'Fire back in her lava');
  yield* go(c, 37);
  yield* until(c, () => false, 0, FOREVER);
};
const noStoneFire = function* (c) {
  yield* until(c, () => gateOpen(c), 0, 3000, 'the gate');
  yield* go(c, 21);
  yield* until(c, () => iceGone(c), IN_RIGHT, 300, 'the ice');
  yield* go(c, 1);
  yield* until(c, () => tileX(P(c, 'earth')) > 30, 0, 3000, 'Earth home');
  yield* go(c, 36); // the wind dies the moment she steps off: can she beat the gate?
  yield* until(c, () => false, 0, FOREVER);
};
const airHolds = function* (c) {
  yield* hover(c, () => false);
};

// Fire, already across, stands under the gate as it shuts so Earth can follow her through.
const headFire = function* (c) {
  yield* until(c, () => gateOpen(c), 0, 3000, 'the gate');
  yield* go(c, 21);
  yield* until(c, () => iceGone(c), IN_RIGHT, 300, 'the ice');
  yield* go(c, 16.5); // stand in the gateway
  yield* until(c, () => false, 0, FOREVER);
};
const headEarth = function* (c) {
  yield* go(c, 11);
  yield* until(c, () => iceGone(c) && Math.abs(tileX(P(c, 'fire')) - 16.5) < 0.3, 0, 3000, 'Fire under the gate');
  yield* until(c, () => c.ent('gate').s.open < 32, IN_RIGHT, 600, 'the wind to die');
  yield* until(c, () => tileX(c.me) > 20, IN_RIGHT, 1200, 'Earth to get past Fire under the gate');
  yield* go(c, 37);
  yield* until(c, () => false, 0, FOREVER);
};

export const solutions = {
  sets: [{
    elements: ['fire', 'earth', 'air'],
    companions: { fire, earth, air },
    shortcuts: [
      { name: 'Nobody fetches the stone: Fire runs from her lava for the gate', scripts: { fire: noStoneFire, earth: noStoneEarth, air: airHolds } },
      { name: 'Fire holds the shutting gate on her head for Earth', scripts: { fire: headFire, earth: headEarth, air: airHolds } },
    ],
  }],
};
