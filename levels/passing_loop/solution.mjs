// Passing Loop: each player's steps (docs/SOLUTIONS.md, "Computer partners"). Every step reads
// the game to know whether it is done, so the same steps play the recorded solution and the
// computer partners, and pick up again after a mistake.
import { FOREVER, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, companionScript, go, goHome, gone, until, wait } from '../../kit.mjs';

const T = TILE;
const P = (c, el) => c.player(el);
const cx = (p) => (p.x + (p.element === 'air' ? 10 : 11)) / T;      // centre column
const feet = (p) => p.y + (p.element === 'air' ? 28 : 30);           // feet, px
const crate = (c) => c.ent('crate').s;
const crateX = (c) => crate(c).x / T;                                  // left edge, tiles
const crateDown = (c) => crate(c).y > 10 * T;                          // came down the chute
const gateOpen = (c) => c.ent('gate').s.open >= 90;
const inPool = (p) => cx(p) < 7.9 && feet(p) > 15 * T + 2;             // standing in the pool (or on its island)
const inLoft = (p) => feet(p) <= 4 * T + 1;
const upstairs = (p) => feet(p) <= 6 * T + 1;                          // in the loft or the crate's slot
const EAST_OF_GATE = 14.35;
const east = (p) => cx(p) > EAST_OF_GATE;
const onHeadOf = (c, top, under) => P(c, top).grounded === 1 && Math.abs(feet(P(c, top)) - P(c, under).y) < 3 && Math.abs(cx(P(c, top)) - cx(P(c, under))) < 0.7;
// Fire is out of the pool (on the bank or beyond) after the crate came down
const fireOut = (c) => crateDown(c) && !upstairs(P(c, 'fire')) && cx(P(c, 'fire')) > 7.9 && feet(P(c, 'fire')) <= 15 * T + 1;
const fireLanded = (c) => cx(P(c, 'fire')) < 7.9 && feet(P(c, 'fire')) > 14 * T && P(c, 'fire').grounded === 1;

