// Halfpipe: each player's steps (docs/SOLUTIONS.md, "Computer partners").
import { FOREVER, IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, companionScript, go, goHome, gone, interact, until, wait } from '../../kit.mjs';

const T = TILE;
const stone = (c) => c.ent('stone').s;
const bridgeUp = (c) => c.ent('bridge').s.open === 0;
const beltOn = (c) => c.ent('sweep').s.on === 1;
// the stone stands on the grating over the lift shaft, up on the start floor
const stoneUp = (c) => stone(c).y < 9.2 * T && stone(c).x < 5.5 * T;
// the stone is in the halfpipe or on its way there (pushed over the edge)
const launched = (c) => stone(c).x > 9 * T && stone(c).y < 14.95 * T;
// the stone is resting on the far slope, held there by somebody below it
const caught = (c) => stone(c).x > 15.3 * T && stone(c).y < 14.95 * T && stone(c).vx === 0;
// the stone is in the lift at the bottom of the shaft, or on its way up
const stoneInShaft = (c) => stone(c).x < 5.2 * T && stone(c).y > 10 * T;
const home = (c, el) => c.player(el).inDoor === 1;
const across = (c, el) => c.player(el).x > 21 * T;

/** Climb from the start floor to the bridge level by the ledge at the left wall. */
function* climbUp(c) {
  yield* go(c, 2.3, { tol: 4 });
  yield* until(c, () => c.me.y < 8 * T && c.me.grounded === 1, IN_LEFT | IN_JUMP, 120, 'onto the ledge');
  yield* wait(c, 3);
  yield* until(c, () => c.me.y < 6 * T && c.me.grounded === 1, IN_RIGHT | IN_JUMP, 120, 'onto the top');
}

