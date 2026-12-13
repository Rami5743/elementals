// Recovery proofs for Dead Even: `node levels/dead_even/recovery.mjs` from the kit folder. Each case
// plays a plausible mistake, then finishes the level with the solution's own phases; it must win with
// nobody dying. Exits non-zero if any case fails.
//
// Why nothing can be lost:
// - Nobody can die. There is no liquid and no sludge anywhere; every fall lands on rock or on a cage.
// - The light pair can always get anywhere: both gales always blow, one from each bottom room, and
//   either cage's open shaft is a way down from the hall (a fall onto the cage or the crate below).
// - The rope can always be turned by the light pair alone. With cage Q up they ride it down
//   (1 1/2 against the crate's 1) unless Earth stands on the crate (then he steps off). With cage P
//   up they ride the crate down (2 1/2 against anything cage Q can carry: Earth 2, Water 1, nothing).
// - The crate never leaves cage P (it sits four pixels down in a one-tile well at both of P's stops),
//   so the ballast can't be pushed anywhere it is lost, and no object can jam either cage.
// - Earth is only ever in the start room, in the cage room at Q's foot, or upstairs, and every
//   pit he can step into (cage P's empty well, cage Q's empty notch) he can jump out of.
//
// 1. Nobody stays as the tie: Air and Water both step off cage Q at the foot. It rides back up
//    empty, both climb gale B and ride it down again, and this time Water stays aboard.
// 2. The wrong tie: Air stays aboard and Water goes up for the key. Air's half can't hold the crate,
//    so the cage carries her back up. Water climbs back, they ride down again the right way round.
// 3. The light pair jump off cage P at the foot the moment it lands: the crate alone can't hold
//    Earth, who sinks straight back down. They climb gale A and ride the crate down again, and wait.
// 4. Earth stands on the crate at the start, so the light pair on cage Q can't move the rope
//    (1 1/2 against 3). Earth steps off and the cage comes down.
// 5. Water walks into cage P's open well upstairs instead of hopping it, and falls down the shaft
//    onto the crate in the start room. She climbs gale A again.
// 6. Earth walks into cage P's empty well while the crate is upstairs (two tiles deep) and climbs
//    back out.
import fs from 'node:fs';
import { Director, go, jump, until, wait, waitFlag, TILE, FOREVER } from '../../kit.mjs';
import { climbOnto } from '../_lib.mjs';
import {
  TOP, FOOT, qDown, qUp, galeBToHall, hopOver, upGaleA,
  airToCage, airToTurbine, airBallast, waterToCage, waterTie, waterBallast, earthBoard, earthUp,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));

/** Air back onto cage Q's far tile at the top, after a failed descent. */
function* airBackOntoQ(c, flag) {
  yield* until(c, () => qUp(c), 0, 1200, 'cage Q back at the top');
  yield* go(c, 17);
  c.flag(flag);
}
/** Earth: board, ride up, and if the cage sinks back under him, wait for the next ride. */
function* earthPatient(c) {
  yield* earthBoard(c);
  for (;;) {
    yield* until(c, () => qUp(c) && c.bottom === TOP && c.me.grounded === 1, 0, FOREVER, 'cage Q at the top');
    yield* wait(c, 45);
    if (qUp(c) && c.bottom === TOP) break; // still up: the light pair are holding the crate down
  }
  yield* earthUp(c);
}

