// Sky Key: Earth is the key, and both locks hang at the top of an updraft. Each round one player
// carries Earth up into the lock while the third starts the wind and runs the gate it holds open.
import { FOREVER, IN_LEFT, IN_RIGHT, TILE, climbOnto, go, goHome, gone, holdAt, interact, jump, runJump, until } from '../../kit.mjs';

const on = (c, id) => c.ent(id).s.on === 1;
const open = (c, id) => c.ent(id).s.open >= 90;
const P = (c, el) => c.player(el);
const tileX = (c, el) => (P(c, el).x + 12) / TILE;
const upstairs = (c, el) => P(c, el).y < 13 * TILE && P(c, el).x > 4 * TILE; // upper hall (not shaft 1)
const pastGate1 = (c, el) => tileX(c, el) > 31 || upstairs(c, el);
const pastGate2 = (c, el) => upstairs(c, el) && tileX(c, el) < 10;
const firePit = (c) => {
  const f = P(c, 'fire');
  return tileX(c, 'fire') > 27.9 && tileX(c, 'fire') < 29.1 && f.y > 13 * TILE && f.y < 15 * TILE && f.grounded === 1;
};
const earthOn = (c, carrier) => {
  const e = P(c, 'earth'), k = P(c, carrier);
  return Math.abs(e.y + 30 - k.y) < 3 && Math.abs(e.x - k.x) < 20;
};