/** Hop in `dir` up onto a step whose top is at or above `top` px; steer only once clear of its lip. */
function* hopUp(c, dir, top, stopAt = null, max = 400) {
  for (let i = 0; i < max; i++) {
    if (c.me.grounded === 1 && c.bottom <= top) return;
    const clear = c.bottom < top - 2;
    const far = stopAt !== null && (dir > 0 ? cx(c.me) >= stopAt : cx(c.me) <= stopAt);
    yield (clear && !far ? (dir > 0 ? IN_RIGHT : IN_LEFT) : 0) | (i % 40 < 14 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not hop up to y<=${top} (at ${c.bottom}, x=${c.tx.toFixed(1)})`);
}

/** Through the gate, one at a time: up its step, over the tile of sludge, down into the east room. */
/** Anyone who fell into the hole under the gate walks back west under the hall and jumps up through the ledge. */
const inPit = (p) => feet(p) > 15 * T + 1 && cx(p) > 9.5 && cx(p) < 14.2;
function* outOfPit(c) {
  if (!inPit(c.me)) return;
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'to land in the pit');
  yield* go(c, 10, { noHop: true });
  for (let i = 0; i < 200; i++) {
    if (c.me.grounded === 1 && c.bottom <= 15 * T + 1) return;
    yield i % 40 < 16 ? IN_JUMP : 0;
  }
  throw new Error(`${c.me.element} could not climb out of the pit`);
}

function* overTheSill(c, after = null) {
  yield* outOfPit(c);
  // one at a time: `after` (if any, and if still west of the gate) goes first
  const ahead = () => after && c.playing(after) && !east(P(c, after));
  yield* go(c, ahead() ? 9 : 10);
  yield* until(c, () => gateOpen(c) && !ahead(), 0, FOREVER, 'the gate to open, and my turn');
  yield* go(c, 11, { noHop: true });
  yield* hopUp(c, 1, 14 * T, 11.8);                 // up the step, onto x12
  yield* go(c, 12, { noHop: true });
  for (let i = 0; i < 300; i++) {
    if (c.me.grounded === 1 && cx(c.me) > EAST_OF_GATE) return;
    yield IN_RIGHT | (i < 5 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not hop the sill (at ${c.tx.toFixed(1)})`);
}

/** Climb onto `under`, who is standing still beside us. */
function* climbOn(c, under) {
  for (let i = 0; i < 160; i++) {
    const a = P(c, under);
    if (onHeadOf(c, c.me.element, under)) return;
    const above = feet(c.me) < a.y - 2;
    const d = cx(a) - cx(c.me);
    yield ((i % 60) < 14 ? IN_JUMP : 0) | (above && Math.abs(d) > 0.05 ? (d < 0 ? IN_LEFT : IN_RIGHT) : 0);
  }
  throw new Error(`${c.me.element} could not climb onto ${under}`);
}

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Through the gate while Water sits in her seat',
    done: (c) => east(c.me),
    *run(c) { yield* overTheSill(c); },
  },
  {
    say: 'Waiting beside the breeze for Fire to climb on',
    undoable: true,
    done: (c) => crateDown(c) || gone(c, 'ice') || onHeadOf(c, 'fire', 'air') || upstairs(P(c, 'fire')),
    *run(c) {
      if (c.bottom < 9 * T) {
        // up here without Fire: back down the drop first
        yield* until(c, () => c.bottom > 5 * T, IN_RIGHT, 400, 'into the drop');
        yield* until(c, () => c.me.grounded === 1, 0, 400, 'to land');
      }
      yield* go(c, 18);
      yield* until(c, () => onHeadOf(c, 'fire', 'air'), 0, FOREVER, 'Fire on my head');
    },
  },
  {
    say: 'Carrying Fire up the breeze to the loft',
    undoable: true,
    done: (c) => crateDown(c) || gone(c, 'ice') || upstairs(P(c, 'fire')) || !onHeadOf(c, 'fire', 'air') && !upstairs(c.me),
    *run(c) {
      yield* until(c, () => cx(c.me) < 17.2, IN_LEFT, 200, 'into the breeze');
      yield* until(c, () => inLoft(P(c, 'fire')), 0, 600, 'Fire in the loft');
    },
  },
  {
    say: 'Out of the breeze, and down the drop',
    done: (c) => c.me.grounded === 1 && c.bottom >= 15 * T - 1 && east(c.me),
    *run(c) {
      if (c.bottom < 9 * T) yield* until(c, () => c.bottom > 5 * T, IN_RIGHT, 400, 'into the drop');
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= 15 * T - 1, 0, 400, 'to land');
    },
  },
  {
    say: 'Taking my gem',
    done: (c) => gone(c, 'gem_air'),
    *run(c) {
      yield* go(c, 22, { noHop: true });
      yield* until(c, () => gone(c, 'gem_air'), IN_JUMP, 40, 'the gem');
      yield* until(c, () => c.me.grounded === 1, 0, 120, 'to land');
    },
  },
  goHome(23),
];

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Through the gate while Water sits in her seat',
    done: (c) => east(c.me) || upstairs(c.me) || crateDown(c),
    *run(c) { yield* overTheSill(c, 'air'); },
  },
  {
    say: 'Climbing onto Air beside the breeze',
    done: (c) => crateDown(c) || gone(c, 'ice') || upstairs(c.me) || onHeadOf(c, 'fire', 'air'),
    *run(c) {
      yield* until(c, () => P(c, 'air').grounded === 1 && Math.abs(cx(P(c, 'air')) - 18.5) < 0.3, 0, FOREVER, 'Air beside the breeze');
      yield* go(c, 19);
      yield* climbOn(c, 'air');
    },
  },
  {
    say: 'Riding Air up the breeze',
    done: (c) => crateDown(c) || gone(c, 'ice') || upstairs(c.me),
    *run(c) {
      yield* until(c, () => c.bottom <= 3 * T + 4, 0, 900, 'the top of the breeze');
      yield* until(c, () => inLoft(c.me) && cx(c.me) < 15.8, IN_LEFT, 200, 'into the loft');
    },
  },
  {
    say: 'Taking my gem on the landing',
    done: (c) => gone(c, 'gem_fire') || crateDown(c) || gone(c, 'ice'),
    *run(c) {
      yield* go(c, 12, { noHop: true });
      yield* until(c, () => gone(c, 'gem_fire'), IN_JUMP, 30, 'the gem');
      yield* until(c, () => c.me.grounded === 1, 0, 60, 'to land');
    },
  },
  {
    say: 'Standing on the ice plug until it melts under me',
    done: (c) => crateDown(c) || gone(c, 'ice'),
    *run(c) {
      yield* go(c, 10, { noHop: true });
      yield* until(c, () => gone(c, 'ice'), 0, 600, 'the ice to melt');
    },
  },
  {
    say: 'Pushing the crate along the slot and down the chute',
    done: (c) => crateDown(c),
    *run(c) {
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= 6 * T - 1, 0, 120, 'to drop into the slot');
      // west along the slot to the chute; stop short of it ourselves
      yield* until(c, () => crate(c).y > 6 * T || cx(c.me) < 2.3, IN_LEFT, 1200, 'the crate over the chute');
      yield* until(c, () => crateDown(c), 0, 200, 'the crate to land');
    },
  },
  {
    say: 'Down the chute after it, onto the crate',
    done: (c) => fireLanded(c) || (feet(c.me) <= 15 * T + 1 && cx(c.me) > 7.9 && c.me.grounded === 1),
    *run(c) {
      yield* until(c, () => c.bottom > 6 * T + 4, IN_LEFT, 300, 'into the chute');
      yield* until(c, () => c.me.grounded === 1 && c.bottom > 14 * T, 0, 300, 'to land');
    },
  },
  {
    say: 'Riding Water out of her pool',
    done: (c) => !inPool(c.me) && cx(c.me) > 7.9 && c.me.grounded === 1 && !onHeadOf(c, 'fire', 'water'),
    *run(c) {
      if (!onHeadOf(c, 'fire', 'water')) {
        yield* until(c, () => P(c, 'water').grounded === 1 && Math.abs(cx(P(c, 'water')) - 2.5) < 0.3, 0, FOREVER, 'Water on her seat beside me');
        yield* climbOn(c, 'water');
      }
      yield* until(c, () => P(c, 'water').grounded === 1 && cx(P(c, 'water')) > 8.2 && feet(P(c, 'water')) <= 15 * T + 1, 0, FOREVER, 'the bank');
      yield* until(c, () => c.me.grounded === 1 && feet(c.me) >= 15 * T - 1 && !onHeadOf(c, 'fire', 'water'), IN_RIGHT | IN_JUMP, 120, 'off Water onto the bank');
    },
  },
  {
    say: 'Through the gate once the crate is in the seat',
    done: (c) => east(c.me),
    *run(c) { yield* overTheSill(c); },
  },
  goHome(22),
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Into my pool',
    done: (c) => inPool(c.me) || crateDown(c),
    *run(c) {
      yield* until(c, () => inPool(c.me) && c.me.grounded === 1, IN_LEFT, 600, 'into the pool');
    },
  },
  {
    say: 'Sitting in my seat so the gate opens for Fire and Air',
    done: (c) => (east(P(c, 'fire')) && east(P(c, 'air'))) || crateDown(c),
    *run(c) {
      yield* go(c, 2, { noHop: true });
      yield* until(c, () => east(P(c, 'fire')) && east(P(c, 'air')), 0, FOREVER, 'Fire and Air through the gate');
    },
  },
  {
    say: 'Taking my gem while I wait',
    done: (c) => gone(c, 'gem_water') || (crateDown(c) && fireLanded(c)) || fireOut(c),
    *run(c) {
      yield* go(c, 4, { noHop: true });
      yield* until(c, () => gone(c, 'gem_water'), IN_JUMP, 30, 'the gem');
      yield* until(c, () => c.me.grounded === 1, 0, 90, 'to land');
      yield* go(c, 2, { noHop: true });
    },
  },
  {
    say: 'Waiting for the crate, and Fire after it',
    done: (c) => (crateDown(c) && fireLanded(c)) || fireOut(c),
    *run(c) {
      yield* until(c, () => crateDown(c) && fireLanded(c), 0, FOREVER, 'the crate and Fire');
    },
  },
  {
    say: 'Carrying Fire to the bank on my head',
    done: (c) => !inPool(P(c, 'fire')) && cx(P(c, 'fire')) > 7.9,
    *run(c) {
      if (!onHeadOf(c, 'fire', 'water')) {
        yield* go(c, 2, { noHop: true });
        yield* until(c, () => onHeadOf(c, 'fire', 'water'), 0, FOREVER, 'Fire on my head');
      }
      yield* go(c, 7, { noHop: true });
      yield* hopUp(c, 1, 15 * T);                   // up onto the bank with Fire aboard
      yield* go(c, 8.6, { noHop: true });
      yield* until(c, () => !onHeadOf(c, 'fire', 'water') && P(c, 'fire').grounded === 1, 0, 300, 'Fire to step off');
    },
  },
  {
    say: 'Out of the pool and through the gate',
    done: (c) => east(c.me),
    *run(c) {
      if (inPool(c.me)) {
        yield* go(c, 7, { noHop: true });
        yield* hopUp(c, 1, 15 * T);
      }
      yield* overTheSill(c, 'fire');
    },
  },
  goHome(24),
];

