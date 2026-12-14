// Recovery proofs for Lockstep: `node levels/lockstep/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. Nothing in the level can be used up or lost: every fall lands on a safe pit floor, the bank
// lift (always looping) carries anyone in pit A back up to the start bank, the mesa lift (looping
// once the torch is lit) carries anyone in pit B or the chamber back up to the mesa, the stone can
// only ever go into the short pillar's well (the kerb stops it going back into the lift shaft), and
// the torch and the gate, once lit and open, stay so. Exits non-zero if any case fails.
//
// 1. Fire hops for pillar 3 before it has come down and falls into pit A. Earth steps out from
//    under pillar 2 to let him by, Fire rides the bank lift up and crosses again.
// 2. Earth hops for pillar 5 before it has come down and falls into pit B. Fire steps out from
//    under pillar 4 to let him by, Earth rides the mesa lift up and crosses again.
// 3. Earth leaves the stone on the bank and is the short pillar's footing himself. When he walks
//    on, the short pillar is gone at once and Fire drops onto its plinth. Both ride the bank lift
//    up, Earth sends the stone in and they start again.
// 4. Earth, used to being the footing, walks into pit B and holds its pillars for Fire, who
//    crosses to the far bank. Earth's door is up there too: Fire drops back into pit B, Earth rides
//    the mesa lift up, and they cross the right way round.
// 5. Earth steps off the wind key while Fire is still rising in the gale. Fire falls back to the
//    floor of pit B; Earth stands on the key again and Fire rides up.
import fs from 'node:fs';
import { Director, IN_LEFT, IN_RIGHT, TILE, go, leap, until, waitFlag, wait } from '../../kit.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const WALK_TOP = 5 * TILE;
const PIT_FLOOR = 21 * TILE;
const HEIGHT = { p1: 4, p2: 16, p3: 16, p4: 16, p5: 16 };
const topThere = (c, id) => c.ent(id).s.open < HEIGHT[id] * TILE - 8;
const grounded = (c) => c.me.grounded === 1;
const onFloor = (c) => grounded(c) && c.bottom === PIT_FLOOR;
const onWalk = (c) => grounded(c) && c.bottom === WALK_TOP;

function* hopTo(c, x, ready, what) {
  yield* until(c, ready, 0, 6000, what);
  yield* leap(c, x);
  if (!onWalk(c) || Math.abs(c.tx - (x + 0.5)) > 0.6) throw new Error(`${c.me.element} missed ${x} (at ${c.tx.toFixed(2)}, ${(c.bottom / TILE).toFixed(2)})`);
}
/** From the floor of pit A (or its tunnel) up the bank lift onto the bank, beyond the kerb. */
function* upTheBankLift(c) {
  yield* go(c, 6);
  yield* until(c, () => c.ent('bankLift').s.y >= 20 * TILE && !c.has(`liftBusy:${c.state.tick >> 9}`), 0, 2000, 'the bank lift down');
  yield* leap(c, 5);
  yield* until(c, () => onWalk(c), 0, 1200, 'the bank lift up');
  yield* leap(c, 6);
}
/** From the floor of pit B or the chamber up the mesa lift. */
function* upTheMesaLift(c) {
  yield* go(c, 21);
  yield* until(c, () => c.ent('lift').s.y >= 20 * TILE, 0, 2000, 'the mesa lift down');
  yield* leap(c, 22);
  yield* until(c, () => onWalk(c), 0, 1200, 'the mesa lift up');
}

// ---- Earth's pieces ----
function* earthSendsTheStone(c) {
  yield* go(c, 7, { noHop: true });
  const y0 = c.ent('stone').s.y;
  yield* until(c, () => c.ent('stone').s.y > y0 || c.tx > 10.85, IN_RIGHT, 400, 'the stone over the lip');
  yield* until(c, () => topThere(c, 'p1'), 0, 300, 'the stone to land');
  yield* go(c, 12, { noHop: true });
  yield* until(c, () => onFloor(c), IN_RIGHT, 200, 'down into pit A');
  c.flag('earthDown');
}
function* earthPitA(c, letFireBy = false) {
  yield* go(c, 15, { noHop: true });
  if (letFireBy) {
    yield* waitFlag(c, 'fireFell');
    yield* go(c, 13, { noHop: true });                     // out from under pillar 2, to the side
    yield* until(c, () => c.has('fireUp'), 0, 3000, 'Fire back on the bank');
    yield* go(c, 15, { noHop: true });
  }
  yield* waitFlag(c, 'onP2');
  yield* go(c, 18, { noHop: true });
  yield* waitFlag(c, 'onMesa');
}
function* earthPitB(c, { early = false, offTheKey = false } = {}) {
  yield* go(c, 26, { noHop: true });
  yield* hopTo(c, 28, () => topThere(c, 'p4'), 'pillar 4');
  c.flag('eOnP4');
  if (early) {
    yield* leap(c, 30);                                     // pillar 5 is not there yet
    if (!onFloor(c)) throw new Error('earth did not fall');
    c.flag('earthFell');
    yield* waitFlag(c, 'fireAside');
    yield* upTheMesaLift(c);
    yield* go(c, 26, { noHop: true });
    yield* hopTo(c, 28, () => topThere(c, 'p4'), 'pillar 4 again');
    c.flag('eOnP4again');
  }
  yield* hopTo(c, 30, () => topThere(c, 'p5'), 'pillar 5');
  yield* hopTo(c, 32, () => true, 'the far bank');
  yield* go(c, 37, { noHop: true });
  if (offTheKey) {
    yield* until(c, () => c.player('fire').y < 14 * TILE, 0, 900, 'Fire rising');
    yield* go(c, 36, { noHop: true });                     // off the key: the wind stops
    yield* until(c, () => c.has('fireFellBack'), 0, 900, 'Fire to fall back');
    yield* go(c, 37, { noHop: true });
  }
  yield* until(c, () => c.player('fire').y < 5 * TILE && c.player('fire').x > 32 * TILE, 0, 1200, 'Fire out');
  yield* go(c, 38, { noHop: true });
}

