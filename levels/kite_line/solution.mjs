// Kite Line: the solution as each player's steps (see docs/SOLUTIONS.md).
//
// The gate (x=16, in a tunnel one tile high) is wired to one thing only: the kite plate hung
// at the very top of the breeze shaft (x=7, rows 4-17). Nobody but Air rides a 0.9 breeze, so
// the gate is open exactly while Air hangs up there AND the breeze blows. The breeze blows while
// something holds either of its two plates: the scale (x=4, heavy: Earth or the stone) or the
// lava key (x=1-2, over Fire's lava: Fire, or the stone floating there). The outer door (x=32)
// in front of Fire's and Earth's exits is wired to the scale inverted: open only while nothing
// heavy stands on the scale. So the stone has to end in the lava, not on the scale.
import { FOREVER, IN_LEFT, IN_RIGHT, TILE, go, goHome, jump, runJump, until } from '../../kit.mjs';

const P = (c, el) => c.player(el);
const W2 = { fire: 11, water: 11, earth: 13, air: 10 };
const tileX = (p) => (p.x + W2[p.element]) / TILE;
const iceGone = (c) => c.ent('ice').s.gone === 1;
const gateOpen = (c) => c.ent('gate').s.open >= 32;
const stoneX = (c) => c.ent('stone').s.x / TILE;
// The stone keeps the wind: on the scale (x=4) or in the lava beyond it.
const stoneHome = (c) => stoneX(c) <= 4.5;
// The stone floats in Fire's lava, on the lava key.
const stoneInLava = (c) => stoneX(c) <= 2.1;
const onLavaKey = (p) => tileX(p) < 2.6 && p.grounded === 1;
const across = (p) => tileX(p) > 18.5;
// Stay in the middle of the breeze column (x=7) until pred(): Air rides to the top and hangs there.
function* hover(c, pred) {
  while (!pred()) {
    const d = 7.5 * TILE - c.cx;
    yield Math.abs(d) < 3 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
}

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Standing on the scale to keep the wind up',
    done: (c) => iceGone(c) || stoneHome(c),
    *run(c) {
      yield* go(c, 4.5);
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
      if (!c.ent('gem_earth').s.gone) { yield* go(c, 25); yield* jump(c, 0); } // my gem, on the way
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
      yield* until(c, () => stoneX(c) <= 4.1 || tileX(c.me) < 5.45, IN_LEFT, 1800, 'the stone to reach the scale');
    },
  },
  {
    say: 'Waiting for Fire to come out of her lava and past me',
    done: (c) => tileX(P(c, 'fire')) > tileX(c.me) + 0.8 || stoneInLava(c),
    *run(c) {
      yield* until(c, () => tileX(P(c, 'fire')) > tileX(c.me) + 0.8, 0, FOREVER, 'Fire to get past');
    },
  },
  {
    say: "Pushing the stone on, off the scale and into Fire's lava",
    done: (c) => stoneInLava(c),
    *run(c) {
      yield* until(c, () => stoneX(c) <= 2.0 || tileX(c.me) < 3.43, IN_LEFT, 1200, 'the stone to reach the lava');
    },
  },
  {
    say: 'Back through the gate behind Fire',
    done: (c) => across(c.me),
    *run(c) {
      yield* until(c, () => across(P(c, 'fire')) && gateOpen(c), 0, FOREVER, 'Fire to get through');
      yield* go(c, 20);
    },
  },
  goHome(35),
];

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Through the gate to melt the ice',
    done: (c) => iceGone(c),
    *run(c) {
      yield* until(c, () => gateOpen(c), 0, FOREVER, 'the gate to open');
      yield* go(c, 20);
      if (!c.ent('gem_fire').s.gone) yield* jump(c, 0); // my gem, under the roof
      yield* go(c, 21);
      yield* until(c, () => iceGone(c), IN_RIGHT, 300, 'the ice to melt');
    },
  },
  {
    say: 'Back to my lava to keep the wind for Earth',
    done: (c) => onLavaKey(c.me) || stoneHome(c),
    *run(c) {
      yield* until(c, () => gateOpen(c), 0, FOREVER, 'the gate to open');
      yield* go(c, 1.5);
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
    say: 'Out of my lava, over the stone and Earth, to wait by the gate',
    done: (c) => tileX(c.me) > 6.6 || stoneInLava(c),
    *run(c) {
      yield* runJump(c, 1.0, 2.2, 7.5);
      if (tileX(c.me) < 6.6) yield* go(c, 7.5); // landed on Earth's head: walk off
    },
  },
  {
    say: 'Through the gate once the stone floats in my lava',
    done: (c) => across(c.me),
    *run(c) {
      yield* until(c, () => stoneInLava(c) && gateOpen(c), 0, FOREVER, 'the stone to reach the lava');
      yield* go(c, 20);
    },
  },
  goHome(37),
];

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Riding up to my gem on the ledge halfway up the shaft',
    done: (c) => c.ent('gem_air').s.gone === 1,
    *run(c) {
      yield* hover(c, () => c.me.y <= 9 * TILE);
      yield* until(c, () => c.ent('gem_air').s.gone === 1, IN_RIGHT, 240, 'Air to step onto her ledge');
    },
  },
  {
    say: 'Holding the gate up in the wind until Fire and Earth are through',
    done: (c) => across(P(c, 'fire')) && across(P(c, 'earth')) && stoneInLava(c),
    *run(c) {
      yield* hover(c, () => across(P(c, 'fire')) && across(P(c, 'earth')) && stoneInLava(c));
    },
  },
  goHome(5),
];