// Up the gratings in the right room to the upper hall (rows 17, 15, 13).
function* climbRoom(c, x = 35) {
  yield* go(c, x);
  for (const row of [17, 15, 13]) {
    if (c.bottom <= row * TILE) continue;
    yield* jump(c, 0);
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on a grating');
  }
}
// Over the sludge under a gate, going right (gate 1) or left (gate 2).
function* overGate1(c) { yield* runJump(c, 27, 29, 32); }
function* overGate2(c) { yield* runJump(c, 13, 11, 8); }

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Standing in the wind shaft for Earth to climb on',
    done: (c) => earthOn(c, 'air') || pastGate1(c, 'fire'),
    *run(c) {
      yield* go(c, 2);
      yield* until(c, () => earthOn(c, 'air'), 0, FOREVER, 'Earth on my head');
    },
  },
  {
    say: 'Carrying Earth up into the lock until Fire is through',
    done: (c) => pastGate1(c, 'fire'),
    *run(c) {
      yield* holdAt(c, 2, () => pastGate1(c, 'fire'), FOREVER, 'Fire through gate 1');
    },
  },
  {
    say: 'Waiting for the gate to be opened from the far side',
    done: (c) => pastGate1(c, 'air'),
    *run(c) {
      yield* until(c, () => !on(c, 'wind1') && c.me.grounded === 1 && !earthOn(c, 'air'), 0, FOREVER, 'the wind to stop and Earth to get off');
      yield* until(c, () => open(c, 'gate1'), 0, FOREVER, 'gate 1 to be opened');
      yield* overGate1(c);
    },
  },
  {
    say: 'Taking my gem at the top of the stairwell',
    done: (c) => gone(c, 'gem_air') || (upstairs(c, 'air') && tileX(c, 'air') < 29),
    *run(c) {
      if (c.bottom > 13 * TILE) yield* climbRoom(c, 36);
      yield* go(c, 38);
      yield* jump(c, 0);
    },
  },
  {
    say: 'Going up to the turbine',
    done: (c) => upstairs(c, 'air') && tileX(c, 'air') < 17,
    *run(c) {
      if (c.bottom > 13 * TILE && c.bottom <= 15 * TILE && c.tx > 27.5 && c.tx < 29) {
        yield* jump(c, -1, { steerUntil: 26.5 }); // fell in the pit: out again
      } else if (c.tx > 29) {
        if (c.bottom > 13 * TILE) yield* climbRoom(c, 36);
        yield* runJump(c, 31, 29.6, 26); // over the gale pit
      }
      yield* go(c, 16);
    },
  },
  {
    say: 'Starting the gale and waiting for Earth to reach the lock',
    done: (c) => pastGate2(c, 'air'),
    *run(c) {
      // Touch the turbine only while Earth rides on Fire; otherwise stand off it so the gale dies
      // and anyone it took up comes back down.
      while (!on(c, 'lock2')) {
        if (earthOn(c, 'fire')) yield* go(c, 12);
        else if (c.tx < 15.6) yield* go(c, 16);
        yield 0;
      }
      yield* until(c, () => open(c, 'gate2'), 0, 60, 'gate 2 open');
      yield* overGate2(c);
    },
  },
  {
    say: 'Opening gate 2 for the others',
    done: (c) => on(c, 'open2'),
    *run(c) {
      yield* go(c, 5);
      yield* interact(c);
    },
  },
  goHome(6),
];

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Climbing onto Air in the wind shaft',
    done: (c) => earthOn(c, 'air') || pastGate1(c, 'fire'),
    *run(c) {
      yield* until(c, () => tileX(c, 'air') < 3, 0, FOREVER, 'Air in the shaft');
      yield* climbOnto(c, 'air', 1);
    },
  },
  {
    say: 'Riding up into the lock',
    done: (c) => pastGate1(c, 'fire'),
    *run(c) { yield* until(c, () => pastGate1(c, 'fire'), 0, FOREVER, 'Fire through gate 1'); },
  },
  {
    say: 'Coming down and going through gate 1',
    done: (c) => pastGate1(c, 'earth'),
    *run(c) {
      yield* until(c, () => !on(c, 'wind1') && c.me.grounded === 1 && P(c, 'air').grounded === 1, 0, FOREVER, 'landing');
      if (!gone(c, 'gem_earth')) {
        yield* go(c, 12);
        yield* jump(c, 0); // my gem, a hop up over the hall floor
      }
      yield* until(c, () => open(c, 'gate1') && pastGate1(c, 'air'), 0, FOREVER, 'gate 1 open and Air through');
      yield* overGate1(c);
    },
  },
  {
    say: 'Going up to the gale shaft',
    done: (c) => earthOn(c, 'fire') || pastGate2(c, 'air'),
    *run(c) {
      yield* until(c, () => firePit(c), 0, FOREVER, 'Fire in the gale pit');
      yield* climbRoom(c, 35);
      yield* go(c, 29);
      yield* until(c, () => earthOn(c, 'fire'), IN_LEFT, 120, 'dropping onto Fire in the pit');
    },
  },
  {
    say: 'Riding up into the second lock',
    done: (c) => pastGate2(c, 'air'),
    *run(c) { yield* until(c, () => pastGate2(c, 'air'), 0, FOREVER, 'Air through gate 2'); },
  },
  {
    say: 'Coming down and going home',
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      yield* until(c, () => !on(c, 'wind2') && c.me.grounded === 1, 0, FOREVER, 'landing');
      if (c.bottom > 13 * TILE) yield* jump(c, -1, { steerUntil: 26.5 });
      yield* until(c, () => open(c, 'gate2'), 0, FOREVER, 'gate 2 open');
      yield* overGate2(c);
      yield* go(c, 7);
    },
  },
];

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Taking my gem in the hall',
    done: (c) => gone(c, 'gem_fire') || on(c, 'start1') || pastGate1(c, 'fire'),
    *run(c) {
      yield* go(c, 23);
      yield* jump(c, 0);
    },
  },
  {
    say: 'Starting the wind, then running for gate 1',
    done: (c) => pastGate1(c, 'fire'),
    *run(c) {
      yield* go(c, 19);
      yield* until(c, () => earthOn(c, 'air') && tileX(c, 'air') < 3, 0, FOREVER, 'Earth on Air in the shaft');
      yield* interact(c);
      yield* go(c, 27);
      yield* until(c, () => open(c, 'gate1'), 0, 200, 'gate 1 to open');
      yield* overGate1(c);
    },
  },
  {
    say: 'Opening gate 1 for the others',
    done: (c) => on(c, 'open1'),
    *run(c) {
      yield* go(c, 35);
      yield* interact(c);
    },
  },
  {
    say: 'Going up and into the gale shaft',
    done: (c) => earthOn(c, 'fire') || pastGate2(c, 'air'),
    *run(c) {
      yield* until(c, () => upstairs(c, 'air') && tileX(c, 'air') < 17, 0, FOREVER, 'Air to go by');
      yield* climbRoom(c, 37);
      yield* go(c, 28);
      yield* until(c, () => earthOn(c, 'fire'), 0, FOREVER, 'Earth on my head');
    },
  },
  {
    say: 'Carrying Earth up into the second lock',
    done: (c) => pastGate2(c, 'air'),
    *run(c) { yield* holdAt(c, 28.5, () => pastGate2(c, 'air'), FOREVER, 'Air through gate 2'); },
  },
  {
    say: 'Coming down and going home',
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      yield* until(c, () => !on(c, 'wind2') && c.me.grounded === 1 && !earthOn(c, 'fire'), 0, FOREVER, 'landing, and Earth off my head');
      yield* until(c, () => tileX(c, 'earth') < 24, 0, FOREVER, 'Earth to lead');
      if (c.bottom > 13 * TILE) yield* jump(c, -1, { steerUntil: 26.5 });
      yield* until(c, () => open(c, 'gate2'), 0, FOREVER, 'gate 2 open');
      yield* until(c, () => tileX(c, 'earth') < 9, 0, FOREVER, 'Earth through gate 2');
      yield* overGate2(c);
      yield* go(c, 8);
    },
  },
];

