// Kite Line: the solution as each player's steps (see docs/SOLUTIONS.md).
//
// Two breeze shafts (strength 0.9, which lifts nobody but Air), each with a plate, a "kite", hung at
// its very top. Air rides up and hangs there hands-free while her breeze blows.
// - The near kite (x=7) holds the gate (x=16, in a tunnel one tile high). Its breeze blows while
//   either the scale (x=4, heavy: Earth or the stone) or the lava key (x=1-2, Fire in her lava) is held.
// - The far kite (x=25) holds the outer door (x=32) in front of Fire's and Earth's exits. Its breeze
//   blows from the scale ALONE.
// A corridor along the roof (rows 4-5) joins the tops of the two shafts: Air's road between kites.
// A rock lip (x=3) keeps the stone out of the lava, so it can only ever keep the wind from the scale.
import { FOREVER, IN_LEFT, IN_RIGHT, TILE, go, goHome, jump, runJump, until } from '../../kit.mjs';

const P = (c, el) => c.player(el);
const W2 = { fire: 11, water: 11, earth: 13, air: 10 };
const tileX = (p) => (p.x + W2[p.element]) / TILE;
const iceGone = (c) => c.ent('ice').s.gone === 1;
const gateOpen = (c) => c.ent('gate').s.open >= 32;
const outerOpen = (c) => c.ent('outer').s.open >= 128;
const stoneX = (c) => c.ent('stone').s.x / TILE;
// The stone keeps both winds from the scale (x=4).
const stoneHome = (c) => stoneX(c) <= 4.5;
const onLavaKey = (p) => tileX(p) < 2.6 && p.grounded === 1;
const across = (p) => tileX(p) > 18.5;
const atOuter = (p) => tileX(p) > 28.5;
const upTop = (p) => p.y < 6 * TILE;

// Stay in the middle of a breeze column until pred(): Air rides to the top and hangs there.
function* hover(c, col, pred) {
  while (!pred()) {
    const d = (col + 0.5) * TILE - c.cx;
    yield Math.abs(d) < 3 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
}

// Fire out of her lava, over the rock lip (and the stone or Earth's head if they are there).
function* outOfLava(c) {
  if (tileX(c.me) >= 3.2) return;
  yield* runJump(c, 1.0, 2.0, 6.5);
  if (tileX(c.me) < 5.6) yield* go(c, 6.5);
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
    say: 'Back through the gate to the outer door',
    done: (c) => atOuter(c.me),
    *run(c) {
      yield* until(c, () => gateOpen(c), 0, FOREVER, 'the gate to open');
      yield* go(c, 29);
    },
  },
  {
    say: 'Waiting for Air to open the outer door from the far kite',
    done: (c) => tileX(c.me) > 32.5,
    *run(c) {
      yield* until(c, () => outerOpen(c) && tileX(P(c, 'fire')) > 34, 0, FOREVER, 'the outer door, with Fire through first');
      yield* go(c, 33);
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
      yield* outOfLava(c);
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
    say: 'Out of my lava, over the stone, and through the gate behind Earth',
    done: (c) => across(c.me),
    *run(c) {
      yield* until(c, () => tileX(P(c, 'earth')) > 7, 0, FOREVER, 'Earth to move off');
      yield* outOfLava(c); // over the lip and the stone
      yield* until(c, () => gateOpen(c), 0, FOREVER, 'the gate to open');
      yield* go(c, 20);
    },
  },
  {
    say: 'Waiting at the outer door for Air',
    done: (c) => tileX(c.me) > 33,
    *run(c) {
      yield* go(c, 31);
      yield* until(c, () => outerOpen(c), 0, FOREVER, 'Air to open the outer door');
      yield* go(c, 34);
    },
  },
  goHome(37),
];

const othersHome = (c) => P(c, 'fire').inDoor === 1 && P(c, 'earth').inDoor === 1;

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Riding up to my gem on the ledge halfway up the shaft',
    done: (c) => c.ent('gem_air').s.gone === 1,
    *run(c) {
      yield* hover(c, 7, () => c.me.y <= 9 * TILE);
      yield* until(c, () => c.ent('gem_air').s.gone === 1, IN_RIGHT, 240, 'Air to step onto her ledge');
    },
  },
  {
    say: 'Holding the gate up in the near wind until Fire and Earth are through',
    done: (c) => (across(P(c, 'fire')) && across(P(c, 'earth')) && stoneHome(c)) || tileX(c.me) > 9,
    *run(c) {
      yield* hover(c, 7, () => across(P(c, 'fire')) && across(P(c, 'earth')) && stoneHome(c));
    },
  },
  {
    say: 'Over the roof to the far kite, to hold the outer door',
    done: (c) => othersHome(c),
    *run(c) {
      if (!upTop(c.me)) yield* hover(c, 7, () => upTop(c.me) && c.me.y <= 4 * TILE + 1);
      yield* until(c, () => tileX(c.me) > 24.6, IN_RIGHT, 900, 'Air to cross the roof');
      yield* hover(c, 25, () => othersHome(c));
    },
  },
  goHome(22),
];

// ---- Shortcuts that must fail -------------------------------------------------------------

const forever = function* (c) {
  yield* until(c, () => false, 0, FOREVER);
};
const airNear = function* (c) {
  yield* hover(c, 7, () => false);
};

