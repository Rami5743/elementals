// Recovery proof for Sent Up: `node levels/sent_up/recovery.mjs` (from the kit folder).
// The mistake: Fire gets off the seat too early, the lift goes back up, and Water pushes the crate
// onto the one-way foot of the empty shaft. When Fire sits again the lift comes down onto the
// crate and stops on it. Water pushes the crate out under the platform into the right-hand hall,
// hops over it, and pushes it back onto the lift: the level is still won. Exits non-zero if not.
import fs from 'node:fs';
import { Director, IN_LEFT, IN_RIGHT, TILE, go, jump, leap, until, wait, waitFlag } from '../../kit.mjs';
import { parts } from './solution.mjs';

const { liftY, crateCx, downstairs, TOP, BOTTOM } = parts;
const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const seatOn = (c) => c.ent('seat').s.on === 1;

const fire = function* (c) {
  yield* go(c, 17.6);
  yield* waitFlag(c, 'aboard');
  yield* go(c, 19);
  yield* waitFlag(c, 'down');
  yield* go(c, 17.6); // the mistake: off the seat too early
  yield* waitFlag(c, 'crate-on-foot');
  yield* go(c, 19); // sit again: the lift comes down onto the crate
  yield* waitFlag(c, 'loaded');
  yield* go(c, 17.5);
  yield* until(c, () => liftY(c) <= TOP, 0, 900, 'the lift to come up');
  yield* wait(c, 10);
  yield* go(c, 18.6);
  yield* leap(c, 20.5);
  yield* go(c, 21.6, { noHop: true });
  yield* until(c, () => seatOn(c), IN_LEFT, 600, 'the crate to land on the seat');
  yield* until(c, () => downstairs(c), 0, 900, 'riding down');
  yield* go(c, 30);
  yield* until(c, () => false, 0, 2000, 'home');
};

const water = function* (c) {
  yield* until(c, () => c.player('fire').x < 19 * TILE, 0, 900, 'Fire to cross the shaft');
  yield* go(c, 21);
  c.flag('aboard');
  yield* until(c, () => downstairs(c), 0, 900, 'riding down');
  yield* go(c, 6.6);
  c.flag('down');
  yield* leap(c, 3);
  yield* go(c, 2);
  yield* jump(c, 0, { hold: 20 });
  yield* go(c, 3.5);
  yield* until(c, () => liftY(c) <= TOP, 0, 900, 'the lift to be back up');
  yield* until(c, () => crateCx(c) >= 20.5 * TILE, IN_RIGHT, 1500, 'pushing the crate onto the empty foot');
  if (c.ent('crate').s.y + 28 < BOTTOM - 1) throw new Error('crate not on the foot');
  c.flag('crate-on-foot');
  yield* until(c, () => liftY(c) > TOP + 8 * TILE, 0, 900, 'the lift to come down onto it');
  yield* wait(c, 120);
  if (liftY(c) >= BOTTOM - 4) throw new Error('lift did not stop on the crate');
  yield* until(c, () => crateCx(c) >= 25.5 * TILE, IN_RIGHT, 900, 'pushing the crate out into the hall');
  yield* leap(c, 27.5); // over it
  yield* until(c, () => crateCx(c) <= 21 * TILE, IN_LEFT, 900, 'pushing it back onto the lift');
  yield* go(c, 23.5);
  c.flag('loaded');
  yield* until(c, () => liftY(c) <= BOTTOM - 3 * TILE, 0, 900, 'the lift to leave');
  yield* go(c, 36, { noHop: true });
  yield* until(c, () => false, 0, 3000, 'home');
};

const d = new Director(level, ['fire', 'water']);
try {
  d.run({ fire, water }, { maxTicks: 9000, onTick: (t) => { if (process.argv[2] && t % 60 === 0 && t > 1800) { const s = d.state; const L = s.ents[0], C = s.ents[2]; console.log(t, 'lift', (L.y/32).toFixed(2), 'crate', (C.x/32).toFixed(2), (C.y/32).toFixed(2), 'w', (s.players[1].x/32).toFixed(2), (s.players[1].y/32).toFixed(2)); } } });
} catch (e) {
  console.error('recovery FAILED:', e.message);
  process.exit(1);
}
console.log(d.state.phase === 'won' ? `recovery ok: won at tick ${d.state.tick}` : `recovery FAILED: phase ${d.state.phase}`);
process.exit(d.state.phase === 'won' ? 0 : 1);
