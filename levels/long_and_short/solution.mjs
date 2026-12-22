// Long and Short — Earth + Fire.
// One rolling stone, one chute, two throws. The clock that starts the feed belt stands on Fire's
// lava, and the only way to stop the stone at the chute's foot is to be standing there ahead of it,
// so Fire has to start the stone himself and then beat it round to the foot, over his road and
// down the hatch. The hatch opens only once the stone has gone long, into the chute at the far end
// of the cave; the return belt and the lift bring it back up to Earth. The second throw is the
// short one: Fire stops the stone at the foot, then jumps up out of its way, and it trickles off
// the lip onto the short ledge, whose plate opens the way home.
import { IN_DOWN, IN_INTERACT, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, drop } from '../../kit.mjs';

export const stone = (c) => c.ent('stone').s;
export const hatchOpen = (c) => c.ent('hatch').s.open >= 32;
export const liftUp = (c) => c.ent('lift').s.y <= 6 * TILE;
export const stoneUp = (c) => stone(c).y < 6 * TILE - 20 && stone(c).x >= 30.5 * TILE && liftUp(c);
export const stoneLoaded = (c) => stone(c).x < 30 * TILE - 4 && stone(c).y < 6 * TILE && stone(c).x > 21 * TILE && stone(c).vx === 0;
export const stoneAtFoot = (c) => stone(c).x < 18.5 * TILE && stone(c).vx === 0 && stone(c).y < 9 * TILE && stone(c).x > 17 * TILE;
export const homeOpen = (c) => c.ent('home').s.open >= 60;

// ---- Earth --------------------------------------------------------------------------------------

/** Earth: onto the bay floor to the right of the stone, then walk it left into the mouth. */
export function* load(c) {
  yield* until(c, () => c.me.grounded && c.bottom === 6 * TILE && c.me.x > stone(c).x + 30, IN_RIGHT, 300, 'behind the stone');
  yield* until(c, () => stoneLoaded(c), IN_LEFT, 900, 'the stone into the feed');
  yield* go(c, 33);
}

