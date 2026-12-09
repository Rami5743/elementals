// Down by the Door: each player's steps (docs/SOLUTIONS.md, "Computer partners").
import { FOREVER, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, climbOnto, companionScript, go, goHome, gone, interact, leap, until } from '../../kit.mjs';

const T = TILE;
const P = (c, el) => c.player(el);
const W = { fire: 22, earth: 26, air: 20 };
const cx = (c, el) => (P(c, el).x + W[el] / 2) / T;
const open = (c, id) => c.ent(id).s.open;
// in the bottom hall (rows 13-15, floor row 16)
const below = (c, el) => P(c, el).y > 12.5 * T;
// up in the exit loft, out of shaft 3
const inLoft = (c, el) => P(c, el).y < 5 * T && cx(c, el) > 28.5;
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
const wound = (c) => c.ent('lever3').s.on === 1;
/** Up onto the pillar at x27 (only Air jumps that high), pull the lever, and drop back to x28. */
function* pullLever(c) {
  yield* go(c, 28);
  for (let n = 0; n < 4 && c.bottom > 2.2 * T; n++) {
    for (let k = 0; k < 18; k++) yield IN_JUMP | (P(c, 'air').y < 2.5 * T ? IN_LEFT : 0);
    yield* until(c, () => c.me.grounded === 1, IN_LEFT, 120, 'landing on the pillar');
  }
  if (!wound(c)) yield* interact(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom > 4.8 * T, IN_RIGHT, 120, 'back down off the pillar');
}
// the lever is pulled and Air has gone back down for Earth (or Earth is up already)
const sentDown = (c) => inLoft(c, 'earth') || (wound(c) && !inLoft(c, 'air'));
/** Into the foot of shaft 3 and up its gale, then out left onto the loft floor. */
function* rideUp(c) {
  yield* until(c, () => P(c, c.me.element).y < 4.6 * T, IN_RIGHT, 600, 'up shaft 3');
  yield* until(c, () => inLoft(c, c.me.element) && c.me.grounded === 1, IN_LEFT, 300, 'out into the loft');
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
    say: 'Back on the scale while Fire and Air ride up shaft 3',
    undoable: true,
    done: (c) => wound(c) || inLoft(c, 'earth'),
    *run(c) {
      yield* go(c, 26);
      yield* until(c, () => wound(c), 0, FOREVER, 'Air to pull the loft lever');
      yield* go(c, 33);
    },
  },
  {
    say: 'Onto Air for the ride up',
    done: (c) => inLoft(c, 'earth') && onLoftFloor(c, 'earth'),
    *run(c) {
      if (!inLoft(c, 'earth')) {
        for (;;) {
          if (inLoft(c, 'earth') && P(c, 'air').grounded === 1 && P(c, 'air').y < 5 * T && onHead(c, 'earth', 'air')) break;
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
      // walk off Air's head onto the loft floor (no jumping: the loft ceiling is too low on her head)
      yield* until(c, () => onLoftFloor(c, 'earth') && c.me.grounded === 1, IN_LEFT, 300, 'off Air onto the loft floor');
    },
  },
  goHome(34),
];

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Holding shaft 1 open on my plate, then stepping off to send Fire down',
    done: (c) => below(c, 'fire') || below(c, 'air') || inLoft(c, 'air'),
    *run(c) {
      yield* go(c, 21);
      yield* until(c, () => below(c, 'earth') && hanging(c, 'fire', 6), 0, FOREVER, 'Earth down and Fire hanging');
      yield* go(c, 19);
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
    say: 'Up shaft 3 while Earth holds the scale',
    undoable: true,
    done: (c) => inLoft(c, 'air') || wound(c) || inLoft(c, 'earth'),
    *run(c) {
      if (below(c, 'air')) {
        yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
        yield* go(c, 33);
        yield* until(c, () => inLoft(c, 'fire') && open(c, 'door3') >= 250, 0, FOREVER, 'Fire up and shaft 3 open');
        yield* rideUp(c);
      }
    },
  },
  {
    say: 'Pulling the lever on the pillar, then hanging in shaft 4 for Fire to send me down',
    undoable: true,
    done: (c) => sentDown(c),
    *run(c) {
      if (!wound(c)) yield* pullLever(c);
      yield* until(c, () => open(c, 'door4') >= 250, 0, FOREVER, 'Fire to open shaft 4');
      yield* into(c, 29);
      yield* until(c, () => below(c, 'air'), 0, FOREVER, 'the door to push me down');
    },
  },
  {
    say: 'Carrying Earth up shaft 3',
    done: (c) => inLoft(c, 'air') && inLoft(c, 'earth') && onLoftFloor(c, 'earth'),
    *run(c) {
      if (!inLoft(c, 'air')) {
        yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
        yield* go(c, 36);
        yield* until(c, () => onHead(c, 'earth', 'air') && open(c, 'door3') >= 250, 0, FOREVER, 'Earth aboard and shaft 3 open');
        yield* rideUp(c);
      }
      // stand still while Earth walks off my head
      yield* until(c, () => onLoftFloor(c, 'earth'), 0, FOREVER, 'Earth off my head');
    },
  },
  {
    say: 'Fetching my gem over the loft',
    done: (c) => gone(c, 'gemA'),
    *run(c) { yield* go(c, 31); yield* jumpFor(c, 'gemA'); },
  },
  goHome(36),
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
    say: 'Up shaft 3 while Earth holds the scale',
    done: (c) => inLoft(c, 'fire'),
    *run(c) {
      if (!gone(c, 'gemF')) { yield* go(c, 36); yield* jumpFor(c, 'gemF'); }
      yield* go(c, 37);
      yield* until(c, () => open(c, 'door3') >= 250 && below(c, 'air'), 0, FOREVER, 'Air down and shaft 3 open');
      yield* rideUp(c);
    },
  },
  {
    say: 'On the loft plate to open shaft 4, then off it to send Air down',
    undoable: true,
    done: (c) => sentDown(c),
    *run(c) {
      // off the plate (shaft 4 shut) until Air has pulled the lever, or she drops in on her way to it
      if (!wound(c)) { yield* go(c, 33); yield* until(c, () => wound(c), 0, FOREVER, 'Air to pull the lever'); }
      yield* go(c, 35);
      yield* until(c, () => hanging(c, 'air', 29), 0, FOREVER, 'Air hanging in shaft 4');
      yield* go(c, 37);
      yield* until(c, () => below(c, 'air'), 0, 600, 'Air pushed down');
    },
  },
  goHome(31),
];