// ---- Fire's pieces ----
function* fireOntoTheBankAndShortPillar(c) {
  yield* until(c, () => topThere(c, 'p1') && c.has('earthDown'), 0, 4000, 'the short pillar and Earth below');
  if (c.tx < 6) { yield* go(c, 3, { noHop: true }); yield* leap(c, 6); }
  yield* go(c, 12, { noHop: true });
}
function* firePitA(c, early = false) {
  yield* hopTo(c, 15, () => topThere(c, 'p2'), 'pillar 2');
  if (early) {
    yield* leap(c, 18);                                     // pillar 3 is not there yet
    if (!onFloor(c)) throw new Error('fire did not fall');
    c.flag('fireFell');
    yield* until(c, () => c.player('earth').x < 14 * TILE && c.player('earth').grounded === 1, 0, 600, 'Earth aside');
    yield* upTheBankLift(c);
    c.flag('fireUp');
    yield* fireOntoTheBankAndShortPillar(c);
    yield* hopTo(c, 15, () => topThere(c, 'p2'), 'pillar 2 again');
  }
  c.flag('onP2');
  yield* hopTo(c, 18, () => topThere(c, 'p3'), 'pillar 3');
  yield* hopTo(c, 21, () => true, 'the mesa');
  c.flag('onMesa');
  yield* go(c, 25, { noHop: true });                        // the torch
}
function* fireIntoPitB(c) {
  yield* go(c, 26, { noHop: true });
  yield* until(c, () => c.tx >= 27.4, IN_RIGHT, 120, 'over pit B');
  yield* until(c, () => onFloor(c), 0, 200, 'down into pit B');
}
function* firePitB(c, { letEarthBy = false, fallsBack = false } = {}) {
  yield* go(c, 28, { noHop: true });
  yield* waitFlag(c, 'eOnP4');
  if (letEarthBy) {
    yield* waitFlag(c, 'earthFell');
    yield* go(c, 29, { noHop: true });                     // out from under pillar 4: Earth goes by over him
    c.flag('fireAside');
    yield* until(c, () => c.player('earth').x < 26 * TILE, 0, 900, 'Earth past');
    yield* go(c, 28, { noHop: true });
    yield* waitFlag(c, 'eOnP4again');
  }
  yield* go(c, 30, { noHop: true });
  yield* until(c, () => c.ent('galeB').s.on === 1, 0, 2000, 'the wind');
  if (fallsBack) {
    yield* until(c, () => c.bottom < 14 * TILE, IN_RIGHT, 300, 'into the gale');
    yield* until(c, () => c.ent('galeB').s.on === 0, 0, 600, 'the wind to stop');
    yield* until(c, () => onFloor(c), 0, 300, 'back down');
    c.flag('fireFellBack');
    yield* until(c, () => c.ent('galeB').s.on === 1, 0, 600, 'the wind again');
  }
  yield* until(c, () => c.bottom < 4 * TILE, IN_RIGHT, 400, 'up the gale');
  yield* until(c, () => onWalk(c) && c.tx > 32, IN_RIGHT, 400, 'onto the far bank');
  yield* go(c, 35, { noHop: true });
}

const earthNormal = function* (c) {
  yield* go(c, 6, { noHop: true });
  yield* upTheBankLift(c);
  yield* earthSendsTheStone(c);
  yield* earthPitA(c);
  yield* upTheMesaLift(c);
  yield* earthPitB(c);
};
const fireNormal = function* (c) {
  yield* fireOntoTheBankAndShortPillar(c);
  yield* firePitA(c);
  yield* fireIntoPitB(c);
  yield* firePitB(c);
};

