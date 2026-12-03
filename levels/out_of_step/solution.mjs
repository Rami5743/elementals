// Out of Step: three cars on one beat in a sealed tunnel. The middle car (B) keeps step with
// only one neighbour at a time; any two keys held together stop it, and stopping it for half a
// beat swaps which neighbour it serves. Earth + Fire hold the near keys, Air + Water the far ones.
import { TILE, go, jump, until } from '../../kit.mjs';

const BEAT = 636; // measured: one full cycle of every car (two runs of 107 ticks, two pauses of 211)
const HALF = BEAT / 2;

const car = (c, id) => c.ent(id).s;
/** The car is parked (pausing) with its left edge on tile x. */
const parkedAt = (c, id, x) => car(c, id).x === x * TILE && car(c, id).t > 0;
const atM1 = (c) => parkedAt(c, 'carA', 14) && parkedAt(c, 'carB', 16);
const atM2 = (c) => parkedAt(c, 'carB', 21) && parkedAt(c, 'carC', 23);

/** The timer of a retune: stand on the key, count ticks the middle car stands stopped, step off. */
function* retime(c, keyX, offX, flag) {
  yield* go(c, keyX);
  let n = 0;
  const want = HALF;
  for (let t = 0; n < want; t++) {
    yield 0;
    if (car(c, 'carB').on === 0) n++;
    if (t > 3000) throw new Error(`${c.me.element}: the middle car never stopped for ${flag}`);
  }
  c.flag(flag);
  yield* go(c, offX);
}

/** The partner in a retune: stand on the key until the timer says the half beat is done. */
function* holdKey(c, keyX, offX, flag) {
  yield* go(c, keyX);
  yield* until(c, () => c.has(flag), 0, 4000, flag);
  yield* go(c, offX);
}

/** Wait for the first car at the near dock, board it: front rider to tile 10, rear to 9. */
function* board(c, front, partner) {
  yield* until(c, () => parkedAt(c, 'carA', 9) && car(c, 'carA').t > 90, 0, 3000, 'car A at the dock');
  if (!front) yield* until(c, () => c.player(partner).x > 9.6 * TILE, 0, 200, `${partner} to board first`);
  yield* go(c, front ? 10 : 9, { noHop: true });
}

/** Step from one car to the next at a meeting: the front rider first, the rear one tile behind. */
function* transfer(c, front, partner, ready, toX, what) {
  yield* until(c, ready, 0, 4000, what);
  if (!front) yield* until(c, () => c.player(partner).x > (toX - 0.4) * TILE, 0, 120, `${partner} to step across`);
  yield* go(c, toX, { noHop: true });
}

const earth = function* (c) {
  yield* holdKey(c, 5, 6, 'r1');
  yield* until(c, () => c.has('onB-water') && c.has('onB-air'), 0, 3000, 'Water and Air aboard B');
  yield* holdKey(c, 5, 6, 'r2');
  yield* until(c, () => c.has('onC-water') && c.has('onC-air'), 0, 3000, 'Water and Air aboard C');
  yield* holdKey(c, 5, 8, 'r3');
  yield* board(c, true);
  yield* transfer(c, true, null, () => atM1(c), 17, 'A and B to meet');
  c.flag('onB-earth');
  yield* transfer(c, true, null, () => atM2(c), 24, 'B and C to meet');
  yield* until(c, () => parkedAt(c, 'carC', 28), 0, 3000, 'car C at the far dock');
  yield* go(c, 33);
};

const fire = function* (c) {
  yield* go(c, 2); // the gem in the lava pocket
  yield* retime(c, 1, 2, 'r1');
  yield* until(c, () => c.has('onB-water') && c.has('onB-air'), 0, 3000, 'Water and Air aboard B');
  yield* retime(c, 1, 2, 'r2');
  yield* until(c, () => c.has('onC-water') && c.has('onC-air'), 0, 3000, 'Water and Air aboard C');
  yield* retime(c, 1, 7, 'r3');
  yield* board(c, false, 'earth');
  yield* transfer(c, false, 'earth', () => atM1(c), 16, 'A and B to meet');
  c.flag('onB-fire');
  yield* transfer(c, false, 'earth', () => atM2(c), 23, 'B and C to meet');
  yield* until(c, () => parkedAt(c, 'carC', 28) && c.player('earth').x > 30 * TILE, 0, 3000, 'Earth off car C');
  yield* go(c, 32);
};