// ---- Shortcuts that must fail -------------------------------------------------------------

/** A: Fire tries to reach shaft 1 first, so that Earth could ride him down (Earth on a hanging
 *  Fire sinks them both). The crawl is one tile high, Earth is in front, and nobody passes. */
const fireFirst = function* (c) {
  yield* until(c, () => open(c, 'door1') >= 250, 0, 600, 'shaft 1 open');
  for (let t = 0; t < 1200; t++) yield (t % 20 < 10 ? IN_JUMP : 0) | IN_RIGHT;
  yield* go(c, 6, { max: 60 });
};
const earthWaits = function* (c) { yield* until(c, () => false, 0, 5000, 'Fire to come past'); };
const airHolds = function* (c) { yield* go(c, 21); yield* until(c, () => false, 0, 5000, 'nothing'); };

/** B: no second trip for Air. She rides up and pulls the loft lever while Earth holds the
 *  scale; then Earth climbs onto FIRE instead and Fire walks into the gale of shaft 3. */
const fireCarries = companionScript([
  fire[0], fire[1],
  {
    say: 'Carrying Earth up shaft 3 myself',
    done: (c) => inLoft(c, 'fire'),
    *run(c) {
      yield* go(c, 29);
      yield* until(c, () => wound(c), 0, FOREVER, 'Air to pull the lever');
      yield* go(c, 36);
      yield* until(c, () => onHead(c, 'earth', 'fire'), 0, 1200, 'Earth aboard');
      yield* until(c, () => P(c, 'fire').y < 4.6 * T, IN_RIGHT, 900, 'up shaft 3 with Earth');
    },
  },
  goHome(31),
]);
const earthRidesFire = companionScript([
  earth[0], earth[1], earth[2],
  {
    say: 'On the scale until Air has pulled the lever',
    done: (c) => wound(c) || inLoft(c, 'earth'),
    *run(c) { yield* go(c, 26); yield* until(c, () => wound(c), 0, FOREVER, 'the lever'); },
  },
  {
    say: 'Onto Fire',
    done: (c) => inLoft(c, 'earth'),
    *run(c) {
      yield* until(c, () => cx(c, 'fire') > 35.5 && P(c, 'fire').grounded === 1 && below(c, 'fire'), 0, 1200, 'Fire at the foot of shaft 3');
      yield* go(c, 35);
      yield* climbOnto(c, 'fire', -1);
      for (let t = 0; t < 900 && !inLoft(c, 'earth'); t++) yield cx(c, 'fire') > 37.9 ? IN_RIGHT : 0;
    },
  },
  goHome(34),
]);
const airWindsOnly = companionScript([
  air[0], air[1],
  {
    say: 'Up shaft 3 and pull the lever, then wait',
    done: () => false,
    *run(c) {
      yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
      yield* go(c, 33);
      yield* until(c, () => open(c, 'door3') >= 250, 0, 3000, 'shaft 3 open');
      yield* rideUp(c);
      yield* pullLever(c);
      yield* go(c, 36);
      yield* until(c, () => false, 0, 5000, 'Earth');
    },
  },
]);

/** C: Air tries to come back down shaft 3 itself (it is her own way up) instead of having Fire
 *  shut shaft 4 on her: she pulls the lever and stands in the mouth of shaft 3 until it shuts. */
const airDownShaft3 = companionScript([
  air[0], air[1], air[2],
  {
    say: 'Down shaft 3 when it shuts',
    done: (c) => below(c, 'air'),
    *run(c) {
      if (!wound(c)) yield* pullLever(c);
      for (let t = 0; t < 600 && cx(c, 'air') < 37.9; t++) yield IN_RIGHT | (t % 20 < 10 ? IN_JUMP : 0);
      yield* until(c, () => below(c, 'air'), IN_RIGHT, 2400, 'going down shaft 3');
    },
  },
  air[4],
  air[5],
  goHome(36),
]);

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'earth', 'air'],
      companions: { fire, earth, air },
      shortcuts: [
        { name: 'Fire gets to shaft 1 before Earth, so Earth can ride him down', scripts: { fire: fireFirst, earth: earthWaits, air: airHolds }, maxTicks: 1500 },
        { name: 'Fire, not Air, carries Earth up shaft 3 (no second trip for Air)', scripts: { fire: fireCarries, earth: earthRidesFire, air: airWindsOnly } },
        { name: 'Air comes back down shaft 3 instead of shaft 4', scripts: { fire: companionScript(fire), earth: companionScript(earth), air: airDownShaft3 } },
      ],
    },
  ],
  roles: {
    'fire,earth,air': {
      fire: 'Hangs in the gale until Air shuts the door on him, melts the ice, and in the loft steps off his plate to send Air down.',
      earth: 'Falls through the gale, sends Air down by stepping off the scale, and rides up on her head.',
      air: 'Steps off her plate to send Fire down, pulls the loft lever, is sent back down by Fire, and carries Earth up.',
    },
  },
};