/** Back down from the top floor (or the ledge) to the start floor, by the stair hole. */
function* downToFloor(c) {
  if (c.me.y < 6 * T) yield* until(c, () => c.tx <= 1.7, IN_LEFT, 300, 'back to the stair hole');
  for (let t = 0; t < 200 && !(c.me.y > 8.5 * T && c.me.grounded === 1); t++) yield c.me.grounded === 1 ? IN_RIGHT : 0;
}

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Down the lift shaft and along the canal, out of the belt’s way',
    done: (c) => c.me.y > 14 * T || launched(c) || caught(c),
    *run(c) {
      yield* until(c, () => c.ent('lift').s.d === 0 && !stoneInShaft(c) && !stoneUp(c), 0, FOREVER, 'the shaft clear');
      yield* go(c, 5, { tol: 3 });
      yield* until(c, () => c.me.y > 14.5 * T && c.me.grounded === 1, IN_DOWN, 300, 'down the shaft');
    },
  },
  {
    say: 'Waiting in the canal mouth for the stone to fly over me',
    done: (c) => caught(c),
    *run(c) {
      // out of the bottom of the shaft, up into the canal
      if (c.me.x < 5.9 * T && c.me.y > 14.5 * T) {
        yield* until(c, () => c.me.grounded === 1, 0, 60, 'land in the shaft');
        yield* wait(c, 2);
        for (let t = 0; t < 90 && c.me.x < 5.9 * T; t++) yield t < 20 ? IN_JUMP | (t > 6 ? IN_RIGHT : 0) : IN_RIGHT;
      }
      // while the stone still lies in the halfpipe, wait off the belt on the foot of the far slope
      if (stone(c).x > 9 * T && stone(c).y > 14.95 * T) {
        yield* until(c, () => c.tx >= 12.8, IN_RIGHT, 400, 'along the canal');
        if (stone(c).x > c.me.x) {
          for (let t = 0; t < 60 && !(t > 5 && c.me.grounded === 1); t++) yield IN_RIGHT | IN_JUMP; // over the stone
        }
        yield* until(c, () => c.tx >= 16.2, IN_RIGHT, 300, 'the foot of the far slope');
        yield* until(c, () => !(stone(c).x > 9 * T && stone(c).y > 14.95 * T) && !beltOn(c), 0, FOREVER, 'the belt to take the stone');
      }
      for (let t = 0; t < 2000 && beltOn(c) && c.me.y > 14 * T; t++) yield c.tx < 16.3 ? IN_RIGHT : 0;
      yield* until(c, () => c.tx <= 11.2, IN_LEFT, 600, "back to the canal mouth");
      if (!launched(c) && !gone(c, 'gemFire')) {
        yield* until(c, () => gone(c, 'gemFire'), IN_LEFT, 300, 'the gem in the canal');
        yield* until(c, () => c.tx >= 11.1, IN_RIGHT, 300, "back to the canal mouth");
      }
      // stand where it lands: under the lip, a step out of the canal
      yield* go(c, 13.2, { tol: 4 });
      yield* until(c, () => stone(c).vx === 0 && Math.abs(stone(c).x + 16 - (c.me.x + 11)) < 20 && stone(c).y < c.me.y, 0, FOREVER, 'the stone on my head');
      yield* wait(c, 20);
      // carry it into the far tunnel: its mouth scrapes it off onto the plate, and it rolls back onto me
      yield* until(c, () => caught(c), IN_RIGHT, 300, 'the stone onto the plate');
    },
  },
  {
    say: 'Holding the stone until Earth and Water are across',
    done: (c) => home(c, 'earth') && home(c, 'water'),
    *run(c) {
      yield* until(c, () => home(c, 'earth') && home(c, 'water'), 0, FOREVER, 'Earth and Water home');
    },
  },
  {
    say: 'Out through the canal and up the lift',
    done: (c) => c.me.y < 10 * T,
    *run(c) {
      yield* until(c, () => c.tx <= 5.6, IN_LEFT, 600, 'the shaft');
      yield* until(c, () => c.me.y < 10 * T, 0, FOREVER, 'the lift');
    },
  },
  {
    say: 'Home',
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      yield* until(c, () => c.me.grounded === 1 && c.ent('lift').s.d < 200, 0, 400, 'off the lift');
      yield* go(c, 4);
    },
  },
];

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    // Deliberately early, while the stone is still on the belt: the lift goes up empty, and the
    // canal gate (opened only by the twin lift's box on its plate) shuts until it is back down.
    say: 'Spinning the turbine too early (the canal gate keeps the stone out)',
    done: (c) => c.ent('turbine').s.on === 1 || stoneInShaft(c) || stoneUp(c) || launched(c) || caught(c),
    *run(c) {
      yield* until(c, () => beltOn(c), 0, FOREVER, 'the belt running');
      yield* go(c, 5, { tol: 4 });
    },
  },
  {
    say: 'Waiting for the empty lift to come back down',
    done: (c) => c.ent('turbine').s.on === 0 && c.ent('lift').s.d === 0,
    *run(c) {
      if (c.tx > 4.4) yield* go(c, 2.5, { tol: 4 });
      for (;;) {
        if (stoneInShaft(c) && c.ent('lift').s.d > 8) throw new Error('the stone got into the shaft while the lift was away');
        if (c.ent('turbine').s.on === 0 && c.ent('lift').s.d === 0) return;
        yield 0;
      }
    },
  },
  {
    say: 'Spinning the turbine to lift the stone',
    done: (c) => stoneUp(c) || launched(c) || caught(c) || c.ent('turbine').s.on === 1,
    *run(c) {
      yield* until(c, () => stoneInShaft(c) && stone(c).y > 14.5 * T, 0, FOREVER, 'the stone in the lift');
      yield* go(c, 5, { tol: 4 });
    },
  },
  {
    say: 'The gem on the top floor, out of Earth’s way',
    done: (c) => gone(c, 'gemAir'),
    *run(c) {
      if (c.me.y > 6 * T) yield* climbUp(c);
      yield* go(c, 7);
      yield* until(c, () => gone(c, 'gemAir'), IN_JUMP, 60, 'jump for the gem');
    },
  },
  {
    say: 'Back down to the turbine, for Fire',
    done: (c) => c.player('fire').y < 10 * T && c.player('fire').x < 6 * T,
    *run(c) {
      const fireDown = () => c.player('fire').x < 5.6 * T && c.player("fire").y > 14.5 * T && c.player("fire").grounded === 1;
      if (c.me.y < 6 * T) {
        yield* until(c, () => fireDown(), 0, FOREVER, 'Fire in the shaft');
        yield* until(c, () => c.tx <= 1.7, IN_LEFT, 300, 'back to the stair hole');
        for (let t = 0; t < 200 && !(c.me.y > 8.5 * T && c.me.grounded === 1); t++) yield c.me.grounded === 1 ? IN_RIGHT : 0;
      }
      yield* until(c, () => fireDown(), 0, FOREVER, 'Fire in the shaft');
      yield* go(c, 5, { tol: 4 });
      yield* go(c, 2.5, { tol: 4 });
      yield* until(c, () => c.player('fire').y < 10 * T, 0, 600, 'Fire up');
    },
  },
  goHome(2),
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Freezing the pool for Earth’s push',
    done: (c) => launched(c) || caught(c),
    *run(c) {
      if (c.me.y < 8.5 * T) yield* downToFloor(c);
      yield* go(c, 1);
      yield* until(c, () => launched(c) || caught(c), 0, FOREVER, 'the launch');
    },
  },
  {
    say: 'Up to the bridge',
    done: (c) => c.me.y < 6 * T,
    *run(c) {
      yield* climbUp(c);
    },
  },
  {
    say: 'Across when the bridge is there',
    done: (c) => across(c, 'water'),
    *run(c) {
      yield* until(c, () => bridgeUp(c), 0, FOREVER, 'the bridge');
      yield* go(c, 22);
    },
  },
  {
    say: 'The gem up under the roof',
    done: (c) => gone(c, 'gemWater'),
    *run(c) {
      yield* go(c, 24);
      yield* until(c, () => gone(c, 'gemWater'), IN_JUMP, 60, 'jump for the gem');
    },
  },
  goHome(36),
];

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Running the belt: the stone rides it back into the lift',
    done: (c) => (stoneInShaft(c) || stoneUp(c) || launched(c) || caught(c)) && !beltOn(c),
    *run(c) {
      if (c.me.y < 8.5 * T) yield* downToFloor(c);
      yield* go(c, 3.6, { tol: 4 });
      yield* until(c, () => c.ent('pool').s.on === 1 && c.player('fire').x > 15.8 * T, 0, FOREVER, 'the pool frozen, Fire off the belt');
      yield* go(c, 10.4, { tol: 4 }); // over the ice and a step down the slope, to the lever
      if (!beltOn(c) && !stoneInShaft(c)) yield* interact(c);
      yield* until(c, () => stoneInShaft(c) && stone(c).y > 14.5 * T, 0, 1500, 'the stone to fall into the shaft');
      if (beltOn(c)) yield* interact(c);
      yield* go(c, 3.5, { tol: 4 });
    },
  },
  {
    say: 'Pushing the stone off the lift and over the edge',
    done: (c) => launched(c) || caught(c),
    *run(c) {
      if (c.tx > 4.6) {
        if (stoneUp(c)) {
          for (let t = 0; t < 80 && c.tx > 4.4; t++) yield IN_LEFT | (t < 16 ? IN_JUMP : 0); // hop back over it
        } else {
          yield* go(c, 3.6, { tol: 4 });
        }
      }
      yield* until(c, () => stoneUp(c) && c.ent('pool').s.on === 1 && c.player('air').y < 8.5 * T && c.player('fire').y > 13 * T && c.player('fire').x > 10 * T, 0, FOREVER, 'stone up, pool frozen, Air clear, Fire down in the halfpipe');
      yield* go(c, 4, { tol: 4 });
      yield* until(c, () => c.tx >= 8.6 || stone(c).vx > 0.5, IN_RIGHT, 300, 'push the stone over');
      yield* until(c, () => c.tx < 6, IN_LEFT, 100, 'step back');
    },
  },
  {
    say: 'Up to the bridge',
    done: (c) => c.me.y < 6 * T,
    *run(c) {
      yield* climbUp(c);
    },
  },
  {
    say: 'Across when the bridge is there',
    done: (c) => across(c, 'earth'),
    *run(c) {
      yield* until(c, () => bridgeUp(c), 0, FOREVER, 'the bridge');
      yield* go(c, 22);
    },
  },
  {
    say: 'The gem at the far end',
    done: (c) => gone(c, 'gemEarth'),
    *run(c) {
      yield* go(c, 37);
    },
  },
  goHome(33),
];


