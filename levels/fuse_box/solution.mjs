// Fuse Box: the solution, written as each player's steps (see docs/SOLUTIONS.md). The same steps
// record the replay `node kit.mjs check fuse_box` tests, play as computer partners, and are reused
// by recovery.mjs after each scripted mistake.
import { FOREVER, IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, gone, goHome, jump, until, wait } from '../../kit.mjs';

const W = { fire: 22, water: 22, air: 20, earth: 26 };
/** centre of a player, in the tile numbers go() takes (go(c, 12) stops at 12.0) */
export const at = (c, el) => (c.player(el).x + W[el] / 2) / TILE - 0.5;
const on = (c, id) => c.ent(id).s.on === 1;
/** Fire has melted the ice plug over Air's pit */
const lit = (c) => gone(c, 'plug');
const open = (c, id) => c.ent(id).s.open >= 60; // the mouths are 64 px wide
const LAST = 7; // ice0 .. ice7, west to east
const lakeFrozen = (c) => { for (let k = 0; k <= LAST; k++) if (!on(c, `ice${k}`)) return false; return true; };
/** ticks before the near end of the lake thaws */
const iceLeft = (c) => (on(c, 'ice0') ? c.ent('ice0').s.t ?? 0 : 0);
const west = (x) => x < 9.6;
const grounded = (c, el) => c.player(el).grounded === 1;
/** Air is down in her pit, on the plate */
const inPit = (c) => c.player('air').y > 18.4 * TILE;
/** Water has come through the far door into the lake: the last phase is under way or over */
const waterIn = (c) => at(c, 'water') < 32.6;
/** the run home has begun: Water has let go and is inside */
const homeRun = (c) => lit(c) && !on(c, 'seat') && waterIn(c);

// ---------------------------------------------------------------- Fire: the one who meets the ice
/** @type {import('../../kit.mjs').Companion} */
export const fire = [
  {
    say: 'Waiting at the lake',
    done: (c) => !west(at(c, 'fire')) || lit(c),
    *run(c) {
      yield* go(c, 9);
      // the lake is frozen and the near door has opened: Water has let go of her pad
      yield* until(c, () => open(c, 'near_mouth') && on(c, 'ice0'), 0, FOREVER, 'Water to freeze the lake and let go');
      yield* go(c, 10.5, { noHop: true });
    },
  },
  {
    say: 'Running the lake ahead of the thaw',
    done: (c) => at(c, 'fire') > 29.6 || lit(c),
    *run(c) {
      yield* go(c, 30, { noHop: true });
    },
  },
  {
    say: "Melting the ice over Air's pit",
    done: (c) => lit(c),
    *run(c) {
      yield* until(c, () => lit(c), IN_RIGHT, 600, 'the plug to melt');
    },
  },
  {
    say: 'Walking back while the ice is held, to let Air in',
    done: (c) => west(at(c, 'fire')),
    *run(c) {
      // past the plug there is only the ledge over Air's pit of mist, then water: I can't get out
      // of her way in here, so I go back out and let her in
      yield* until(c, () => on(c, 'seat') && lakeFrozen(c), 0, FOREVER, 'Water to freeze the lake again');
      yield* go(c, 12, { noHop: true });
      yield* until(c, () => open(c, 'near_mouth'), 0, FOREVER, 'Water to let go');
      yield* go(c, 8, { noHop: true });
    },
  },
  {
    say: 'Taking my gem',
    done: (c) => gone(c, 'gem_fire'),
    *run(c) {
      yield* go(c, 3);
      yield* jump(c, 0);
    },
  },
  goHome(4),
];

// ---------------------------------------------------------------- Air: the second key
/** @type {import('../../kit.mjs').Companion} */
export const air = [
  {
    say: 'Taking my gem',
    done: (c) => gone(c, 'gem_air'),
    *run(c) {
      yield* go(c, 7);
      yield* jump(c, 0);
    },
  },
  {
    say: 'Waiting for Fire to melt the ice and come back',
    done: (c) => at(c, 'air') > 11.8 || waterIn(c),
    *run(c) {
      yield* go(c, 6);
      yield* until(c, () => lit(c) && at(c, 'fire') < 5.5 && open(c, 'near_mouth') && on(c, 'ice0'), 0, FOREVER, 'Fire out of the lake');
      yield* go(c, 12, { noHop: true });
    },
  },
  {
    say: 'Running the lake to my pit',
    done: (c) => inPit(c) || waterIn(c),
    *run(c) {
      yield* go(c, 31, { noHop: true });
      // down through the ledge into my mist, onto the plate
      yield* until(c, () => inPit(c) && c.me.grounded === 1, IN_DOWN, 120, 'down into the pit');
    },
  },
  {
    say: 'Holding the far door from my pit until Water is in',
    done: (c) => homeRun(c) && !inPit(c),
    *run(c) {
      yield* until(c, () => on(c, 'seat') && lakeFrozen(c), 0, FOREVER, 'Water to freeze the lake again');
      yield* until(c, () => !on(c, 'seat'), 0, FOREVER, 'Water to let go');
      // my plate holds the far door open while she walks in from the bank
      yield* until(c, () => waterIn(c) || on(c, 'seat'), 0, FOREVER, 'Water through the far door');
      // then up through the ledge and run, if the ice will last the run (else stay: she freezes again)
      if (!waterIn(c) || iceLeft(c) < 230) return;
      yield* until(c, () => !inPit(c) && c.me.grounded === 1, IN_JUMP, 60, 'out of the pit');
      yield* go(c, 29, { noHop: true });
    },
  },
  {
    say: 'Running home into the thaw',
    done: (c) => west(at(c, 'air')),
    *run(c) {
      yield* go(c, 7, { noHop: true });
    },
  },
  goHome(2),
];