const cases = {
  'nobody stays as the tie': {
    air: function* (c) {
      yield* airToCage(c);
      yield* until(c, () => qDown(c), 0, 600, 'cage Q to reach the foot');
      yield* go(c, 18);
      yield* galeBToHall(c);
      yield* airBackOntoQ(c, 'air_on_q2');
      yield* airToTurbine(c);
      yield* airBallast(c);
    },
    water: function* (c) {
      yield* waterToCage(c);
      yield* until(c, () => qDown(c), 0, 600, 'cage Q to reach the foot');
      yield* until(c, () => c.player('air').x > 18 * TILE, 0, 300, 'Air to step off');
      yield* go(c, 18); // the mistake: off as well, and the cage rides back up empty
      yield* galeBToHall(c);
      yield* waitFlag(c, 'air_on_q2');
      yield* go(c, 16);
      yield* waterTie(c);
      yield* waterBallast(c);
    },
    earth: earthPatient,
  },
  'the wrong tie (Air stays aboard)': {
    air: function* (c) {
      yield* upGaleA(c, 5);
      yield* go(c, 7);
      yield* hopOver(c, 1, 9);
      yield* go(c, 17);
      yield* jump(c, 0); // her gem
      yield* go(c, 16); // the left tile: she means to stay aboard
      c.flag('air_on_q');
      yield* until(c, () => qDown(c), 0, 600, 'cage Q to reach the foot');
      yield* until(c, () => qUp(c), 0, 900, 'the cage to carry me back up'); // 1/2 < 1
      yield* go(c, 17);
      c.flag('air_on_q2');
      yield* airToTurbine(c);
      yield* airBallast(c);
    },
    water: function* (c) {
      yield* waitFlag(c, 'air_on_q');
      yield* go(c, 9);
      yield* hopOver(c, -1, 7);
      yield* go(c, 6);
      yield* jump(c, 0); // her gem
      yield* upGaleA(c, 6);
      yield* go(c, 7);
      yield* hopOver(c, 1, 9);
      yield* go(c, 17);
      yield* until(c, () => qDown(c), 0, 600, 'cage Q to reach the foot');
      yield* go(c, 18); // the mistake: Water leaves, Air's half is left against the crate
      yield* galeBToHall(c);
      yield* waitFlag(c, 'air_on_q2');
      yield* go(c, 16);
      yield* waterTie(c);
      yield* waterBallast(c);
    },
    earth: earthPatient,
  },
  'the light pair leave cage P too early': {
    air: function* (c) {
      yield* airToCage(c);
      yield* airToTurbine(c);
      yield* go(c, 8);
      c.flag('air_on_p');
      yield* until(c, () => qUp(c) && c.me.grounded === 1 && c.bottom > 15 * TILE, 0, 900, 'cage P to reach the foot');
      yield* until(c, () => c.player('water').x < 8 * TILE - 4, 0, 600, 'Water to jump off');
      yield* jump(c, -1, { hold: 8, steerUntil: 7 }); // the mistake: Earth is still on cage Q
      yield* upGaleA(c, 5);
      yield* until(c, () => qDown(c), 0, 900, 'Earth to sink back and the crate to come up');
      yield* go(c, 7);
      c.flag('air_back_up');
      yield* airBallast(c);
    },
    water: function* (c) {
      yield* waterToCage(c);
      yield* waterTie(c);
      yield* waitFlag(c, 'air_on_p');
      yield* go(c, 9);
      yield* climbOnto(c, 'air');
      yield* until(c, () => qUp(c) && c.me.grounded === 1 && c.bottom > 15 * TILE, 0, 900, 'cage P to reach the foot');
      yield* jump(c, -1, { hold: 14, steerUntil: 6 }); // the mistake
      yield* upGaleA(c, 6);
      yield* waitFlag(c, 'air_back_up');
      yield* waterBallast(c);
    },
    earth: earthPatient,
  },
  'Earth stands on the crate at the start': {
    air: function* (c) { yield* airToCage(c); yield* airToTurbine(c); yield* airBallast(c); },
    water: function* (c) {
      yield* waterToCage(c);
      c.flag('water_on_q');
      yield* until(c, () => qDown(c), 0, 1200, 'Earth to step off the crate and the cage to sink');
      yield* waterTie(c);
      yield* waterBallast(c);
    },
    earth: function* (c) {
      yield* go(c, 8);
      yield* until(c, () => c.bottom > FOOT, 0, 60, 'down onto the crate'); // the mistake
      yield* waitFlag(c, 'water_on_q');
      yield* wait(c, 90); // nothing moves: 1 1/2 against 3
      yield* jump(c, 1, { hold: 10, steerUntil: 10 });
      yield* earthPatient(c);
    },
  },
  'Water falls down cage P\'s open well': {
    air: function* (c) { yield* airToCage(c); yield* airToTurbine(c); yield* airBallast(c); },
    water: function* (c) {
      yield* waitFlag(c, 'air_on_q');
      yield* go(c, 9);
      yield* hopOver(c, -1, 7);
      yield* go(c, 6);
      yield* jump(c, 0); // her gem
      yield* upGaleA(c, 6);
      yield* go(c, 8); // the mistake: walks into the open well
      yield* until(c, () => c.me.grounded === 1 && c.bottom > FOOT, 0, 300, 'down onto the crate in the start room');
      yield* jump(c, -1, { hold: 10, steerUntil: 7 });
      yield* upGaleA(c, 6);
      yield* go(c, 7);
      yield* hopOver(c, 1, 9);
      yield* go(c, 16);
      yield* waterTie(c);
      yield* waterBallast(c);
    },
    earth: earthPatient,
  },
  'Earth falls into cage P\'s empty well': {
    air: function* (c) { yield* airToCage(c); yield* airToTurbine(c); yield* airBallast(c); },
    water: function* (c) { yield* waterToCage(c); yield* waterTie(c); yield* waterBallast(c); },
    earth: function* (c) {
      yield* until(c, () => qDown(c), 0, 1500, 'the crate to go up');
      yield* go(c, 8); // the mistake: into the empty well, two tiles deep
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= 21 * TILE - 1, 0, 120, 'down in the well');
      yield* jump(c, 1, { hold: 30, steerUntil: 10 });
      yield* until(c, () => c.me.grounded === 1 && c.bottom === FOOT, 0, 120, 'back out on the floor');
      yield* earthPatient(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const dir = new Director(level, ['water', 'earth', 'air']);
  let err = null;
  const trace = process.env.TRACE && name.includes(process.env.TRACE);
  const onTick = trace ? () => {
    const st = dir.state;
    if (st.tick % 20 === 0) console.log(st.tick, st.players.map((p, i) => `${'wea'[i]}(${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}${p.grounded ? 'g' : ''})`).join(' '));
  } : undefined;
  try { dir.run(scripts, { maxTicks: 16000, onTick }); } catch (e) { err = e.message; }
  if (!err && dir.state.phase !== 'won') err = `not won (phase ${dir.state.phase})`;
  if (!err && dir.state.players.some((p) => p.dead)) err = 'won, but somebody died';
  if (!err && dir.state.deaths) err = `won, but with ${dir.state.deaths} death(s)`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${dir.state.tick} (${(dir.state.tick / 60).toFixed(1)} s), nobody died`}`);
}
process.exit(failed ? 1 : 0);