const water = function* (c) {
  yield* until(c, () => c.has('r1'), 0, 3000, 'the first retune');
  yield* board(c, true);
  yield* transfer(c, true, null, () => atM1(c), 17, 'A and B to meet');
  c.flag('onB-water');
  yield* transfer(c, true, null, () => atM2(c), 24, 'B and C to meet');
  c.flag('onC-water');
  yield* until(c, () => parkedAt(c, 'carC', 28), 0, 3000, 'car C at the far dock');
  yield* go(c, 37); // through her own pool, the gem
  yield* until(c, () => c.has('onB-earth') && c.has('onB-fire'), 0, 6000, 'Earth and Fire aboard B');
  yield* holdKey(c, 38, 35, 'r4');
};

const air = function* (c) {
  yield* until(c, () => c.has('r1'), 0, 3000, 'the first retune');
  yield* board(c, false, 'water');
  yield* transfer(c, false, 'water', () => atM1(c), 16, 'A and B to meet');
  c.flag('onB-air');
  yield* transfer(c, false, 'water', () => atM2(c), 23, 'B and C to meet');
  c.flag('onC-air');
  yield* until(c, () => parkedAt(c, 'carC', 28) && c.player('water').x > 30 * TILE, 0, 3000, 'Water off car C');
  yield* go(c, 33);
  yield* jump(c, 0); // the gem high in the far room
  yield* until(c, () => c.has('onB-earth') && c.has('onB-fire'), 0, 6000, 'Earth and Fire aboard B');
  yield* retime(c, 31, 34, 'r4');
};

// --- shortcuts that must fail -------------------------------------------------------------------
const idle = function* () { for (;;) yield 0; };

/** Nobody stops the middle car: Water rides A out and steps off at the meeting anyway. */
const waterStepsOutUntuned = function* (c) {
  yield* board(c, true);
  yield* until(c, () => parkedAt(c, 'carA', 14), 0, 3000, 'car A at the meeting');
  yield* go(c, 18, { noHop: true });
  yield* idle();
};

/** Air goes home instead of taking the turbine: Water alone holds the far keys for the last crossing. */
const airSkipsTheTurbine = function* (c) {
  yield* until(c, () => c.has('r1'), 0, 3000, 'the first retune');
  yield* board(c, false, 'water');
  yield* transfer(c, false, 'water', () => atM1(c), 16, 'A and B to meet');
  c.flag('onB-air');
  yield* transfer(c, false, 'water', () => atM2(c), 23, 'B and C to meet');
  c.flag('onC-air');
  yield* until(c, () => parkedAt(c, 'carC', 28) && c.player('water').x > 30 * TILE, 0, 3000, 'Water off car C');
  yield* go(c, 34);
  yield* idle();
};
const waterHoldsAlone = function* (c) {
  yield* until(c, () => c.has('r1'), 0, 3000, 'the first retune');
  yield* board(c, true);
  yield* transfer(c, true, null, () => atM1(c), 17, 'A and B to meet');
  c.flag('onB-water');
  yield* transfer(c, true, null, () => atM2(c), 24, 'B and C to meet');
  c.flag('onC-water');
  yield* until(c, () => parkedAt(c, 'carC', 28), 0, 3000, 'car C at the far dock');
  yield* go(c, 38); // stands on her key and never leaves
  yield* idle();
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        {
          name: 'nobody stops the middle car; Water steps off car A at the meeting anyway',
          scripts: { fire: idle, water: waterStepsOutUntuned, earth: idle, air: idle },
          maxTicks: 2000,
        },
        {
          name: 'Air goes home; Water alone holds the far keys for the last crossing',
          scripts: { fire, water: waterHoldsAlone, earth, air: airSkipsTheTurbine },
        },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Holds the near key in the lava pocket with Earth and times the half beat; crosses last.',
      water: 'Crosses first, then holds the far key in her pool while Air times the last retune.',
      earth: 'Holds the heavy near key with Fire for the first three retunes; crosses last.',
      air: 'Crosses first, then times the last retune from the turbine on the far bank.',
    },
  },
};
