// Two by Two: plain scripts per player (see docs/SOLUTIONS.md), sequenced with flags.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, wait, waitFlag, interact } from '../../kit.mjs';

const HALF = { fire: 11, water: 11, earth: 13, air: 10 };
export const on = (c, id) => c.ent(id).s.on === 1;
export const open = (c, id, px = 96) => c.ent(id).s.open >= px;
export const gone = (c, id) => c.ent(id).s.gone === 1;
const below = (c) => c.me.grounded === 1 && c.bottom === 18 * TILE; // on the floor of the pit hall
const up = (c) => c.me.grounded === 1 && c.bottom === 11 * TILE;     // on the floor of the upper hall
const cxOf = (c, who) => (c.player(who).x + HALF[who]) / TILE;

/** Climb onto a partner's head: stand beside them, jump straight up, steer over them on the way down. */
export function* mount(c, who, side = 1) {
  const p = () => c.player(who);
  yield* go(c, cxOf(c, who) + side * 1.0 - 0.5, { tol: 4, noHop: true });
  yield* wait(c, 3);
  for (let t = 0; t < 120; t++) {
    const d = cxOf(c, who) - c.cx / TILE;
    let b = t < 18 ? IN_JUMP : 0;
    if (c.bottom < p().y - 2 || (t > 4 && c.me.vy > 0)) b |= Math.abs(d) > 0.08 ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0;
    if (t > 6 && c.me.grounded && Math.abs(c.bottom - p().y) < 3) { yield* wait(c, 6); return; }
    yield b;
  }
  throw new Error(`${c.me.element} could not climb onto ${who} (at ${c.tx.toFixed(2)},${(c.bottom / TILE).toFixed(2)})`);
}
/** Jump off a carrier's head (or the floor) and steer to land on tile x. */
export function* hopTo(c, x, hold = 14) {
  const goal = x + 0.5;
  for (let t = 0; t < 200; t++) {
    const d = goal - c.cx / TILE;
    if (t > 4 && c.me.grounded) return;
    yield (t < hold ? IN_JUMP : 0) | (Math.abs(d) > 0.1 ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0);
  }
  throw new Error(`${c.me.element} did not land near ${x}`);
}
/** Jump straight up for a gem and land again. */
export function* jumpFor(c, id) {
  for (let t = 0; t < 120; t++) {
    if (t > 4 && c.me.grounded) break;
    yield t < 20 ? IN_JUMP : 0;
  }
  if (!gone(c, id)) throw new Error(`${c.me.element} missed ${id} (at ${c.tx.toFixed(2)},${(c.bottom / TILE).toFixed(2)})`);
}
/** Ride the draught up (Air, possibly carrying), then steer out onto the west bank. */
export function* rideUp(c) {
  yield* until(c, () => c.tx <= 1.6, IN_LEFT, 600, 'into the draught');
  yield* until(c, () => c.bottom < 9 * TILE, 0, 400, 'up the draught');
  yield* until(c, () => c.me.grounded === 1 && c.tx > 3.2 && c.bottom === 11 * TILE, IN_RIGHT, 300, 'out onto the west bank');
}

// ---- Earth: drop into the pit hall, hold the gate, then be fetched and ferried ----
const earth = function* (c) {
  yield* go(c, 12, { max: 300 });                       // off the west lip: alone, the bridge is not there
  yield* until(c, () => below(c), 0, 200, 'down into the pit hall');
  yield* go(c, 19);                                     // the post: the gate opens
  c.flag('post');
  yield* waitFlag(c, 'fireThrough');                    // both through: the post can be left
  yield* go(c, 24);
  yield* jumpFor(c, 'gem_earth');                       // his gem, high in the pit hall
  yield* go(c, 19);
  yield* until(c, () => on(c, 'seat') && c.has('airBelow'), 0, 4000, 'the stone, and Air');
  yield* mount(c, 'air', 1);
  c.flag('earthOnAir');
  yield* waitFlag(c, 'tower2Over');
  yield* go(c, 17.5);                                   // walk off Air's head
  yield* until(c, () => c.has('fireWaiting'), 0, 2000, 'Fire back at the lava');
  yield* go(c, 21);                                     // through the tunnel, the stone holding its gate
  yield* mount(c, 'fire', -1);                          // Fire wades him over the lava
  c.flag('earthOnFire');
  yield* until(c, () => c.player('fire').x > 27.5 * TILE && c.player('fire').vx === 0, 0, 900, 'the far bank');
  yield* go(c, 29);
  c.flag('earthOver');
  yield* mount(c, 'water', -1);                         // the third tower: Water carries Earth
  c.flag('earthOnWater');
  yield* waitFlag(c, 'waterAcross');
  yield* go(c, 37);                                     // off her head, home
};

