// Freight Order: each player's steps (see docs/SOLUTIONS.md).
// One lift, one tile wide, is the only way up for Earth, Water and the stone, and it takes one
// at a time. Only Earth can push the stone off it at the top, so Earth rides up FIRST, and the
// stone is brought to the lift afterwards by the belt that only Water can switch on. The stone's
// plate upstairs lays the bridge to the exits, but it also stills Air's draught, so it waits
// beside its plate until Air has flown up.
import { FOREVER, IN_INTERACT, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, goHome, jump, until } from '../../kit.mjs';

export const W = { water: 22, earth: 26, air: 20 };
export const up = (p) => p.y < 9 * TILE;
export const ent = (c, id) => c.ent(id).s;
export const stone = (c) => ent(c, 'stone');
export const stoneUp = (c) => stone(c).y < 9 * TILE;
export const liftDown = (c) => ent(c, 'lift').d <= 1;
export const liftTop = (c) => ent(c, 'lift').d >= 9 * TILE - 1;
/** Clear of the shaft column (x = 20). */
export const offShaft = (x, w) => x >= 21 * TILE || x + w <= 20 * TILE;
export const stoneOffShaft = (c) => offShaft(stone(c).x, 30);
const playerOff = (c, el) => offShaft(c.player(el).x, W[el]);
/** Standing on the grating at the lift's foot. */
export const onGrating = (p, w) => p.y > 15 * TILE && p.x >= 20 * TILE - 2 && p.x + w <= 21 * TILE + 2;
export const earthUp = (c) => up(c.player('earth')) && playerOff(c, 'earth');
export const waterUp = (c) => up(c.player('water')) && playerOff(c, 'water');
export const stoneDelivered = (c) => stoneUp(c) && stoneOffShaft(c);
export const gotGem = (c, el) => ent(c, `gem_${el}`).gone === 1;
export const bridgeLaid =(c) => ent(c, 'scale').on === 1 && ent(c, 'bridge').open === 0;

/** Air: keep the turbine spinning (a jump into it every 90 ticks) until `pred`. */
export function* spin(c, pred) {
  yield* go(c, 11, { tol: 4 });
  let cool = 0;
  for (let t = 0; t < 20000; t++) {
    if (pred()) return;
    if (c.me.grounded === 1 && cool <= 0) {
      for (let k = 0; k < 14; k++) yield IN_JUMP;
      cool = 90;
    }
    cool--;
    yield 0;
  }
  throw new Error('air spun too long');
}

/** Walk to tile x, hopping whatever stands in the way (a partner, the stone). */
export function* hopTo(c, x, max = 1500) {
  const goal = x * TILE + TILE / 2;
  let hold = 0;
  let stuck = 0;
  let cool = 0;
  let lastX = c.me.x;
  for (let t = 0; t < max; t++) {
    const d = goal - (c.me.x + W[c.me.element] / 2);
    if (Math.abs(d) < 6 && c.me.grounded === 1) return;
    const moved = (c.me.x - lastX) * Math.sign(d);
    lastX = c.me.x;
    stuck = c.me.grounded === 1 && moved < 1 ? stuck + 1 : 0;
    const s = stone(c);
    const gap = d > 0 ? s.x - (c.me.x + W[c.me.element]) : c.me.x - (s.x + 30);
    const stoneAhead = Math.abs(s.y - c.me.y) < 8 && gap >= -2 && gap < 24;
    if ((stuck > 3 || stoneAhead) && c.me.grounded === 1 && hold <= 0 && cool <= 0) { hold = 16; cool = 24; }
    const jumpBit = hold > 0 ? IN_JUMP : 0;
    if (hold > 0) hold--;
    cool--;
    yield (d > 0 ? IN_RIGHT : IN_LEFT) | jumpBit;
  }
  throw new Error(`${c.me.element} could not get to ${x} (at ${(c.me.x / TILE).toFixed(1)})`);
}

