// Headcount: four rooms, three exact-count gates (exactly 1, exactly 2, exactly 1), each counting
// the keys in the two rooms beside it. Water's key is a seat in her cellar (room 0), Air's the
// turbine (room 1), Earth's the heavy plate (room 2), Fire's the torch (room 3, never goes out),
// and a light plate in rooms 1 and 2 that anybody holds.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const GATES = [8, 18, 28];
export const open = (c, i) => c.ent(`g${i + 1}_low`).s.open >= 90 && c.ent(`g${i + 1}_high`).s.open >= 90;
export const shut = (c, i) => c.ent(`g${i + 1}_low`).s.open <= 4 || c.ent(`g${i + 1}_high`).s.open <= 4;

/** Hop the pit under gate i, going in direction dir, once it stands open. */
export function* cross(c, i, dir = 1) {
  const gx = GATES[i];
  const inPit = () => c.me.grounded === 1 && c.bottom === 15 * TILE;
  if (!inPit()) {
    try { yield* go(c, gx - dir); } catch (e) { if (!inPit()) throw e; } // stepped into the pit: hop out of it instead
  }
  yield* until(c, () => open(c, i), 0, 4000, `gate ${i + 1} to open`);
  yield* jump(c, dir, { hold: 12, steerUntil: gx + dir * 1.6 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
}

/** Water drops through the grating into her cellar. */
export function* intoCellar(c) {
  yield* go(c, 6);
  yield* until(c, () => c.bottom >= 16 * TILE, IN_DOWN, 120, 'the cellar');
  yield* wait(c, 4);
}
/** ...and jumps back up through it. */
export function* outOfCellar(c) {
  yield* until(c, () => c.bottom <= 14 * TILE && c.me.grounded === 1, IN_JUMP, 120, 'out of the cellar');
}

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* intoCellar(c);                 // seat: gate 1 reads 1
  c.flag('w_seated');
  yield* waitFlag(c, 'f_on_p1');         // Fire on plate 1: gate 1 reads 2, shut
  yield* outOfCellar(c);                 // seat let go: gate 1 reads 1 again
  yield* waterFromRoom0(c);
};
/** Water from standing on her grating, cellar left: through gates 1 and 2, plate 2, home. */
export const waterFromRoom0 = function* (c) {
  yield* cross(c, 0);
  yield* go(c, 17);                      // over Fire, to the second gate
  c.flag('w_r1');
  yield* waitFlag(c, 'a_on_t');          // Air on the turbine: gate 2 reads 2
  yield* cross(c, 1);
  c.flag('w_r2');
  yield* go(c, 20);
  yield* jump(c, 0);                     // the gem
  yield* waitFlag(c, 'f_off_p1');        // gate 2 reads 1 (the turbine)
  yield* go(c, 25);                      // plate 2: gate 2 reads 2, gate 3 reads 1
  c.flag('w_on_p2');
  yield* waterOnPlate2(c);
};
/** Water from standing on plate 2: off it once Air is through, then home. */
export const waterOnPlate2 = function* (c) {
  yield* waitFlag(c, 'a_r2');            // Earth on the heavy plate, Air through
  yield* go(c, 27);                      // off plate 2
  c.flag('w_off_p2');
  yield* waitFlag(c, 'e_off_h');         // gate 3 reads 1: the torch alone
  yield* cross(c, 2);
  yield* go(c, 37);
  c.flag('w_home');
};

/** @type {import('../../kit.mjs').Script} */
const fireRun = (lightTorch) => function* (c) {
  yield* waitFlag(c, 'w_seated');
  yield* cross(c, 0);
  yield* fireInRoom1(lightTorch)(c);
};
/** Fire from anywhere in room 1: his gem, plate 1, and on to the torch and home. */
export const fireInRoom1 = (lightTorch = true) => function* (c) {
  yield* go(c, 10);
  yield* jump(c, 0);                     // the gem
  yield* go(c, 15);                      // plate 1
  c.flag('f_on_p1');
  yield* waitFlag(c, 'w_r2');
  yield* go(c, 17);                      // off plate 1
  c.flag('f_off_p1');
  yield* waitFlag(c, 'w_on_p2');         // gate 2 reads 2, gate 3 reads 1
  yield* cross(c, 1);
  yield* go(c, 27);                      // over Water
  yield* cross(c, 2);
  if (lightTorch) {
    yield* go(c, 33);                    // under the torch, a body high: jump into it
    yield* jump(c, 0);
    if (c.ent('torch_fire').s.on !== 1) throw new Error('the torch did not light');
  }
  c.flag('torch');                       // gate 3 has a key for good
  yield* go(c, 38);
};

const fire = fireRun(true);

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'w_r1');            // Water through gate 1 first
  yield* cross(c, 0);
  yield* go(c, 13);
  yield* jump(c, 0);                     // the gem
  c.flag('e_r1');
  yield* waitFlag(c, 'torch');
  yield* cross(c, 1);                    // turbine + plate 2: gate 2 reads 2
  yield* go(c, 21);                      // the heavy plate: gate 2 reads 3
  c.flag('e_on_h');
  yield* waitFlag(c, 'w_off_p2');
  yield* go(c, 23);                      // off: gate 3 reads 1 (the torch)
  c.flag('e_off_h');
  yield* waitFlag(c, 'w_home');
  yield* cross(c, 2);
  yield* go(c, 36);
  c.flag('e_home');
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 1);
  yield* jump(c, 0);                     // the gem
  yield* go(c, 2);
  yield* waitFlag(c, 'e_r1');
  yield* cross(c, 0);
  yield* go(c, 11);                      // the turbine: gate 2 reads 2
  c.flag('a_on_t');
  yield* airOnTurbine(c);
};
/** Air from standing on the turbine: off once Earth holds the heavy plate, then home. */
export const airOnTurbine = function* (c) {
  yield* waitFlag(c, 'e_on_h');          // gate 2 reads 3 (turbine, plate 2, heavy) while I stay
  yield* go(c, 16);                      // off the turbine: gate 2 reads 2
  yield* cross(c, 1);
  c.flag('a_r2');
  yield* waitFlag(c, 'e_home');
  yield* cross(c, 2);
  yield* go(c, 35);
};

