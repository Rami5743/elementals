// Backstop: solution scripts for Fire + Water.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, interact, until, wait, waitFlag } from '../../kit.mjs';

const T = TILE;
const ent = (c, id) => c.ent(id).s;

// Ride the loop lift in the loft shaft from the vestibule floor (row 18) to the loft (row 5).
function* rideLoftLift(c) {
  yield* go(c, 3.5);
  yield* until(c, () => ent(c, 'loftlift').y === 18 * T, 0, 900, 'the loft lift to come down');
  yield* go(c, 1.6, { tol: 4 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 5 * T, 0, 900, 'the loft lift to reach the loft');
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // 1. Into the throat and onto the plate: the belt starts and pins Fire against the little door.
  yield* until(c, () => ent(c, 'plate').on === 1 && c.tx > 18.2, IN_RIGHT, 600, 'Fire onto the plate');
  yield* wait(c, 30);
  c.flag('pinned');
  // 2. Water opens the little door from the loft: the belt carries Fire through it.
  yield* until(c, () => c.tx > 19.2, 0, 4000, 'the little door to open');
  yield* until(c, () => c.tx > 20.6, IN_RIGHT, 300, 'Fire out of the doorway');
  c.flag('fire_clear');
  // 3. Up the room lift to the corridor, take the gem, shove the crate down the chute.
  yield* go(c, 31.5);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 10 * T, 0, 900, 'the room lift to reach the corridor');
  yield* go(c, 26);
  yield* until(c, () => ent(c, 'crate').y > 11 * T, IN_LEFT, 900, 'the crate into the chute');
  // 4. Follow it down: the feeder belt has already carried it to the mouth of the throat.
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * T, IN_LEFT, 300, 'Fire down the chute');
  yield* waitFlag(c, 'door_shut');
  // 5. Push the crate onto the plate: the belt jams it against the shut door, and the gate opens.
  yield* until(c, () => ent(c, 'plate').on === 1 && ent(c, 'gate').open >= 4 * T, IN_RIGHT, 600, 'the crate onto the plate');
  // 6. Back up into the hall, through the gate and up to the loft.
  yield* until(c, () => c.tx < 15.6, IN_LEFT, 300, 'Fire back to the bay');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * T, IN_LEFT | IN_JUMP, 300, 'Fire up into the hall');
  yield* rideLoftLift(c);
  yield* go(c, 4);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'pinned');
  yield* until(c, () => ent(c, 'gate').open >= 4 * T, 0, 600, 'the gate to open');
  yield* rideLoftLift(c);
  yield* until(c, () => ent(c, 'flames').gone === 1, IN_RIGHT, 600, 'the flames to go out');
  yield* go(c, 12);
  yield* interact(c);                 // the little door opens: Fire is carried through
  yield* waitFlag(c, 'fire_clear');
  yield* interact(c);                 // and shut again, so that the crate has something to lean on
  c.flag('door_shut');
  yield* go(c, 6);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire, water },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water': {
      fire: 'Holds the plate first, pinned against the little door, then rides through it, fetches the crate and jams it in his place.',
      water: 'Puts out the flames in the loft and works the lever: opens the little door to let Fire through, then shuts it again for the crate.',
    },
  },
};
