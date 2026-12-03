// Round Robin: four one-seat cells whose exit doors are each held by the NEXT seat in a ring
// (Fire's door by Earth's seat, Earth's by Water's, Water's by Air's turbine, Air's by Fire's seat).
// Every departure locks in the one behind, so the ring can only be emptied starting from Air,
// whose turbine keeps Water's door open for a while after Air has gone.
import { IN_LEFT, IN_RIGHT, TILE, go, until, drop, waitFlag } from '../../kit.mjs';

const isOpen = (c, id) => c.ent(id).s.open >= 60;

/** Walk into the gale at x=1, ride it to the roof and step off onto the ledge at the top. */
function* rideGale(c) {
  yield* until(c, () => c.me.y < 2 * TILE, IN_LEFT, 900, 'the gale to lift me');
  yield* until(c, () => c.tx >= 2.4 && c.me.grounded === 1, IN_RIGHT, 300, 'the ledge at the top of the gale');
}

/** Stand on the grate over a cell and drop in, then wait to land on the seat. */
function* seat(c, x) {
  yield* go(c, x, { tol: 0.15 });
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 10 * TILE, 0, 300, `landing in the cell at x=${x}`);
}

/** Leave a cell through its door (to the right), fall down the chute and walk home. */
function* leave(c, door, home) {
  yield* until(c, () => isOpen(c, door), 0, 3000, `${door} to open`);
  yield* until(c, () => c.me.y > 15 * TILE, IN_RIGHT, 300, 'falling down the chute');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing in the hall');
  yield* go(c, home);
}

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* rideGale(c);
  yield* seat(c, 8);
  c.flag('water_seated'); // Fire may leave Earth's seat now
  yield* waitFlag(c, 'earth_home');
  yield* leave(c, 'door_water', 34); // on Air's run-down: the last one out of the ring
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // starts in Earth's seat; its door is held by Water's seat
  yield* leave(c, 'door_earth', 3);
  c.flag('fire_out');
  yield* waitFlag(c, 'earth_seated');
  yield* waitFlag(c, 'air_seated');
  yield* rideGale(c);
  yield* seat(c, 15);
  c.flag('fire_seated'); // Air's door is held now
  yield* waitFlag(c, 'air_out');
  yield* leave(c, 'door_fire', 36);
  yield* until(c, () => c.me.inDoor === 1, 0, 300, 'home');
  c.flag('fire_home');
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'fire_out');
  yield* seat(c, 29);
  c.flag('earth_seated');
  yield* waitFlag(c, 'fire_home');
  yield* leave(c, 'door_earth', 35);
  yield* until(c, () => c.me.inDoor === 1, 0, 300, 'home');
  c.flag('earth_home');
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* waitFlag(c, 'water_seated');
  yield* rideGale(c);
  yield* seat(c, 22); // the turbine is in the seat
  c.flag('air_seated');
  yield* waitFlag(c, 'fire_seated');
  yield* waitFlag(c, 'earth_seated');
  yield* leave(c, 'door_air', 37); // first out: the turbine runs down behind her
  c.flag('air_out');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: "Starts in Earth's seat; leaves it once Water sits, rides back up and takes his own seat, which holds Air's door.",
      water: "Rides up first and sits, which frees Fire; her seat holds Earth's door, and she is the last out, on Air's run-down.",
      earth: "Waits on top for Fire to vacate his seat; his weight holds Fire's door. He can never come back up.",
      air: "Sits on the turbine, which holds Water's door; she leaves first, and the turbine keeps Water's door open behind her.",
    },
  },
};