/** Stand centred on tile x (to drop through a one-tile ledge without catching its neighbours). */
export function* centre(c, x) {
  for (let t = 0; t < 400; t++) {
    const d = x * TILE - c.cx;
    if (Math.abs(d) < 3 && c.me.grounded && Math.abs(c.me.vx) < 0.5) return;
    yield Math.abs(d) < 3 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
  throw new Error(`${c.me.element} could not centre on ${x} (at ${c.tx.toFixed(2)})`);
}

/** Earth: while the stone goes the long way round, down the ladder well for the gem and back up. */
export function* earthGem(c) {
  yield* until(c, () => c.player('fire').y < 4 * TILE, 0, 600, 'Fire up on his road');
  yield* centre(c, 32.5);
  for (const row of [7, 9, 11]) {
    yield* drop(c);
    yield* until(c, () => c.me.grounded && c.bottom === row * TILE, 0, 120, `down onto the ledge at row ${row}`);
  }
  yield* climbLadder(c);
}

/** Earth: wait for the stone to come back up the lift. */
export function* awaitStone(c, max = 3000) {
  yield* until(c, () => stoneUp(c), 0, max, 'the stone back up the lift');
  yield* go(c, 33);
}

/** Anyone in the bay: drop through the home hatch and go to the door at x. */
export function* home(c, x) {
  yield* until(c, () => homeOpen(c), 0, 4000, 'the home hatch');
  yield* go(c, 34.5);
  yield* until(c, () => c.me.grounded && c.bottom === 10 * TILE, 0, 120, 'down into home');
  yield* go(c, x);
}

// ---- Fire ---------------------------------------------------------------------------------------

/** Fire: from the bay floor up into his road, and along it to the clock. */
export function* toClock(c) {
  if (c.bottom !== 4 * TILE) {
    // from the bay floor at x=31 (clear of a loaded stone in the mouth), up and left into the road
    yield* go(c, 31.1, { tol: 3 });
    for (let t = 0; t < 80; t++) {
      yield (t < 20 ? IN_JUMP : 0) | (t > 3 ? IN_LEFT : 0);
      if (t > 20 && c.me.grounded) break;
    }
    if (c.bottom !== 4 * TILE) throw new Error(`fire did not reach the road (bottom ${c.bottom})`);
  }
  yield* go(c, 27);
}

/** Fire: press the clock once the stone is loaded, the clock idle and Earth out of the mouth. */
export function* press(c) {
  yield* until(c, () => stoneLoaded(c) && c.ent('clock').s.on === 0 && c.player('earth').x > 30 * TILE, 0, 4000, 'the stone loaded and Earth out of the mouth');
  yield* wait(c, 2);
  yield IN_INTERACT;
}

/** Fire: the race. Along the road, through the hatch onto the ledge, Down onto the lip. */
export function* race(c, dawdle = 0) {
  yield* wait(c, dawdle);
  yield* go(c, 18);
  yield* until(c, () => c.me.grounded && c.bottom === 8 * TILE, IN_LEFT, 200, 'onto the ledge in the shaft');
  yield* drop(c);
  yield* until(c, () => c.me.grounded && c.bottom === 10 * TILE, 0, 120, 'down onto the lip');
}

/** Fire on the lip: hold the stone, then jump up onto the ledge out of its way. */
export function* brakeAndRelease(c) {
  yield* until(c, () => stoneAtFoot(c), 0, 900, 'the stone to stop against Fire');
  yield* wait(c, 20);
  yield* jump(c, 0);
  yield* until(c, () => c.ent('short').s.on === 1, 0, 300, 'the stone on the short ledge');
}

/** Anyone in the return corridor: ride the belt to the ladder at x=32 and climb it to the bay. */
export function* climbLadder(c) {
  let hold = 0;
  for (let t = 0; t < 1500; t++) {
    if (c.bottom <= 6 * TILE && c.me.grounded) return;
    const d = 32.5 * TILE - c.cx;
    const steer = Math.abs(d) < 3 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
    if (c.me.grounded && Math.abs(d) < 6 && hold <= 0) hold = 16;
    yield steer | (hold-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} never got up the ladder (at ${c.tx.toFixed(2)}, ${(c.bottom / TILE).toFixed(2)})`);
}

/** Fire, on the ledge, the lip or in the cave: home the long way, the stone's way. */
export function* longWayUp(c, opts = {}) {
  if (c.bottom === 8 * TILE) {
    yield* drop(c);
    yield* until(c, () => c.me.grounded && c.bottom === 10 * TILE, 0, 120, 'back on the lip');
  }
  // off the lip's edge onto the short ledge (or the stone lying on it), then a leap out over the
  // cave for the gem, and down to the chute
  yield* until(c, () => c.me.grounded && c.bottom > 10 * TILE, IN_LEFT, 300, 'down onto the short ledge');
  if (opts.gem && c.tx > 13) yield* jump(c, -1, { hold: 30, steerUntil: 11.5 });
  yield* until(c, () => c.tx < 11.6 && c.bottom > 15 * TILE, IN_LEFT, 600, 'down into the cave');
  yield* until(c, () => c.bottom >= 19 * TILE && c.me.grounded, IN_LEFT, 300, 'down the chute');
  yield* climbLadder(c);
}

// ---- the solution -------------------------------------------------------------------------------

/** @type {import('../../kit.mjs').Script} */
export const earth = function* (c) {
  // the stone starts in the mouth of the feed: the long throw is Fire's alone
  yield* earthGem(c);                    // (while it goes round, the chute is empty)
  yield* awaitStone(c);                  // back up the lift
  yield* load(c);                        // into the feed again
  yield* home(c, 38);
};

/** @type {import('../../kit.mjs').Script} */
export const fire = function* (c) {
  yield* toClock(c);
  yield* press(c);                       // the long throw: nobody at the foot
  yield* until(c, () => hatchOpen(c), 0, 1200, 'the hatch to open');
  yield* press(c);                       // the short throw
  yield* race(c);
  yield* brakeAndRelease(c);
  yield* longWayUp(c, { gem: true });    // through the cave, with a leap for the gem
  yield* home(c, 36);
};

// ---- shortcuts that must fail -------------------------------------------------------------------

// 1. Earth tries to start the feed himself, so that Fire can wait at the foot. The clock stands on
//    lava: Earth dies reaching for it.
const earthToTheClock = function* (c) {
  yield* until(c, () => c.player('fire').y < 4 * TILE, 0, 600, 'Fire up on his road');
  yield* go(c, 30);
  for (let t = 0; t < 80; t++) {
    yield (t < 20 ? IN_JUMP : 0) | (t > 10 ? IN_LEFT : 0);
    if (t > 20 && c.me.grounded) break;
  }
  yield* go(c, 27);
  yield IN_INTERACT;
  yield* wait(c, 4000);
};
const fireWaitsOnTheHatch = function* (c) {
  yield* toClock(c);
  yield* go(c, 18);
  yield* wait(c, 4000);
};

// 2. Fire brakes the very first throw. Before the long throw the hatch is shut and the chute is
//    plugged by the stone itself, so Fire cannot be at the foot before it: he stands on the shut
//    hatch while the stone goes by underneath, and only then does the hatch open.
const earthWaits = function* (c) {
  yield* wait(c, 5000);
};
const fireBrakesTheFirst = function* (c) {
  yield* toClock(c);
  yield* press(c);
  yield* go(c, 18);
  yield* until(c, () => hatchOpen(c) && stone(c).x > 20 * TILE, 0, 1500, 'the hatch to open before the stone passes');
  yield* race(c);
  yield* brakeAndRelease(c);
};

// 3. Fire presses first and waits at the foot, and Earth loads the stone into the running feed.
//    The mouth is shut while the clock runs, and when it opens again the feed has stopped.
const earthLoadsLate = function* (c) {
  yield* awaitStone(c);
  yield* until(c, () => c.ent('clock').s.on === 1, 0, 2000, 'Fire to press first');
  yield* until(c, () => c.me.grounded && c.me.x > stone(c).x + 30, IN_RIGHT, 300, 'behind the stone');
  yield* until(c, () => stoneLoaded(c), IN_LEFT, 3000, 'the stone into the feed');
  yield* wait(c, 3000);
};
const firePressesFirst = function* (c) {
  yield* toClock(c);
  yield* press(c);
  yield* until(c, () => hatchOpen(c) && stoneUp(c), 0, 2000, 'the stone back up');
  yield* wait(c, 2);
  yield IN_INTERACT;
  yield* race(c);
  yield* brakeAndRelease(c);
  yield* longWayUp(c);
  yield* home(c, 36);
};

// 4. Earth stands in for the stone: after the long throw he tries to walk down the feed and the
//    chute to stand on the short ledge himself. The feed is sealed to walkers: the mouth is open
//    only while the gate behind it is shut, and the gate only while the mouth is.
const earthOnTheShortLedge = function* (c) {
  yield* until(c, () => c.ent('clock').s.on === 0 && stone(c).y > 12 * TILE, 0, 1200, 'the chute to empty');
  yield* until(c, () => c.ent('short').s.on === 1 && c.me.grounded, IN_LEFT, 600, 'onto the short ledge');
  yield* until(c, () => c.player('fire').inDoor === 1, 0, 1500, 'Fire home');
  // now home the long way: the cave, the chute, the belt, the lift, the hatch
  yield* until(c, () => c.bottom >= 19 * TILE && c.me.grounded, IN_LEFT, 600, 'down the chute');
  yield* climbLadder(c);
  yield* go(c, 34.5);
  yield* until(c, () => c.me.grounded && c.bottom === 10 * TILE, 0, 600, 'down into home');
  yield* go(c, 38);
};
const fireDropsHomeEarly = function* (c) {
  yield* toClock(c);
  yield* press(c);
  yield* until(c, () => c.ent('short').s.on === 1, 0, 2000, 'Earth on the short plate');
  yield* until(c, () => c.tx >= 30, IN_RIGHT, 300, 'back to the bay');
  yield* home(c, 36);
};

// 5. Earth lets the stone go himself: after the long throw Fire waits at the foot, and Earth pushes
//    the stone along the idle feed and over the crest. The gate behind the mouth is shut whenever
//    the clock is not running, so the stone goes no further than the mouth.
const earthPushesItThrough = function* (c) {
  yield* awaitStone(c);
  yield* until(c, () => c.player('fire').bottom === 10 * TILE || c.player('fire').y > 9 * TILE, 0, 2000, 'Fire at the foot');
  yield* until(c, () => c.me.grounded && c.me.x > stone(c).x + 30, IN_RIGHT, 300, 'behind the stone');
  yield* until(c, () => stone(c).x < 22 * TILE, IN_LEFT, 1500, 'the stone pushed along the feed to the crest');
  yield* wait(c, 3000);
};
const fireWaitsAtTheFoot = function* (c) {
  yield* toClock(c);
  yield* press(c);
  yield* until(c, () => hatchOpen(c) && stoneUp(c), 0, 2000, 'the stone back up');
  yield* race(c);
  yield* brakeAndRelease(c);
  yield* longWayUp(c);
  yield* home(c, 36);
};

// 6. Fire tries to get from his road down into the feed through the lava over the gate (the gate's
//    column is open above it, so check reports it as jumpable). A liquid is a floor to its owner:
//    Fire stands on the lava and cannot sink through it, and from inside the one-tile feed nobody
//    can jump at all.
const fireIntoTheFeed = function* (c) {
  yield* toClock(c);
  yield* go(c, 28);
  yield* until(c, () => c.bottom >= 6 * TILE, IN_DOWN, 600, 'down through the lava into the feed');
};
const earthIdles = function* (c) { yield* wait(c, 3000); };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['earth', 'fire'],
      scripts: { earth, fire },
      shortcuts: [
        { name: 'Earth starts the feed himself (the clock is on lava)', scripts: { earth: earthToTheClock, fire: fireWaitsOnTheHatch }, maxTicks: 3000 },
        { name: 'Fire brakes the first throw (the hatch is shut until the stone has gone long)', scripts: { earth: earthWaits, fire: fireBrakesTheFirst }, maxTicks: 4000 },
        { name: 'Fire presses first and waits at the foot; Earth loads afterwards', scripts: { earth: earthLoadsLate, fire: firePressesFirst }, maxTicks: 6000 },
        { name: 'Earth stands on the short ledge instead of the stone', scripts: { earth: earthOnTheShortLedge, fire: fireDropsHomeEarly }, maxTicks: 6000 },
        { name: 'Earth pushes the stone along the idle feed while Fire waits at the foot', scripts: { earth: earthPushesItThrough, fire: fireWaitsAtTheFoot }, maxTicks: 6000 },
        { name: 'Fire sinks through the lava over the gate into the feed', scripts: { earth: earthIdles, fire: fireIntoTheFeed }, maxTicks: 2000 },
      ],
    },
  ],
  roles: {
    'earth,fire': {
      earth: 'The only one who can move the stone: loads it into the feed, and loads it again when the lift brings it back.',
      fire: 'The only one who can start the feed (its clock stands on lava), so he is also the one who has to beat the stone down to the foot of the chute and stop it there.',
    },
  },
};