// ---- shortcuts that must fail ---------------------------------------------------------------

/** Walk right, hopping every so often, for n ticks: anybody trying to get through. */
function* shove(c, n) {
  for (let t = 0; t < n; t++) yield (t % 24 < 12 ? IN_RIGHT : IN_RIGHT | IN_JUMP);
}
/** Fire stands at the lip of gate 1's pit while Water sits, so the gate shuts onto his head. */
const fireHoldsGate1 = function* (c) {
  yield* waitFlag(c, 'w_seated');
  yield* go(c, 7);
  yield* until(c, () => c.cx >= 8 * TILE - 1, IN_RIGHT, 120, 'the lip');
  c.flag('f_lip');
  yield* wait(c, 150);                   // Water lets go: the gate comes down on him
  yield* shove(c, 1500);
};
const waterLeavesAHeldGate = function* (c) {
  yield* intoCellar(c);
  c.flag('w_seated');
  yield* waitFlag(c, 'f_lip');
  yield* outOfCellar(c);
  yield* wait(c, 200);
  yield* shove(c, 1500);
};
const followsThrough = function* (c) {
  yield* waitFlag(c, 'f_lip');
  yield* wait(c, 220);
  yield* shove(c, 1500);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        {
          name: 'Fire holds gate 1 on his head at the pit and the others file through',
          scripts: { fire: fireHoldsGate1, water: waterLeavesAHeldGate, earth: followsThrough, air: followsThrough },
          maxTicks: 3000,
        },
        {
          name: 'Nobody lights the torch: the last two leave the heavy plate and plate 2 together',
          scripts: { fire: fireRun(false), water, earth, air },
        },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Goes first, keeps plate 1 for the others, then lights the torch that lets the last ones home.',
      water: 'Sits in her cellar to open the first gate, then keeps plate 2 for the second half.',
      earth: 'The heavy plate: the second key that lets Air leave the turbine.',
      air: 'The turbine: the second key at gate 2 while Water and Fire go through.',
    },
  },
};
