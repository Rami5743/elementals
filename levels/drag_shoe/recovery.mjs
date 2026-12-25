// Recovery proofs for Drag Shoe: `node levels/drag_shoe/recovery.mjs` from the kit folder. Each case
// plays a plausible mistake, recovers from it, and must still win with nobody dead. Exits non-zero
// if any case fails.
//
// Why nothing can be lost:
// - The stone can never run away. Before the shoe is down the berth door holds it; after that it is
//   always pressed against the shoe or against whoever wears it, and the chute ends in a wall.
// - The shoe can always be taken back from below: every grating has a pocket under it, and the pocket
//   under the last grating has no other way out, so dropping in there is never final.
// - Only Earth can push the stone uphill, and he is in the chute whenever it has to go up.
// - The trapdoor can be opened again from the lower hall with the lever, so nobody who is still in
//   the upper hall when the stone leaves the upper grating is stranded there.
//
// 1. Fire comes up with the shoe before Earth and Air are through the trapdoor, so it shuts on them.
//    Water pulls the lever in the lower hall and the trapdoor opens again.
// 2. Earth drops through the last grating instead of pushing the stone back up: he is in a pocket
//    with no way out but up. He jumps back up under the shoe, wears it again, and pushes.
// 3. Fire, just up with the shoe, drops straight back through the upper grating: the shoe stays and
//    holds the stone where it was. He comes up again.
// 4. Earth comes up under the shoe at the middle grating and drops back at once: the shoe stays.
//    He comes up again and carries on.
import fs from 'node:fs';
import { Director, IN_DOWN, IN_INTERACT, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, until, wait } from '../../kit.mjs';
import { waitStill } from '../_lib.mjs';
import * as S from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const T = TILE;

/** Run the intended script `base`, but hand over to `then` the first tick `when` is true. */
function splice(base, when, then) {
  return function* (c) {
    const gen = base(c);
    for (let r = gen.next(); !r.done; r = gen.next()) {
      if (when(c)) { yield* then(c); return; }
      yield r.value;
    }
  };
}
/** Up through the grating overhead, until standing on it at `row`. */
function* upThrough(c, row) {
  yield* wait(c, 20);
  yield* until(c, () => c.me.grounded && c.bottom === row * T, IN_JUMP, 60, `up through the grating at row ${row}`);
}