/** Pinned in the slot under the grating, with the lift resting on your head. */
export const pinned = (p) => p.y > 17 * TILE;
const anyonePinned = (c) => ['water', 'earth'].some((el) => pinned(c.player(el)));

/** A step for whoever the returning lift pressed down through the grating: wait for Air to lift
 *  it off, jump back up and step clear of the shaft before it comes down again. */
const climbOut = {
  say: 'Getting out from under the lift',
  undoable: true,
  done: (c) => !pinned(c.me),
  *run(c) {
    yield* until(c, () => ent(c, 'lift').d > 2 * TILE, 0, FOREVER, 'the lift to rise off me');
    for (let t = 0; t < 14; t++) yield IN_JUMP;
    yield* until(c, () => !pinned(c.me) && c.me.grounded === 1, 0, 120, 'up through the grating');
  },
};

/** Earth: over the stone to the left without pushing it (a running jump from two tiles out). */
export function* vaultLeft(c) {
  yield* go(c, 17.5, { tol: 4 });
  const sx = stone(c).x;
  for (let t = 0; t < 120; t++) {
    if (c.me.grounded === 1 && c.me.x + 26 < sx - 4) return;
    yield IN_LEFT | (c.me.x < sx + 30 + 40 && t < 60 ? IN_JUMP : 0);
  }
  throw new Error('earth could not get over the stone');
}

