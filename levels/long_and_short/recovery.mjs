// Recovery proofs for Long and Short: `node levels/long_and_short/recovery.mjs` from the repo root.
// Each plays a plausible mistake and then carries on from wherever the players are, and must still
// win. Nothing here restarts the level: every mistake costs a lap of the stone, never the level.
//
// 1. Fire dawdles after pressing the clock and loses the race: the stone flies long, round the
//    return belt and up the lift; Earth loads it again, Fire walks back up the empty chute to his
//    clock and runs the race again.
// 2. Fire steps forward off the lip instead of jumping up out of the stone's way: he falls into the
//    cave and the stone, following him, goes wherever it goes. Whatever happened, Fire comes home
//    the long way (cave, chute, belt, ladder) and, if the stone came round with him, they throw again.
// 3. Fire presses the clock for the second throw before Earth has loaded the stone: the mouth shuts
//    in front of it, Earth pushes in vain, the clock runs out, Earth loads, Fire presses again.
// 4. Fire walks the empty chute during the long throw and off the edge into the cave: he follows the
//    stone down into the return corridor and climbs the ladder beside the lift, which is the
//    players' way out of there (the lift only answers to a heavy load).
import fs from 'node:fs';
import { Director, IN_INTERACT, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, until, wait } from '../../kit.mjs';
import {
  stone, stoneUp, stoneLoaded, hatchOpen, homeOpen, liftUp,
  load, home, toClock, press, race, brakeAndRelease, longWayUp, climbLadder,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));

/** Earth, whatever happens: load the stone whenever it is back in the bay, until home opens. */
function* earthKeepsLoading(c) {
  for (;;) {
    if (homeOpen(c)) break;
    const inBay = stone(c).y < 6 * TILE && stone(c).x >= 30 * TILE - 4 && stone(c).vx === 0 && liftUp(c);
    if (inBay && c.me.grounded && c.bottom === 6 * TILE) { yield* load(c); continue; }
    if (c.tx < 30.5 && c.bottom === 6 * TILE) { yield* go(c, 32); continue; }
    if (c.state.tick > 11000) throw new Error('earth gave up waiting');
    yield 0;
  }
  yield* home(c, 38);
}

/** Fire, from the lip or the chute: back up the empty chute to the bay, then to the clock. */
function* fireBackToClock(c) {
  yield* until(c, () => c.tx >= 30 && c.bottom === 6 * TILE, IN_RIGHT, 900, 'up the chute to the bay');
  yield* toClock(c);
}

/** Fire, from the clock: the second throw done properly, and home. */
function* fireShortThrow(c) {
  yield* press(c);
  yield* race(c);
  yield* brakeAndRelease(c);
  yield* longWayUp(c);
  yield* home(c, 36);
}

const traps = {
  'Fire dawdles and loses the race': {
    earth: earthKeepsLoading,
    fire: function* (c) {
      yield* toClock(c);
      yield* press(c);
      yield* until(c, () => hatchOpen(c), 0, 1200, 'the hatch');
      yield* press(c);
      yield* race(c, 200);                           // two seconds late
      yield* until(c, () => stone(c).y > 12 * TILE, 0, 600, 'the stone gone long');
      if (c.ent('short').s.on) throw new Error('the mistake did not happen: the stone stopped short');
      yield* fireBackToClock(c);
      yield* fireShortThrow(c);
    },
  },
  'Fire steps off the lip forward': {
    earth: earthKeepsLoading,
    fire: function* (c) {
      yield* toClock(c);
      yield* press(c);
      yield* until(c, () => hatchOpen(c), 0, 1200, 'the hatch');
      yield* press(c);
      yield* race(c);
      yield* until(c, () => stone(c).x < 18.5 * TILE && stone(c).vx === 0 && stone(c).x > 17 * TILE, 0, 900, 'the stone at the foot');
      yield* until(c, () => c.bottom > 11 * TILE, IN_LEFT, 120, 'off the lip into the cave');
      yield* longWayUp(c);
      if (!homeOpen(c)) {                            // the stone came round: throw again
        yield* toClock(c);
        yield* fireShortThrow(c);
      } else {
        yield* home(c, 36);
      }
    },
  },
  'Fire presses before the stone is loaded': {
    earth: function* (c) {
      yield* until(c, () => stoneUp(c), 0, 3000, 'the stone back up the lift');
      yield* until(c, () => c.ent('clock').s.on === 1, 0, 900, 'Fire to press too early');
      yield* until(c, () => c.me.grounded && c.bottom === 6 * TILE && c.me.x > stone(c).x + 30, IN_RIGHT, 300, 'behind the stone');
      // push for the whole run of the clock: the mouth is shut and the stone does not go in
      yield* until(c, () => c.ent('clock').s.on === 0 || stoneLoaded(c), IN_LEFT, 900, 'the clock to run out');
      if (stoneLoaded(c)) throw new Error('the mistake did not happen: the stone went in under a running clock');
      yield* earthKeepsLoading(c);
    },
    fire: function* (c) {
      yield* toClock(c);
      yield* press(c);
      yield* until(c, () => stoneUp(c) && hatchOpen(c), 0, 3000, 'the stone back up');
      yield IN_INTERACT;                             // too early: Earth has not loaded it yet
      yield* until(c, () => c.ent('clock').s.on === 0, 0, 900, 'the clock to run out');
      yield* fireShortThrow(c);
    },
  },
  'Fire wanders into the cave during the long throw': {
    earth: earthKeepsLoading,
    fire: function* (c) {
      yield* toClock(c);
      yield* press(c);
      yield* until(c, () => c.ent('clock').s.on === 0, 0, 900, 'the clock to run out');
      yield* go(c, 30);                              // down off the road, into the empty chute
      yield* until(c, () => c.tx < 18, IN_LEFT, 900, 'down the chute');
      // off the edge, through the cave, down the chute onto the return belt, behind the stone
      yield* until(c, () => c.tx < 11.6 && c.bottom > 15 * TILE, IN_LEFT, 600, 'down into the cave');
      yield* until(c, () => c.bottom >= 19 * TILE && c.me.grounded, IN_LEFT, 300, 'down the chute');
      // the belt carries him to the lift; if the stone is waiting on the landing, hop onto it
      yield* climbLadder(c);
      yield* until(c, () => stoneLoaded(c), 0, 3000, 'Earth to load the stone again');
      yield* toClock(c);
      yield* until(c, () => hatchOpen(c), 0, 1200, 'the hatch');
      yield* fireShortThrow(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ['earth', 'fire']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
