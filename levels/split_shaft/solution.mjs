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

/** From the hall, onto the lift while it waits at the bottom. */
function* board(c, ready = () => true) {
  const side = c.tx > SX ? SX + 1 : SX - 1;
  yield* go(c, side, { tol: 3 });
  yield* until(c, () => ready(c) && liftAtBottom(c) && c.ent('lift').s.vy === 0, 0, FOREVER);
  yield* leap(c, SX, 14); // a hop up onto the platform, a tile above the hall floor
  yield* centre(c);
}

/** Stand in the middle of the shaft's column: the shaft is one tile wide. */
function* centre(c) {
  const mid = (SX + 0.5) * TILE;
  for (let t = 0; t < 60 && Math.abs(c.cx - mid) > 1.5; t++) yield c.cx < mid ? IN_RIGHT : IN_LEFT;
}

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Up the lift: it stops under the shut door',
    done: (c) => inB(c, 'air') || inGallery(c, 'fire') || inA(c, 'fire') || onPost(c) || inGallery(c, 'air'),
    *run(c) {
      yield* board(c);
      yield* until(c, () => bottom(c, 'air') <= 13 * TILE && liftY(c) < 14 * TILE && c.ent('lift').s.vy === 0, 0, 900, 'the lift to stop under the door');
      yield* go(c, SX + 2, { tol: 3 });
    },
  },
  {
    say: 'Holding my turbine: the door is open for Fire',
    done: (c) => inGallery(c, 'fire') || inA(c, 'fire') || onPost(c) || inGallery(c, 'air'),
    *run(c) {
      yield* go(c, 23, { tol: 3 });
      yield* until(c, () => inGallery(c, 'fire'), 0, FOREVER);
    },
  },
  {
    say: 'Letting go, and down the chute to the hall',
    done: (c) => inHall(c, 'air') || inGallery(c, 'air') || (bottom(c, 'air') >= 19 * TILE - 1),
    *run(c) {
      yield* go(c, 25, { tol: 2 });
      yield* until(c, () => c.bottom >= 19 * TILE - 1, IN_LEFT, 300, 'the hall');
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
    say: 'Up the lift through the door Air holds',
    done: (c) => inGallery(c, 'fire') || inA(c, 'fire') || onPost(c),
    *run(c) {
      yield* board(c, doorOpen);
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
      yield* until(c, () => doorShut(c), 0, 300, 'the door to shut');
      yield* go(c, SX, { tol: 4 });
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