/** Ride the lift from the grating and step off at the top, to the side `x` is on. */
export function* rideUp(c, x) {
  yield* go(c, 20, { tol: 3 });
  yield* until(c, () => liftTop(c) && up(c.me), 0, FOREVER, 'the lift to reach the top');
  yield* go(c, x, { tol: 6 });
}

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  climbOut,
  {
    say: 'Jumping for my gem',
    done: (c) => gotGem(c, 'earth') || c.me.x > 14 * TILE,
    *run(c) {
      yield* go(c, 12);
      yield* jump(c, 0);
    },
  },
  {
    say: 'Pushing the stone off the lift and onto the belt',
    done: (c) => stone(c).x >= 25 * TILE || stoneUp(c) || up(c.me),
    *run(c) {
      yield* go(c, 19);
      yield* until(c, () => stone(c).x >= 25 * TILE, IN_RIGHT, 900, 'the stone onto the belt');
    },
  },
  {
    say: 'Riding up first, to be there when the stone comes',
    done: (c) => earthUp(c),
    *run(c) {
      yield* rideUp(c, 21.7);
    },
  },
  {
    say: 'Pushing the stone off the lift, and parking it beside its plate',
    done: (c) => (stoneUp(c) && stone(c).x <= 15.6 * TILE) || ent(c, 'scale').on === 1,
    *run(c) {
      yield* until(c, () => stoneUp(c) && liftTop(c), 0, FOREVER, 'the stone to come up');
      yield* until(c, () => stone(c).x <= 15.5 * TILE, IN_LEFT, 900, 'the stone beside the plate');
    },
  },
  {
    say: 'Waiting for Water and Air: the plate stills the draught',
    done: (c) => (waterUp(c) && up(c.player('air')) && c.player('water').x < 13 * TILE) || ent(c, 'scale').on === 1,
    *run(c) {
      yield* go(c, 17);
      yield* until(c, () => waterUp(c) && up(c.player('air')) && c.player('water').x < 13 * TILE, 0, FOREVER, 'Water and Air upstairs');
    },
  },
  {
    say: 'Setting the stone on its plate',
    done: (c) => ent(c, 'scale').on === 1,
    *run(c) {
      yield* until(c, () => ent(c, 'scale').on === 1, IN_LEFT, 600, 'the plate');
    },
  },
  {
    say: 'Crossing the bridge home',
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      yield* until(c, () => bridgeLaid(c), 0, FOREVER, 'the bridge');
      if (c.me.x > stone(c).x) yield* vaultLeft(c);
      yield* goHome(4).run(c);
    },
  },
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  climbOut,
  {
    say: 'Going to the belt lever once Earth has gone up',
    done: (c) => c.me.x >= 32.6 * TILE || ent(c, "lever").on === 1 || stoneUp(c),
    *run(c) {
      yield* until(c, () => earthUp(c) || ent(c, 'lift').d > 2 * TILE, 0, FOREVER, 'Earth to leave the lift');
      yield* hopTo(c, 33);
    },
  },
  {
    say: 'Jumping for my gem while I wait',
    done: (c) => gotGem(c, 'water') || ent(c, 'lever').on === 1 || stoneUp(c),
    *run(c) {
      yield* go(c, 32);
      yield* jump(c, 0);
    },
  },
  {
    say: 'Starting the belt',
    done: (c) => ent(c, 'lever').on === 1 || stoneUp(c),
    *run(c) {
      yield* go(c, 33);
      yield* until(c, () => earthUp(c), 0, FOREVER, 'Earth upstairs');
      yield IN_INTERACT;
      yield 0;
    },
  },
  {
    say: 'Riding the lift up after the stone',
    done: (c) => waterUp(c),
    *run(c) {
      yield* until(c, () => stoneDelivered(c) && liftDown(c), 0, FOREVER, 'the stone upstairs and the lift back');
      yield* rideUp(c, 18.6);
    },
  },
  {
    say: 'Waiting for the bridge',
    done: (c) => bridgeLaid(c),
    *run(c) {
      if (c.me.x > 12 * TILE) yield* hopTo(c, 11);
      yield* until(c, () => bridgeLaid(c), 0, FOREVER, 'the bridge');
    },
  },
  goHome(3),
];

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Lifting the lift off whoever it came down on',
    undoable: true,
    done: (c) => !anyonePinned(c),
    *run(c) {
      yield* spin(c, () => !anyonePinned(c));
    },
  },
  {
    say: 'Spinning the lift up for Earth',
    done: (c) => earthUp(c),
    *run(c) {
      yield* go(c, 11, { tol: 4 });
      yield* until(c, () => onGrating(c.player('earth'), 26) && c.player('earth').grounded === 1 && stone(c).x >= 24.9 * TILE && liftDown(c), 0, FOREVER, 'Earth on the lift');
      yield* spin(c, () => earthUp(c));
    },
  },
  {
    say: 'Fetching my gem while the belt runs',
    done: (c) => gotGem(c, 'air') || stoneUp(c),
    *run(c) {
      yield* go(c, 14);
      yield* go(c, 11, { tol: 4 });
    },
  },
  {
    say: 'Spinning the lift up for the stone',
    done: (c) => stoneDelivered(c),
    *run(c) {
      yield* until(c, () => onGrating(stone(c), 30) && stone(c).x + 30 <= 21 * TILE && liftDown(c), 0, FOREVER, 'the stone on the lift');
      yield* spin(c, () => stoneDelivered(c));
    },
  },
  {
    say: 'Spinning the lift up for Water',
    done: (c) => waterUp(c),
    *run(c) {
      yield* until(c, () => onGrating(c.player('water'), 22) && liftDown(c), 0, FOREVER, 'Water on the lift');
      yield* spin(c, () => waterUp(c));
    },
  },
  {
    say: 'Flying up my draught before the stone stills it',
    done: (c) => up(c.me),
    *run(c) {
      for (let t = 0; t < 1500; t++) {
        if (up(c.me) && c.me.grounded === 1) return;
        yield c.me.y < 8.2 * TILE ? IN_RIGHT : IN_LEFT;
      }
      throw new Error('air could not fly up');
    },
  },
  goHome(2),
];

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['water', 'earth', 'air'],
      companions: { water, earth, air },
      shortcuts: [],
    },
  ],
  roles: {
    'water,earth,air': {
      earth: 'Takes the stone to the belt, rides up before it to push it off the lift, and sets it on its plate last.',
      water: 'Crawls through the water to the lever that starts the belt, once Earth is upstairs, then rides up after the stone.',
      air: 'Spins the turbine that sends the lift up, three times, then flies up her draught before the stone stills it.',
    },
  },
};
