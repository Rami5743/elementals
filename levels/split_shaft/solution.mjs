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
import { FOREVER, IN_LEFT, IN_RIGHT, PHYSIQUE, TILE, go, goHome, leap, until } from '../../kit.mjs';

const SX = 19;
const liftY = (c) => c.ent('lift').s.y;
const liftAtBottom = (c) => liftY(c) >= 18 * TILE - 1;
const liftAtTop = (c) => liftY(c) <= 5 * TILE + 1;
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
const underDoor = (c, el) => bottom(c, el) <= 13 * TILE && bottom(c, el) > 12 * TILE && liftY(c) < 14 * TILE && c.ent('lift').s.vy === 0;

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
  yield* until(c, () => ready(c) && liftAtBottom(c) && c.ent('lift').s.vy === 0, 0, FOREVER);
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
    say: 'Up the lift: it stops under the shut door',
    done: (c) => inB(c, 'air') || inGallery(c, 'fire') || inA(c, 'fire') || onPost(c) || inGallery(c, 'air'),
    *run(c) {
      if (!torchLit(c)) yield* go(c, 12, { tol: 3 }); // out of Fire's way while he lights the torch
      yield* until(c, () => torchLit(c) && inHall(c, 'fire') && P(c, 'fire').x < (SX - 1) * TILE, 0, FOREVER);
      yield* board(c, () => true, SX - 1);
      yield* until(c, () => underDoor(c, 'air'), 0, 900, 'the lift to stop under the door');
      yield* go(c, SX + 2, { tol: 3 });
    },
  },
  {
    say: 'Holding my turbine: the door is open for Fire',
    done: (c) => inGallery(c, 'fire') || inA(c, 'fire') || onPost(c) || inGallery(c, 'air'),
    *run(c) {
      yield* go(c, 24, { tol: 3 });
      yield* until(c, () => inGallery(c, 'fire'), 0, FOREVER);
    },
  },
  {
    say: 'Letting go, and down the chute to the hall',
    done: (c) => inHall(c, 'air') || inGallery(c, 'air') || (bottom(c, 'air') >= 19 * TILE - 1),
    *run(c) {
      yield* chute(c);
      yield* go(c, SX - 3, { tol: 3 });
    },
  },
  {
    say: 'Waiting for Fire to open the door from above',
    done: (c) => (onPost(c) && doorOpen(c)) || inGallery(c, 'air'),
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
    done: (c) => inHall(c, 'fire') || inGallery(c, 'fire') || inA(c, 'fire') || onPost(c) || bottom(c, 'fire') < 12 * TILE,
    *run(c) { yield* chute(c); yield* go(c, SX - 2, { tol: 3 }); },
  },
  {
    say: 'Up the lift through the door Air holds',
    done: (c) => inGallery(c, 'fire') || inA(c, 'fire') || onPost(c),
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
      yield* until(c, () => doorShut(c) && liftAtTop(c), 0, FOREVER);
      yield* go(c, SX, { tol: 4 });
      yield* until(c, () => c.bottom === 11 * TILE && c.me.grounded === 1 && liftY(c) > 12 * TILE, 0, 900, 'the door under my feet');
      yield* go(c, 16, { tol: 3 });
    },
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
      yield* go(c, 17, { tol: 3 });
      // wait until the lift is below the door: coming down, it would stop on my head
      yield* until(c, () => doorShut(c) && liftY(c) > 12 * TILE && (c.ent('lift').s.vy < 0 || liftAtBottom(c)), 0, 1200, 'the lift below the door');
      yield* go(c, SX, { tol: 4 });
      yield* centre(c);
      yield* until(c, () => liftAtTop(c) && c.bottom <= 5 * TILE + 1, 0, 1200, 'the gallery');
      yield* go(c, SX + 2, { tol: 3 });
    },
  },
  goHome(32),
];

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'air'],
      companions: { fire, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,air': {
      fire: 'Rides past the door to the gallery and back down onto it, then holds it open from the lava post above.',
      air: 'Holds the door open from the turbine below it, and rides up through it once Fire holds it from above.',
    },
  },
};