// ---------------------------------------------------------------- Water: the freezer
/** @type {import('../../kit.mjs').Companion} */
export const water = [
  {
    say: 'Taking my gem',
    done: (c) => gone(c, 'gem_water'),
    *run(c) {
      yield* go(c, 36);
      yield* jump(c, 0);
    },
  },
  {
    say: 'Freezing the lake, and letting go to let Fire in',
    done: (c) => at(c, 'fire') > 11.8 || lit(c),
    *run(c) {
      yield* go(c, 38);
      yield* until(c, () => lakeFrozen(c) && at(c, 'fire') > 8.6 && grounded(c, 'fire'), 0, FOREVER, 'the ice, and Fire at the door');
      yield* go(c, 36);
      // if the ice runs out before he goes in, freeze it again (the step starts over)
      yield* until(c, () => at(c, 'fire') > 11.8 || !on(c, 'ice0'), 0, FOREVER, 'Fire into the lake');
    },
  },
  {
    say: 'Freezing it again so Fire can walk back, and letting go to let Air in',
    done: (c) => lit(c) && (at(c, 'air') > 11.8 || waterIn(c)),
    *run(c) {
      yield* until(c, () => lit(c), 0, FOREVER, 'Fire to melt the ice');
      yield* go(c, 38);
      yield* until(c, () => lakeFrozen(c) && at(c, 'fire') < 12.6 && grounded(c, 'fire'), 0, FOREVER, 'Fire back at the near door');
      yield* go(c, 36);
      yield* until(c, () => at(c, 'air') > 11.8 || !on(c, 'ice0'), 0, FOREVER, 'Air into the lake');
    },
  },
  {
    say: 'Freezing it for the run home, and walking in while Air holds the door',
    done: (c) => waterIn(c),
    *run(c) {
      while (!waterIn(c)) {
        if (!inPit(c) && at(c, 'air') < 11.8) {
          // Air is not in the lake (she ran home without me): freeze, and let go to let her in again
          yield* go(c, 38);
          yield* until(c, () => lakeFrozen(c) && grounded(c, 'air') && at(c, 'air') > 5.6, 0, FOREVER, 'the ice, and Air at the door');
          yield* go(c, 36);
          yield* until(c, () => at(c, 'air') > 11.8 || !on(c, 'ice0'), 0, FOREVER, 'Air into the lake');
          continue;
        }
        yield* until(c, () => inPit(c) || at(c, 'air') < 9.6, 0, FOREVER, 'Air in her pit');
        if (!inPit(c)) continue;
        yield* go(c, 38);
        yield* until(c, () => lakeFrozen(c) && grounded(c, 'air') && inPit(c), 0, FOREVER, 'the ice');
        // let go: the near door opens and the thaw starts at the near end; Air's plate holds the
        // far door for me (if she has left it and the door shuts in my face, I go round again)
        yield* until(c, () => waterIn(c) || (at(c, 'water') < 35.4 && !open(c, 'far_mouth')), IN_LEFT, FOREVER, 'into the far door');
      }
    },
  },
  {
    say: 'Following Air home (or freezing again if she is still in her pit)',
    done: (c) => at(c, 'water') < 30.4,
    *run(c) {
      while (at(c, 'water') >= 30.4) {
        if (inPit(c) && iceLeft(c) < 230) {
          // the ice won't last her run: back out through the door her plate holds, freeze, come back
          yield* go(c, 38);
          yield* until(c, () => lakeFrozen(c), 0, FOREVER, 'the ice');
          yield* until(c, () => waterIn(c), IN_LEFT, FOREVER, 'back in');
          continue;
        }
        yield* until(c, () => !inPit(c) || iceLeft(c) < 230, 0, FOREVER, 'Air out of her pit');
        if (!inPit(c)) yield* go(c, 29, { noHop: true });
      }
    },
  },
  goHome(6),
];