// Nobody fetches the stone: Earth keeps the wind, Fire melts the ice and comes back to keep it,
// Earth goes on, and then Fire runs from her lava for the gate.
const noStoneEarth = function* (c) {
  yield* go(c, 4.5);
  yield* until(c, () => iceGone(c) && onLavaKey(P(c, 'fire')), 0, 3000, 'Fire back in her lava');
  yield* go(c, 30);
  yield* forever(c);
};
const noStoneFire = function* (c) {
  yield* until(c, () => gateOpen(c), 0, 3000, 'the gate');
  yield* go(c, 21);
  yield* until(c, () => iceGone(c), IN_RIGHT, 300, 'the ice');
  yield* go(c, 1.5);
  yield* until(c, () => tileX(P(c, 'earth')) > 25, 0, 3000, 'Earth across');
  yield* runJump(c, 1.0, 2.0, 6.5); // over the lip: the wind dies the moment she steps off
  yield* go(c, 30); // can she beat the gate?
  yield* forever(c);
};

// Fire, already across, stands under the gate as it shuts so Earth can follow her through.
const headFire = function* (c) {
  yield* until(c, () => gateOpen(c), 0, 3000, 'the gate');
  yield* go(c, 21);
  yield* until(c, () => iceGone(c), IN_RIGHT, 300, 'the ice');
  yield* go(c, 18.5);
  yield* until(c, () => tileX(c.me) < 16.6, IN_LEFT, 200, 'Fire to step into the gateway');
  yield* forever(c);
};
const headEarth = function* (c) {
  yield* go(c, 4.5);
  yield* until(c, () => iceGone(c) && tileX(P(c, 'fire')) < 16.8 && tileX(P(c, 'fire')) > 15.6, 0, 3000, 'Fire under the gate');
  yield* until(c, () => c.ent('gate').s.open < 32, IN_RIGHT, 600, 'the wind to die');
  yield* until(c, () => tileX(c.me) > 20, IN_RIGHT, 1200, 'Earth to get past Fire under the gate');
  yield* forever(c);
};

// The far wind kept by Earth on the scale instead of the stone: Fire goes on alone (she melts the
// ice and waits at the outer door), Air crosses the roof to the far kite, and Fire walks home.
// Earth is left on the scale behind a gate nobody holds any more.
const earthKeepsFar = {
  earth: function* (c) {
    yield* go(c, 4.5);
    yield* until(c, () => P(c, 'fire').inDoor === 1, 0, 4000, 'Fire home');
    yield* go(c, 35); // and now Earth tries to follow
    yield* forever(c);
  },
  fire: function* (c) {
    yield* until(c, () => gateOpen(c), 0, 3000, 'the gate');
    yield* go(c, 21);
    yield* until(c, () => iceGone(c), IN_RIGHT, 300, 'the ice');
    yield* go(c, 31);
    yield* until(c, () => outerOpen(c), 0, 3000, 'the outer door');
    yield* go(c, 37);
    yield* forever(c);
  },
  air: function* (c) {
    yield* hover(c, 7, () => tileX(P(c, 'fire')) > 30);
    yield* until(c, () => tileX(c.me) > 24.6, IN_RIGHT, 900, 'the roof');
    yield* hover(c, 25, () => P(c, 'fire').inDoor === 1);
    yield* until(c, () => tileX(c.me) < 8, IN_LEFT, 900, 'back to the near kite'); // and back for Earth
    yield* hover(c, 7, () => false);
  },
};

// Fire holds the outer door on her head early: Earth keeps both winds from the scale, Air opens the
// outer door from the far kite, Fire stands under it, and Air goes back to the near kite. The door
// rests on Fire, but Earth still cannot leave the scale without the wind dying behind him.
const outerHold = {
  earth: function* (c) {
    yield* go(c, 4.5);
    yield* until(c, () => tileX(P(c, 'air')) < 8 && P(c, 'air').y < 5 * TILE && c.ent('outer').s.open > 0 && c.ent('outer').s.open < 128, 0, 4000, 'the outer door held on Fire and Air back');
    yield* go(c, 35);
    yield* forever(c);
  },
  fire: function* (c) {
    yield* until(c, () => gateOpen(c), 0, 3000, 'the gate');
    yield* go(c, 21);
    yield* until(c, () => iceGone(c), IN_RIGHT, 300, 'the ice');
    yield* go(c, 31);
    yield* until(c, () => outerOpen(c), 0, 3000, 'the outer door');
    yield* go(c, 32.5); // stand in the doorway
    yield* forever(c);
  },
  air: function* (c) {
    yield* hover(c, 7, () => tileX(P(c, 'fire')) > 30);
    yield* until(c, () => tileX(c.me) > 24.6, IN_RIGHT, 900, 'the roof');
    yield* hover(c, 25, () => outerOpen(c) && Math.abs(tileX(P(c, 'fire')) - 32.5) < 0.3);
    yield* until(c, () => tileX(c.me) < 8, IN_LEFT, 900, 'back to the near kite');
    yield* hover(c, 7, () => false);
  },
};

export const solutions = {
  sets: [{
    elements: ['fire', 'earth', 'air'],
    companions: { fire, earth, air },
    shortcuts: [
      { name: 'Nobody fetches the stone: Fire runs from her lava for the gate', scripts: { fire: noStoneFire, earth: noStoneEarth, air: airNear } },
      { name: 'Fire holds the shutting gate on her head for Earth', scripts: { fire: headFire, earth: headEarth, air: airNear } },
      { name: 'Earth keeps the far wind from the scale instead of the stone', scripts: earthKeepsFar },
      { name: 'Fire holds the outer door on her head, so the far kite is not needed at the end', scripts: outerHold },
    ],
  }],
};
