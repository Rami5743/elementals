// Recovery proofs for Two by Two: `node levels/two_by_two/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. Nothing in the level can be used up: anyone who falls into the pit hall lands unhurt, Air can
// always carry one partner up the draught to the start, the gate reopens for Earth on the post, and
// the stone, once dropped, sits in a pocket nobody can push it out of. Exits non-zero if a case fails.
//
// 1. Fire and Water walk out over the first pit one behind the other: a crowd, so both drop into
//    the pit hall. Air goes down and carries them up one at a time; then the real first tower.
// 2. Air crosses first, on Fire's head. Water is left alone above and Fire cannot put out the
//    flames. Air walks back, drops into the pit, rides up, and crosses again carrying Water; later
//    she goes down a second time for Earth.
// 3. Earth crosses first, carrying Air: the gate is shut (nobody on the post). Earth drops back into
//    the pit hall to the post; Air drops too and rides up alone; then the intended order.
// 4. Fire and Water go on over the second bridge as soon as the stone has fallen. Now Fire, the only
//    ferry over the lava, is on the wrong side of a bridge nobody crosses alone: both drop back into
//    the pit hall, Air carries each of them up, Earth goes back down so that Air has a partner, and
//    all four meet at the lava again.
import fs from 'node:fs';
import { Director, go, until, wait, waitFlag, interact, TILE, IN_LEFT, IN_RIGHT } from '../../kit.mjs';
import { mount, rideUp, on, open, gone } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const below = (c) => c.me.grounded === 1 && c.bottom === 18 * TILE;
const up = (c) => c.me.grounded === 1 && c.bottom === 11 * TILE;
const P = (c, who) => c.player(who);
const HALF = { fire: 11, water: 11, earth: 13, air: 10 };
/** Climb onto a partner from whichever side we are already on. */
function* climb(c, who) { yield* mount(c, who, c.cx < P(c, who).x + HALF[who] ? -1 : 1); }

// ---- shared pieces ----
/** Step off a bank into the first pit (alone it is no bridge) and land in the pit hall. */
function* dropP1(c) { yield* go(c, 12, { max: 600 }); yield* until(c, () => below(c), 0, 300, 'down into the pit hall'); }
/** From the landing or the east bank: back west through the tunnel and down the first pit. */
function* backDownP1(c) { yield* until(c, () => open(c, 'gate', 32) || c.tx < 18, 0, 3000, 'the gate open'); yield* dropP1(c); }
/** Air in the pit hall carries `who` up the draught; flag `${tag}` when aboard, `${tag}Up` when landed. */
function* airLift(c, who, tag) {
  yield* go(c, 6.5);
  c.flag(`${tag}Ready`);
  yield* waitFlag(c, tag);
  yield* rideUp(c);
  c.flag(`${tag}Up`);
}
function* riderLift(c, tag) {
  yield* waitFlag(c, `${tag}Ready`);
  yield* climb(c, 'air');
  c.flag(tag);
  yield* waitFlag(c, `${tag}Up`);
}
/** Carrier walks a tower over the first pit and stops on the east bank. */
function* towerP1(c) { yield* go(c, 15.4); }
/** Rider walks off the carrier's head onto the east bank. */
function* offP1(c, x = 17.5) { yield* go(c, x); }

