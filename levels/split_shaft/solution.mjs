// Split Shaft: each player's steps (see docs/SOLUTIONS.md, "Computer partners").
//
// One loop lift runs up a one-wide shaft from the hall to the gallery, and a door crosses the shaft
// halfway. While the door is shut the lift is two lifts: from below it carries a rider up to the
// door and waits under it (room B opens there, with Air's turbine), and from above it collects
// whoever stands on the door, takes them to the gallery and sets them down on the door again on the
// way back (room A opens there, with Fire's post in a tile of lava). Only the empty platform ever
// crosses the shut door.
//
// Air rides up first, stops under the door, steps into B and holds her turbine: the door opens.
// Fire rides up through it to the gallery. Air lets go and drops back to the hall down B's chute;
// the door shuts. Fire rides the lift back down and is set down on the door: room A. He stands in
// his lava on the post and the door opens again, and Air rides up through it to the gallery. Fire
// steps off the post, the door shuts, he stands on it, and the empty lift collects him.
import { FOREVER, IN_LEFT, IN_RIGHT, PHYSIQUE, TILE, companionScript, go, goHome, jump, leap, until, wait } from '../../kit.mjs';

const SX = 19;
const liftY = (c) => c.ent('lift').s.y;
const liftAtBottom = (c) => liftY(c) >= 18 * TILE - 1;
const liftAtTop = (c) => liftY(c) <= 5 * TILE + 1;
/** The loop lift is on its way up (its state says where it is heading; `vy` stays 0 for lifts). */
const liftRising = (c) => c.ent('lift').s.dir === 1 && !liftAtBottom(c);
const doorOpen = (c) => c.ent('door').s.open >= 32;
const doorShut = (c) => c.ent('door').s.open === 0;
const P = (c, el) => c.player(el);
const bottom = (c, el) => P(c, el).y + PHYSIQUE[el].h;
const tx = (c, el) => (P(c, el).x + PHYSIQUE[el].w / 2) / TILE;
const inGallery = (c, el) => bottom(c, el) <= 5 * TILE + 1 && tx(c, el) > SX + 0.6;
const inHall = (c, el) => bottom(c, el) >= 19 * TILE - 1 && tx(c, el) < SX - 0.6;
const inB = (c, el) => bottom(c, el) <= 13 * TILE + 1 && bottom(c, el) > 12 * TILE && tx(c, el) > SX + 0.6;
const inA = (c, el) => bottom(c, el) === 11 * TILE && tx(c, el) < SX - 0.4;
const onPost = (c) => c.ent('post').s.on === 1;
const torchLit = (c) => c.ent('torch').s.on === 1;
/** Stopped under the shut door, beside room B. */
const underDoor = (c, el) => bottom(c, el) <= 13 * TILE && bottom(c, el) > 12 * TILE && liftY(c) < 14 * TILE;

/** In room B's chute, on the way down to the hall. */
const inChute = (c, el) => tx(c, el) > 25.4 && tx(c, el) < 26.6 && bottom(c, el) > 13 * TILE && bottom(c, el) < 19 * TILE - 1;
/** Fire is above the door: in the gallery, in room A, or in the shaft above the door. */
const fireAbove = (c) => inGallery(c, 'fire') || inA(c, 'fire') || onPost(c)
  || (Math.abs(tx(c, 'fire') - (SX + 0.5)) < 0.45 && bottom(c, 'fire') <= 10 * TILE);
/** Fire has been up: in the gallery, in room A, or on his way down to the door (or standing on it). */
const fireBeenUp = (c) => inGallery(c, 'fire') || inA(c, 'fire') || onPost(c)
  || (Math.abs(tx(c, 'fire') - (SX + 0.5)) < 0.45 && bottom(c, 'fire') <= 11 * TILE
      && (bottom(c, 'fire') === 11 * TILE || (c.ent('lift').s.dir === -1 && c.ent('lift').s.t === 0)));

/** From room B down its chute to the hall. */
function* chute(c) {
  yield* go(c, 26, { tol: 2 });
  yield* until(c, () => c.bottom >= 19 * TILE - 1, IN_LEFT, 300, 'the hall');
}

/** In the shaft's column, above the hall: riding the lift (or standing on the door). */
const inShaft = (c) => Math.abs(c.cx - (SX + 0.5) * TILE) < 14 && c.bottom < 18 * TILE - 4;

/** From the hall, onto the lift while it waits at the bottom (or nothing, if already aboard). */
function* board(c, ready = () => true, side = c.tx > SX ? SX + 1 : SX - 1) {
  if (inShaft(c)) return;
  yield* go(c, side, { tol: 3 });
  yield* until(c, () => ready(c) && liftAtBottom(c), 0, FOREVER);
  yield* leap(c, SX, 14); // a hop up onto the platform, a tile above the hall floor
  yield* centre(c);
}

