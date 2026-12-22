// Recovery proofs for Send and Fetch: `node levels/send_and_fetch/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it, and must still win with nobody dead. Exits
// non-zero if any case fails.
//
// Why nothing can be lost:
// - Nothing in the level is spent. There are no objects, no ice, no cracked floor; the torch only ever
//   opens the door for good, and every other key works for as long as its pair stays.
// - Every storey can always be left downwards: the gratings behind the door drop you from the middle
//   floor to the start hall, the grating over the lift's top drops you down its shaft to the middle
//   floor, and the grating at x22 drops you into the lake corridor, out of which a jump at x22 brings
//   you straight back up. So whoever went up too early comes back down and the pair re-forms.
// - Every key can be worked again: the scale whenever Air carries Earth into the mist, the pad
//   whenever Earth carries Water into the mud, the turbine whenever Fire carries Air into the lava.
// The only losses are deaths (walking into somebody else's liquid or the sludge sill), and each
// hall has a checkpoint.
//
// 1. Water and Fire climb the gratings before lighting the torch: they drop back down to the first
//    grating, light it, and the intended order follows.
// 2. Water rides the gale to the top alone before anybody is on the pad (her own lake carries her):
//    she drops down the lift's shaft to the middle floor and rides Earth to the pad after all.
// 3. Earth, on his way to the lift, slips down the grating into the lake corridor: he jumps back up
//    through it and carries on.
// 4. Fire carries Air into the lava before Earth is at the lift: it goes up empty. Fire steps out,
//    it comes back down, and he carries her in again once Earth is waiting.
import fs from 'node:fs';
import { Director, IN_DOWN, TILE, go, until, wait, waitFlag } from '../../kit.mjs';
import {
  air, earth, fire, water, airStart, earthStart, earthMid, airMid, fireDoor, fireTorch, fireMid,
  waterDoor, waterTorch, waterMid, climbStairs, intoCorridor, galeUp, onRow,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const T = TILE;

/** Press Down on each grating in turn until standing on row r. */
function* dropTo(c, r) {
  for (let t = 0; t < 600 && !onRow(c, c.me.element, r); t++) yield (t % 6 < 2) ? IN_DOWN : 0;
  if (!onRow(c, c.me.element, r)) throw new Error(c.me.element + ' could not drop to row ' + r);
}

const cases = {
  'Water and Fire climb before lighting the torch': {
    water: function* (c) {
      yield* waterDoor(c);
      yield* climbStairs(c, 6, 6);
      c.flag('w_early');
      yield* waitFlag(c, 'f_early');
      yield* dropTo(c, 17);
      yield* until(c, () => onRow(c, 'fire', 17), 0, 900, 'Fire back down');
      yield* waterTorch(c);
      yield* waterMid(c);
    },
    fire: function* (c) {
      yield* fireDoor(c);
      yield* waitFlag(c, 'w_early');
      yield* climbStairs(c, 4.5, 8);
      c.flag('f_early');
      yield* until(c, () => onRow(c, 'water', 17), 0, 900, 'Water back down');
      yield* dropTo(c, 17);                            // straight down the gratings at x4
      yield* fireTorch(c);
      yield* fireMid(c);
    },
    earth,
    air,
  },

  'Water rides the gale up alone first': {
    water: function* (c) {
      yield* waterDoor(c);
      yield* waterTorch(c);
      yield* intoCorridor(c, 24);
      yield* galeUp(c);                                  // her own lake: no ice needed
      c.flag('w_top');
      yield* until(c, () => c.player('earth').x > 25 * T && c.player('fire').y > 11 * T && c.player('air').y > 11 * T, 0, 3000, 'the others past the nook');
      yield* go(c, 14);
      yield* wait(c, 3, IN_DOWN);                        // once, through the grating over the lift's top
      yield* until(c, () => onRow(c, 'water', 11), 0, 300, 'Water down the lift shaft');
      yield* go(c, 25.6);
      yield* waterMid(c);
    },
    fire: function* (c) {
      yield* fireDoor(c);
      yield* fireTorch(c);
      yield* waitFlag(c, 'w_top');                       // the corridor is hers until she is up
      yield* fireMid(c);
    },
    earth,
    air: function* (c) {
      yield* airStart(c);
      yield* waitFlag(c, 'w_top');
      yield* airMid(c);
    },
  },

  'Earth slips into the lake corridor': {
    earth: function* (c) {
      yield* earthStart(c);
      yield* earthMid(c, { slip: true });
    },
    water, fire, air,
  },

  'Fire works the turbine before Earth is at the lift': {
    fire: function* (c) {
      yield* fireDoor(c);
      yield* fireTorch(c);
      yield* fireMid(c, { early: true });
    },
    water, earth, air,
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const dir = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  const trace = process.env.TRACE && name.includes(process.env.TRACE);
  const onTick = trace ? () => {
    const st = dir.state;
    if (st.tick % (+process.env.EVERY || 30) === 0) console.log(st.tick, st.players.map((p) => `${p.element[0]}(${(p.x / T).toFixed(1)},${(p.y / T).toFixed(1)}${p.grounded ? 'g' : ''})`).join(' '));
  } : undefined;
  try { dir.run(scripts, { maxTicks: 20000, onTick }); } catch (e) { err = e.message; }
  if (!err && dir.state.phase !== 'won') err = `not won (phase ${dir.state.phase})`;
  if (!err && dir.state.players.some((p) => p.dead)) err = 'won, but somebody died';
  if (!err && dir.state.deaths) err = `won, but with ${dir.state.deaths} death(s)`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${dir.state.tick} (${(dir.state.tick / 60).toFixed(1)} s), nobody died`}`);
}
process.exit(failed ? 1 : 0);