// ---------------------------------------------------------------- shortcuts that must fail

const T_ = TILE;
/** Water sits until Fire and Air are through, then (optionally once `ready`) leaves and tries the gate. */
const waterSitsThenTries = (ready) => function* (c) {
  yield* companionScript(water.slice(0, 1))(c);
  yield* go(c, 2, { noHop: true });
  yield* until(c, () => east(P(c, 'fire')) && east(P(c, 'air')), 0, 3000, 'Fire and Air through');
  yield* until(c, () => ready(c), 0, 3000, 'the holder');
  yield* go(c, 7, { noHop: true });
  yield* hopUp(c, 1, 15 * T_);
  yield* go(c, 11, { noHop: true });
  yield* hopUp(c, 1, 14 * T_, 11.8);
  yield* go(c, 12, { noHop: true });
  for (let k = 0; k < 20 && !east(c.me); k++) {      // keep trying to hop the sill under the propped gate
    for (let i = 0; i < 60; i++) yield IN_RIGHT | (i < 5 ? IN_JUMP : 0);
  }
  yield* wait(c, 600);
};
/** Fire goes through first, then turns round and props the gate on his head from the east lip of the sill. */
const fireProps = function* (c) {
  yield* overTheSill(c, 'air');
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'to land');
  // creep back west until 4 px of him overhang the sludge, under the gate's column
  for (let i = 0; i < 200 && c.me.x > 14 * T_ - 4 + 0.5; i++) yield i % 3 === 0 ? IN_LEFT : 0;
  c.flag('propping');
  yield* wait(c, 4000);
};
const airThrough = function* (c) { yield* overTheSill(c); yield* go(c, 20); yield* wait(c, 4000); };
/** Air goes up alone and stands on the ice plug: it never melts under her. */
const airAlone = function* (c) {
  yield* overTheSill(c);
  yield* go(c, 18);
  yield* until(c, () => cx(c.me) < 17.2, IN_LEFT, 200, 'into the breeze');
  yield* until(c, () => c.bottom <= 3 * T_ + 2, 0, 400, 'the top');
  yield* until(c, () => cx(c.me) < 10.6, IN_LEFT, 300, 'onto the plug');
  yield* wait(c, 3000);
};
const idle = function* (c) { yield* wait(c, 4000); };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'air'],
      companions: { fire, water, air },
      shortcuts: [
        { name: 'Fire props the gate on his head while Water leaves her seat and follows', scripts: { water: waterSitsThenTries((c) => c.has('propping')), fire: fireProps, air: airThrough }, maxTicks: 3000 },
        { name: 'Air goes up for the crate alone, without Fire', scripts: { water: waterSitsThenTries(() => false), fire: idle, air: airAlone }, maxTicks: 3000 },
      ],
    },
  ],
  roles: {
    'fire,water,air': {
      fire: 'Rides Air up the breeze, melts the ice in the loft and pushes the crate west to the chute.',
      water: 'The seat in her pool is the only key to the gate: she sits in it, then floats the crate onto it to go through herself.',
      air: 'The breeze lifts only her: she carries Fire up to the loft.',
    },
  },
};