// ---- Shortcuts that must fail -------------------------------------------------------------

const airHolds = function* (c) {
  yield* hover(c, () => false);
};
const forever = function* (c) {
  yield* until(c, () => false, 0, FOREVER);
};

// Nobody fetches the stone: Earth keeps the wind, Fire melts the ice and comes back to keep it,
// Earth goes home, and then Fire runs from her lava for the gate.
const noStoneEarth = function* (c) {
  yield* go(c, 4.5);
  yield* until(c, () => iceGone(c) && onLavaKey(P(c, 'fire')), 0, 3000, 'Fire back in her lava');
  yield* go(c, 35);
  yield* forever(c);
};
const noStoneFire = function* (c) {
  yield* until(c, () => gateOpen(c), 0, 3000, 'the gate');
  yield* go(c, 21);
  yield* until(c, () => iceGone(c), IN_RIGHT, 300, 'the ice');
  yield* go(c, 1.5);
  yield* until(c, () => tileX(P(c, 'earth')) > 30, 0, 3000, 'Earth home');
  yield* go(c, 37); // the wind dies the moment she steps off: can she beat the gate?
  yield* forever(c);
};

// Fire, already across, stands under the gate as it shuts so Earth can follow her through.
const headFire = function* (c) {
  yield* until(c, () => gateOpen(c), 0, 3000, 'the gate');
  yield* go(c, 21);
  yield* until(c, () => iceGone(c), IN_RIGHT, 300, 'the ice');
  yield* go(c, 18.5);
  yield* until(c, () => tileX(c.me) < 16.6, IN_LEFT, 200, 'Fire to step into the gateway'); // stand in the gateway
  yield* forever(c);
};
const headEarth = function* (c) {
  yield* go(c, 4.5);
  yield* until(c, () => iceGone(c) && tileX(P(c, 'fire')) < 16.8 && tileX(P(c, 'fire')) > 15.6, 0, 3000, 'Fire under the gate');
  yield* until(c, () => c.ent('gate').s.open < 32, IN_RIGHT, 600, 'the wind to die');
  yield* until(c, () => tileX(c.me) > 20, IN_RIGHT, 1200, 'Earth to get past Fire under the gate');
  yield* go(c, 35);
  yield* forever(c);
};

// The stone is left on the scale (it keeps the wind and the gate, after all): everyone crosses,
// and the outer door, which wants an empty scale, stays shut.
const staysEarth = function* (c) {
  for (const step of earth.slice(0, 4)) yield* step.run(c);
  yield* until(c, () => across(P(c, 'fire')), 0, 3000, 'Fire across');
  yield* go(c, 20);
  yield* go(c, 35);
  yield* forever(c);
};
const staysFire = function* (c) {
  for (const step of fire.slice(0, 4)) yield* step.run(c);
  yield* go(c, 20);
  yield* go(c, 37);
  yield* forever(c);
};

export const solutions = {
  sets: [{
    elements: ['fire', 'earth', 'air'],
    companions: { fire, earth, air },
    shortcuts: [
      { name: 'Nobody fetches the stone: Fire runs from her lava for the gate', scripts: { fire: noStoneFire, earth: noStoneEarth, air: airHolds } },
      { name: 'Fire holds the shutting gate on her head for Earth', scripts: { fire: headFire, earth: headEarth, air: airHolds } },
      { name: 'The stone stays on the scale and everyone walks on to the doors', scripts: { fire: staysFire, earth: staysEarth, air: airHolds } },
    ],
  }],
};
