// Down by the Door: each player's steps (docs/SOLUTIONS.md, "Computer partners").
import { FOREVER, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, climbOnto, go, goHome, gone, leap, until } from '../../kit.mjs';

const T = TILE;
const P = (c, el) => c.player(el);
const W = { fire: 22, earth: 26, air: 20 };
const cx = (c, el) => (P(c, el).x + W[el] / 2) / T;
const open = (c, id) => c.ent(id).s.open;
// in the bottom hall (rows 13-15, floor row 16)
const below = (c, el) => P(c, el).y > 12.5 * T;
// up in the exit loft, out of shaft 3
const inLoft = (c, el) => P(c, el).y < 5 * T && cx(c, el) > 28.5 && cx(c, el) < 37.6;
// hanging in the gale of a shaft (below its mouth, above the bottom hall)
const hanging = (c, el, x) => Math.abs(cx(c, el) - (x + 0.5)) < 0.5 && P(c, el).y > 4.5 * T && P(c, el).y < 12.5 * T;
const onLoftFloor = (c, el) => Math.abs(P(c, el).y + 30 - 5 * T) < 3;
/** Walk into the mouth of the shaft at x from whichever side, until hanging in its gale. */
function* into(c, x) {
  for (let t = 0; t < 400 && !hanging(c, c.me.element, x); t++) yield cx(c, c.me.element) < x + 0.5 ? IN_RIGHT : IN_LEFT;
  yield* until(c, () => hanging(c, c.me.element, x), 0, 120, 'into shaft at ' + x);
}
/** Jump straight up (releasing between hops) until the gem is taken. */
function* jumpFor(c, id) {
  for (let n = 0; n < 4 && !gone(c, id); n++) {
    for (let k = 0; k < 16; k++) yield IN_JUMP;
    yield* until(c, () => c.me.grounded === 1 || gone(c, id), 0, 120, 'the top of the jump');
    yield 0;
  }
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing after the gem');
}
const onHead = (c, top, under) => Math.abs(cx(c, top) - cx(c, under)) < 0.8 && Math.abs(P(c, top).y + 30 - P(c, under).y) < 4;

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Falling through the gale in shaft 1',
    done: (c) => below(c, 'earth') || inLoft(c, 'earth'),
    *run(c) {
      yield* until(c, () => open(c, 'door1') >= 250, 0, FOREVER, 'Air to open shaft 1');
      yield* until(c, () => below(c, 'earth'), IN_RIGHT, 600, 'falling down shaft 1');
    },
  },
  {
    say: 'Out of the way of the shaft, waiting for Fire to melt the ice',
    done: (c) => gone(c, 'ice') || inLoft(c, 'earth'),
    *run(c) {
      yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
      yield* go(c, 2);
      yield* until(c, () => gone(c, 'ice'), 0, FOREVER, 'the ice to melt');
    },
  },
  {
    say: 'On the scale to open shaft 2, then off it to send Air down',
    done: (c) => below(c, 'air') || inLoft(c, 'earth'),
    *run(c) {
      yield* until(c, () => cx(c, 'fire') > 12 || cx(c, 'fire') < 3, 0, FOREVER, 'Fire out of the way');
      if (!gone(c, 'gemE')) { yield* go(c, 19); yield* jumpFor(c, 'gemE'); }
      yield* go(c, 26);
      yield* until(c, () => hanging(c, 'air', 17), 0, FOREVER, 'Air to hang in shaft 2');
      yield* go(c, 23);
      yield* until(c, () => below(c, 'air'), 0, 600, 'Air pushed down');
    },
  },
  {
    say: 'Onto Air for the ride up',
    done: (c) => inLoft(c, 'earth') && onLoftFloor(c, 'earth'),
    *run(c) {
      if (!inLoft(c, 'earth')) {
        for (;;) {
          if (inLoft(c, 'earth') && c.me.grounded === 1 && P(c, 'air').grounded === 1) break;
          if (below(c, 'earth') && c.me.grounded === 1 && !onHead(c, 'earth', 'air')) {
            // (again) up onto Air, from whichever side of her Earth is on
            yield* until(c, () => cx(c, 'air') > 35.5 && P(c, 'air').grounded === 1 && below(c, 'air'), 0, FOREVER, 'Air at the foot of shaft 3');
            const side = cx(c, 'earth') > cx(c, 'air') ? 1 : -1;
            if (side < 0) yield* go(c, 35);
            yield* climbOnto(c, 'air', side);
            continue;
          }
          // riding: keep centred over the shaft once Air is in its column
          yield cx(c, 'air') > 37.9 ? IN_RIGHT : 0;
        }
      }
      // hop down off Air's head onto the loft floor, toward home
      yield* leap(c, 36);
    },
  },
  goHome(36),
];

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Holding shaft 1 open, then letting go to send Fire down',
    done: (c) => below(c, 'fire') || below(c, 'air') || inLoft(c, 'air'),
    *run(c) {
      if (!gone(c, 'gemA')) { yield* go(c, 21); yield* jumpFor(c, 'gemA'); }
      yield* go(c, 12);
      yield* until(c, () => below(c, 'earth') && hanging(c, 'fire', 6), 0, FOREVER, 'Earth down and Fire hanging');
      yield* go(c, 15);
      yield* until(c, () => below(c, 'fire'), 0, 600, 'Fire pushed down');
    },
  },
  {
    say: 'Hanging in shaft 2 until Earth steps off the scale',
    done: (c) => below(c, 'air') || inLoft(c, 'air'),
    *run(c) {
      yield* until(c, () => open(c, 'door2') >= 250, 0, FOREVER, 'Earth to open shaft 2');
      yield* into(c, 17);
      yield* until(c, () => below(c, 'air'), 0, FOREVER, 'the door to push me down');
    },
  },
  {
    say: 'Carrying Earth up shaft 3',
    done: (c) => inLoft(c, 'air'),
    *run(c) {
      yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
      yield* go(c, 36);
      yield* until(c, () => onHead(c, 'earth', 'air') && open(c, 'door3') >= 250, 0, FOREVER, 'Earth aboard and shaft 3 open');
      yield* until(c, () => P(c, 'air').y < 4.6 * T, IN_RIGHT, 400, 'up shaft 3');
      yield* until(c, () => inLoft(c, 'air') && c.me.grounded === 1, IN_LEFT, 300, 'out into the loft');
    },
  },
  {
    say: 'Holding shaft 3 open for Fire',
    done: (c) => inLoft(c, 'fire'),
    *run(c) {
      yield* go(c, 32);
      yield* until(c, () => inLoft(c, 'fire'), 0, FOREVER, 'Fire up');
    },
  },
  goHome(34),
];

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Hanging in the gale until Air shuts the door on me',
    done: (c) => below(c, 'fire') || inLoft(c, 'fire'),
    *run(c) {
      yield* until(c, () => below(c, 'earth') && open(c, 'door1') >= 250, 0, FOREVER, 'Earth down shaft 1');
      yield* into(c, 6);
      yield* until(c, () => below(c, 'fire'), 0, FOREVER, 'the door to push me down');
    },
  },
  {
    say: 'Melting the ice',
    done: (c) => gone(c, 'ice'),
    *run(c) {
      yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
      yield* until(c, () => gone(c, 'ice'), IN_RIGHT, 300, 'the ice to melt');
    },
  },
  {
    say: 'Holding the plate while Air carries Earth up',
    done: (c) => inLoft(c, 'earth') && inLoft(c, 'air') && c.ent('turbine3').s.on === 1,
    *run(c) {
      if (!gone(c, 'gemF')) { yield* go(c, 36); yield* jumpFor(c, 'gemF'); }
      yield* go(c, 30);
      yield* until(c, () => inLoft(c, 'earth') && inLoft(c, 'air') && c.ent('turbine3').s.on === 1, 0, FOREVER, 'both up and the turbine spinning');
    },
  },
  {
    say: 'Riding the gale up shaft 3',
    done: (c) => inLoft(c, 'fire'),
    *run(c) {
      yield* until(c, () => P(c, 'fire').y < 4.6 * T, IN_RIGHT, 600, 'up shaft 3');
      yield* until(c, () => inLoft(c, 'fire') && c.me.grounded === 1, IN_LEFT, 300, 'out into the loft');
    },
  },
  goHome(30),
];

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'earth', 'air'],
      companions: { fire, earth, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,earth,air': {
      fire: 'Hangs in the gale until Air shuts the door on him, melts the ice, and holds the plate for the climb.',
      earth: 'Falls through the gale, sends Air down by stepping off the scale, and rides up on her head.',
      air: 'Lets go of the turbine to send Fire down, carries Earth up the last shaft and holds it for Fire.',
    },
  },
};