/** Stand in the middle of the shaft's column: the shaft is one tile wide. */
function* centre(c) {
  const mid = (SX + 0.5) * TILE;
  for (let t = 0; t < 120; t++) {
    const d = mid - c.cx;
    if (Math.abs(d) < 3) { if (c.me.vx === 0) return; yield 0; continue; }
    yield (t % 2 === 0) ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0; // taps: a held key overshoots the column
  }
}

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Jumping for my gem while Fire lights the torch',
    done: (c) => c.ent('gem_air').s.gone === 1,
    *run(c) {
      yield* go(c, 12, { tol: 2 });
      yield* jump(c, 0, { hold: 30 });
    },
  },
  {
    say: 'Up the lift: it stops under the shut door',
    done: (c) => inB(c, 'air') || fireAbove(c) || inGallery(c, 'air'),
    *run(c) {
      if (!inShaft(c)) {
        if (!torchLit(c)) yield* go(c, 12, { tol: 3 }); // out of Fire's way while he lights the torch
        yield* until(c, () => torchLit(c) && inHall(c, 'fire') && P(c, 'fire').x < (SX - 1) * TILE, 0, FOREVER);
        yield* board(c, () => true, SX - 1);
      }
      yield* until(c, () => underDoor(c, 'air'), 0, 900, 'the lift to stop under the door');
      yield* go(c, SX + 2, { tol: 3 });
    },
  },
  {
    say: 'Holding my turbine: the door is open for Fire',
    done: (c) => fireAbove(c) || inGallery(c, 'air'),
    *run(c) {
      yield* go(c, 24, { tol: 3 });
      yield* until(c, () => inGallery(c, 'fire'), 0, FOREVER);
    },
  },
  {
    say: 'Letting go, and down the chute to the hall',
    done: (c) => !inB(c, 'air') && !inChute(c, 'air'),
    *run(c) {
      yield* chute(c);
      yield* go(c, SX - 3, { tol: 3 });
    },
  },
  {
    say: 'Waiting for Fire to open the door from above',
    done: (c) => (onPost(c) && doorOpen(c)) || inGallery(c, 'air') || (inShaft(c) && bottom(c, 'air') < 11 * TILE),
    *run(c) { yield* until(c, () => onPost(c) && doorOpen(c), 0, FOREVER); },
  },
  {
    say: 'Up the lift through the open door',
    done: (c) => inGallery(c, 'air'),
    *run(c) {
      yield* board(c);
      yield* until(c, () => liftAtTop(c), 0, 900, 'the lift at the top');
      yield* go(c, SX + 3, { tol: 3 });
    },
  },
  goHome(34),
];

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Up the lift while the door is shut: it stops under it, at room B',
    done: (c) => torchLit(c),
    *run(c) {
      if (!inB(c, 'fire')) {
        if (!inShaft(c)) yield* board(c, doorShut, SX - 1);
        yield* until(c, () => underDoor(c, 'fire'), 0, 900, 'the lift to stop under the door');
      }
      yield* go(c, 22, { tol: 2 }); // the torch: the gallery gate opens for good
    },
  },
  {
    say: 'Down room B\'s chute to the hall',
    done: (c) => !inB(c, 'fire') && !inChute(c, 'fire'),
    *run(c) { yield* chute(c); yield* go(c, SX - 2, { tol: 3 }); },
  },
  {
    say: 'Up the lift through the door Air holds',
    done: (c) => fireBeenUp(c),
    *run(c) {
      yield* board(c, doorOpen, SX - 2);
      yield* until(c, () => liftAtTop(c), 0, 900, 'the lift at the top');
      yield* go(c, SX + 2, { tol: 3 });
    },
  },
  {
    say: 'Down the lift onto the shut door: room A',
    done: (c) => inA(c, 'fire') || onPost(c),
    *run(c) {
      if (!inShaft(c)) {
        yield* until(c, () => doorShut(c) && liftAtTop(c), 0, FOREVER);
        yield* go(c, SX, { tol: 4 });
      }
      yield* until(c, () => c.bottom === 11 * TILE && c.me.grounded === 1 && liftY(c) > 12 * TILE, 0, 900, 'the door under my feet');
      yield* go(c, 16, { tol: 3 });
    },
  },
  {
    say: 'My gem at the back of room A',
    done: (c) => c.ent('gem_fire').s.gone === 1,
    *run(c) { yield* go(c, 13, { tol: 2 }); },
  },
  {
    say: 'Standing in my lava on the post until Air is up',
    done: (c) => inGallery(c, 'air'),
    *run(c) {
      yield* go(c, 14, { tol: 4 });
      yield* until(c, () => inGallery(c, 'air'), 0, FOREVER);
    },
  },
  {
    say: 'Off the post and onto the shut door: the lift collects me',
    done: (c) => inGallery(c, 'fire'),
    *run(c) {
      if (!inShaft(c)) {
        yield* go(c, 17, { tol: 3 });
        // wait until the lift is below the door: coming down, it would stop on my head
        yield* until(c, () => doorShut(c) && liftY(c) > 12 * TILE && (liftRising(c) || liftAtBottom(c)), 0, 1200, 'the lift below the door');
        yield* go(c, SX, { tol: 4 });
        yield* centre(c);
      }
      yield* until(c, () => liftAtTop(c) && c.bottom <= 5 * TILE + 1, 0, 1200, 'the gallery');
      yield* go(c, SX + 2, { tol: 3 });
    },
  },
  goHome(32),
];