const cases = {
  'Fire takes the shoe before everyone is through the trapdoor': {
    fire: splice(S.fire, (c) => c.has('fireIn'), function* (c) {
      yield* wait(c, 10);
      yield* upThrough(c, 9);                                // too early: Earth and Air are still upstairs
      yield* go(c, 17, { noHop: true });
      yield* until(c, () => S.stoneAtB(c), 0, 300, 'the stone at the middle grating');
      yield* S.dropTo(c, 14);
      yield* go(c, 12, { noHop: true });
      yield* S.dropTo(c, 21);
      yield* S.home(c, 20, 32);
    }),
    water: splice(S.water, (c) => c.has('fireIn'), function* (c) {
      yield* go(c, 8);                                       // the lever opens the trapdoor again
      yield* until(c, () => !S.stoneAtA(c), 0, 600, 'the stone gone from the upper grating');
      yield* wait(c, 30);
      for (let t = 0; t < 3; t++) yield IN_INTERACT;
      yield* until(c, () => S.trapOpen(c), 0, 120, 'the trapdoor open again');
      c.flag('lever');
      yield* until(c, () => S.below(c, 'earth') && S.below(c, 'air'), 0, 1200, 'earth and air down');
      yield* go(c, 7);
      yield* until(c, () => c.player('earth').y > 11 * T && c.player('earth').x > 6 * T, 0, 3000, 'earth ahead in the crawl');
      yield* S.intoCrawl(c);
      yield* go(c, 2, { noHop: true });
      yield* S.dropTo(c, 21);
      yield* S.home(c, 14, 30);
    }),
    earth: splice(S.earth, (c) => S.stoneAtA(c), function* (c) {
      yield* go(c, 6);                                       // dawdles upstairs
      yield* until(c, () => c.has('lever'), 0, 1500, 'the lever');
      yield* S.dropThroughTrap(c, 3);
      yield* go(c, 2);
      yield* S.intoCrawl(c);
      yield* go(c, 10, { noHop: true });
      yield* until(c, () => S.pocketOpen(c) && S.inHall(c, 'fire'), 0, 4000, 'the pocket door, and fire gone');
      yield* go(c, 17, { noHop: true });
      yield* upThrough(c, 12);
      yield* until(c, () => S.gateOpen(c), 0, 120, 'the gate to latch');
      yield* go(c, 22, { noHop: true });
      yield* waitStill(c, 'stone');
      yield* until(c, () => c.cx < 17.6 * T, IN_LEFT, 900, 'pushed back to the middle grating');
      yield* waitStill(c, 'stone');
      yield* S.dropTo(c, 14);
      yield* go(c, 12, { noHop: true });
      yield* S.dropTo(c, 21);
      yield* go(c, 15, { noHop: true });
      yield* S.home(c, 15, 29);
    }),
    air: splice(S.air, (c) => S.shoeOnA(c), function* (c) {
      yield* go(c, 5);                                       // dawdles upstairs too
      yield* until(c, () => c.has('lever'), 0, 1500, 'the lever');
      yield* S.dropThroughTrap(c, 4);
      yield* go(c, 9);
      yield* until(c, () => c.player('water').y > 11 * T, 0, 3000, 'water in the crawl');
      yield* S.intoCrawl(c);
      yield* go(c, 2, { noHop: true });
      yield* S.dropTo(c, 21);
      yield* S.home(c, 10, 31);
    }),
  },
  'Earth drops through the last grating instead of pushing back up': {
    fire: S.fire, water: S.water, air: S.air,
    earth: splice(S.earth, (c) => c.ent('outer').s.on === 1 && c.me.grounded && c.cx > 22.4 * T, function* (c) {
      yield* waitStill(c, 'stone');
      yield* S.dropTo(c, 17);                                // into a pocket with no way out
      yield* upThrough(c, 15);                               // but up, under the shoe again
      yield* until(c, () => c.cx < 17.6 * T, IN_LEFT, 900, 'pushed back to the middle grating');
      yield* waitStill(c, 'stone');
      yield* S.dropTo(c, 14);
      yield* go(c, 12, { noHop: true });
      yield* S.dropTo(c, 21);
      yield* go(c, 15, { noHop: true });
      yield* S.home(c, 15, 29);
    }),
  },
  'Fire drops straight back through the upper grating': {
    water: S.water, earth: S.earth, air: S.air,
    fire: splice(S.fire, (c) => c.has('fireIn') && c.me.grounded && c.bottom === 9 * T, function* (c) {
      yield* S.dropTo(c, 11);                                // back into the lava pocket: the shoe stays up there
      yield* upThrough(c, 9);
      yield* go(c, 17, { noHop: true });
      yield* until(c, () => S.stoneAtB(c), 0, 300, 'the stone at the middle grating');
      yield* S.dropTo(c, 14);
      yield* go(c, 12, { noHop: true });
      yield* S.dropTo(c, 21);
      yield* S.home(c, 20, 32);
    }),
  },
  'Earth drops back through the middle grating at once': {
    fire: S.fire, water: S.water, air: S.air,
    earth: splice(S.earth, (c) => c.me.grounded && c.bottom === 12 * T && c.cx > 16.6 * T && c.cx < 18 * T, function* (c) {
      yield* S.dropTo(c, 14);                                // the shoe stays on the grating
      yield* upThrough(c, 12);
      yield* until(c, () => S.gateOpen(c), 0, 120, 'the gate to latch');
      yield* go(c, 22, { noHop: true });
      yield* waitStill(c, 'stone');
      yield* until(c, () => c.cx < 17.6 * T, IN_LEFT, 900, 'pushed back to the middle grating');
      yield* waitStill(c, 'stone');
      yield* S.dropTo(c, 14);
      yield* go(c, 12, { noHop: true });
      yield* S.dropTo(c, 21);
      yield* go(c, 15, { noHop: true });
      yield* S.home(c, 15, 29);
    }),
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const dir = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  const trace = process.env.TRACE && name.includes(process.env.TRACE);
  const onTick = trace ? () => {
    const st = dir.state;
    if (st.tick % (+process.env.EVERY || 30) === 0) console.log(st.tick, st.players.map((p) => `${p.element[0]}(${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}${p.grounded ? 'g' : ''})`).join(' '));
  } : undefined;
  try { dir.run(scripts, { maxTicks: 20000, onTick }); } catch (e) { err = e.message; }
  if (!err && dir.state.phase !== 'won') err = `not won (phase ${dir.state.phase})`;
  if (!err && dir.state.players.some((p) => p.dead)) err = 'won, but somebody died';
  if (!err && dir.state.deaths) err = `won, but with ${dir.state.deaths} death(s)`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${dir.state.tick} (${(dir.state.tick / 60).toFixed(1)} s), nobody died`}`);
}
process.exit(failed ? 1 : 0);