// ---- Air: stay behind for the first tower, then fetch Earth ----
const air = function* (c, alone = false) {
  yield* waitFlag(c, 'towerOver');
  yield* go(c, 12, { max: 300 });                       // alone: drops through
  yield* until(c, () => below(c), 0, 200, 'down into the pit hall');
  yield* go(c, 17.5);
  c.flag('airBelow');
  yield* waitFlag(c, 'earthOnAir');
  yield* rideUp(c);                                     // the draught lifts Air with Earth on her head
  yield* go(c, 15.4);                                   // the second tower, over the first bridge again
  c.flag('tower2Over');
  yield* until(c, () => c.player('earth').x > 18 * TILE, 0, 600, 'Earth off her head');
  yield* go(c, 16);
  yield* jumpFor(c, 'gem_air');                         // her gem, under the east bank's roof
  yield* waitFlag(c, 'earthOnFire');
  yield* wait(c, 30);
  yield* go(c, 21);
  yield* until(c, () => c.has('fireBack2'), 0, 2000, 'Fire back for her');
  yield* mount(c, 'fire', -1);
  c.flag('airOnFire');
  if (alone) {
    yield* until(c, () => c.player('fire').x > 27.5 * TILE && c.player('fire').vx === 0, 0, 900, 'over the lava');
    yield* go(c, 29.8);                                 // off his head, into the stone room
    yield* leapAlone(c, 29.8, 'the second pit', 35, 12, 0.5);
    return;
  }
  yield* until(c, () => c.player('fire').x > 35.5 * TILE && c.player('fire').vx === 0, 0, 1500, 'over the second bridge');
  yield* go(c, 35);                                     // off his head, home
};

// ---- Fire: carry Water over the bridge and the lava, then ferry the others ----
const fire = function* (c, alone = false) {
  yield* waitFlag(c, 'waterUp');
  yield* go(c, 15.4);                                   // the first tower builds the bridge under itself
  c.flag('towerOver');
  yield* waitFlag(c, 'waterOff');
  yield* until(c, () => c.player('water').x > 20.5 * TILE, 0, 1200, 'Water through the tunnel');
  yield* go(c, 21);                                     // through the gate's tunnel
  c.flag('fireThrough');
  yield* waitFlag(c, 'waterUp2');
  yield* until(c, () => gone(c, 'flames'), IN_RIGHT, 600, 'Water to put out the flames');
  yield* go(c, 28.5);
  yield* interact(c);                                   // the button: the trapdoor under the stone
  yield* until(c, () => on(c, 'seat'), 0, 300, 'the stone to fall onto its seat');
  c.flag('stoneDown');
  yield* waitFlag(c, 'waterOff2');
  yield* go(c, 25);
  yield* jumpFor(c, 'gem_fire');                        // a hop in his own lava
  yield* go(c, 22.5);                                   // back over the lava, to wait for the others
  c.flag('fireWaiting');
  yield* waitFlag(c, 'earthOnFire');
  yield* until(c, () => c.player('earth').y < c.me.y - 20, 0, 60, 'Earth aboard');
  yield* go(c, 28.3);                                   // Earth over
  yield* until(c, () => c.has('earthOver'), 0, 300, 'Earth off');
  yield* go(c, 22.5);
  c.flag('fireBack2');
  yield* waitFlag(c, 'airOnFire');
  yield* go(c, 28.5);                                   // Air over
  yield* until(c, () => c.player('earth').inDoor === 1, 0, 1500, 'the third tower home');
  if (alone) { yield* until(c, () => c.player('air').y > 11 * TILE, 0, 900, 'Air to try first'); yield* go(c, 30); yield* goUp(c, 36, 'over the second bridge alone'); return; }
  yield* go(c, 36);                                     // the fourth tower, over the second bridge
};

// ---- Water: ride Fire twice, put out the flames, ride Earth home ----
const water = function* (c) {
  yield* mount(c, 'fire', -1);
  c.flag('waterUp');
  yield* until(c, () => c.has('towerOver'), 0, 1600, 'the far side of the bridge');
  yield* go(c, 17.5);                                   // walk off Fire's head
  yield* until(c, () => open(c, 'gate', 32), 0, 1200, 'the gate (Earth on the post)');
  yield* go(c, 22);                                     // through the gate's tunnel
  c.flag('waterOff');
  yield* waitFlag(c, 'fireThrough');
  yield* mount(c, 'fire', 1);
  c.flag('waterUp2');
  yield* until(c, () => c.player('fire').x > 25.5 * TILE && c.player('fire').vx === 0, 0, 900, 'Fire at the flames');
  yield* until(c, () => gone(c, 'flames'), IN_RIGHT, 120, 'her hand on the flames');
  yield* until(c, () => c.player('fire').vx === 0 && c.player('fire').x > 28 * TILE, 0, 300, 'Fire at the button');
  yield* jumpFor(c, 'gem_water');                       // a hop from Fire's head
  yield* waitFlag(c, 'stoneDown');
  yield* go(c, 29.4);                                   // off his head, beside the shut trapdoor
  c.flag('waterOff2');
  yield* until(c, () => !on(c, 'drop') && c.ent('trapdoor').s.open === 0, 0, 400, 'the trapdoor to shut');
  yield* go(c, 29.8);
  yield* waitFlag(c, 'earthOnWater');
  yield* go(c, 37.9);                                   // over the second bridge with Earth aboard
  c.flag('waterAcross');
};

