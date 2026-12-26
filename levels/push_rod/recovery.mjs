// Recovery proofs for Push Rod: `node levels/push_rod/recovery.mjs` from the kit folder.
// Each case plays a plausible wrong plan until it is plainly stuck, recovers in place, and must
// still win with nobody dead. Nothing in the level is ever spent: the ram loops for ever, so a stone
// that is let go always comes back to the end of the line, where Earth can push it back again on
// the ram's next trip away; and both rooms have a hole in the floor, so nobody is ever shut in.
//
// 1. Air goes home as soon as the stone first reaches the end (her gate is open then). Earth pushes
//    the stone back, her gate shuts behind her, and there is nobody left to hold the stone on the
//    middle mark. Air drops out of her room through the hatch beyond her door and walks back along
//    the corridor under it to take the stone, and the rest goes as intended.
// 2. Water takes the relief instead of Air. Fire and Earth climb into the room and stop at the pool:
//    nobody is left to freeze it. Water lets the stone go (gate B shuts behind them), they drop back
//    into the hall through the wooden hatch in the room's floor, Earth pushes the stone back again
//    with Air as the relief, and Water goes up first to freeze the pool.
// 3. Earth starts pushing too late: the ram comes back before the stone is past the mark and pins
//    it against him. He walks back east, the ram drives the stone after him to the end of the line,
//    and he pushes it again on the ram's next trip away.
import fs from 'node:fs';
import { Director, IN_LEFT, IN_RIGHT, TILE, drop, go, jump, until, wait, waitFlag } from '../../kit.mjs';
import { parts } from './solution.mjs';

const { F, at, stoneX, ramX, signalOpen, stoneAtEnd, parkedOnB, frozen, home, climb, overSill, overTheParkedRam, scripts } = parts;
const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
level.entities = level.entities.filter((e) => e.type !== 'gem'); // gems are not the point here

/** Earth from "east of the stone at the end of the line" to home, with `relief` holding the stone. */
function* earthPushesAndGoesHome(c, tag) {
  yield* until(c, () => stoneAtEnd(c) && ramX(c) > 24.9, 0, F, 'the ram parked at the end');
  yield* until(c, () => ramX(c) < 23, 0, F, 'the ram to leave');
  yield* until(c, () => stoneX(c) <= 18.02, IN_LEFT, 600, 'the stone pushed back past the mark');
  c.flag('pushed' + tag);
  yield* waitFlag(c, 'relief' + tag);
  yield* jump(c, -1, { hold: 10, steerUntil: 18 });
  yield* until(c, () => parkedOnB(c), 0, F, 'the stone parked on the mark');
  c.flag('parked' + tag);
  yield* jump(c, -1, { hold: 14, steerUntil: 15 });
  yield* go(c, 4);
}

/** Up the west ladder, through gate B, over the frozen pool, home at x. */
function* upAndHome(c, x, waitFor) {
  if (waitFor) yield* waitFlag(c, waitFor);
  yield* climb(c, 2, 3.5);
  if (c.me.element !== 'earth') c.flag(c.me.element + 'Up');
  yield* overSill(c, 5, 7, 'gateB');
  yield* go(c, 12);
  yield* until(c, () => frozen(c), 0, F, 'the pool to freeze');
  yield* go(c, x);
}

/** Water from the west part: up, freeze the pool, wait for `who` home, then home. */
function* waterFreezes(c, who) {
  yield* climb(c, 2, 3.5);
  c.flag('waterUp');
  yield* overSill(c, 5, 7, 'gateB');
  yield* go(c, 17);
  yield* until(c, () => who.every((e) => home(c, e)), 0, F, who.join(' and ') + ' home');
  yield* go(c, 19);
}

/** Air from the relief spot: let the stone go, follow it to the end, up the east ladder, home. */
function* airGoesHomeLast(c) {
  yield* go(c, 28);
  yield* until(c, () => stoneAtEnd(c), 0, F, 'the stone back at the end');
  yield* climb(c, 29, 31);
  yield* overSill(c, 33, 35, 'gateE');
  yield* go(c, 37);
}

