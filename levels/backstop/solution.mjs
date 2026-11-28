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

// From the room, onto the grate: the room lift rises while anyone is aboard. Step off left at the top.
function* rideRoomLift(c) {
  yield* go(c, 22.6, { tol: 4 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 10 * T, 0, 600, 'the room lift to reach the corridor');
}

// From the room, up the updraft at its far end and off to the left onto the corridor floor.
function* rideUpdraft(c) {
  yield* until(c, () => c.tx >= 29.6, IN_RIGHT | IN_JUMP, 600, 'Fire into the updraft');
  yield* until(c, () => c.bottom <= 8.5 * T, 0, 300, 'the updraft to lift Fire');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 10 * T, IN_LEFT, 300, 'Fire onto the corridor floor');
}

// From the room: the gem, up the lift, the crate across the shaft (the lift brings it back up), down the chute after it.
function* fetchCrate(c) {
  yield* go(c, 27);
  yield* rideRoomLift(c);
  yield* go(c, 25);
  yield* until(c, () => c.tx > 27.2 && c.me.grounded === 1, IN_RIGHT | IN_JUMP, 300, 'Fire over the crate');
  yield* until(c, () => ent(c, 'crate').y > 10 * T, IN_LEFT, 300, 'the crate into the lift shaft');
  yield* until(c, () => c.tx > 24.6, IN_RIGHT, 60, 'Fire back from the edge');
  yield* until(c, () => ent(c, 'roomlift').y === 10 * T && ent(c, 'crate').y < 10 * T, 0, 600, 'the lift to bring the crate back up');
  yield* until(c, () => ent(c, 'crate').y > 11 * T, IN_LEFT, 900, 'the crate into the chute');
  // 4. Follow it down: the feeder belt has already carried it to the mouth of the throat.
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * T, IN_LEFT, 300, 'Fire down the chute');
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
  // 3. The gem, then up the room lift to the corridor. The crate is on the far side of the shaft:
  //    get round it and shove it in. It lands on the lift, which rises while anything is aboard
  //    and brings it back up flush with the floor; then on across and down the chute.
  yield* fetchCrate(c);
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

// ---- cheats that must not work ------------------------------------------------------------

// 1. The roles the other way round: Water holds the plate and Fire goes up. The flames in the loft
//    stand between Fire and the lever, so nobody can ever open the little door for Water.
const waterIsTheJam = function* (c) {
  yield* go(c, 13);                   // hop over Fire
  yield* until(c, () => ent(c, 'plate').on === 1 && c.tx > 18.2, IN_RIGHT, 600, 'Water onto the plate');
  c.flag('pinned');
  yield* wait(c, 4000);
};
const fireGoesUp = function* (c) {
  yield* waitFlag(c, 'pinned');
  yield* until(c, () => ent(c, 'gate').open >= 4 * T, 0, 600, 'the gate to open');
  yield* rideLoftLift(c);
  yield* go(c, 12);                   // the flames are in the way
  yield* interact(c);
  yield* go(c, 4);
};

// 2. Water never shuts the little door again. The crate then has nothing to lean on: the belt
//    carries it off the plate into the doorway and stops, the gate stays shut, Fire stays below.
const fireWithTheDoorOpen = function* (c) {
  yield* until(c, () => ent(c, 'plate').on === 1 && c.tx > 18.2, IN_RIGHT, 600, 'Fire onto the plate');
  yield* wait(c, 30);
  c.flag('pinned');
  yield* until(c, () => c.tx > 19.2, 0, 4000, 'the little door to open');
  yield* until(c, () => c.tx > 20.6, IN_RIGHT, 300, 'Fire out of the doorway');
  c.flag('fire_clear');
  yield* fetchCrate(c);
  yield* wait(c, 60);
  yield* until(c, () => c.tx > 17.3, IN_RIGHT, 600, 'the crate onto the plate');
  yield* wait(c, 60);
  yield* until(c, () => c.tx < 15.6, IN_LEFT, 300, 'Fire back to the bay');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * T, IN_LEFT | IN_JUMP, 300, 'Fire up into the hall');
  yield* rideLoftLift(c);              // the gate is shut
  yield* go(c, 4);
};
const waterLeavesItOpen = function* (c) {
  yield* waitFlag(c, 'pinned');
  yield* until(c, () => ent(c, 'gate').open >= 4 * T, 0, 600, 'the gate to open');
  yield* rideLoftLift(c);
  yield* until(c, () => ent(c, 'flames').gone === 1, IN_RIGHT, 600, 'the flames to go out');
  yield* go(c, 12);
  yield* interact(c);
  yield* go(c, 6);
};