// Plays a list of companion steps as a plain script: always the first step that is not done.
function* playSteps(c, steps) {
  for (;;) {
    const s = steps.find((st) => !st.done(c));
    if (s) yield* s.run(c);
    yield 0;
  }
}

// --- Shortcuts that must fail -------------------------------------------------------------------

// 1. Air starts the first wind itself and Fire just waits at the gate: Air runs from the button
//    back to the shaft, Earth climbs on beside it, and Air steps in. The wind runs out first.
const s1air = function* (c) {
  yield* go(c, 19);
  yield* interact(c);
  yield* go(c, 3);
  yield* until(c, () => earthOn(c, 'air'), 0, 300, 'Earth on my head');
  yield* go(c, 2, { tol: 4 });
  yield* playSteps(c, air.slice(1));
};
const s1earth = function* (c) {
  yield* go(c, 5);
  yield* until(c, () => on(c, 'start1') && tileX(c, 'air') < 4.2 && P(c, 'air').grounded === 1, 0, FOREVER, 'Air back by the shaft');
  yield* climbOnto(c, 'air', 1);
  yield* playSteps(c, earth.slice(1));
};
const s1fire = function* (c) {
  yield* go(c, 27);
  yield* until(c, () => open(c, 'gate1'), 0, FOREVER, 'gate 1 to open while I wait at it');
  yield* overGate1(c);
  yield* playSteps(c, fire.slice(1));
};

// 2. Fire skips the toggle and holds gate 1 on his head as the stack comes down; the others try
//    to walk through under him. The sludge under the gate leaves nobody room to pass.
const s2walk = (el) => function* (c) {
  // ride the first wind as intended, then walk at the held gate
  const steps = el === 'air' ? air : earth;
  while (!pastGate1(c, 'fire')) { const s = steps.find((st) => !st.done(c)); if (s) yield* s.run(c); yield 0; }
  yield* until(c, () => !on(c, 'wind1') && c.me.grounded === 1 && P(c, 'earth').grounded === 1, 0, FOREVER, 'landing');
  if (el === 'earth') yield* go(c, 8);
  yield* until(c, () => c.ent('gate1').s.open > 0, 0, FOREVER, 'gate 1 held up');
  if (el === 'air') yield* until(c, () => tileX(c, 'earth') > 26, 0, FOREVER, 'Earth first');
  yield* runJump(c, 26, 29, 33);
  yield* playSteps(c, steps.slice(3));
};
const s2fire2 = function* (c) {
  yield* fire[0].run(c);
  yield* fire[1].run(c);
  // turn round and stand at the gate's far edge, over the sludge, until it comes down on me
  yield* go(c, 30.75, { tol: 1 });
  yield* until(c, () => false, 0, FOREVER, 'holding gate 1 on my head');
};

