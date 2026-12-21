// Recovery proofs for Change of Carrier: `node levels/change_of_carrier/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody dead.
// Exits non-zero if any case fails.
//
// 1. Fire dawdles after pressing his button: gale B dies under him and Earth, and they fall back into
//    its lava foot. Fire walks Earth back to the tunnel mouth, drops down his own flue to his room,
//    presses again and runs again.
// 2. Fire runs before Air is at her turbine: gale B never blows. Same way back: Earth is set down,
//    Fire drops home down his flue, and runs again once Air is at the turbine.
// 3. Water dawdles after pressing her clock with Earth aboard: gale A dies halfway up and the pair
//    fall back into her water. She wades back to the button and goes again.
// 4. Earth steps off the scale before Water and Air are aboard: the lift goes back up empty. He
//    stands on it again.
import fs from 'node:fs';
import { Director, go, until, wait, waitFlag, interact, TILE } from '../../kit.mjs';
import { climbAboard, hop } from '../_lib.mjs';
import { scripts as N, dropTo, waterRide, waterBackDown, waterHome } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const MID = 11 * TILE, TOP = 4 * TILE, ROOM = 16 * TILE;
const onCap = (c, who, feet) => c.player(who).y + 30 <= feet && c.player(who).grounded === 1;
const liftDown = (c) => c.ent('lift').s.y >= 11 * TILE - 1;
const liftUp = (c) => c.ent('lift').s.y <= 4 * TILE + 1;

/** Fire's run from his room: button, flue, back to the tunnel mouth for Earth. */
function* fireRun(c, tag, dawdle = 0) {
  yield* go(c, 19);
  yield* interact(c);
  if (dawdle) yield* wait(c, dawdle);
  yield* go(c, 25);
  yield* until(c, () => c.bottom <= MID, 0, 400, 'fire to ride his flue');
  yield* go(c, 22.6);
  c.flag('fire_waiting' + tag);
  yield* waitFlag(c, 'earth_on_fire' + tag);
  yield* go(c, 26.5);
  yield* go(c, 28.5);
}
/** After a failed run: Earth set down at the tunnel mouth, Fire down his flue to his room. */
function* fireBackDown(c, tag) {
  yield* until(c, () => c.ent('clockB').s.on === 0 && c.me.grounded === 1, 0, 900, 'his clock to run out');
  yield* go(c, 22.6);
  c.flag('set_down' + tag);
  yield* waitFlag(c, 'earth_off' + tag);
  yield* go(c, 25);
  yield* dropTo(c, ROOM);
}
/** Fire's run that works, and the rest of his part. */
function* fireFinish(c, tag) {
  yield* fireRun(c, tag);
  yield* until(c, () => c.bottom <= TOP && c.me.grounded === 1, 0, 400, 'fire to ride gale B');
  yield* waitFlag(c, 'earth_off_fire');
  yield* go(c, 14);
}
/** Earth as in the solution up to the tunnel mouth. */
function* earthToMouth(c) {
  yield* waitFlag(c, 'water_loading_earth');
  yield* climbAboard(c, 'water');
  c.flag('earth_on_water');
  yield* until(c, () => onCap(c, 'water', MID), 0, 800, 'water on the cap');
  yield* go(c, 21.2);
  c.flag('earth_off_water');
  c.flag('earth_waiting');
}
/** Earth: climb on Fire for run `tag`; if it fails, step down again and wait for the next run. */
function* earthRide(c, tag, fails) {
  yield* waitFlag(c, 'fire_waiting' + tag);
  yield* climbAboard(c, 'fire');
  c.flag('earth_on_fire' + tag);
  if (fails) {
    yield* waitFlag(c, 'set_down' + tag);
    yield* go(c, 21.2);
    c.flag('earth_off' + tag);
    return;
  }
  yield* until(c, () => onCap(c, 'fire', TOP), 0, 900, 'fire on the top cap');
  yield* go(c, 30.5);
  c.flag('earth_off_fire');
  yield* go(c, 31);
  yield* waitFlag(c, 'water_aboard');
  yield* go(c, 27);
  yield* hop(c);
  yield* go(c, 24);
}
function* fireGem(c) {
  yield* go(c, 29);
  yield* hop(c);
  yield* go(c, 23.5);
}