// ---------------------------------------------------------------- shortcuts that must fail
const freezeAndRelease = function* (c, ready) {
  yield* go(c, 38);
  yield* until(c, () => lakeFrozen(c) && ready(), 0, 3000, 'ready');
  yield* go(c, 36);
};
/** Water: freeze, let them in; freeze again once the lamp is lit, then let go and try to dive in */
const waterPlain = (lead) => function* (c) {
  yield* freezeAndRelease(c, () => at(c, lead) > 8.6);
  yield* until(c, () => lit(c), 0, 3000, 'the lamp');
  yield* wait(c, 60);
  yield* go(c, 38);
  yield* wait(c, 400);
  yield* go(c, 34, { noHop: true, max: 400 });
  yield* goHome(6).run(c);
};
// 1. Fire and Air go in together, Fire in front: once the door is open Fire can only stand on the ledge
//    over Air's pit (water beyond), and Air, behind him, cannot reach the pit or the turbine.
const fireInFront = function* (c) {
  yield* go(c, 9);
  yield* until(c, () => open(c, 'near_mouth') && on(c, 'ice0'), 0, 3000, 'open');
  yield* go(c, 30, { noHop: true });
  yield* until(c, () => lit(c), IN_RIGHT, 300, 'lamp');
  // stand on the ledge over the pit, then back off a step, again and again, to make room
  for (let i = 0; i < 6; i++) {
    for (let t = 0; t < 90; t++) yield at(c, 'fire') < 30.9 ? IN_RIGHT : 0;
    for (let t = 0; t < 90; t++) yield at(c, 'fire') > 30.1 ? IN_LEFT : 0;
  }
  yield* wait(c, 600);
};
const airBehind = function* (c) {
  yield* go(c, 7);
  yield* until(c, () => at(c, 'fire') > 10.2, 0, 3000, 'Fire in');
  yield* go(c, 29, { noHop: true, max: 400 });
  for (let i = 0; i < 1500; i++) yield IN_RIGHT | (i % 30 < 15 ? IN_DOWN : 0);
};
// 2. Air leads (she is the fastest): she meets the shut door, whose lamp only Fire lights.
const airInFront = function* (c) {
  yield* go(c, 9);
  yield* until(c, () => open(c, 'near_mouth') && on(c, 'ice0'), 0, 3000, 'open');
  for (let i = 0; i < 1500; i++) yield IN_RIGHT | (i % 30 < 15 ? IN_DOWN : 0);
};
const fireBehind = function* (c) {
  yield* go(c, 7);
  yield* until(c, () => at(c, 'air') > 10.2, 0, 3000, 'Air in');
  for (let i = 0; i < 1500; i++) yield IN_RIGHT;
};
// 3. Air never goes in: once Fire has lit the lamp and come back out, Water holds her pad and
//    then runs for the far door, hoping to be through before it shuts.
const fireTripOnly = function* (c) {
  yield* go(c, 9);
  yield* until(c, () => open(c, 'near_mouth') && on(c, 'ice0'), 0, 3000, 'open');
  yield* go(c, 30, { noHop: true });
  yield* until(c, () => lit(c), IN_RIGHT, 300, 'lamp');
  yield* until(c, () => on(c, 'seat') && lakeFrozen(c), 0, 3000, 'refreeze');
  yield* go(c, 12, { noHop: true });
  yield* until(c, () => open(c, 'near_mouth'), 0, 3000, 'let out');
  yield* go(c, 4);
};
const waterSlips = function* (c) {
  yield* freezeAndRelease(c, () => at(c, 'fire') > 8.6);
  yield* until(c, () => lit(c), 0, 3000, 'the lamp');
  yield* go(c, 38);
  yield* until(c, () => at(c, 'fire') < 12.6, 0, 3000, 'Fire back');
  yield* go(c, 36);
  yield* until(c, () => at(c, 'fire') < 9.6, 0, 3000, 'Fire out');
  yield* go(c, 38);
  yield* wait(c, 60);
  for (let i = 0; i < 400; i++) yield IN_LEFT;   // off the pad and straight for the door
  yield* goHome(6).run(c);
};
const airStaysHome = function* (c) {
  yield* go(c, 2);
  yield* wait(c, 3000);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'air'],
      companions: { fire, water, air },
      shortcuts: [
        { name: 'Fire and Air go in together, Fire in front', scripts: { fire: fireInFront, water: waterPlain('fire'), air: airBehind }, maxTicks: 3000 },
        { name: 'Air goes in first, Fire behind her', scripts: { fire: fireBehind, water: waterPlain('air'), air: airInFront }, maxTicks: 3000 },
        { name: 'Air never goes in: Water runs for the far door as she lets go', scripts: { fire: fireTripOnly, water: waterSlips, air: airStaysHome }, maxTicks: 3000 },
      ],
    },
  ],
  roles: {
    'fire,water,air': {
      fire: 'Runs in alone to light the lamp that opens the turbine pit, and walks back out to let Air in.',
      water: 'Freezes the lake from the far bank and lets go three times: to let Fire in, to let Air in, and to come home.',
      air: 'Runs in to the turbine, the only other key to the far door, and spins it as Water lets go, then races the thaw home.',
    },
  },
};
