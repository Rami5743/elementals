// Recovery proofs for Left Afloat: `node levels/left_afloat/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, then the way back from it, and must still win with nobody dead.
// Exits non-zero if any fails.
//
// 1. Fire climbs over the empty raft and pushes it back west onto the lowered slipway, where it
//    jams (nothing can get behind it there). He climbs out over it, Water raises the slipway, which
//    lifts the raft to the bank, Fire pushes it off into the canal again, and Water lowers him in.
// 2. Water steps ashore at the slipway as soon as she is home, before Fire has crossed pool A: it
//    thaws and he finds water there. She steps back aboard (the raft is moored against the bank),
//    the pool freezes again, and Fire crosses to the torch and his door.
// 3. Fire rows the raft out to pad B before Water is aboard. He wades back, Water rides his head
//    along the canal, and steps from his head onto the raft at pad B.
// 4. Fire goes straight down for the torch before anything else. Pool B is water; he climbs back up
//    the ladder and they start properly.
import fs from 'node:fs';
import { Director, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, until, wait } from '../../kit.mjs';
import {
  raft, walk, hop, centre, climb, descend, pull, midRaft, PAD_A, PAD_B,
  rowEast, fireDown, fireToIsland, lightLamp, pushWest, fireToPoolA, fireTorchAndHome, waterRide, waterGem,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const T = TILE;
const slipwayDown = (c) => c.ent('slipway').s.y >= 14 * T - 1;
const slipwayUp = (c) => c.ent('slipway').s.y <= 13 * T + 1;
const poolA = (c) => c.ent('pool_a').s.on === 1;

/** Fire pushes the raft off the raised slipway and stands on it. */
function* pushOff(c, flag) {
  yield* walk(c, 7);
  yield* until(c, () => raft(c).y >= 13 * T && raft(c).x >= 9 * T - 4, IN_RIGHT, 300, 'the raft afloat');
  yield* walk(c, 8, 300, false);
  c.flag(flag);
  yield* until(c, () => slipwayDown(c) && c.bottom >= 14 * T - 1, 0, 1200, 'the slipway down');
}
/** Water boards over Fire's head, standing toward the front. */
function* board(c) {
  yield* walk(c, 7);
  yield* walk(c, 9.2, 300, false);
  yield* midRaft(c);
  c.flag('water_aboard');
}
/** The rest of Fire's solution, from Water aboard at the west end. */
function* fireRest(c) {
  yield* until(c, () => c.has('water_aboard'), 0, 3000, 'Water aboard');
  yield* rowEast(c, PAD_B);
  yield* fireDown(c);
  yield* fireToIsland(c);
  yield* lightLamp(c);
  yield* pushWest(c, PAD_A);
  yield* fireToPoolA(c);
  yield* fireTorchAndHome(c);
}

/** Climb over the empty raft eastward: stand touching it, jump, steer over it once risen. */
function* overRaft(c) {
  yield* until(c, () => c.me.x + 22 >= raft(c).x - 1, IN_RIGHT, 120, 'touching the raft');
  yield* wait(c, 6, 0);
  for (let t = 0; t < 60; t++) yield (t < 8 ? IN_JUMP : 0) | (t >= 6 ? IN_RIGHT : 0);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  if (c.me.x < raft(c).x) throw new Error('fire did not get over the raft');
}

const traps = {
  'Fire pushes the empty raft back onto the slipway': {
    fire: function* (c) {
      yield* pushOff(c, 'on_slipway');
      // the mistake: over the empty raft, and push it back west onto the slipway
      yield* overRaft(c);
      yield* walk(c, 10.5, 300, false);
      yield* until(c, () => raft(c).x <= 8 * T + 6, IN_LEFT, 600, 'raft on the slipway');
      // the way back: over the raft onto the bank, raise the slipway, push the raft off again
      yield* hop(c, -1, 8, 30);
      yield* hop(c, -1, 10, 30);
      yield* walk(c, 7);
      c.flag('fire_ashore');
      yield* until(c, () => slipwayUp(c) && raft(c).y <= 12 * T + 8, 0, 600, 'the raft lifted');
      yield* pushOff(c, 'on_slipway_again');
      c.flag('fire_in_lava');
      yield* fireRest(c);
    },
    water: function* (c) {
      yield* until(c, () => c.has('on_slipway'), 0, 1500, 'Fire on the slipway');
      yield* walk(c, 5);
      yield* pull(c);
      yield* until(c, () => c.has('fire_ashore'), 0, 1500, 'Fire ashore');
      yield* pull(c);
      yield* until(c, () => c.has('on_slipway_again'), 0, 1500, 'Fire on the slipway again');
      yield* pull(c);
      yield* until(c, () => c.has('fire_in_lava'), 0, 600, 'Fire in the lava');
      yield* board(c);
      yield* waterRide(c);
    },
  },

  'Water steps ashore before Fire has crossed pool A': {
    fire: function* (c) {
      yield* pushOff(c, 'on_slipway');
      c.flag('fire_in_lava');
      yield* until(c, () => c.has('water_aboard'), 0, 3000, 'Water aboard');
      yield* rowEast(c, PAD_B);
      yield* fireDown(c);
      yield* fireToIsland(c);
      yield* lightLamp(c);
      yield* pushWest(c, PAD_A);
      c.flag('pushed_home');
      // at pool A he finds it thawed (she went ashore), and waits for it to freeze again
      yield* fireToPoolA(c);
      yield* until(c, () => !poolA(c), 0, 900, 'pool A thawed');
      c.flag('fire_waiting');
      yield* until(c, () => poolA(c), 0, 1500, 'pool A frozen again');
      yield* fireTorchAndHome(c);
    },
    water: function* (c) {
      yield* until(c, () => c.has('on_slipway'), 0, 1500, 'Fire on the slipway');
      yield* walk(c, 5);
      yield* pull(c);
      yield* until(c, () => c.has('fire_in_lava'), 0, 600, 'Fire in the lava');
      yield* board(c);
      yield* until(c, () => c.has('push_west_1'), 0, 9000, 'Fire');
      yield* midRaft(c, -1);
      c.flag('leaning_west_1');
      // the mistake: ashore as soon as she is home, long before Fire is back
      yield* until(c, () => c.has('pushed_home'), 0, 3000, 'home');
      yield* hop(c, -1, 8, 20);
      yield* until(c, () => c.has('fire_waiting'), 0, 1500, 'Fire at pool A');
      // the way back: step back aboard the moored raft
      yield* walk(c, 8.2, 300, false);
      yield* until(c, () => c.has('fire_back'), 0, 3000, 'Fire back');
      yield* hop(c, -1, 8, 20);
      yield* walk(c, 1);
    },
  },

  'Fire rows the raft out before Water is aboard': {
    fire: function* (c) {
      yield* pushOff(c, 'on_slipway');
      // the mistake: out to pad B with nobody on the raft
      yield* rowEast(c, PAD_B);
      // the way back: fetch Water on his head
      yield* walk(c, 8, 900, false);
      c.flag('ferry_ready');
      yield* until(c, () => c.has('on_head'), 0, 900, 'Water on his head');
      yield* walk(c, 16, 900, false);
      c.flag('at_raft');
      yield* fireRest(c);
    },
    water: function* (c) {
      yield* until(c, () => c.has('on_slipway'), 0, 1500, 'Fire on the slipway');
      yield* walk(c, 5);
      yield* pull(c);
      yield* until(c, () => c.has('ferry_ready'), 0, 1500, 'Fire back for her');
      yield* walk(c, 7);
      yield* walk(c, 8, 300, false);
      c.flag('on_head');
      yield* until(c, () => c.has('at_raft'), 0, 900, 'at the raft');
      yield* midRaft(c);
      c.flag('water_aboard');
      yield* waterRide(c);
    },
  },

  'Fire goes straight down for the torch': {
    fire: function* (c) {
      // the mistake: down the ladder first; pool B is water, so back up
      yield* walk(c, 4);
      yield* centre(c, 3);
      yield* descend(c, 17);
      yield* walk(c, 6);
      yield* walk(c, 4);
      yield* climb(c, 13, 3);
      c.flag('fire_up');
      yield* pushOff(c, 'on_slipway');
      c.flag('fire_in_lava');
      yield* fireRest(c);
    },
    water: function* (c) {
      yield* until(c, () => c.has('fire_up'), 0, 1500, 'Fire back up');
      yield* until(c, () => c.has('on_slipway'), 0, 1500, 'Fire on the slipway');
      yield* walk(c, 5);
      yield* pull(c);
      yield* until(c, () => c.has('fire_in_lava'), 0, 600, 'Fire in the lava');
      yield* board(c);
      yield* waterRide(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ['fire', 'water']);
  try {
    const { replay } = d.run(scripts, { maxTicks: 9000 });
    const dead = d.state.players.some((p) => p.dead);
    if (dead) throw new Error('somebody died');
    console.log(`✓ ${name}: recovered, won in ${(replay.ticks / 60).toFixed(1)} s`);
  } catch (e) {
    failed++;
    console.log(`✗ ${name}: ${e.message}`);
  }
}
void waterGem;
process.exit(failed ? 1 : 0);