const traps = {
  'Fire dawdles after his press and the second wind dies under the pair': {
    fire: function* (c) {
      yield* fireGem(c);
      yield* waitFlag(c, 'earth_waiting');
      yield* waitFlag(c, 'air_at_turbine');
      yield* fireRun(c, '', 240);
      yield* fireBackDown(c, '');
      if (!c.state.players.every((p) => !p.dead)) throw new Error('somebody died');
      yield* fireFinish(c, '2');
    },
    earth: function* (c) {
      yield* earthToMouth(c);
      yield* earthRide(c, '', true);
      yield* earthRide(c, '2', false);
    },
    water: N.water, air: N.air,
  },
  'Fire runs before Air is at her turbine': {
    fire: function* (c) {
      yield* fireGem(c);
      yield* waitFlag(c, 'earth_waiting');
      yield* fireRun(c, '');
      yield* until(c, () => c.bottom === MID && c.me.grounded === 1, 0, 300, 'the foot of the still wind');
      yield* fireBackDown(c, '');
      yield* waitFlag(c, 'air_at_turbine');
      yield* fireFinish(c, '2');
    },
    earth: function* (c) {
      yield* earthToMouth(c);
      yield* earthRide(c, '', true);
      yield* earthRide(c, '2', false);
    },
    water: function* (c) {
      // Earth first this time, so Fire can try his run while Air is still below.
      yield* go(c, 7);
      c.flag('water_loading_earth');
      yield* waitFlag(c, 'earth_on_water');
      yield* waterRide(c);
      yield* waitFlag(c, 'earth_off_water');
      yield* waitFlag(c, 'set_down');
      yield* waterBackDown(c);
      c.flag('water_loading_air');
      yield* waitFlag(c, 'air_on_water');
      yield* waterRide(c);
      yield* waitFlag(c, 'air_off_water');
      yield* waterHome(c);
    },
    air: N.air,
  },
  'Water dawdles with Earth aboard and her wind dies halfway up': {
    water: function* (c) {
      yield* go(c, 7);
      c.flag('water_loading_air');
      yield* waitFlag(c, 'air_on_water');
      yield* waterRide(c);
      yield* waitFlag(c, 'air_off_water');
      yield* waterBackDown(c);
      c.flag('water_loading_earth');
      yield* waitFlag(c, 'earth_on_water');
      yield* go(c, 10);
      yield* interact(c);
      yield* wait(c, 250);                                   // the mistake
      yield* go(c, 14.5);
      yield* until(c, () => c.ent('clockA').s.on === 0, 0, 400, 'her clock to run out');
      yield* until(c, () => c.bottom === 19 * TILE && c.me.grounded === 1, 0, 300, 'the fall back into her water');
      if (c.player('earth').dead) throw new Error('earth died in the fall');
      yield* waterRide(c);                                   // wade back to the button, go again
      yield* waitFlag(c, 'earth_off_water');
      yield* waterHome(c);
    },
    fire: N.fire, earth: N.earth, air: N.air,
  },
  'Earth steps off the scale before the others are aboard': {
    earth: function* (c) {
      yield* earthToMouth(c);
      yield* waitFlag(c, 'fire_waiting');
      yield* climbAboard(c, 'fire');
      c.flag('earth_on_fire');
      yield* until(c, () => onCap(c, 'fire', TOP), 0, 900, 'fire on the top cap');
      yield* go(c, 30.5);
      c.flag('earth_off_fire');
      yield* go(c, 31);
      yield* until(c, () => liftDown(c), 0, 600, 'the lift down');
      yield* go(c, 29);                                      // the mistake: off too soon
      yield* until(c, () => liftUp(c), 0, 600, 'the lift back up, empty');
      yield* go(c, 31);                                      // on again
      c.flag('earth_back_on');
      yield* waitFlag(c, 'water_aboard');
      yield* go(c, 27);
      yield* hop(c);
      yield* go(c, 24);
    },
    air: function* (c) {
      yield* go(c, 7);
      yield* hop(c);
      yield* go(c, 6);
      yield* waitFlag(c, 'water_loading_air');
      yield* climbAboard(c, 'water');
      c.flag('air_on_water');
      yield* until(c, () => onCap(c, 'water', MID), 0, 800, 'water on the cap');
      yield* go(c, 12);
      c.flag('air_off_water');
      c.flag('air_at_turbine');
      yield* until(c, () => onCap(c, 'fire', TOP), 0, 2400, 'fire and earth up gale B');
      yield* waitFlag(c, 'earth_back_on');
      yield* until(c, () => liftDown(c), 0, 2400, 'the lift to come down again');
      yield* go(c, 10.1, { tol: 0.2 });
      c.flag('air_aboard');
      yield* until(c, () => liftUp(c), 0, 1200, 'the lift to go up');
      yield* go(c, 6);
    },
    fire: N.fire, water: N.water,
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.players.some((p) => p.dead)) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