// ---- Shortcuts that must fail ---------------------------------------------------------------

/** Play this player's own steps up to (not including) the step whose `say` starts with `stop`. */
function stepsUntil(steps, stop) {
  return function* (c) {
    const idx = steps.findIndex((st) => st.say.startsWith(stop));
    if (idx < 0) throw new Error(`no step "${stop}"`);
    for (let n = 0; n < 50; n++) {
      const st = steps.slice(0, idx).find((x) => !x.done(c));
      if (!st) return;
      yield* st.run(c);
      yield 0;
    }
  };
}
/** This player's steps from the step whose `say` starts with `from` to the end. */
const stepsFrom = (steps, from) => companionScript(steps.slice(steps.findIndex((st) => st.say.startsWith(from))));

/**
 * Fire rides up through the door Air holds open and leans left the whole way, trying to step off
 * into room A as the platform passes it, instead of riding to the gallery and back down onto the
 * shut door. If he gets in, he plays on from the post.
 */
function* fireSlipsIntoA(c) {
  yield* stepsUntil(fire, 'Up the lift through the door Air holds')(c);
  yield* board(c, doorOpen, SX - 2);
  yield* until(c, () => c.bottom < 14 * TILE, 0, 600, 'the lift to leave the hall');
  yield* until(c, () => inA(c, 'fire') || c.bottom <= 5 * TILE + 1, IN_LEFT, 900, 'room A or the top');
  if (!inA(c, 'fire')) { yield* wait(c, 6000); return; }
  yield* stepsFrom(fire, 'My gem')(c);
}

/**
 * Air tries to open the door for herself: she holds her turbine until the empty lift is coming up
 * just below room B, then runs out and drops onto it, hoping to ride through before the door
 * shuts. Then she tries to go on up to the gallery. Fire plays his own steps.
 */
function* fireWaitsInTheHall(c) {
  yield* stepsUntil(fire, 'Up the lift through the door Air holds')(c);
  yield* wait(c, 6000);
}
function* airLetsHerselfThrough(c) {
  yield* stepsUntil(air, 'Holding my turbine')(c);
  for (let tries = 0; tries < 4 && !inGallery(c, 'air'); tries++) {
    yield* go(c, 24, { tol: 3 });
    yield* until(c, () => liftRising(c) && liftY(c) > 14 * TILE && liftY(c) < 16.5 * TILE, 0, 2400, 'the empty lift coming up');
    yield* until(c, () => inShaft(c) || c.bottom > 14 * TILE, IN_LEFT, 200, 'the shaft');
    yield* until(c, () => c.bottom <= 5 * TILE + 1 || underDoor(c, 'air') || c.bottom > 14 * TILE, 0, 600, 'the ride');
    if (c.bottom <= 5 * TILE + 1) { yield* go(c, SX + 3, { tol: 3 }); break; }
    if (inShaft(c)) yield* go(c, SX + 2, { tol: 3 }); // stopped under the door again: back into B
  }
  yield* goHome(34).run(c);
}

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'air'],
      companions: { fire, air },
      shortcuts: [
        { name: 'Fire steps off into room A from the rising lift', scripts: { fire: fireSlipsIntoA, air: companionScript(air) } },
        { name: 'Air holds the door for herself and runs for the lift', scripts: { fire: fireWaitsInTheHall, air: airLetsHerselfThrough } },
      ],
    },
  ],
  roles: {
    'fire,air': {
      fire: 'Rides past the door to the gallery and back down onto it, then holds it open from the lava post above.',
      air: 'Holds the door open from the turbine below it, and rides up through it once Fire holds it from above.',
    },
  },
};
