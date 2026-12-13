// Recovery proofs for Doldrums: `node levels/doldrums/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. Nothing in the level can be used up: the gale stops and starts with the plate, the pad
// freezes the foot as often as Water stands on it, every door that opens is latched, the moat stays
// frozen once frozen, and Air's mist chute is always there for her. Exits non-zero if a case fails.
//
// 1. Air goes home the moment the moat is ice, and Water is left under the roof of the wind. Air
//    comes back out over the moat, takes her chute and stills the wind for her.
// 2. After the turbine, Air tries to come down the gale while Water stands on the plate with no
//    ice under the mouth: Air lands on the rock at the foot of the column, shut in by the water.
//    Water steps off, the wind takes Air back up, and they go on.
// 3. Air steps onto the plate too early, before Water has pulled the lever: Water drops back down
//    with nothing done. Air steps off, Water rides up again and pulls it.
import fs from 'node:fs';
import { Director, TILE, IN_LEFT, IN_RIGHT, drop, go, interact, jump, until, wait, waitFlag } from '../../kit.mjs';
import { on, open, grounded, upstairs, downstairs, rideUp, dropDown } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const air = (c) => c.player('air');
const water = (c) => c.player('water');

// ---- shared pieces --------------------------------------------------------------------------------
function* waterLever(c, early = false) {
  yield* go(c, 33); yield* rideUp(c);
  if (early) {                                             // case 3: she is brought down before the lever
    c.flag('waterUp1');
    yield* go(c, 32);
    yield* until(c, () => on(c, 'still'), 0, 600, 'the wind to stop');
    yield* dropDown(c); yield* go(c, 32);
    c.flag('waterBackDown');
    yield* until(c, () => !on(c, 'still'), 0, 600, 'Air off the plate');
    yield* go(c, 33); yield* rideUp(c);
  }
  yield* go(c, 29); yield* interact(c);
  yield* until(c, () => open(c, 'niche'), 0, 120, 'the niche door');
  yield* go(c, 32);
  yield* until(c, () => on(c, 'still'), 0, 2400, 'Air to still the wind');
  yield* dropDown(c); yield* go(c, 32);
  c.flag('waterDown1');
  yield* waitFlag(c, 'airClear1');
  yield* go(c, 23); c.flag('ice1');
}
function* airFirstStill(c, early = false) {
  if (early) {
    yield* waitFlag(c, 'waterUp1');
    yield* go(c, 31);                                      // too soon: the lever is not pulled yet
    yield* waitFlag(c, 'waterBackDown');
    yield* go(c, 29);                                      // off the plate: the wind takes her up again
  }
  yield* until(c, () => open(c, 'niche'), 0, 2400, 'Water to open the niche');
  yield* go(c, 31);
  yield* waitFlag(c, 'waterDown1');
  yield* go(c, 28); c.flag('airClear1');
  yield* waitFlag(c, 'ice1');
  yield* go(c, 33); yield* rideUp(c);
  yield* go(c, 31);
  yield* until(c, () => open(c, 'wing'), 0, 120, 'the wing door');
}
function* waterSecond(c) {
  yield* until(c, () => open(c, 'wing'), 0, 2400, 'Air to spin the turbine');
  yield* until(c, () => !on(c, 'still') && air(c).y < 12 * TILE && air(c).grounded === 1, 0, 2400, 'Air upstairs, the plate clear');
  yield* go(c, 33); yield* rideUp(c);
  yield* go(c, 21);
  yield* until(c, () => on(c, 'moat'), 0, 60, 'the moat to freeze');
  c.flag('moat');
  yield* go(c, 23); yield* jump(c, 0);
  yield* go(c, 32);
  yield* until(c, () => on(c, 'still'), 0, 3600, 'Air to still the wind');
  yield* dropDown(c); yield* go(c, 32);
  c.flag('waterDown2');
  yield* waitFlag(c, 'airClear2');
  yield* go(c, 23); c.flag('ice2');
  yield* until(c, () => air(c).y < 12 * TILE, 0, 900, 'Air to climb again');
  yield* go(c, 20);
}
function* airChuteAndHome(c) {
  yield* go(c, 27); yield* drop(c);
  yield* until(c, () => grounded(c) && c.bottom === 14 * TILE, 0, 300, 'down into the mist pocket');
  yield* go(c, 25); yield* go(c, 29); yield* drop(c);
  yield* until(c, () => downstairs(c), 0, 300, 'down into the lower hall');
  yield* go(c, 31);
  yield* waitFlag(c, 'waterDown2');
  yield* go(c, 28); c.flag('airClear2');
  yield* waitFlag(c, 'ice2');
  yield* go(c, 33); yield* rideUp(c);
  yield* go(c, 13);
}

// ---- the cases --------------------------------------------------------------------------------------
const cases = [
  {
    name: 'Air goes home as soon as the moat is ice, then comes back for Water',
    water: function* (c) { yield* waterLever(c); yield* waterSecond(c); },
    air: function* (c) {
      yield* airFirstStill(c);
      yield* waitFlag(c, 'moat');
      yield* go(c, 13);                                    // home, too soon: Water is stuck upstairs
      yield* wait(c, 240);
      yield* go(c, 28);                                    // back out over the moat
      yield* airChuteAndHome(c);
    },
  },
  {
    name: 'Air drops down the stilled gale with no ice and is shut in at its foot',
    water: function* (c) {
      yield* waterLever(c);
      yield* until(c, () => open(c, 'wing'), 0, 2400, 'Air to spin the turbine');
      yield* go(c, 28);                                    // off the pad, and the ice under the mouth thaws
      yield* until(c, () => !on(c, 'foot'), 0, 600, 'the mouth to thaw');
      yield* go(c, 31);                                    // she stands on the plate: still air
      c.flag('stilled');
      yield* until(c, () => air(c).y > 17 * TILE, 0, 600, 'Air to fall to the foot');
      yield* wait(c, 120);
      yield* go(c, 29);                                    // off the plate: the wind takes Air up again
      yield* waterSecond(c);
    },
    air: function* (c) {
      yield* airFirstStill(c);
      yield* waitFlag(c, 'stilled');
      yield* go(c, 33);
      yield* until(c, () => c.me.x >= 34 * TILE, IN_RIGHT, 300, 'into the stilled column');
      yield* until(c, () => downstairs(c), 0, 300, 'down to the rock at its foot');
      yield* until(c, () => c.me.y < 6 * TILE, 0, 900, 'carried back up when the wind returns');
      yield* until(c, () => upstairs(c), IN_LEFT, 300, 'out into the upper hall');
      yield* waitFlag(c, 'moat');
      yield* airChuteAndHome(c);
    },
  },
  {
    name: 'Air stills the wind before Water has pulled the lever',
    water: function* (c) { yield* waterLever(c, true); yield* waterSecond(c); },
    air: function* (c) {
      yield* airFirstStill(c, true);
      yield* waitFlag(c, 'moat');
      yield* airChuteAndHome(c);
    },
  },
];

let failed = 0;
for (const k of cases) {
  const d = new Director(level, ['water', 'air']);
  let dead = false;
  try {
    d.run({ water: k.water, air: k.air }, { maxTicks: 12000, onTick: () => { if (d.state.players.some((p) => p.dead)) dead = true; } });
    if (dead) throw new Error('somebody died');
    console.log(`ok    ${k.name} (${(d.state.tick / 60).toFixed(1)} s)`);
  } catch (e) {
    failed++;
    console.log(`FAIL  ${k.name}: ${e.message}`);
  }
}
process.exit(failed ? 1 : 0);