// ---- shortcuts that must fail -------------------------------------------------------------

/** Into the halfpipe the only way there is: down the lift shaft (lift at the bottom) and along the canal. */
function* inByTheShaft(c) {
  yield* until(c, () => c.ent('lift').s.d === 0 && !stoneInShaft(c) && !stoneUp(c), 0, 3000, 'the shaft clear');
  yield* go(c, 5, { tol: 3 });
  yield* until(c, () => c.me.y > 14.5 * T && c.me.grounded === 1, IN_DOWN, 300, 'down the shaft');
  yield* wait(c, 2);
  for (let t = 0; t < 90 && c.me.x < 5.9 * T; t++) yield t < 20 ? IN_JUMP | (t > 6 ? IN_RIGHT : 0) : IN_RIGHT;
}

/** Fire goes down and waits on the far slope for the stone, in front of it, instead of chasing it. */
function* fireWaitsInFront(c) {
  yield* inByTheShaft(c);
  try {
    yield* go(c, 16.6, { tol: 6 }); // over the stone lying in the bottom, up onto the far slope
  } catch {
    // close enough
  }
  yield* wait(c, 6000);
}

/** Earth goes down the shaft himself and stands on the plates, so the others can cross. */
function* earthOnThePlates(c) {
  yield* inByTheShaft(c);
  try {
    yield* go(c, 16.5, { tol: 6 }); // over the stone lying in the bottom (or pushing it), onto the plates
  } catch {
    // close enough
  }
  yield* wait(c, 6000);
}