// 3. Round two the familiar way round: Air carries Earth up the gale and Fire waits at gate 2.
//    Only Air can touch the turbine, and its 2.5 s run-down is spent before Air is back at the
//    shaft with Earth on its head.
const toRound2 = (steps, n) => function* (c) {
  while (true) { const s = steps.slice(0, n).find((st) => !st.done(c)); if (!s) break; yield* s.run(c); yield 0; }
};
const s3airFull = function* (c) {
  yield* toRound2(air, 5)(c);                 // through round one and up to the turbine
  yield* until(c, () => tileX(c, 'earth') > 28.9 && upstairs(c, 'earth') && P(c, 'earth').grounded === 1, 0, FOREVER, 'Earth waiting by the shaft');
  yield* go(c, 12);                            // start the gale
  yield* go(c, 27.5);                          // back to the shaft, left of it
  yield* until(c, () => earthOn(c, 'air'), 0, 300, 'Earth on my head');
  yield* until(c, () => c.tx > 28.3, IN_RIGHT, 60, 'into the gale');
  yield* holdAt(c, 28.5, () => pastGate2(c, 'fire'), FOREVER, 'Fire through gate 2');
  yield* playSteps(c, air.slice(5));
};
const s3earth = function* (c) {
  yield* toRound2(earth, 3)(c);
  yield* until(c, () => upstairs(c, 'air'), 0, FOREVER, 'Air upstairs');
  yield* climbRoom(c, 35);
  yield* runJump(c, 31, 29.6, 29.6);
  yield* go(c, 29.5);
  yield* until(c, () => tileX(c, 'air') < 28.2 && tileX(c, 'air') > 26.8 && on(c, 'wind2'), 0, FOREVER, 'Air back beside the shaft');
  yield* climbOnto(c, 'air', 1);
  yield* until(c, () => on(c, 'lock2') || !on(c, 'wind2'), 0, FOREVER, 'the lock');
  yield* until(c, () => false, 0, FOREVER, 'riding');
};
const s3fire = function* (c) {
  yield* toRound2(fire, 3)(c);
  yield* climbRoom(c, 37);
  yield* until(c, () => upstairs(c, 'air') && tileX(c, 'air') < 17 && upstairs(c, 'earth'), 0, FOREVER, 'the others upstairs');
  yield* runJump(c, 31, 29.6, 26);
  yield* go(c, 15);
  yield* until(c, () => open(c, 'gate2'), 0, FOREVER, 'gate 2 to open');
  yield* overGate2(c);
  yield* go(c, 8);
};

// Recovery: Fire presses the button and dawdles, so the wind dies with the stack in the air and
// gate 1 shuts. Air and Earth come down where they went up, and Fire simply starts it again.
const recFire = function* (c) {
  yield* go(c, 19);
  yield* until(c, () => earthOn(c, 'air') && tileX(c, 'air') < 3, 0, FOREVER, 'Earth on Air in the shaft');
  yield* interact(c);
  yield* until(c, () => on(c, 'lock1'), 0, 400, 'the key in the lock');
  yield* until(c, () => !on(c, 'wind1'), 0, 600, 'the wind to die (I missed it)');
  yield* playSteps(c, fire);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'earth', 'air'],
      companions: { fire, earth, air },
      shortcuts: [
        { name: 'Air starts the first wind itself while Fire waits at gate 1', scripts: { fire: s1fire, earth: s1earth, air: s1air } },
        { name: 'Fire holds gate 1 on his head instead of opening it', scripts: { fire: s2fire2, earth: s2walk('earth'), air: s2walk('air') } },
        { name: 'Air carries Earth up the gale and Fire waits at gate 2', scripts: { fire: s3fire, earth: s3earth, air: s3airFull } },
      ],
    },
  ],
  roles: {
    'fire,earth,air': {
      air: 'Carries Earth up into the first lock, then starts the gale and runs the second gate.',
      earth: 'The key: rides up into both locks, first on Air, then on Fire.',
      fire: 'Starts the first wind and runs its gate, then carries Earth up the gale.',
    },
  },
};
