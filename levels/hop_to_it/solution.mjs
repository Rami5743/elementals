// Hop to It: a breeze lifts only Air. Earth rides up on her head only while he keeps jumping, and
// sitting still on her head he is the only thing that takes her DOWN a breeze. So Earth hops her
// up the first shaft, holds the scale that blows the gale for Fire and Water, and then sits on her
// all the way down the turbine well, where Air spins the rotor while Fire and Water hold their
// plates in their own liquids. The rotor latches the gate to the exits and the door out of the well.
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, FOREVER, go, gone, jump, leap, until, waitFor, companionScript } from '../../kit.mjs';

const W = { fire: 22, water: 22, earth: 26, air: 20 };
const H = { fire: 30, water: 30, earth: 30, air: 28 };
const P = (c, el) => c.player(el);
const mid = (c, el) => (P(c, el).x + W[el] / 2) / TILE;
const bot = (c, el) => (P(c, el).y + H[el]) / TILE;
const on = (c, id) => !!c.ent(id).s.on;
const latched = (c) => c.ent('gateE').s.open > 0;
const wellOpen = (c) => c.ent('wellDoor').s.open >= 90;

/** Standing (or riding) in the gallery, off the shafts. */
const inGallery = (c, el) => bot(c, el) <= 5.05 && mid(c, el) >= 8.1 && Math.abs(mid(c, el) - 18.5) > 0.6;
/** Up there for good: in the gallery or down in a sump under it. */
const up = (c, el) => bot(c, el) <= 7.05 && mid(c, el) >= 8.1 && Math.abs(mid(c, el) - 18.5) > 0.6;
const atFoot = (c, el) => mid(c, el) < 11 && bot(c, el) > 15;
const inWell = (c, el) => mid(c, el) > 32.6 && bot(c, el) > 15.5;
const onHead = (c, top, base) => Math.abs(bot(c, top) - P(c, base).y / TILE) < 0.2 && Math.abs(mid(c, top) - mid(c, base)) < 0.9;
const earthOnAir = (c) => onHead(c, 'earth', 'air') && (P(c, 'earth').grounded === 1 || P(c, 'air').grounded === 0);

/** Jump straight up (or steering) and land on the floor whose top is at row `row`. */
function* jumpOnto(c, row, dir = 0, max = 120) {
  for (let t = 0; t < max; t++) {
    if (t > 4 && c.me.grounded === 1 && Math.abs(c.bottom - row * TILE) < 3) return;
    yield (t < 14 ? IN_JUMP : 0) | (t > 6 ? dir : 0);
  }
  throw new Error(`${c.me.element} could not jump onto row ${row} (bottom ${(c.bottom / TILE).toFixed(2)})`);
}

/** In a gale: rise until my feet are above the gallery floor, then steer onto it at `land`. */
function* rideOut(c, land, col, max = 600) {
  for (let t = 0; c.bottom >= 4.6 * TILE; t++) { // rise, keeping to the middle of the one-tile shaft
    if (t > max) throw new Error(`${c.me.element} was not carried up the wind`);
    const d = (col + 0.5) * TILE - c.cx;
    yield d > 3 ? IN_RIGHT : d < -3 ? IN_LEFT : 0;
  }
  const dir = land > c.tx ? IN_RIGHT : IN_LEFT;
  yield* until(c, () => (dir === IN_RIGHT ? c.tx >= land : c.tx <= land), dir, 300, `the gallery at ${land}`);
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
}

