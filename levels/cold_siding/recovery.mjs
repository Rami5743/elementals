// Recovery proofs for Cold Siding: `node levels/cold_siding/recovery.mjs` from the repo root.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody dead.
// Exits non-zero if any case fails.
//
// A. Water walks out the moment Air's turbine opens her door. The pool thaws while Air is still on
//    the far side; Air stops short of the water, spins the turbine again, Water walks back into the
//    loft onto her pad, Air crosses, and only then does Water leave.
// B. Earth walks back over the ice to the post to free Water. She walks out, the pool thaws and
//    Earth is stuck on the west side. The post still holds her door, so she walks back in and onto
//    her pad; Earth steps off the post (shutting her in again) and crosses; Air frees her properly.
// C. Water steps off her pad while Earth is pushing. The pool thaws and the stone drops into it and
//    floats there, moored, corking the tunnel. She steps back on; the ice holds the stone again and
//    Earth pushes on.
// D. Air flies over alone at the start and drops into the east hall. She rides the breeze back up,
//    goes back west over the gallery (its door is still held by the stone) and ferries Water.
// E. Earth pushes the stone before there is any ice. It drops into the pool and floats there, and
//    both doors it held shut. Earth stands on the post instead, which opens them again; Air ferries
//    Water to her pad; Earth steps off and pushes the stone on over the ice.
// F. (Not a mistake: the other route.) Air drops into the east hall after the ferry instead of
//    going back west, and after the push comes back through the home gate and the tunnel to the
//    turbine, then walks home over the ice again.
import fs from 'node:fs';
import { Director, FOREVER, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';
import { climbAboard } from '../_lib.mjs';
import { air, earth, water, hopTo, flyUp } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const T = TILE;
const stone = (c) => c.ent('stone').s;
const iceOn = (c) => c.ent('ice').s.on === 1;
const open = (c, id, px = 64) => c.ent(id).s.open >= px;

function* steerDown(c, x, floorRow) {
  for (let t = 0; !(c.me.grounded === 1 && c.bottom === floorRow * T); t++) {
    if (t > 500) throw new Error(`${c.me.element} never got down at ${x}`);
    const d = x * T - c.cx;
    yield Math.abs(d) < 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
}
function* westDrop(c) {
  yield* go(c, 3);
  yield* until(c, () => c.cx <= 2.6 * T, IN_LEFT, 120, 'over the west drop');
  yield* steerDown(c, 2.5, 20);
}
function* eastDrop(c) {
  yield* until(c, () => c.cx >= 33.2 * T, IN_RIGHT, 120, 'over the east drop');
  yield* steerDown(c, 33.4, 19);
}
// Air: the ferry, up to the moment Water is off her head
function* airFerry(c) {
  yield* go(c, 3);
  c.flag('airReady');
  yield* waitFlag(c, 'waterAboard');
  yield* flyUp(c);
  yield* go(c, 32);
  c.flag('ferried');
  yield* waitFlag(c, 'waterOff');
}
// Water: aboard, over, down, through the loft door onto the pad
function* waterToPad(c) {
  yield* waitFlag(c, 'airReady');
  yield* climbAboard(c, 'air');
  c.flag('waterAboard');
  yield* waitFlag(c, 'ferried');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * T, IN_RIGHT, 300, 'down the east drop');
  c.flag('waterOff');
  yield* go(c, 37);
  yield* jump(c, 0);
  yield* go(c, 38);
}
function* earthPush(c) {
  yield* until(c, () => iceOn(c), 0, FOREVER, 'the ice');
  yield* waitFlag(c, 'airWest');
  yield* go(c, 8);
  yield* until(c, () => stone(c).x >= 25 * T, IN_RIGHT, 1200, 'pushing the stone onto its berth');
  c.flag('stoneHome');
}
function* earthHome(c) {
  yield* go(c, 23);
  yield* hopTo(c, 26);
  yield* go(c, 27);
  yield* jump(c, 0);
  yield* until(c, () => open(c, 'homeGate', 96), 0, 300, 'the home gate');
  yield* go(c, 29);
  yield* hopTo(c, 31);
  yield* go(c, 32);
}
function* airHomeFromTunnel(c) {
  yield* go(c, 22);
  c.flag('airAcross');
  yield* go(c, 23);
  yield* hopTo(c, 26);
  yield* until(c, () => open(c, 'homeGate', 96), 0, 300, 'the home gate');
  yield* go(c, 29);
  yield* hopTo(c, 31);
  yield* go(c, 31);
}
function* airBackWestAndWait(c) {
  yield* westDrop(c);
  yield* go(c, 5);
  yield* jump(c, 0);
  c.flag('airWest');
}

const traps = {
  'A. Water walks out the moment her door opens': {
    earth,
    air: function* (c) {
      yield* airFerry(c);
      yield* airBackWestAndWait(c);
      yield* waitFlag(c, 'stoneHome');
      yield* go(c, 10);
      c.flag('released');
      yield* go(c, 17); // the pool is water again: stop short of it
      yield* until(c, () => !iceOn(c), 0, 300, 'the thaw');
      yield* go(c, 10); // spin the turbine again
      c.flag('released2');
      yield* until(c, () => iceOn(c), 0, 900, 'Water back on her pad');
      yield* airHomeFromTunnel(c);
    },
    water: function* (c) {
      yield* waterToPad(c);
      yield* waitFlag(c, 'released');
      yield* until(c, () => open(c, 'loftGate'), 0, 300, 'the loft door');
      yield* go(c, 33); // the mistake
      yield* waitFlag(c, 'released2');
      yield* until(c, () => open(c, 'loftGate'), 0, 300, 'the loft door again');
      yield* go(c, 38);
      yield* waitFlag(c, 'airAcross');
      yield* go(c, 33);
    },
  },
  'B. Earth goes back to the post to free Water': {
    air: function* (c) {
      yield* airFerry(c);
      yield* airBackWestAndWait(c);
      yield* waitFlag(c, 'earthAcross');
      yield* go(c, 10);
      c.flag('released');
      yield* airHomeFromTunnel(c);
    },
    earth: function* (c) {
      yield* earthPush(c);
      yield* go(c, 9); // back over the ice onto the post: the mistake
      c.flag('onPost');
      yield* until(c, () => !iceOn(c), 0, 900, 'the thaw');
      yield* until(c, () => iceOn(c), 0, 900, 'Water back on her pad');
      yield* wait(c, 30);
      c.flag('offPost');
      yield* go(c, 22); // crosses while she holds the ice
      c.flag('earthAcross');
      yield* earthHome(c);
    },
    water: function* (c) {
      yield* waterToPad(c);
      yield* waitFlag(c, 'onPost');
      yield* until(c, () => open(c, 'loftGate'), 0, 300, 'the loft door');
      yield* go(c, 33); // walks out: the pool thaws behind her
      yield* until(c, () => !iceOn(c), 0, 300, 'the thaw');
      yield* go(c, 38); // back in while Earth still holds the post, and onto the pad
      yield* waitFlag(c, 'airAcross');
      yield* until(c, () => open(c, 'loftGate'), 0, 300, 'the loft door');
      yield* go(c, 33);
    },
  },
  'C. Water steps off her pad during the push': {
    air,
    earth: function* (c) {
      yield* until(c, () => iceOn(c), 0, FOREVER, 'the ice');
      yield* waitFlag(c, 'airWest');
      yield* go(c, 8);
      yield* until(c, () => stone(c).x >= 15 * T, IN_RIGHT, 600, 'pushing the stone part way');
      c.flag('halfway');
      yield* until(c, () => !iceOn(c) && stone(c).x >= 18 * T, IN_RIGHT, 600, 'the stone into the thawing pool');
      yield* go(c, 17); // stay off the water
      yield* until(c, () => iceOn(c), 0, 900, 'the ice back');
      yield* until(c, () => stone(c).x >= 25 * T, IN_RIGHT, 1200, 'pushing the stone onto its berth');
      c.flag('stoneHome');
      yield* earthHome(c);
    },
    water: function* (c) {
      yield* waterToPad(c);
      yield* waitFlag(c, 'halfway');
      yield* go(c, 36); // the mistake: off the pad, inside the shut loft
      yield* until(c, () => !iceOn(c), 0, 300, 'the thaw');
      yield* wait(c, 120);
      yield* go(c, 38);
      yield* waitFlag(c, 'airAcross');
      yield* until(c, () => open(c, 'loftGate'), 0, 600, 'the loft door');
      yield* go(c, 33);
    },
  },
  'D. Air flies over alone at the start': {
    earth,
    water,
    air: function* (c) {
      yield* go(c, 3);
      yield* flyUp(c); // alone: the mistake
      yield* go(c, 32);
      yield* eastDrop(c);
      yield* go(c, 34); // the breeze carries her back up
      yield* until(c, () => c.bottom <= 6 * T, 0, 600, 'up the breeze');
      yield* until(c, () => c.me.grounded === 1 && c.bottom === 6 * T, IN_LEFT, 300, 'onto the gallery');
      yield* westDrop(c); // the gallery door is still held by the stone
      yield* air(c);
    },
  },
  'E. Earth pushes the stone before there is ice': {
    air,
    water,
    earth: function* (c) {
      yield* go(c, 8);
      yield* until(c, () => stone(c).x >= 18.5 * T, IN_RIGHT, 600, 'pushing the stone into the pool'); // the mistake
      yield* go(c, 9); // onto the post instead: both doors open again
      yield* until(c, () => iceOn(c), 0, FOREVER, 'the ice');
      yield* until(c, () => c.has('airWest'), 0, FOREVER, 'Air back west');
      yield* until(c, () => stone(c).x >= 25 * T, IN_RIGHT, 1200, 'pushing the stone onto its berth');
      c.flag('stoneHome');
      yield* earthHome(c);
    },
  },
  'F. Air takes the east road back to the turbine': {
    earth: function* (c) {
      yield* earthPush(c);
      yield* earthHome(c);
    },
    water,
    air: function* (c) {
      yield* airFerry(c);
      yield* eastDrop(c);
      c.flag('airWest'); // (only so Earth's script starts pushing)
      yield* go(c, 31);
      yield* waitFlag(c, 'stoneHome');
      yield* until(c, () => c.player('earth').x > 31 * T, 0, 900, 'Earth past the home gate');
      yield* hopTo(c, 29);
      yield* go(c, 26);
      yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * T && c.cx < 24 * T, IN_LEFT | 16, 300, 'down past the stone');
      yield* go(c, 10);
      c.flag('released');
      yield* airHomeFromTunnel(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ['water', 'earth', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 9000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.players.some((p) => p.dead)) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