// ---- shortcuts that must fail ----
/** Run from the bank and leap out over a pit with the jump held, then insist on standing on the far bank. */
function* leapAlone(c, from, what, far, hold = 12, run = 1.2) {
  yield* go(c, from, { noHop: true });
  let jumped = false, t0 = 0;
  for (let t = 0; t < 300; t++) {
    if (!jumped && c.cx / TILE >= from + run) { jumped = true; t0 = t; }
    yield IN_RIGHT | (jumped && t - t0 < hold ? IN_JUMP : 0);
    if (jumped && t - t0 > 5 && c.me.grounded) break;
  }
  if (!up(c) || c.tx < far) throw new Error(`${c.me.element} did not get over ${what} (landed at ${c.tx.toFixed(1)},${(c.bottom / TILE).toFixed(1)})`);
}
/** Walk to x on the upper floor, failing if the floor is not there. */
function* goUp(c, x, what) {
  yield* go(c, x, { max: 600 });
  if (!up(c)) throw new Error(`${c.me.element} fell through: ${what} (at ${c.tx.toFixed(1)},${(c.bottom / TILE).toFixed(1)})`);
}
const idle = function* () {};
const sc = {
  holdGate: {
    // Fire stops in the tunnel under the gate as Earth leaves the post; Air and Earth try to file through behind him
    water: function* (c) { yield* mount(c, 'fire', -1); c.flag('waterUp'); yield* until(c, () => c.has('towerOver'), 0, 900); yield* go(c, 17.5); yield* until(c, () => open(c, 'gate', 32), 0, 1200); yield* go(c, 22); c.flag('waterOff'); },
    fire: function* (c) {
      yield* waitFlag(c, 'waterUp'); yield* go(c, 15.4); c.flag('towerOver'); yield* waitFlag(c, 'waterOff');
      yield* go(c, 19); c.flag('holding');                 // under the gate, in its tunnel
      yield* until(c, () => c.ent('gate').s.open < 32 && c.player('earth').x > 17 * TILE && c.player('earth').y < 11 * TILE && c.player('earth').x < 18.6 * TILE, 0, 2500, 'Earth right behind him');
      for (let t = 0; t < 40; t++) yield IN_RIGHT;          // creep on, the gate riding on his head
      yield* go(c, 21.5);
    },
    earth: function* (c) {
      yield* go(c, 12, { max: 300 }); yield* until(c, () => below(c), 0, 200); yield* go(c, 19); yield* waitFlag(c, 'holding');
      yield* until(c, () => c.has('airBelow'), 0, 900); yield* mount(c, 'air', 1); c.flag('earthOnAir'); yield* waitFlag(c, 'tower2Over'); yield* go(c, 17.5);
      yield* until(c, () => c.tx > 20.6, IN_RIGHT, 600, 'through the tunnel behind Fire, who holds the gate on his head');
    },
    air: function* (c) { yield* waitFlag(c, 'towerOver'); yield* go(c, 12, { max: 300 }); yield* until(c, () => below(c), 0, 200); yield* go(c, 17.5); c.flag('airBelow'); yield* waitFlag(c, 'earthOnAir'); yield* rideUp(c); yield* go(c, 15.4); c.flag('tower2Over'); },
  },
  noStone: {
    // Fire and Water go through while Earth holds the post, then never touch the flames; Air fetches Earth at once
    water: function* (c) { yield* mount(c, 'fire', -1); c.flag('waterUp'); yield* until(c, () => c.has('towerOver'), 0, 900); yield* go(c, 17.5); yield* until(c, () => open(c, 'gate', 32), 0, 1200); yield* go(c, 22); c.flag('waterOff'); },
    fire: function* (c) { yield* waitFlag(c, 'waterUp'); yield* go(c, 15.4); c.flag('towerOver'); yield* waitFlag(c, 'waterOff'); yield* go(c, 21); c.flag('fireThrough'); },
    earth: function* (c) {
      yield* go(c, 12, { max: 300 }); yield* until(c, () => below(c), 0, 200); yield* go(c, 19); yield* waitFlag(c, 'fireThrough');
      yield* until(c, () => c.has('airBelow'), 0, 900); yield* mount(c, 'air', 1); c.flag('earthOnAir'); yield* waitFlag(c, 'tower2Over'); yield* go(c, 17.5);
      yield* until(c, () => open(c, 'gate', 32), 0, 1200, 'the gate, with nobody on the post and no stone on its seat');
    },
    air: function* (c) { yield* waitFlag(c, 'towerOver'); yield* go(c, 12, { max: 300 }); yield* until(c, () => below(c), 0, 200); yield* go(c, 17.5); c.flag('airBelow'); yield* waitFlag(c, 'earthOnAir'); yield* rideUp(c); yield* go(c, 15.4); c.flag('tower2Over'); },
  },
  airLeapsP1: {
    // the others drop into the pit hall first, out of her way
    earth: function* (c) { yield* go(c, 12, { max: 300 }); yield* go(c, 30); },
    fire: function* (c) { yield* go(c, 12, { max: 300 }); yield* go(c, 28); },
    water: function* (c) { yield* go(c, 12, { max: 300 }); yield* go(c, 26); },
    air: function* (c) { yield* until(c, () => c.player('water').y > 14 * TILE, 0, 600, 'the others out of the way'); yield* go(c, 2, { noHop: true }); yield* leapAlone(c, 7.3, 'the first pit', 14); },
  },
  crowd: {
    earth: function* (c) { yield* go(c, 8.5); },
    fire: function* (c) { yield* until(c, () => c.player('earth').x > 8 * TILE, 0, 300, 'Earth ahead'); yield* goUp(c, 16, 'side by side, the bridge is not there'); },
    water: function* (c) { yield* until(c, () => c.player('earth').x > 8 * TILE, 0, 300, 'Earth ahead'); yield* go(c, 6.6, { noHop: true }); yield* goUp(c, 16, 'side by side, the bridge is not there'); },
    air: idle,
  },
  headLeap: {
    water: function* (c) { yield* mount(c, 'fire', -1); c.flag('up'); yield* waitFlag(c, 'lip'); for (let t = 0; t < 120; t++) { yield IN_RIGHT | (t < 30 ? IN_JUMP : 0); if (t > 5 && c.me.grounded) break; } if (!up(c) || c.tx < 14) throw new Error(`water did not get over the first pit from Fire's head (at ${c.tx.toFixed(1)},${(c.bottom / TILE).toFixed(1)})`); },
    fire: function* (c) { yield* waitFlag(c, 'up'); yield* go(c, 9.2); c.flag('lip'); },
    earth: function* (c) { yield* go(c, 12); },
  },
  airJumpsLava: { air: function* (c) { yield* go(c, 12, { max: 300 }); yield* until(c, () => below(c), 0, 200, 'down'); yield* go(c, 1.5); yield* rideUp(c); yield* go(c, 15.4); } },
  earthRidesAlone: { earth: function* (c) { yield* go(c, 12, { max: 300 }); yield* until(c, () => below(c), 0, 200, 'down'); yield* until(c, () => c.tx <= 1.6, IN_LEFT, 600, 'into the draught'); for (let t = 0; t < 600; t++) { yield t % 30 < 15 ? IN_JUMP : 0; if (c.bottom < 12 * TILE) break; } if (c.bottom > 12 * TILE) throw new Error('the draught never lifted Earth out of the pit hall'); } },
};
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [
      { name: 'Air leaps the first pit alone', scripts: sc.airLeapsP1, maxTicks: 1200 },
      { name: 'Fire and Water walk out over the first pit one behind the other (a crowd, not a tower)', scripts: sc.crowd, maxTicks: 1200 },
      { name: 'Water jumps over the first pit from Fire\'s head', scripts: sc.headLeap, maxTicks: 1200 },
      { name: 'Earth tries to ride the draught alone', scripts: sc.earthRidesAlone, maxTicks: 1500 },
      { name: 'Air fetches Earth before the stone has fallen', scripts: sc.noStone, maxTicks: 3000 },
      { name: 'Fire holds the gate on his head in its tunnel so Earth can follow without the stone', scripts: sc.holdGate, maxTicks: 3000 },
      { name: 'Nobody crosses the second bridge alone: Air leaps it, then Fire walks it', scripts: { water, earth, air: (c) => air(c, true), fire: (c) => fire(c, true) } },
    ],
  }],
  roles: {
    'fire,water,earth,air': {
      earth: 'Drops into the pit hall and holds the gate open from below until the stone takes over.',
      air: 'Stays behind, then drops down and carries Earth up the draught and over the first bridge.',
      fire: 'Carries Water over the first bridge and the lava, then ferries Earth and Air over the lava.',
      water: 'Rides Fire and puts out the flames in front of the stone; rides Earth over the second bridge.',
    },
  },
};