/** Climb onto a partner standing still beside me. */
function* climbOn(c, el) {
  for (let t = 0; t < 200; t++) {
    const p = P(c, el);
    const pcx = p.x + W[el] / 2;
    if (t > 4 && c.me.grounded === 1 && Math.abs(c.bottom - p.y) < 3) return;
    const high = c.bottom < p.y - 2;
    const dir = !high ? 0 : pcx > c.cx + 2 ? IN_RIGHT : pcx < c.cx - 2 ? IN_LEFT : 0;
    yield dir | (t < 16 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not climb onto ${el}`);
}

/** Across the one-tile drop at x=18 in the gallery floor, from whichever side. */
function* overTheDrop(c, to) {
  if (c.tx < 18 && to > 18) {
    yield* go(c, 16.9, { tol: 3 });
    yield* leap(c, 19.2);
  }
  yield* go(c, to, { tol: 4 });
}


/** Westward over the same drop. */
function* backOverTheDrop(c, to) {
  if (c.tx > 18.9 && to < 18) {
    yield* go(c, 19.1, { tol: 3 });
    yield* leap(c, 16.8);
  }
  yield* go(c, to, { tol: 4 });
}

/** Hop on Air's head until we are above the gallery floor, keeping to the middle of her head. */
function* hopUp(c, col, carrierClear = false) {
  for (let t = 0; t < 2400; t++) {
    if (carrierClear ? bot(c, 'air') < 4.5 : c.bottom < 4.7 * TILE) return;
    if (!earthOnAir(c) && c.me.grounded === 1) throw new Error('earth fell off Air');
    const a = P(c, 'air');
    const acx = a.x + W.air / 2;
    const steer = acx > c.cx + 2 ? IN_RIGHT : acx < c.cx - 2 ? IN_LEFT : 0;
    // sit still until she is in the breeze, and walk to the middle of her head: the shaft is one tile wide
    if (Math.abs(mid(c, 'air') - (col + 0.5)) > 0.12 || (a.grounded === 1 && Math.abs(a.vx) > 0.5) || (c.me.grounded === 1 && steer)) { yield c.me.grounded === 1 ? steer : 0; t = 0; continue; }
    yield ((t % 20) < 10 ? IN_JUMP : 0) | steer;
  }
  throw new Error('earth did not get up the breeze');
}

/** Stand still in the middle of the one-tile shaft at `col`. */
function* centre(c, col) {
  for (let t = 0; t < 300; t++) {
    const d = (col + 0.5) * TILE - c.cx;
    if (Math.abs(d) < 2.5 && Math.abs(c.me.vx) < 0.5) return;
    yield c.me.grounded !== 1 ? 0 : d > 2.5 ? IN_RIGHT : d < -2.5 ? IN_LEFT : 0;
  }
  throw new Error(`${c.me.element} could not stand in the middle of the shaft at ${col}`);
}

/** Sit on Air's head, walking back to the middle of it whenever she carries me off it, until `pred`. */
function* sitOnAir(c, pred, what) {
  for (;;) {
    if (pred()) return;
    const a = P(c, 'air');
    const d = a.x + W.air / 2 - c.cx;
    yield c.me.grounded === 1 ? (d > 2 ? IN_RIGHT : d < -2 ? IN_LEFT : 0) : 0;
  }
}

const inVault = (c, el) => bot(c, el) > 8.5 && bot(c, el) < 9.1 && mid(c, el) > 9 && mid(c, el) < 13;
/** Fire is up for the second gale (or already home). */
const fireUp = (c) => inGallery(c, 'fire') || inVault(c, 'fire');
/** Air and Earth are back on the rock by the mist, after the rotor. */
const backFromWell = (c) => latched(c) && bot(c, 'air') <= 5.05 && mid(c, 'air') < 28 && mid(c, 'air') > 19;

// ---------------------------------------------------------------------------------------------
const fireOnAir = (c) => onHead(c, 'fire', 'air') && (P(c, 'fire').grounded === 1 || P(c, 'air').grounded === 0);
/** Fire has gone down the well (or is already at its foot). */
const fireDown = (c) => mid(c, 'fire') > 32.6 && bot(c, 'fire') > 7;
const nobodyOnAir = (c) => !earthOnAir(c) && !fireOnAir(c);
/** The party is past the first climb: Fire has gone down the well, or someone is at its foot, or the gate has latched. */
const later1 = (c) => latched(c) || fireDown(c) || inWell(c, 'air') || inWell(c, 'earth');

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Up the step and over the mist to the foot of the breeze',
    done: (c) => atFoot(c, 'air') || inGallery(c, 'earth') || up(c, 'air') || later1(c),
    *run(c) {
      if (c.bottom > 17 * TILE && c.tx > 13.5) {
        yield* go(c, 15.2, { tol: 4 });
        yield* jumpOnto(c, 16);
      }
      yield* until(c, () => c.tx <= 9.3, IN_LEFT, 300, 'the mist crawl');
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE - 1, 0, 200, 'the foot of the breeze');
    },
  },
  {
    say: 'Waiting for Earth to climb on',
    done: (c) => (earthOnAir(c) && atFoot(c, 'air')) || inGallery(c, 'earth') || up(c, 'earth') || later1(c),
    *run(c) {
      yield* go(c, 8.8, { tol: 3 });
      yield* until(c, () => earthOnAir(c), 0, FOREVER, 'Earth on my head');
    },
  },
  {
    say: 'Into the breeze with Earth. He has to keep jumping',
    done: (c) => (inGallery(c, 'earth') && inGallery(c, 'air')) || later1(c),
    *run(c) {
      if (!inGallery(c, 'earth')) {
        yield* until(c, () => c.tx <= 7.9, IN_LEFT, 200, 'the breeze');
        yield* centre(c, 7);
        yield* until(c, () => inGallery(c, 'earth'), 0, FOREVER, 'Earth to get off in the gallery');
      }
      yield* rideOut(c, 9.6, 7);
    },
  },
  {
    say: 'Waiting at the mist to ferry Fire',
    done: (c) => (fireOnAir(c) && c.tx > 25.8) || fireDown(c) || latched(c),
    *run(c) {
      yield* overTheDrop(c, 26.6);
      yield* until(c, () => fireOnAir(c), 0, FOREVER, 'Fire on my head');
    },
  },
  {
    say: 'Carrying Fire over the mist to the well',
    done: (c) => fireDown(c) || latched(c),
    *run(c) {
      yield* until(c, () => c.tx >= 33.25, IN_RIGHT, 300, 'the far side of the mist');
      yield* until(c, () => fireDown(c), 0, FOREVER, 'Fire to drop down the well');
    },
  },
  {
    say: 'Back over the mist for Earth',
    done: (c) => (earthOnAir(c) && c.tx > 25.8 && c.tx < 28) || inWell(c, 'air') || latched(c),
    *run(c) {
      yield* go(c, 26.6, { tol: 3 });
      yield* until(c, () => earthOnAir(c), 0, FOREVER, 'Earth on my head');
    },
  },
  {
    say: 'Walking the mist and sinking down the well under Earth',
    done: (c) => (inWell(c, 'air') && c.me.grounded === 1) || latched(c),
    *run(c) {
      yield* until(c, () => c.tx >= 34.35, IN_RIGHT, 300, 'the well');
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE - 1, 0, 1500, 'the foot of the well');
    },
  },
  {
    say: 'Spinning the rotor while Fire and Water hold their plates',
    done: (c) => latched(c),
    *run(c) {
      yield* until(c, () => on(c, 'firePost') && on(c, 'waterPost'), 0, FOREVER, 'Fire and Water on their plates');
      yield* go(c, 37, { tol: 4 });
      yield* until(c, () => latched(c), 0, 120, 'the gate to latch');
    },
  },
  {
    say: 'Back under the well. Earth has to jump again',
    done: (c) => latched(c) && bot(c, 'air') <= 9.1 && mid(c, 'air') < 27.7,
    *run(c) {
      if (c.bottom > 15 * TILE) {
        yield* until(c, () => earthOnAir(c), 0, FOREVER, 'Earth on my head');
        yield* centre(c, 34);
        yield* until(c, () => bot(c, 'air') < 4.5 && P(c, 'earth').grounded === 1 && onHead(c, 'earth', 'air'), 0, FOREVER, 'Earth to hop us up');
      }
      yield* until(c, () => c.tx <= 33.4, IN_LEFT, 300, 'the mist');
      yield* until(c, () => c.me.grounded === 1, 0, 300, 'standing on the mist');
      yield* go(c, 26.6, { tol: 3 });
    },
  },
  {
    say: 'Home, once Earth is off my head',
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      yield* until(c, () => !earthOnAir(c), 0, FOREVER, 'Earth to get off');
      yield* until(c, () => mid(c, 'earth') < 18 || mid(c, 'earth') > 27.5, 0, FOREVER, 'Earth to go ahead');
      yield* backOverTheDrop(c, 13);
      if (!gone(c, 'gemAir')) yield* jump(c, 0); // the gem under the roof by the trapdoor
      yield* until(c, () => c.bottom > 6 * TILE, IN_LEFT, 200, 'the trapdoor');
      yield* until(c, () => c.me.grounded === 1, 0, 200, 'the vault');
      yield* go(c, 10, { tol: 3 });
    },
  },
];

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Through the mud to the foot of the breeze',
    done: (c) => (atFoot(c, 'earth') && mid(c, 'earth') < 10.25) || earthOnAir(c) || up(c, 'earth') || later1(c),
    *run(c) {
      yield* go(c, 12.4, { tol: 4 });
      yield* until(c, () => atFoot(c, 'air') && P(c, 'air').grounded === 1 && mid(c, 'air') < 9.6, 0, FOREVER, 'Air at the foot');
      yield* go(c, 9.6, { tol: 3 });
    },
  },
  {
    say: 'Climbing onto Air',
    done: (c) => earthOnAir(c) || up(c, 'earth') || later1(c),
    *run(c) {
      yield* until(c, () => P(c, 'air').grounded === 1 && mid(c, 'air') < 9.6 && mid(c, 'air') > 7.7, 0, FOREVER, 'Air standing still');
      yield* climbOn(c, 'air');
    },
  },
  {
    say: 'Jumping, jumping: Air carries me up only while I hop',
    done: (c) => inGallery(c, 'earth') || up(c, 'earth') || later1(c),
    *run(c) {
      yield* hopUp(c, 7);
      yield* until(c, () => c.me.grounded === 1 && c.tx >= 8.4, IN_RIGHT, 200, 'the gallery floor');
    },
  },
  {
    say: 'On the scale: the gale blows while I stand here',
    done: (c) => (up(c, 'water') && (up(c, 'fire') || fireDown(c))) || latched(c),
    *run(c) {
      yield* go(c, 14, { tol: 3 });
      yield* until(c, () => up(c, 'water') && (up(c, 'fire') || fireDown(c)), 0, FOREVER, 'Fire and Water up the gale');
    },
  },
  {
    say: 'Over the drop, then onto Air at the mist once Fire is down the well',
    done: (c) => (earthOnAir(c) && mid(c, 'air') > 25.8 && mid(c, 'air') < 28) || inWell(c, 'earth') || latched(c),
    *run(c) {
      if (!gone(c, 'gemEarth')) {
        yield* overTheDrop(c, 21);
        yield* jump(c, 0); // the gem under the gallery roof
      }
      yield* overTheDrop(c, 24.4);
      yield* until(c, () => fireDown(c) && nobodyOnAir(c) && mid(c, 'air') > 26 && mid(c, 'air') < 27.6 && P(c, 'air').grounded === 1, 0, FOREVER, 'Air back at the mist');
      yield* go(c, 25.2, { tol: 3 });
      yield* climbOn(c, 'air');
    },
  },
  {
    say: 'Sitting still: now I weigh her down the well',
    done: (c) => inWell(c, 'earth') || latched(c),
    *run(c) {
      yield* sitOnAir(c, () => inWell(c, 'earth') && c.me.grounded === 1 && P(c, 'air').grounded === 1, 'the foot of the well');
    },
  },
  {
    say: 'Riding Air to the rotor',
    done: (c) => latched(c),
    *run(c) {
      yield* sitOnAir(c, () => latched(c), 'the rotor');
    },
  },
  {
    say: 'Jumping again: up the well on Air',
    done: (c) => backFromWell(c) || (latched(c) && inGallery(c, 'earth') && !earthOnAir(c) && mid(c, 'earth') < 28),
    *run(c) {
      const inShaft = () => Math.abs(mid(c, 'air') - 34.5) < 0.4 && bot(c, 'air') > 5.5;
      for (;;) {
        if (inShaft()) yield* hopUp(c, 34, true);
        // sit while she steps out onto the mist; if she sinks back down the well instead, hop again
        yield* sitOnAir(c, () => backFromWell(c) || inShaft(), 'Air to carry me off the mist');
        if (backFromWell(c)) return;
      }
    },
  },
  {
    say: 'Back on the scale, for Fire',
    done: (c) => latched(c) && fireUp(c),
    *run(c) {
      if (earthOnAir(c)) yield* until(c, () => c.me.grounded === 1 && c.bottom >= 5 * TILE - 1 && c.tx < 26.5, IN_LEFT, 200, 'off Air');
      yield* backOverTheDrop(c, 14);
      yield* until(c, () => fireUp(c), 0, FOREVER, 'Fire up the gale');
    },
  },
  {
    say: 'Down through the trapdoor and home',
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      yield* until(c, () => !inGallery(c, 'fire'), 0, FOREVER, 'Fire to go ahead');
      yield* until(c, () => c.bottom > 6 * TILE, IN_LEFT, 200, 'the trapdoor');
      yield* until(c, () => c.me.grounded === 1, 0, 200, 'the vault');
      yield* go(c, 12, { tol: 3 });
    },
  },
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Up the gale while Earth stands on the scale',
    done: (c) => up(c, 'water') || latched(c),
    *run(c) {
      yield* go(c, 20, { tol: 4 });
      if (!gone(c, 'gemWater')) yield* jump(c, 0); // the gem high in the hall
      yield* until(c, () => on(c, 'gale'), 0, FOREVER, 'the gale');
      yield* until(c, () => c.tx <= 18.6, IN_LEFT, 200, 'the gale');
      yield* rideOut(c, 19.6, 18);
    },
  },
  {
    say: 'Down through the grating onto my water',
    done: (c) => on(c, 'waterPost') || latched(c),
    *run(c) {
      yield* go(c, 21, { tol: 3 });
      yield* until(c, () => on(c, 'waterPost'), IN_DOWN, 120, 'the plate in my sump');
    },
  },
  waitFor('Holding my plate until Air spins the rotor', (c) => latched(c)),
  {
    say: 'Out of the sump, over the drop and down through the trapdoor',
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      if (c.bottom > 5.1 * TILE && c.bottom < 8 * TILE) yield* jumpOnto(c, 5);
      yield* backOverTheDrop(c, 13.4);
      yield* until(c, () => c.bottom > 6 * TILE, IN_LEFT, 200, 'the trapdoor');
      yield* until(c, () => c.me.grounded === 1, 0, 200, 'the vault');
      yield* go(c, 9, { tol: 3 });
    },
  },
];

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Up the gale after Water, while Earth stands on the scale',
    done: (c) => up(c, 'fire') || fireDown(c) || latched(c),
    *run(c) {
      yield* go(c, 21.4, { tol: 4 });
      yield* until(c, () => on(c, 'gale') && up(c, 'water'), 0, FOREVER, 'the gale, and Water out of it');
      yield* until(c, () => c.tx <= 18.6, IN_LEFT, 300, 'the gale');
      yield* rideOut(c, 19.6, 18);
    },
  },
  {
    say: 'Onto Air at the mist: she can carry me over it',
    done: (c) => fireOnAir(c) || fireDown(c) || latched(c),
    *run(c) {
      yield* go(c, 25.2, { tol: 3 });
      yield* until(c, () => mid(c, 'air') > 26 && mid(c, 'air') < 27.6 && P(c, 'air').grounded === 1 && nobodyOnAir(c), 0, FOREVER, 'Air at the mist');
      yield* climbOn(c, 'air');
    },
  },
  {
    say: 'Off her head and down the well: the breeze cannot hold me',
    done: (c) => (fireDown(c) && c.me.grounded === 1 && c.bottom >= 19 * TILE - 1) || on(c, 'firePost') || latched(c),
    *run(c) {
      yield* sitOnAir(c, () => mid(c, 'air') >= 33.2 && P(c, 'air').grounded === 1 && Math.abs(P(c, 'air').vx) < 0.5, 'Air at the well');
      yield* until(c, () => c.tx >= 34.3, IN_RIGHT, 120, 'the well');
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE - 1, 0, 600, 'the foot of the well');
    },
  },
  {
    say: 'Down through the grating onto my lava',
    done: (c) => on(c, 'firePost') || latched(c),
    *run(c) {
      if (!gone(c, 'gemFire')) {
        yield* go(c, 37, { tol: 3 });
        yield* jump(c, 0); // the gem over the rotor
      }
      yield* go(c, 36, { tol: 3 });
      yield* until(c, () => on(c, 'firePost'), IN_DOWN, 120, 'the plate in my sump');
    },
  },
  waitFor('Holding my plate until Air spins the rotor', (c) => latched(c)),
  {
    say: 'Out through the well door, and up the gale when Earth is back on the scale',
    done: (c) => fireUp(c),
    *run(c) {
      if (c.bottom > 19.1 * TILE) {
        yield* until(c, () => !inWell(c, 'air') && !inWell(c, 'earth'), 0, FOREVER, 'Air and Earth to leave the foot of the well');
        yield* jumpOnto(c, 19);
      }
      yield* go(c, 19.4, { tol: 4 });
      yield* until(c, () => on(c, 'gale'), 0, FOREVER, 'the gale');
      yield* until(c, () => c.tx <= 18.6, IN_LEFT, 200, 'the gale');
      yield* rideOut(c, 17.4, 18);
    },
  },
  {
    say: 'Down through the trapdoor and home',
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      if (c.bottom < 6 * TILE) yield* go(c, 12, { tol: 6 }); // over Earth on the scale, onto the trapdoor
      yield* until(c, () => c.me.grounded === 1 && c.bottom > 8 * TILE, IN_LEFT, 200, 'the vault');
      yield* go(c, 11, { tol: 3 });
    },
  },
];


// ---------------------------------------------------------------------------------------------
// Shortcuts that must fail.

/** Play a companion's steps in order until the step whose `say` starts with `stop`. */
function* stepsUntil(c, steps, stop) {
  const idx = steps.findIndex((st) => st.say.startsWith(stop));
  if (idx < 0) throw new Error(`no step "${stop}"`);
  for (;;) {
    const st = steps.slice(0, idx).find((x) => !x.done(c));
    if (!st) return;
    yield* st.run(c);
    yield 0;
  }
}
const asScript = (steps) => companionScript(steps);
const thenSteps = (first, steps) => function* (c) { yield* first(c); yield* companionScript(steps)(c); };

/** 1. Air tries the well on her own while Earth simply stays on the scale. */
function* airDivesAlone(c) {
  yield* stepsUntil(c, air, 'Back over the mist for Earth');
  yield* until(c, () => on(c, 'waterPost') && on(c, 'firePost'), 0, 3000, 'Fire and Water on their plates');
  yield* until(c, () => c.tx >= 34.35, IN_RIGHT, 300, 'the well');
  yield* until(c, () => inWell(c, 'air'), IN_DOWN, 1200, 'the foot of the well, alone');
  yield* go(c, 37, { tol: 4 });
}
function* earthNeverSits(c) {
  yield* stepsUntil(c, earth, 'Over the drop');
  yield* go(c, 14, { tol: 3 });
  yield* until(c, () => latched(c) && fireUp(c), 0, 6000, 'the gate, without ever leaving the scale');
}

/** 2. Fire, not Earth, sits on Air down the well: a light rider does not sink her. */
function* airSinksUnderFire(c) {
  yield* stepsUntil(c, air, 'Carrying Fire over the mist');
  yield* until(c, () => c.tx >= 34.35, IN_RIGHT, 300, 'the well');
  yield* until(c, () => inWell(c, 'air'), 0, 1200, 'the foot of the well under Fire');
  yield* until(c, () => on(c, 'waterPost') && on(c, 'firePost'), 0, 3000, 'Fire and Water on their plates');
  yield* go(c, 37, { tol: 4 });
}
function* fireIsTheBallast(c) {
  yield* stepsUntil(c, fire, 'Off her head');
  yield* sitOnAir(c, () => inWell(c, 'fire') && P(c, 'air').grounded === 1, 'the foot of the well on Air');
  yield* until(c, () => c.tx <= 34.2, IN_LEFT, 120, 'off Air');
}

/** 3. Earth jumps the mist to the well on his own. */
function* earthJumpsTheMist(c) {
  yield* stepsUntil(c, earth, 'Over the drop');
  yield* overTheDrop(c, 25.6);
  yield* go(c, 26.6, { tol: 3 });
  yield* jump(c, 1, { steerUntil: 34.4 });
  yield* until(c, () => inWell(c, 'earth'), 0, 900, 'the foot of the well');
}

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      companions: { fire, water, earth, air },
      shortcuts: [
        { name: 'Air dives down the well alone while Earth stays on the scale', scripts: { fire: asScript(fire), water: asScript(water), earth: earthNeverSits, air: airDivesAlone } },
        { name: 'Fire, not Earth, sits on Air down the well', scripts: { fire: thenSteps(fireIsTheBallast, fire), water: asScript(water), earth: asScript(earth), air: thenSteps(airSinksUnderFire, air) } },
        { name: 'Earth jumps the mist to the well on his own', scripts: { fire: asScript(fire), water: asScript(water), earth: earthJumpsTheMist, air: asScript(air) } },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      air: 'The only one the breezes lift: carries Earth up the first shaft, ferries Fire over the mist, sinks down the well under Earth, spins the rotor and carries Earth back up.',
      earth: 'Hops on Air\'s head to ride a breeze up, sits still on her to sink her down the well, and holds the scale that blows the gale, once for Fire and Water and once for Fire.',
      fire: 'Rides the gale up, crosses the mist on Air\'s head, drops down the well the breeze cannot hold him in, and holds the plate in the lava at its foot while the rotor turns.',
      water: 'Rides the gale up and holds the plate in the water sump under the gallery while the rotor turns.',
    },
  },
};

// Helpers shared with recovery.mjs.
export { P, mid, bot, jumpOnto, rideOut, climbOn, overTheDrop, hopUp, centre, sitOnAir, earthOnAir, inGallery, atFoot, inWell, latched };
