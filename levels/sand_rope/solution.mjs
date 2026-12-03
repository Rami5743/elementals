// Sand Rope. Phase 1: Earth banks a full glass on the rope; Fire crosses the gate and holds the far
// key, Water holds the near key, and Earth spends the glass running the tunnel from the bottom of
// the pit. Phase 2: Water is left behind and cannot bank alone, so Fire comes back over the return
// corridor, the two of them bank a glass as a stack, ride it to the bottom, climb the flue and
// race the gate while the sand runs back.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, wait, drop } from '../../kit.mjs';

const boxTop = (c) => c.ent('sand').s.y / TILE;
const full = (c) => boxTop(c) < 1.2;
const gateOpen = (c) => c.ent('gate').s.open >= 96;
const earthThrough = (c) => c.player('earth').x / TILE > 34.6;

// Over the sludge sill under the gate (nobody can stand in the doorway, so nobody can prop it).
function* hopTheSill(c) {
  yield* go(c, 19);
  yield* jump(c, 1, { steerUntil: 21.5 });
}

// Up the flue from the foot of the pit, out onto the floor beside it, over the pit and through
// the gate before the sand runs back.
function* flueAndRace(c, home) {
  yield* until(c, () => c.tx < 1.6, IN_LEFT, 300, 'into the flue');
  yield* until(c, () => c.bottom <= 11 * TILE, 0, 300, 'up the flue');
  yield* until(c, () => c.tx > 2.6 && c.me.grounded === 1, IN_RIGHT, 300, 'out of the flue');
  yield* go(c, 3);
  yield* jump(c, 1, { steerUntil: 7 });
  yield* hopTheSill(c);
  yield* go(c, home, { max: 900 });
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* until(c, () => c.has('w_on_key'), 0, 600, 'Water on the near key');
  yield* go(c, 4.8);
  // Ride the pan to the bottom: the glass is full when the crate stops rising.
  yield* until(c, () => c.has('held_a') && full(c), 0, 3000, 'a full glass and the far key held');
  yield* go(c, 35, { max: 900 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE, 0, 120, 'the drop');
  yield* go(c, 27, { max: 600 });
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* until(c, () => c.player('fire').x / TILE > 11.5, 0, 300, 'Fire past');
  yield* go(c, 2);
  c.flag('w_on_key');
  yield* until(c, () => earthThrough(c), 0, 4000, 'Earth past the bar');
  // Stranded: the gate is too far to make in what is left of Earth's glass, and one light body
  // cannot bank. Wait for Fire to come back, and stand on the pan for him to climb.
  yield* until(c, () => c.has('f_back'), 0, 3000, 'Fire back on the near side');
  yield* go(c, 4.3);
  yield* until(c, () => c.me.grounded === 1, 0, 600, 'on the pan');
  c.flag('w_on_pan');
  // Once Fire has stepped down beside her, walking off the pan is what starts the sand back.
  yield* until(c, () => c.has('f_down'), 0, 3000, 'Fire off her head');
  yield* flueAndRace(c, 32);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 18);
  yield* until(c, () => gateOpen(c), 0, 2000, 'the gate');
  yield* hopTheSill(c);
  yield* go(c, 24);
  c.flag('held_a');
  yield* until(c, () => earthThrough(c), 0, 4000, 'Earth past the bar');
  // Back over the return corridor (his gem is on the way) to fetch Water.
  yield* go(c, 36);
  yield* jump(c, 1, { steerUntil: 37.5 });
  yield* go(c, 38);
  yield* jump(c, -1, { steerUntil: 35.5 });
  yield* until(c, () => c.bottom <= 8 * TILE && c.me.grounded === 1, 0, 120, 'the corridor');
  yield* go(c, 13);
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 12 * TILE, 0, 120, 'back in the near hall');
  c.flag('f_back');
  yield* go(c, 7.5);
  yield* until(c, () => c.has('w_on_pan'), 0, 1500, 'Water on the pan');
  // The pan is still coming up from Earth's glass: wait until Water stands level with the floor.
  yield* until(c, () => c.player('water').y + 30 <= 12 * TILE + 1, 0, 1500, 'the pan back at the top');
  yield* go(c, 6.3);
  yield* jump(c, -1, { steerUntil: 4.3 });
  yield* until(c, () => full(c), 0, 3000, 'a full glass');
  // Step down beside Water; she walks off first, and the sand starts back as she does.
  yield* jump(c, 1, { hold: 4, steerUntil: 5.1 });
  c.flag('f_down');
  yield* until(c, () => c.player('water').y / TILE < 12, 0, 600, 'Water up the flue');
  yield* flueAndRace(c, 30);
};

// --- shortcuts that must fail ---------------------------------------------------------------

// A shallow bank: Earth rides the pan only as deep as he can still jump out of, then runs for
// the gate himself. The gate opens only past 3.16 tiles of depth, deeper than Earth can jump.
/** @type {import('../../kit.mjs').Script} */
const earthShallowBank = function* (c) {
  yield* go(c, 4.8);
  yield* until(c, () => c.bottom >= 12 * TILE + 60, 0, 1200, 'the pan to sink two tiles');
  yield* jump(c, 1, { steerUntil: 7 });
  yield* go(c, 19, { max: 900 });
  yield* until(c, () => gateOpen(c), 0, 600, 'the gate to open for him');
  yield* hopTheSill(c);
  yield* go(c, 27, { max: 900 });
};