// 3. Fire steps on the plate to open the gate and then tries to walk off it and follow Water up.
//    The belt runs faster than Fire walks and the roof is too low to jump: whoever holds the plate
//    stays pinned to the little door.
const fireStepsOff = function* (c) {
  yield* until(c, () => ent(c, 'plate').on === 1 && c.tx > 18.2, IN_RIGHT, 600, 'Fire onto the plate');
  c.flag('pinned');
  yield* wait(c, 30);
  yield* until(c, () => c.tx < 15.6, IN_LEFT | IN_JUMP, 900, 'Fire off the plate');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * T, IN_LEFT | IN_JUMP, 300, 'Fire up into the hall');
  yield* rideLoftLift(c);
  yield* go(c, 4);
};
const waterGoesHome = function* (c) {
  yield* waitFlag(c, 'pinned');
  yield* until(c, () => ent(c, 'gate').open >= 4 * T, 0, 600, 'the gate to open');
  yield* rideLoftLift(c);
  yield* until(c, () => ent(c, 'flames').gone === 1, IN_RIGHT, 600, 'the flames to go out');
  yield* go(c, 6);
};

// 4. Fire fetches the crate but tries to shove it onto the plate from the far room, through the
//    open doorway, so that Water can shut the door on it. Standing in the doorway, Fire is on the
//    belt too, and the belt beats him: the crate never stays on the plate.
const fireFromTheFarSide = function* (c) {
  yield* until(c, () => ent(c, 'plate').on === 1 && c.tx > 18.2, IN_RIGHT, 600, 'Fire onto the plate');
  yield* wait(c, 30);
  c.flag('pinned');
  yield* until(c, () => c.tx > 19.2, 0, 4000, 'the little door to open');
  yield* until(c, () => c.tx > 20.6, IN_RIGHT, 300, 'Fire out of the doorway');
  yield* fetchCrate(c);
  // through with it: the belt takes crate and Fire out into the room
  yield* until(c, () => ent(c, 'crate').x > 20.5 * T, IN_RIGHT, 600, 'the crate out into the room');
  yield* go(c, 23);
  // round to its right-hand side, then shove it back in, and keep shoving while Water shuts the door
  yield* until(c, () => c.tx > ent(c, 'crate').x / T + 1.5, IN_RIGHT | IN_JUMP, 300, 'Fire past the crate');
  yield* wait(c, 20);
  c.flag('pushing');
  yield* wait(c, 300, IN_LEFT);
  yield* waitFlag(c, 'door_shut');
  yield* wait(c, 120, IN_LEFT);
  // then round the long way to the gate, hoping the crate held the plate for him
  yield* rideUpdraft(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * T, IN_LEFT, 600, 'Fire down the chute');
  yield* until(c, () => c.tx < 15.6, IN_LEFT, 300, 'Fire back to the bay');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * T, IN_LEFT | IN_JUMP, 300, 'Fire up into the hall');
  yield* rideLoftLift(c);             // the gate is shut
  yield* go(c, 4);
};
const waterShutsItOnTheCrate = function* (c) {
  yield* waitFlag(c, 'pinned');
  yield* until(c, () => ent(c, 'gate').open >= 4 * T, 0, 600, 'the gate to open');
  yield* rideLoftLift(c);
  yield* until(c, () => ent(c, 'flames').gone === 1, IN_RIGHT, 600, 'the flames to go out');
  yield* go(c, 12);
  yield* interact(c);
  yield* waitFlag(c, 'pushing');
  yield* wait(c, 200);
  yield* interact(c);                 // shut it on whatever is in the doorway
  c.flag('door_shut');
  yield* go(c, 6);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire, water },
      shortcuts: [
        { name: 'Water holds the plate and Fire goes up', scripts: { fire: fireGoesUp, water: waterIsTheJam } },
        { name: 'the little door is left open for the crate', scripts: { fire: fireWithTheDoorOpen, water: waterLeavesItOpen }, maxTicks: 8000 },
        { name: 'Fire steps off the plate and follows Water up', scripts: { fire: fireStepsOff, water: waterGoesHome } },
        { name: 'Fire pushes the crate onto the plate from the far room', scripts: { fire: fireFromTheFarSide, water: waterShutsItOnTheCrate }, maxTicks: 8000 },
      ],
    },
  ],
  roles: {
    'fire,water': {
      fire: 'Holds the plate first, pinned against the little door, then rides through it, fetches the crate and jams it in his place.',
      water: 'Puts out the flames in the loft and works the lever: opens the little door to let Fire through, then shuts it again for the crate.',
    },
  },
};