// The usual ending once the stone is on its seat and Air and Earth are a tower on the east bank:
// Fire ferries Earth then Air over the lava, then two towers over the second bridge.
function* endEarth(c) {
  yield* go(c, 17.5);
  yield* until(c, () => c.has('fireWaitingE'), 0, 4000, 'Fire at the lava');
  yield* go(c, 21);
  yield* mount(c, 'fire', -1);
  c.flag('earthOnFireE');
  yield* until(c, () => P(c, 'fire').x > 27.5 * TILE && P(c, 'fire').vx === 0, 0, 900, 'the far bank');
  yield* go(c, 29);
  c.flag('earthOverE');
  yield* mount(c, 'water', -1);
  c.flag('earthOnWaterE');
  yield* waitFlag(c, 'waterAcrossE');
  yield* go(c, 37);
}
function* endAir(c) {
  yield* until(c, () => P(c, 'earth').x > 17 * TILE && up({ me: P(c, 'earth'), bottom: P(c, 'earth').y + 30 }) , 0, 900, 'Earth off');
  yield* waitFlag(c, 'earthOnFireE');
  yield* wait(c, 30);
  yield* go(c, 21);
  yield* until(c, () => c.has('fireBackE'), 0, 2000, 'Fire back for her');
  yield* mount(c, 'fire', -1);
  c.flag('airOnFireE');
  yield* until(c, () => P(c, 'fire').x > 35.5 * TILE && P(c, 'fire').vx === 0, 0, 2000, 'over the second bridge');
  yield* go(c, 35);
}
function* endFire(c) {
  yield* go(c, 22.5);
  c.flag('fireWaitingE');
  yield* waitFlag(c, 'earthOnFireE');
  yield* until(c, () => P(c, 'earth').y < c.me.y - 20, 0, 60, 'Earth aboard');
  yield* go(c, 28.3);
  yield* waitFlag(c, 'earthOverE');
  yield* go(c, 22.5);
  c.flag('fireBackE');
  yield* waitFlag(c, 'airOnFireE');
  yield* go(c, 28.5);
  yield* until(c, () => P(c, 'earth').inDoor === 1, 0, 1500, 'the third tower home');
  yield* go(c, 36);
}
function* endWater(c) {
  // Water waits in the stone room, beside the shut trapdoor, for Earth
  yield* until(c, () => !on(c, 'drop') && c.ent('trapdoor').s.open === 0, 0, 600, 'the trapdoor shut');
  yield* go(c, 29.8);
  yield* waitFlag(c, 'earthOnWaterE');
  yield* go(c, 37.9);
  c.flag('waterAcrossE');
}
/** Fire carries Water (on his head at the landing) over the lava, she puts out the flames, he drops the stone. */
function* fireStone(c) {
  yield* until(c, () => gone(c, 'flames'), IN_RIGHT, 600, 'Water to put out the flames');
  yield* go(c, 28.5);
  yield* interact(c);
  yield* until(c, () => on(c, 'seat'), 0, 300, 'the stone on its seat');
  c.flag('stoneDownE');
  yield* waitFlag(c, 'waterOffE');
}
function* waterDouse(c) {
  yield* until(c, () => P(c, 'fire').x > 25.5 * TILE && P(c, 'fire').vx === 0, 0, 900, 'Fire at the flames');
  yield* until(c, () => gone(c, 'flames'), IN_RIGHT, 120, 'her hand on the flames');
  yield* waitFlag(c, 'stoneDownE');
  yield* go(c, 29.4);
  c.flag('waterOffE');
}
/** Earth's usual start: down the pit to the post, then wait for the stone and for Air. */
function* earthPost(c) {
  yield* dropP1(c);
  yield* go(c, 19);
  c.flag('postE');
  yield* until(c, () => on(c, 'seat') && c.has('airBelowE'), 0, 9000, 'the stone, and Air');
  yield* mount(c, 'air', 1);
  c.flag('earthOnAirE');
  yield* waitFlag(c, 'tower2E');
}
function* airFetch(c) {
  yield* go(c, 17.5);
  c.flag('airBelowE');
  yield* waitFlag(c, 'earthOnAirE');
  yield* rideUp(c);
  yield* towerP1(c);
  c.flag('tower2E');
}