const cases = {
  'Fire hops for pillar 3 too early and falls into pit A': {
    fire: function* (c) { yield* fireOntoTheBankAndShortPillar(c); yield* firePitA(c, true); yield* fireIntoPitB(c); yield* firePitB(c); },
    earth: function* (c) {
      yield* go(c, 6, { noHop: true }); yield* upTheBankLift(c); yield* earthSendsTheStone(c);
      yield* earthPitA(c, true); yield* upTheMesaLift(c); yield* earthPitB(c);
    },
  },
  'Earth hops for pillar 5 too early and falls into pit B': {
    fire: function* (c) { yield* fireOntoTheBankAndShortPillar(c); yield* firePitA(c); yield* fireIntoPitB(c); yield* firePitB(c, { letEarthBy: true }); },
    earth: function* (c) {
      yield* go(c, 6, { noHop: true }); yield* upTheBankLift(c); yield* earthSendsTheStone(c);
      yield* earthPitA(c); yield* upTheMesaLift(c); yield* earthPitB(c, { early: true });
    },
  },
  'Earth is the short pillar\'s footing himself': {
    fire: function* (c) {
      yield* until(c, () => topThere(c, 'p1') && c.has('earthInWell'), 0, 4000, 'the short pillar on Earth');
      yield* go(c, 3, { noHop: true }); yield* leap(c, 6); yield* leap(c, 9);   // over the stone
      yield* go(c, 12, { noHop: true });
      c.flag('fireOnShort');
      yield* until(c, () => grounded(c) && c.bottom === 9 * TILE, 0, 600, 'the short pillar to go from under him');
      yield* until(c, () => onFloor(c), IN_RIGHT, 200, 'off the plinth');
      yield* until(c, () => c.has('earthBankAgain'), 0, 3000, 'Earth up the lift first');
      yield* upTheBankLift(c);
      yield* go(c, 3, { noHop: true });                    // out of the way, beside the lift
      yield* fireOntoTheBankAndShortPillar(c); yield* firePitA(c); yield* fireIntoPitB(c); yield* firePitB(c);
    },
    earth: function* (c) {
      yield* go(c, 6, { noHop: true }); yield* upTheBankLift(c);
      yield* leap(c, 10);                                  // over the stone, leaving it on the bank
      yield* until(c, () => c.tx >= 11.4, IN_RIGHT, 120, 'over the well');
      yield* until(c, () => grounded(c) && c.bottom === 9 * TILE, 0, 200, 'into the well');
      yield* go(c, 12, { noHop: true });
      c.flag('earthInWell');
      yield* waitFlag(c, 'fireOnShort');
      yield* until(c, () => onFloor(c), IN_RIGHT, 200, 'off the plinth');
      yield* go(c, 15, { noHop: true });                   // the plan fails: Fire is on the plinth
      yield* wait(c, 60);
      yield* upTheBankLift(c);
      c.flag('earthBankAgain');
      yield* earthSendsTheStone(c); yield* earthPitA(c); yield* upTheMesaLift(c); yield* earthPitB(c);
    },
  },
  'Earth holds pit B\'s pillars for Fire, who crosses the wrong way round': {
    fire: function* (c) {
      yield* fireOntoTheBankAndShortPillar(c); yield* firePitA(c);
      yield* go(c, 26, { noHop: true });
      yield* hopTo(c, 28, () => topThere(c, 'p4'), 'pillar 4 (on Earth)');
      c.flag('fOnP4');
      yield* hopTo(c, 30, () => topThere(c, 'p5'), 'pillar 5 (on Earth)');
      yield* hopTo(c, 32, () => true, 'the far bank');
      c.flag('fireWrongSide');
      yield* until(c, () => c.has('earthUpAgain'), 0, 3000, 'Earth back on the mesa');
      yield* go(c, 32, { noHop: true });
      yield* until(c, () => c.tx <= 31.5, IN_LEFT, 120, 'over the gale shaft');
      yield* until(c, () => onFloor(c), 0, 300, 'back down into pit B');
      yield* firePitB(c);
    },
    earth: function* (c) {
      yield* go(c, 6, { noHop: true }); yield* upTheBankLift(c); yield* earthSendsTheStone(c); yield* earthPitA(c);
      yield* go(c, 28, { noHop: true });                   // through the open gate, under pillar 4
      yield* waitFlag(c, 'fOnP4');
      yield* go(c, 30, { noHop: true });
      yield* waitFlag(c, 'fireWrongSide');
      yield* upTheMesaLift(c);                             // his door is up there too
      c.flag('earthUpAgain');
      yield* earthPitB(c);
    },
  },
  'Earth steps off the wind key while Fire is still rising': {
    fire: function* (c) { yield* fireOntoTheBankAndShortPillar(c); yield* firePitA(c); yield* fireIntoPitB(c); yield* firePitB(c, { fallsBack: true }); },
    earth: function* (c) {
      yield* go(c, 6, { noHop: true }); yield* upTheBankLift(c); yield* earthSendsTheStone(c);
      yield* earthPitA(c); yield* upTheMesaLift(c); yield* earthPitB(c, { offTheKey: true });
    },
  },
  'the intended run, from these pieces': { fire: fireNormal, earth: earthNormal },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'earth']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