/** Fire just waits at home. */
function* fireAtHome(c) {
  yield* go(c, 3.0, { tol: 4 }); // out of Earth's way while he pushes
  yield* until(c, () => launched(c) || caught(c) || c.state.tick > 2400, 0, 3000, 'the push');
  yield* wait(c, 200);
  yield* go(c, 4);
  yield* wait(c, 6000);
}

/** Crosses as soon as a bridge is there, whoever holds it. */
const crossWhenBridged = (x) => function* (c) {
  if (c.me.y > 6 * T) yield* climbUp(c);
  yield* until(c, () => bridgeUp(c), 0, 6000, 'a bridge');
  yield* go(c, x);
};


/** Hop over the sludge lip into the halfpipe from the slope (any time: there is no way back out). */
function* hopTheLip(c) {
  yield* go(c, 9.6, { tol: 4 });
  const air = c.me.element === 'air';
  for (let t = 0; t < 160 && !(c.me.y > 14 * T && c.me.grounded === 1); t++) yield IN_RIGHT | (t < (air ? 160 : 14) ? IN_JUMP : 0);
}

/** Catch the stone on your head under the lip and carry it onto the plate; then hold it. */
function* catchIt(c) {
  yield* go(c, 13.2, { tol: 4 });
  yield* until(c, () => stone(c).vx === 0 && Math.abs(stone(c).x + 16 - (c.me.x + 11)) < 20 && stone(c).y < c.me.y, 0, 3000, 'the stone on my head');
  yield* wait(c, 20);
  yield* until(c, () => caught(c), IN_RIGHT, 300, 'the stone onto the plate');
  yield* wait(c, 6000);
}

