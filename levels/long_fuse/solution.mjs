// Long Fuse — Fire + Water + Air.
//
// The crate on the slow belt is a fuse: the gate upstairs is open only while something is on the
// plate `match`, and the crate rides across it in about two seconds. The belts run while the gale
// blows, and only the crate (on the foot plate) or Air (on the turbine past the gate) keeps it on.
// Air goes first, Fire races the fuse second, and Water, who has to stay on the freeze pad while the
// others cross the pool, pushes the crate back up the stopped belt and races it last.
import { FOREVER, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const crate = (c) => c.ent('crate').s;
const gateOpen = (c) => c.ent('gate').s.open >= 80;
const galeOn = (c) => c.ent('gale').s.on === 1;
const onGallery = (c) => c.me.grounded === 1 && c.bottom === 8 * TILE;

// ride the gale up the shaft at x=20 and step off onto the landing at x=21-22
function* rideUp(c) {
  yield* until(c, () => galeOn(c), 0, FOREVER, 'the gale');
  if (Math.abs(c.cx - 20.5 * TILE) > 4) yield* go(c, 20, { tol: 4 });
  yield* until(c, () => c.bottom <= 7 * TILE, 0, 600, 'rising in the gale');
  yield* until(c, () => onGallery(c), IN_RIGHT, 300, 'stepping onto the landing');
  yield* go(c, 22);
}
// over the sludge sill under the gate, from x=30 to x=32
function* throughGate(c) {
  yield* go(c, 30);
  yield* until(c, () => gateOpen(c), 0, FOREVER, 'the gate');
  yield* jump(c, 1, { hold: 8, steerUntil: 32 });
  if (c.tx < 32) yield* go(c, 32);
}
// hop (over the crate, the step, or both) until past tile x, then land
function* hopTo(c, x, max = 400) {
  const dir = x * TILE + TILE / 2 > c.cx ? 1 : -1;
  const past = () => (dir > 0 ? c.cx >= x * TILE + 8 : c.cx <= x * TILE + 24);
  let held = 0;
  for (let t = 0; t < max; t++) {
    if (past() && c.me.grounded === 1) return;
    if (c.me.grounded === 1 && held <= 0) held = 14;
    yield (past() ? 0 : dir > 0 ? IN_RIGHT : IN_LEFT) | (held-- > 0 ? 16 : 0);
    if (c.me.grounded === 1 && held < -2) held = 0;
  }
  throw new Error(`${c.me.element} could not hop to ${x} (at ${c.tx.toFixed(2)})`);
}
// stay on the fuse plate (x=5-6) against the belt, which runs left
function* holdPlate(c, pred) {
  for (let t = 0; t < 20000 && !pred(); t++) yield 6 * TILE - c.cx > 4 ? IN_RIGHT : 0;
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // over the step and the crate (the little gust carries him up over it) to the fuse plate
  yield* hopTo(c, 13);
  yield* go(c, 2); // the gem over the far end of the belt
  yield* jump(c, 0);
  yield* go(c, 6);
  c.flag('onPlate');
  yield* holdPlate(c, () => c.has('turbine'));
  // behind the crate, push it off the foot plate onto the belt, and race it to the gate
  yield* go(c, 13);
  yield* hopTo(c, 16);
  yield* until(c, () => crate(c).x < 15 * TILE - 2, IN_LEFT, 300, 'pushing the crate onto the belt');
  if (process.env.LF_WAIT) yield* wait(c, +process.env.LF_WAIT);
  yield* hopTo(c, 18);
  yield* rideUp(c);
  yield* go(c, 29);
  yield* throughGate(c);
  c.flag('fireThrough');
  yield* go(c, 35);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* rideUp(c);
  yield* go(c, 29); // over the ice Water holds from below
  yield* throughGate(c); // Fire is on the plate
  yield* go(c, 36); // the gem high in the exit room
  yield* jump(c, 0);
  yield* go(c, 38);
  c.flag('turbine');
  // let the wind (and the belts) stop so Water can push the crate back up
  yield* waitFlag(c, 'calm');
  yield* go(c, 37);
  yield* waitFlag(c, 'light');
  yield* go(c, 38); // light the fuse: gale and belts run again
  yield* waitFlag(c, 'waterThrough'); // the belt runs only while the wind does
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // the gem over the alcove, then back onto the pad before Air reaches the pool
  yield* go(c, 21);
  yield* jump(c, 0);
  yield* go(c, 23);
  // hold the pool frozen from below until Fire is through
  yield* waitFlag(c, 'fireThrough');
  c.flag('calm');
  yield* until(c, () => !galeOn(c), 0, 600, 'the wind to stop');
  // fetch the crate from the end of the belt and push it back up
  yield* go(c, 18);
  yield* hopTo(c, 16);
  yield* go(c, 4);
  yield* hopTo(c, 1);
  yield* go(c, 1);
  yield* until(c, () => crate(c).x >= 13 * TILE + 8, IN_RIGHT, 900, 'pushing the crate up the belt');
  // round to the foot of the shaft, and Air lights the fuse
  yield* hopTo(c, 18);
  yield* go(c, 19);
  c.flag('light');
  yield* until(c, () => galeOn(c), 0, 600, 'Air to light the fuse');
  if (process.env.LW_WAIT) yield* wait(c, +process.env.LW_WAIT);
  yield* rideUp(c);
  yield* go(c, 29);
  yield* throughGate(c);
  c.flag('waterThrough');
  yield* go(c, 33);
};

// ---- shortcuts that must fail ---------------------------------------------------------------

// 1. Water first: she walks her own pool, so she seems the one who needs nobody. Then nobody is
//    left on the pad, and Air cannot cross the pool behind her.
const s1fire = function* (c) {
  yield* hopTo(c, 13);
  yield* go(c, 6);
  yield* holdPlate(c, () => false);
};
const s1water = function* (c) {
  yield* go(c, 19);
  yield* rideUp(c);
  yield* go(c, 29);
  yield* throughGate(c);
  yield* go(c, 33);
  c.flag('waterIn');
};
const s1air = function* (c) {
  yield* waitFlag(c, 'waterIn');
  yield* rideUp(c);
  yield* go(c, 29);
  yield* throughGate(c);
  yield* go(c, 37);
};

// 2. Fire last, Water second (Fire holds the plate for both): once Water has left the pad the pool
//    thaws in three seconds, and Fire's race up to it takes longer.
const s2fire = function* (c) {
  yield* hopTo(c, 13);
  yield* go(c, 6);
  yield* holdPlate(c, () => c.has('waterIn'));
  yield* go(c, 13);
  yield* hopTo(c, 16);
  yield* until(c, () => crate(c).x < 15 * TILE - 2, IN_LEFT, 300, 'pushing the crate onto the belt');
  yield* hopTo(c, 18);
  yield* rideUp(c);
  yield* go(c, 29);
  yield* throughGate(c);
  yield* go(c, 35);
};
const s2air = function* (c) {
  yield* rideUp(c);
  yield* go(c, 29);
  yield* throughGate(c);
  yield* go(c, 38);
  c.flag('turbine');
};
const s2water = function* (c) {
  yield* waitFlag(c, 'turbine');
  yield* go(c, 20, { tol: 4 });
  yield* rideUp(c);
  yield* go(c, 29);
  yield* throughGate(c);
  yield* go(c, 33);
  c.flag('waterIn');
};

// 3. Somebody stands on the gale's foot plate instead of the crate: the little gust over it lifts
//    every one of them off the sensor, so the gale never blows for the others.
const s3fire = function* (c) {
  yield* hopTo(c, 13);
  yield* go(c, 13);
  yield* hopTo(c, 16);
  yield* until(c, () => crate(c).x < 15 * TILE - 2, IN_LEFT, 300, 'pushing the crate onto the belt');
  yield* until(c, () => c.ent('foot').s.on === 0, IN_LEFT, 300, 'the crate off the foot plate');
  // stand in the gust on the plate, steering to stay over it
  for (let t = 0; t < 3000; t++) yield c.cx < 15 * TILE + 12 ? IN_RIGHT : c.cx > 15 * TILE + 20 ? IN_LEFT : 0;
};
const s3air = function* (c) {
  yield* wait(c, 200);
  yield* go(c, 20, { tol: 4 });
  yield* rideUp(c);
};
const s3water = function* (c) {
  yield* wait(c, 3000);
};

// 4. Air holds the gate on her head from inside, so Fire would not need the fuse: the sludge sill
//    under it leaves him nowhere to stand or pass.
const s4fire = function* (c) {
  yield* hopTo(c, 13);
  yield* go(c, 6);
  yield* holdPlate(c, () => c.has('holding'));
  yield* wait(c, 60);
  // the crate stays on the foot plate, so the gale still blows for him
  yield* go(c, 13);
  yield* hopTo(c, 18);
  yield* rideUp(c);
  yield* go(c, 30);
  for (let i = 0; i < 6; i++) yield* jump(c, 1, { hold: 8 + i * 4, steerUntil: 33 });
  yield* go(c, 35);
};
const s4air = function* (c) {
  yield* rideUp(c);
  yield* go(c, 29);
  yield* throughGate(c);
  // back to the sill's inner edge, overhanging it under the gate (tapping, so as not to slide in)
  yield* go(c, 32, { tol: 3 });
  for (let t = 0; t < 400 && c.me.x > 32 * TILE - 3; t++) yield t % 6 === 0 ? IN_LEFT : 0;
  c.flag('holding');
  for (let t = 0; t < 5000; t++) yield c.me.x < 32 * TILE - 4 ? IN_RIGHT : 0;
};
const s4water = function* (c) {
  yield* wait(c, 5000);
};

// 5. Air last: whoever goes last has to free the crate from the gale, and then nothing keeps the
//    gale on for her (its other key is her own turbine, past the gate).
const s5fire = function* (c) {
  yield* go(c, 20, { tol: 4 });
  yield* rideUp(c);
  yield* go(c, 29);
  yield* throughGate(c);
  c.flag('fireIn');
  yield* go(c, 35);
};
const s5air = function* (c) {
  yield* hopTo(c, 13);
  yield* go(c, 6);
  yield* holdPlate(c, () => c.has('fireIn'));
  yield* go(c, 13);
  yield* hopTo(c, 16);
  yield* until(c, () => crate(c).x < 15 * TILE - 2, IN_LEFT, 300, 'pushing the crate onto the belt');
  yield* hopTo(c, 18);
  yield* go(c, 20, { tol: 4 });
  yield* rideUp(c);
};
const s5water = function* (c) {
  yield* wait(c, 5000);
};

// 6. Stop the wind while the crate is on the plate, so the belt parks it there and the gate stays
//    open: but nobody downstairs can rise without the wind, and the wind starts the belt again.
const s6fire = fire;
const s6air = function* (c) {
  yield* rideUp(c);
  yield* go(c, 29);
  yield* throughGate(c);
  yield* go(c, 38);
  c.flag('turbine');
  yield* waitFlag(c, 'calm');
  yield* go(c, 37);
  yield* waitFlag(c, 'light');
  yield* go(c, 38);
  // off again the moment the crate reaches the plate, and on again a moment later
  yield* until(c, () => c.ent('match').s.on === 1, 0, 2000, 'the crate on the plate');
  yield* go(c, 37);
  yield* wait(c, 240);
  yield* go(c, 38);
  yield* wait(c, 3000);
};
const s6water = function* (c) {
  yield* waitFlag(c, 'fireThrough');
  c.flag('calm');
  yield* until(c, () => !galeOn(c), 0, 600, 'the wind to stop');
  yield* go(c, 18);
  yield* hopTo(c, 16);
  yield* go(c, 4);
  yield* hopTo(c, 1);
  yield* go(c, 1);
  // a short fuse: only as far as the middle of the belt
  yield* until(c, () => crate(c).x >= 9 * TILE, IN_RIGHT, 900, 'pushing the crate up the belt');
  yield* go(c, 8);
  yield* hopTo(c, 18);
  yield* go(c, 20, { tol: 4 });
  c.flag('light');
  yield* until(c, () => galeOn(c), 0, 600, 'the wind');
  yield* until(c, () => !galeOn(c), 0, 900, 'the wind to stop again');
  yield* until(c, () => galeOn(c), 0, 900, 'the wind again');
  yield* rideUp(c);
  yield* go(c, 29);
  yield* throughGate(c);
  yield* go(c, 33);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'air'],
      scripts: { fire, water, air },
      shortcuts: [
        { name: 'Water goes first: she walks her own pool', scripts: { fire: s1fire, water: s1water, air: s1air }, maxTicks: 3000 },
        { name: 'Fire goes last: Water second while Fire holds the plate', scripts: { fire: s2fire, water: s2water, air: s2air }, maxTicks: 4000 },
        { name: 'Fire stands in the gust on the foot plate instead of the crate', scripts: { fire: s3fire, water: s3water, air: s3air }, maxTicks: 3000 },
        { name: 'Air holds the gate on her head from inside', scripts: { fire: s4fire, water: s4water, air: s4air }, maxTicks: 4000 },
        { name: 'Air goes last and frees the crate herself', scripts: { fire: s5fire, water: s5water, air: s5air }, maxTicks: 4000 },
        { name: 'the wind is stopped while the crate is on the plate', scripts: { fire: s6fire, water: s6water, air: s6air }, maxTicks: 5000 },
      ],
    },
  ],
  roles: {
    'fire,water,air': {
      fire: 'Holds the plate for Air, then sends the crate down the belt and races it to the gate.',
      water: 'Holds the pool frozen from below while the others cross, then pushes the crate back up the belt and races it last.',
      air: 'Goes first, then works the wind from the turbine past the gate: on for Fire, off so Water can push, on again to light her fuse.',
    },
  },
};