const cases = {
  'Fire and Water walk out over the first pit as a crowd': {
    earth: function* (c) { yield* earthPost(c); yield* endEarth(c); },
    fire: function* (c) {
      yield* go(c, 13, { max: 300 }); yield* until(c, () => below(c), 0, 300, 'down');   // the bridge is not there
      yield* go(c, 8);
      yield* riderLift(c, 'liftF');
      yield* go(c, 6);
      yield* waitFlag(c, 'waterUpE');
      yield* towerP1(c); c.flag('towerE');
      yield* until(c, () => P(c, 'water').x > 20.5 * TILE, 0, 1200, 'Water through');
      yield* go(c, 21); c.flag('fireThroughE');
      yield* waitFlag(c, 'waterUp2E');
      yield* fireStone(c);
      yield* endFire(c);
    },
    water: function* (c) {
      yield* until(c, () => P(c, 'fire').x > 7 * TILE, 0, 300, 'Fire ahead'); yield* go(c, 11, { max: 300 });
      yield* until(c, () => c.me.grounded === 1 && c.bottom > 14 * TILE, 0, 300, 'down');
      yield* go(c, 15);
      yield* waitFlag(c, 'liftFUp');
      yield* riderLift(c, 'liftW');
      yield* go(c, 4.5);
      yield* mount(c, 'fire', -1); c.flag('waterUpE');
      yield* waitFlag(c, 'towerE'); yield* offP1(c);
      yield* until(c, () => open(c, 'gate', 32), 0, 3000, 'the gate');
      yield* go(c, 22); c.flag('waterOffE1');
      yield* waitFlag(c, 'fireThroughE'); yield* mount(c, 'fire', 1); c.flag('waterUp2E');
      yield* waterDouse(c);
      yield* endWater(c);
    },
    air: function* (c) {
      yield* until(c, () => P(c, 'water').y > 14 * TILE, 0, 600, 'both fallen');
      yield* dropP1(c);
      yield* airLift(c, 'fire', 'liftF');
      yield* until(c, () => P(c, 'fire').x > 5.6 * TILE, 0, 300, 'Fire off her head'); yield* go(c, 3);
      yield* dropP1(c);
      yield* airLift(c, 'water', 'liftW');
      yield* go(c, 2.5);
      yield* waitFlag(c, 'towerE');
      yield* dropP1(c);
      yield* airFetch(c);
      yield* endAir(c);
    },
  },
  'Air crosses first, on Fire\'s head': {
    earth: function* (c) { yield* earthPost(c); yield* endEarth(c); },
    water: function* (c) {
      yield* go(c, 2);                                      // out of the way
      yield* waitFlag(c, 'airBackUp');
      yield* climb(c, 'air'); c.flag('waterOnAir');
      yield* waitFlag(c, 'tWA'); yield* offP1(c, 17);
      yield* until(c, () => open(c, 'gate', 32), 0, 3000, 'the gate');
      yield* go(c, 21); c.flag('waterAtLanding');
      yield* until(c, () => P(c, 'fire').x < 22.5 * TILE && P(c, 'fire').vx === 0, 0, 600, 'Fire on the bank');
      yield* mount(c, 'fire', -1); c.flag('waterUp2E');
      yield* waterDouse(c);
      yield* endWater(c);
    },
    fire: function* (c) {
      yield* waitFlag(c, 'airOnFire1');
      yield* towerP1(c); c.flag('tFA');
      yield* until(c, () => P(c, 'air').x > 20.6 * TILE, 0, 1200, 'Air through');
      yield* go(c, 23.6);                                   // out onto his lava, out of her way
      yield* until(c, () => P(c, 'air').x < 18 * TILE, 0, 1200, 'Air to go back');     // no Water: no way past the flames
      yield* go(c, 22.3);
      yield* waitFlag(c, 'waterUp2E');
      yield* fireStone(c);
      yield* endFire(c);
    },
    air: function* (c) {
      yield* until(c, () => P(c, 'water').x < 2.6 * TILE, 0, 300, 'Water aside');
      yield* mount(c, 'fire', -1); c.flag('airOnFire1');
      yield* waitFlag(c, 'tFA'); yield* offP1(c);
      yield* until(c, () => open(c, 'gate', 32), 0, 3000, 'the gate');
      yield* go(c, 21.5);
      yield* until(c, () => P(c, 'fire').x > 22.8 * TILE && P(c, 'fire').vx === 0, 0, 600, 'Fire through');
      yield* wait(c, 60);                                   // the mistake: Fire alone cannot put the fire out
      yield* go(c, 17);                                     // back through the tunnel (Earth still on the post)
      yield* dropP1(c);
      yield* go(c, 3); yield* rideUp(c); c.flag('airBackUp');
      yield* waitFlag(c, 'waterOnAir');
      yield* towerP1(c); c.flag('tWA');
      yield* until(c, () => P(c, 'water').x > 20.5 * TILE, 0, 1200, 'Water through');
      yield* dropP1(c);                                     // and down again, this time for Earth
      yield* airFetch(c);
      yield* endAir(c);
    },
  },
  'Earth crosses first, carrying Air': {
    earth: function* (c) {
      yield* go(c, 5.5);                                   // under the high roof, beside Air
      yield* waitFlag(c, 'airOnEarth');
      yield* towerP1(c);
      c.flag('tEA');
      yield* until(c, () => P(c, 'air').x > 16.8 * TILE, 0, 300, 'Air off');
      yield* until(c, () => !open(c, 'gate', 1), 0, 60, 'the gate is shut');
      yield* dropP1(c);                                     // back down: the gate's key is below
      yield* go(c, 19); c.flag('postE');
      yield* until(c, () => on(c, 'seat') && c.has('airBelowE'), 0, 9000, 'the stone, and Air');
      yield* mount(c, 'air', 1); c.flag('earthOnAirE');
      yield* waitFlag(c, 'tower2E');
      yield* endEarth(c);
    },
    air: function* (c) {
      yield* until(c, () => P(c, 'earth').x < 6.2 * TILE && P(c, 'earth').vx === 0, 0, 600, 'Earth beside her');
      yield* mount(c, 'earth', -1); c.flag('airOnEarth');
      yield* waitFlag(c, 'tEA'); yield* go(c, 17.5);
      yield* until(c, () => below({ me: P(c, 'earth'), bottom: P(c, 'earth').y + 30 }), 0, 600, 'Earth back down');
      yield* dropP1(c);
      yield* go(c, 3); yield* rideUp(c); c.flag('airBack');
      yield* go(c, 2.5);
      yield* waitFlag(c, 'towerE');
      yield* dropP1(c);
      yield* airFetch(c);
      yield* endAir(c);
    },
    fire: function* (c) {
      yield* waitFlag(c, 'airBack');
      yield* waitFlag(c, 'waterUpE');
      yield* towerP1(c); c.flag('towerE');
      yield* until(c, () => P(c, 'water').x > 20.5 * TILE, 0, 1200, 'Water through');
      yield* go(c, 21); c.flag('fireThroughE');
      yield* waitFlag(c, 'waterUp2E');
      yield* fireStone(c);
      yield* endFire(c);
    },
    water: function* (c) {
      yield* waitFlag(c, 'airBack');
      yield* go(c, 4.5);
      yield* mount(c, 'fire', -1); c.flag('waterUpE');
      yield* waitFlag(c, 'towerE'); yield* offP1(c);
      yield* until(c, () => open(c, 'gate', 32), 0, 3000, 'the gate');
      yield* go(c, 22);
      yield* waitFlag(c, 'fireThroughE'); yield* mount(c, 'fire', 1); c.flag('waterUp2E');
      yield* waterDouse(c);
      yield* endWater(c);
    },
  },
  'Fire and Water go on over the second bridge as soon as the stone has fallen': {
    earth: function* (c) {
      yield* earthPost(c);
      yield* go(c, 17.5);                                   // off Air's head
      yield* go(c, 21);                                     // to the lava: no Fire
      yield* until(c, () => P(c, 'water').y > 14 * TILE && P(c, 'fire').y > 14 * TILE, 0, 4000, 'Fire and Water back down');
      yield* waitFlag(c, 'liftWUp');
      yield* go(c, 16);                                     // back through the tunnel
      yield* dropP1(c);
      yield* go(c, 9);
      yield* riderLift(c, 'liftE');
      yield* waitFlag(c, 'tower3E');
      yield* endEarth(c);
    },
    air: function* (c) {
      yield* waitFlag(c, 'towerE');
      yield* dropP1(c);
      yield* airFetch(c);
      yield* until(c, () => P(c, 'water').y > 14 * TILE && P(c, 'fire').y > 14 * TILE, 0, 4000, 'Fire and Water back down');
      yield* dropP1(c);                                     // from the east bank, back into the pit hall
      yield* airLift(c, 'fire', 'liftF');
      yield* until(c, () => P(c, 'fire').x > 5.6 * TILE, 0, 300, 'Fire off her head'); yield* go(c, 3);
      yield* dropP1(c);
      yield* airLift(c, 'water', 'liftW');
      yield* go(c, 2.5);
      yield* waitFlag(c, 'towerE2');
      yield* until(c, () => below({ me: P(c, 'earth'), bottom: P(c, 'earth').y + 30 }) && P(c, 'earth').x < 10 * TILE, 0, 3000, 'Earth back down');
      yield* dropP1(c);
      yield* airLift(c, 'earth', 'liftE');
      yield* towerP1(c);
      c.flag('tower3E');
      yield* endAir(c);
    },
    fire: function* (c) {
      yield* waitFlag(c, 'waterUpE');
      yield* towerP1(c); c.flag('towerE');
      yield* until(c, () => P(c, 'water').x > 20.5 * TILE, 0, 1200, 'Water through');
      yield* go(c, 21); c.flag('fireThroughE');
      yield* waitFlag(c, 'waterUp2E');
      yield* until(c, () => gone(c, 'flames'), IN_RIGHT, 600, 'Water to put out the flames');
      yield* go(c, 28.5);
      yield* interact(c);
      yield* until(c, () => on(c, 'seat'), 0, 300, 'the stone on its seat');
      yield* until(c, () => c.ent('trapdoor').s.open === 0, 0, 300, 'the trapdoor shut');
      yield* go(c, 36);                                     // the mistake: on over the second bridge with Water
      c.flag('ffOver');
      yield* until(c, () => P(c, 'earth').x > 20.5 * TILE && P(c, 'earth').y < 11 * TILE, 0, 4000, 'Earth at the lava');
      yield* go(c, 33, { max: 300 });                       // back: alone, the second bridge is a shaft
      yield* until(c, () => below(c), 0, 300, 'down');
      yield* go(c, 8);
      yield* riderLift(c, 'liftF');
      yield* go(c, 6);
      yield* waitFlag(c, 'waterUpW');
      yield* towerP1(c); c.flag('towerE2');
      yield* until(c, () => P(c, 'water').x > 21.5 * TILE, 0, 1200, 'Water through');
      yield* go(c, 21);
      c.flag('fireAt21');
      yield* waitFlag(c, 'waterUp3');
      yield* go(c, 28.5);                                   // Water over again
      yield* waitFlag(c, 'waterOffE');
      yield* endFire(c);
    },
    water: function* (c) {
      yield* go(c, 4.5);
      yield* mount(c, 'fire', -1); c.flag('waterUpE');
      yield* waitFlag(c, 'towerE'); yield* offP1(c);
      yield* until(c, () => open(c, 'gate', 32), 0, 3000, 'the gate');
      yield* go(c, 22);
      yield* waitFlag(c, 'fireThroughE'); yield* mount(c, 'fire', 1); c.flag('waterUp2E');
      yield* until(c, () => P(c, 'fire').x > 25.5 * TILE && P(c, 'fire').vx === 0, 0, 900, 'Fire at the flames');
      yield* until(c, () => gone(c, 'flames'), IN_RIGHT, 120, 'her hand on the flames');
      yield* waitFlag(c, 'ffOver');
      yield* go(c, 37.6);                                   // off his head, home: too early
      yield* until(c, () => P(c, 'fire').y > 14 * TILE, 0, 4000, 'Fire gone back down');
      yield* go(c, 33, { max: 300 });
      yield* until(c, () => below(c), 0, 300, 'down');
      yield* go(c, 15);
      yield* waitFlag(c, 'liftFUp');
      yield* riderLift(c, 'liftW');
      yield* go(c, 4.4);
      yield* climb(c, 'fire'); c.flag('waterUpW');
      yield* waitFlag(c, 'towerE2'); yield* offP1(c);
      yield* go(c, 22);
      yield* waitFlag(c, 'fireAt21');
      yield* mount(c, 'fire', 1); c.flag('waterUp3');
      yield* until(c, () => P(c, 'fire').x > 27.5 * TILE && P(c, 'fire').vx === 0, 0, 900, 'the far bank');
      yield* go(c, 29.4); c.flag('waterOffE');
      yield* endWater(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 16000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  ') + ' | ' + [...d.flags].join(','); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