/** Earth for the catcher shortcuts: lifts nothing himself, just pushes once the stone is up and the pool frozen, then crosses. */
const earthPushesThenCrosses = (runsBelt) => function* (c) {
  if (runsBelt) {
    yield* go(c, 10.4, { tol: 4 });
    yield* interact(c);
    yield* until(c, () => stoneInShaft(c) && stone(c).y > 14.5 * T, 0, 900, 'the stone in the shaft');
    yield* interact(c);
    yield* go(c, 4.2, { tol: 8 });
  }
  yield* until(c, () => stoneUp(c) && c.ent('pool').s.on === 1 && (c.player('water').x > 6 * T || c.player('air').y > 13 * T), 0, 4000, 'a catcher in place');
  yield* go(c, 4, { tol: 4 });
  yield* until(c, () => c.tx >= 8.6 || stone(c).vx > 0.5, IN_RIGHT, 300, 'push');
  yield* until(c, () => c.tx < 6, IN_LEFT, 100, 'step back');
  yield* climbUp(c);
  yield* until(c, () => bridgeUp(c), 0, 4000, 'the bridge');
  yield* go(c, 33);
};

/** Water freezes the pool, then (within its thaw time) hops into the halfpipe and catches. */
function* waterCatches(c) {
  yield* until(c, () => stoneUp(c) && c.player('air').y < 6 * T, 0, 3000, 'the stone up, Air out of the way');
  yield* wait(c, 30);
  yield* hopTheLip(c);
  yield* catchIt(c);
}

/** Air hops into the halfpipe to be the catcher, then tries to get back to her door on the start floor:
 *  the lip is four tiles of sludge-topped wall, and the lift needs her own turbine, so she cannot. */
function* airGoesDownToCatch(c) {
  yield* hopTheLip(c);
  yield* until(c, () => c.me.y > 14 * T && c.me.grounded === 1, 0, 600, 'land in the halfpipe');
  for (let i = 0; i < 6; i++) {
    yield* go(c, 13.3, { tol: 6 });
    for (let t = 0; t < 80; t++) yield IN_LEFT | (t < 20 ? IN_JUMP : 0); // jump for the lip
    if (c.me.y < 13 * T) break;
  }
  yield* go(c, 2);
}

/** Air lifts the stone, then waits on the top floor. */
function* airLiftsThenWaits(c) {
  yield* until(c, () => stoneInShaft(c) && stone(c).y > 14.5 * T, 0, 3000, 'the stone in the lift');
  yield* go(c, 5, { tol: 4 });
  yield* climbUp(c);
  yield* wait(c, 6000);
}

/** Water just keeps the pool frozen. */
function* waterOnPad(c) {
  yield* go(c, 1);
  yield* wait(c, 6000);
}

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      companions: { fire, water, earth, air },
      // Someone left standing on the belt while it runs is carried into the lift ahead of the stone,
      // and the stone comes to rest on their head. People recover from that (the one-tile pad pocket
      // scrapes it off), the computer partners do not, so they suggest a restart.
      stuck: (c) => {
        const st = c.ent('stone').s;
        return st.x < 9 * T && c.state.players.some((p) => !p.dead && Math.abs(st.x + 16 - (p.x + 11)) < 20 && Math.abs(st.y + 32 - p.y) < 3);
      },
      shortcuts: [
        {
          name: 'Fire waits for the stone on the far slope instead of chasing it',
          scripts: { fire: fireWaitsInFront, water: companionScript(water), earth: companionScript(earth), air: companionScript(air) },
        },
        {
          name: 'Earth stands on the plates himself',
          scripts: { fire: fireAtHome, water: crossWhenBridged(36), earth: earthOnThePlates, air: crossWhenBridged(30) },
        },
        {
          name: 'Water catches the stone (she can hop the lip in, but never get home)',
          scripts: { fire: fireAtHome, water: waterCatches, earth: earthPushesThenCrosses(true), air: airLiftsThenWaits },
        },
        {
          name: 'Air goes down to be the catcher (she can hop the lip in, but never get back out)',
          scripts: { fire: companionScript(fire), water: companionScript(water), earth: companionScript(earth), air: airGoesDownToCatch },
        },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Runs the belt that takes the stone to the lift, then waits in the canal mouth, chases the stone into the halfpipe and holds it on the far slope.',
      water: 'Freezes the pool between the lift and the edge so Earth can push the stone over.',
      earth: 'The only one who can push the stone: off the lift and over the edge.',
      air: 'Spins the turbine that lifts the stone out of the shaft.',
    },
  },
};