/** Fire and Air at the start: torch, turbine. */
function* fireLights(c) {
  yield* go(c, 3);
  yield* until(c, () => at(c, 'torch').on === 1, 0, 60, 'the torch');
  c.flag('lit');
  yield* go(c, 5);
}
function* airSpins(c) {
  yield* waitFlag(c, 'lit');
  yield* go(c, 7);
  yield* jump(c, 0, { hold: 12 });
  yield* until(c, () => signalOpen(c), 0, 200, 'the signal');
  yield* go(c, 21.5);
  yield* waitFlag(c, 'earthEast');
  yield* overTheParkedRam(c, 28);
  c.flag('airEast');
}

const cases = {
  'Air goes home early and drops back out': {
    fire: function* (c) { yield* fireLights(c); yield* waitFlag(c, 'parked'); yield* waitFlag(c, 'waterUp'); yield* upAndHome(c, 20); },
    water: function* (c) { yield* go(c, 6); yield* waitFlag(c, 'parked'); yield* waterFreezes(c, ['fire', 'earth']); },
    earth: function* (c) {
      yield* until(c, () => signalOpen(c), 0, F, 'the signal');
      yield* overTheParkedRam(c, 27);
      c.flag('earthEast');
      yield* until(c, () => c.has('airInRoom'), 0, F, 'air in her room');
      yield* earthPushesAndGoesHome(c, '');
      yield* upAndHome(c, 21, 'fireUp');
    },
    air: function* (c) {
      yield* airSpins(c);
      // the mistake: straight up the east ladder and home while her gate is open
      yield* climb(c, 29, 31);
      yield* overSill(c, 33, 35, 'gateE');
      yield* go(c, 37);
      c.flag('airInRoom');
      yield* waitFlag(c, 'pushed');
      yield* until(c, () => at(c, 'gateE').open === 0, 0, 200, 'her gate to shut behind her');
      // recovery: down through the hatch beyond her door, back along the corridor under the room
      yield* go(c, 38);
      yield* drop(c);
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= 18 * TILE - 1, 0, 200, 'landing in the corridor');
      yield* go(c, 20);
      c.flag('relief');
      yield* until(c, () => home(c, 'fire') && home(c, 'water') && home(c, 'earth'), 0, F, 'the others home');
      yield* airGoesHomeLast(c);
    },
  },

  'Water takes the relief and nobody can freeze the pool': {
    fire: function* (c) {
      yield* fireLights(c);
      yield* waitFlag(c, 'parked');
      yield* climb(c, 2, 3.5);
      c.flag('fireUp');
      yield* overSill(c, 5, 7, 'gateB');
      yield* go(c, 12);
      yield* until(c, () => c.has('letGo'), 0, F, 'stuck at the pool');
      yield* go(c, 8);
      yield* drop(c); // through the hatch, back into the hall
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= 18 * TILE - 1, 0, 300, 'landing in the hall');
      yield* go(c, 5);
      yield* waitFlag(c, 'parked2');
      yield* waitFlag(c, 'waterUp2');
      yield* climb(c, 2, 3.5);
      c.flag('fireUp2');
      yield* overSill(c, 5, 7, 'gateB');
      yield* go(c, 12);
      yield* until(c, () => frozen(c), 0, F, 'the pool to freeze');
      yield* go(c, 20);
    },
    water: function* (c) {
      yield* until(c, () => signalOpen(c), 0, F, 'the signal');
      yield* go(c, 22.5);
      yield* waitFlag(c, 'earthEast');
      yield* overTheParkedRam(c, 30);
      c.flag('waterEast');
      yield* waitFlag(c, 'pushed');
      yield* go(c, 20); // the mistake: she takes the relief
      c.flag('relief');
      yield* waitFlag(c, 'stuck');
      // nobody can freeze the pool for them: she lets go, and the stone follows her to the end
      yield* go(c, 27.5);
      yield* until(c, () => stoneAtEnd(c), 0, F, 'the stone back at the end');
      c.flag('letGo');
      // back west over the parked ram, before it sets off again
      yield* jump(c, -1, { hold: 10, steerUntil: 26 });
      yield* go(c, 24, { noHop: true });
      yield* go(c, 6);
      yield* waitFlag(c, 'parked2');
      yield* climb(c, 2, 3.5);
      c.flag('waterUp2');
      yield* overSill(c, 5, 7, 'gateB');
      yield* go(c, 17);
      yield* until(c, () => home(c, 'fire') && home(c, 'earth'), 0, F, 'fire and earth home');
      yield* go(c, 19);
    },
    earth: function* (c) {
      yield* until(c, () => signalOpen(c), 0, F, 'the signal');
      yield* overTheParkedRam(c, 27);
      c.flag('earthEast');
      yield* earthPushesAndGoesHome(c, '');
      yield* waitFlag(c, 'fireUp');
      yield* climb(c, 2, 3.5);
      yield* overSill(c, 5, 7, 'gateB');
      yield* go(c, 10);
      yield* wait(c, 120);
      if (frozen(c)) throw new Error('the pool was meant to be water here');
      c.flag('stuck');
      yield* until(c, () => c.has('letGo'), 0, F, 'water to let go');
      yield* go(c, 8);
      yield* drop(c);
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= 18 * TILE - 1, 0, 300, 'landing in the hall');
      // east again over the ram, next time it is parked at the end
      yield* until(c, () => ramX(c) > 24.9, 0, F, 'the ram parked at the end');
      yield* overTheParkedRam(c, 27);
      yield* earthPushesAndGoesHome(c, '2');
      yield* upAndHome(c, 21, 'fireUp2');
    },
    air: function* (c) {
      yield* waitFlag(c, 'lit');
      yield* go(c, 7);
      yield* jump(c, 0, { hold: 12 });
      yield* until(c, () => signalOpen(c), 0, 200, 'the signal');
      yield* go(c, 21.5);
      yield* waitFlag(c, 'waterEast');
      yield* overTheParkedRam(c, 29);
      yield* waitFlag(c, 'pushed2');
      yield* go(c, 20);
      c.flag('relief2');
      yield* until(c, () => home(c, 'fire') && home(c, 'water') && home(c, 'earth'), 0, F, 'the others home');
      yield* airGoesHomeLast(c);
    },
  },

  'Earth is caught by the ram halfway and tries again': {
    fire: function* (c) { yield* fireLights(c); yield* waitFlag(c, 'parked'); yield* waitFlag(c, 'waterUp'); yield* upAndHome(c, 20); },
    water: function* (c) { yield* go(c, 6); yield* waitFlag(c, 'parked'); yield* waterFreezes(c, ['fire', 'earth']); },
    earth: function* (c) {
      yield* until(c, () => signalOpen(c), 0, F, 'the signal');
      yield* overTheParkedRam(c, 27);
      c.flag('earthEast');
      // the mistake: he waits for the ram's whole trip, starts pushing as it comes back
      yield* until(c, () => ramX(c) < 9.2, 0, F, 'the ram at the far end');
      yield* until(c, () => ramX(c) > 10, 0, F, 'the ram coming back');
      yield* until(c, () => ramX(c) > 19 || stoneX(c) <= 18.02, IN_LEFT, 600, 'pushing');
      yield* until(c, () => Math.abs(ramX(c) + 1 - stoneX(c)) < 0.05, IN_LEFT, 300, 'the ram pinning the stone');
      if (stoneX(c) <= 19.5) throw new Error('the push was meant to fall short here');
      // recovery: walk back east; the ram drives the stone after him to the end; push on the next trip
      yield* go(c, 27);
      yield* until(c, () => stoneAtEnd(c), 0, F, 'the stone back at the end');
      yield* earthPushesAndGoesHome(c, '');
      yield* upAndHome(c, 21, 'fireUp');
    },
    air: function* (c) {
      yield* airSpins(c);
      yield* waitFlag(c, 'pushed');
      yield* go(c, 20);
      c.flag('relief');
      yield* until(c, () => home(c, 'fire') && home(c, 'water') && home(c, 'earth'), 0, F, 'the others home');
      yield* airGoesHomeLast(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  try {
    const trace = process.env.TRACE ? +process.env.TRACE : 0;
    d.run(scripts, { maxTicks: 12000, onTick: (t) => {
      if (trace && t % trace === 0) console.log(t, d.state.players.map((p) => `${p.element[0]}(${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)})`).join(' '), 'stone', (d.state.ents[1].x / TILE).toFixed(2), 'ram', (d.state.ents[0].x / TILE).toFixed(2));
    } });
    const dead = d.state.players.filter((p) => p.dead).length;
    if (dead) throw new Error(`${dead} dead`);
    console.log(`ok   ${name}: won at tick ${d.state.tick}`);
  } catch (e) {
    failed++;
    console.log(`FAIL ${name}: ${e.message}`);
  }
}
process.exit(failed ? 1 : 0);