// Fire and Water wait at the gate for the shallow banker.
/** @type {import('../../kit.mjs').Script} */
const waitAtGate = function* (c) {
  yield* go(c, c.me.element === 'fire' ? 17 : 18);
  yield* until(c, () => gateOpen(c), 0, 3000, 'the gate');
  if (c.me.element === 'fire') yield* until(c, () => c.player('water').x / TILE > 21, 0, 300, 'Water across');
  yield* hopTheSill(c);
  yield* go(c, c.me.element === 'fire' ? 30 : 32);
};

// After a full bank, Earth tries to climb out of the bottom by the flue instead of the tunnel.
/** @type {import('../../kit.mjs').Script} */
const earthClimbsTheFlue = function* (c) {
  yield* until(c, () => c.has('w_on_key'), 0, 600, 'Water on the near key');
  yield* go(c, 4.8);
  yield* until(c, () => c.has('held_a') && full(c), 0, 3000, 'a full glass');
  yield* go(c, 1, { max: 300 });
  for (let i = 0; i < 6; i++) {
    yield* jump(c, 0);
    yield* wait(c, 5);
  }
  yield* until(c, () => c.bottom <= 12 * TILE, IN_JUMP, 600, 'out of the flue');
  yield* go(c, 25, { max: 900 });
};

// Water lets go of the near key the moment Earth is through and runs for the gate on what is
// left of Earth's glass, so that nobody has to come back for her.
/** @type {import('../../kit.mjs').Script} */
const waterRunsTheTail = function* (c) {
  yield* until(c, () => c.player('fire').x / TILE > 11.5, 0, 300, 'Fire past');
  yield* go(c, 2);
  c.flag('w_on_key');
  yield* until(c, () => c.player('earth').x / TILE > 34.2, 0, 4000, 'Earth at the bar');
  yield* go(c, 3);
  yield* jump(c, 1, { steerUntil: 7 });
  yield* go(c, 19, { max: 600 });
  yield* until(c, () => gateOpen(c), 0, 300, 'the gate still open');
  yield* hopTheSill(c);
  yield* go(c, 32, { max: 600 });
};

// Fire lets go of the far key once Earth is through and runs back to stand in the gateway, to
// prop the gate for Water. The doorway is a sludge sill.
/** @type {import('../../kit.mjs').Script} */
const firePropsTheGate = function* (c) {
  yield* go(c, 18);
  yield* until(c, () => gateOpen(c), 0, 2000, 'the gate');
  yield* hopTheSill(c);
  yield* go(c, 24);
  c.flag('held_a');
  yield* until(c, () => earthThrough(c), 0, 4000, 'Earth past the bar');
  // Stand on the far lip of the sill with a few pixels under the door, so it rests on him.
  yield* go(c, 21.5);
  yield* until(c, () => c.me.x <= 21 * TILE - 8, IN_LEFT, 120, 'onto the lip');
  yield* until(c, () => c.player('water').x / TILE > 21.9, 0, 900, 'Water past the propped gate');
  yield* go(c, 30);
};

/** @type {import('../../kit.mjs').Script} */
const waterUnderThePropped = function* (c) {
  yield* until(c, () => c.player('fire').x / TILE > 11.5, 0, 300, 'Fire past');
  yield* go(c, 2);
  c.flag('w_on_key');
  yield* until(c, () => earthThrough(c), 0, 4000, 'Earth past the bar');
  yield* go(c, 3);
  yield* jump(c, 1, { steerUntil: 7 });
  yield* go(c, 19, { max: 600 });
  yield* until(c, () => c.player('fire').x <= 21 * TILE - 7, 0, 600, 'Fire on the lip');
  yield* wait(c, 40);
  yield* jump(c, 1, { hold: 6, steerUntil: 22 });
  yield* go(c, 32, { max: 600 });
};

/** @type {import('../../kit.mjs').Script} */
const fireWaitsForWater = function* (c) {
  yield* go(c, 18);
  yield* until(c, () => gateOpen(c), 0, 2000, 'the gate');
  yield* hopTheSill(c);
  yield* go(c, 24);
  c.flag('held_a');
  yield* until(c, () => c.player('water').x / TILE > 22, 0, 4000, 'Water through the gate');
  yield* go(c, 30);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [
        { name: 'Earth banks a shallow glass and runs for the gate', scripts: { fire: waitAtGate, water: waitAtGate, earth: earthShallowBank } },
        { name: 'Earth climbs the escape flue after a full bank', scripts: { fire, water, earth: earthClimbsTheFlue } },
        { name: "Water runs for the gate on the tail of Earth's glass", scripts: { fire: fireWaitsForWater, water: waterRunsTheTail, earth } },
        { name: 'Fire props the gate open for Water', scripts: { fire: firePropsTheGate, water: waterUnderThePropped, earth } },
      ],
    },
  ],
  roles: {
    'fire,water,earth': {
      earth: 'Banks a full glass on the rope, then runs the tunnel from the bottom of the pit before the sand runs out.',
      fire: 'Crosses while the glass fills and holds the far key, then comes back over the corridor to bank a second glass with Water.',
      water: "Holds the near key for Earth's run, is stranded by it, and banks the second glass with Fire on her head.",
    },
  },
};
