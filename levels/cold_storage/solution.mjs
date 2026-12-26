// Cold Storage: two lakes, two cells, one stone. Whatever is heavy on a plate (the stone, or Earth)
// props Water's cells open; taking it away shuts her in on her freeze pad, so the ice holds.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, until, wait } from '../../kit.mjs';

const T = (x) => x * TILE;
export const stone = (c) => c.ent('stone').s;
export const frozen = (c, id) => c.ent(id).s.on === 1;
export const doorOpen = (c, id) => c.ent(id).s.open >= 60;
export const doorShut = (c, id) => c.ent(id).s.open === 0;

/** Walk to tile x and stand within a few pixels of its centre (under a one-tile hole). */
export function* stand(c, x, max = 1500) {
  const goal = x * TILE;
  for (let t = 0, still = 0; still < 4; t++) {
    if (t > max) throw new Error(`${c.me.element} could not stand at ${x} (at ${c.tx.toFixed(2)})`);
    const d = goal - c.cx;
    if (Math.abs(d) <= 3) { still++; yield 0; continue; }
    still = 0;
    yield Math.abs(d) < 6 ? (t % 2 ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0) : d > 0 ? IN_RIGHT : IN_LEFT;
  }
}
/** Jump up a hole in the corridor roof into a cell passage, stepping off towards `dir`. */
export function* climbIntoCell(c, dir) {
  yield* until(c, () => c.bottom <= T(13) - 6, IN_JUMP, 40, 'rise up the hole');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === T(13), IN_JUMP | (dir > 0 ? IN_RIGHT : IN_LEFT), 60, 'step off onto the landing');
}
/** Walk off the passage into the hole and fall to the corridor. */
export function* dropOutOfCell(c, dir, x) {
  yield* until(c, () => c.bottom > T(14), dir > 0 ? IN_RIGHT : IN_LEFT, 120, 'drop down the hole');
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'land');
  yield* go(c, x);
}

// ---------- Water ----------
export function* waterToCellA(c) {
  yield* go(c, 26.8, { max: 1200 });                   // over the first lake
  yield* stand(c, 27.5);                               // under the hole up into cell A
  yield* climbIntoCell(c, -1);
  yield* until(c, () => c.tx <= 23.45, IN_LEFT, 200, 'through the open door, right onto pad A');
  yield* until(c, () => frozen(c, 'lake_1'), 0, 60, 'the first lake to freeze');
}
export function* waterAtoB(c) {
  yield* until(c, () => doorShut(c, 'door_a'), 0, 3000, 'the stone to leave the home plate');   // shut in
  yield* until(c, () => doorOpen(c, 'door_a'), 0, 3000, 'the stone to reach the island plate');
  yield* go(c, 26.6);
  yield* dropOutOfCell(c, 1, 32.8);                    // over the second lake (water) to the far hole
  yield* stand(c, 33.5);
  yield* climbIntoCell(c, 1);
  yield* until(c, () => c.tx >= 37.3, IN_RIGHT, 160, 'through the open door, right onto pad B');
  yield* until(c, () => frozen(c, 'lake_2'), 0, 60, 'the second lake to freeze');
}
export function* waterBtoA(c) {
  yield* until(c, () => doorShut(c, 'door_b'), 0, 3000, 'the stone to leave the island plate');  // shut in again
  yield* until(c, () => doorOpen(c, 'door_b'), 0, 3000, 'Earth on the island plate');
  yield* go(c, 33.6);
  yield* dropOutOfCell(c, -1, 28.2);
  yield* stand(c, 27.5);
  yield* climbIntoCell(c, -1);
  yield* until(c, () => c.tx <= 23.45, IN_LEFT, 200, 'through the open door, right onto pad A');
  yield* until(c, () => frozen(c, 'lake_1'), 0, 60, 'the first lake to freeze');
}
export function* waterGoesHome(c) {
  yield* until(c, () => doorShut(c, 'door_a'), 0, 3000, 'Earth to leave the island plate');      // shut in a third time
  yield* until(c, () => doorOpen(c, 'door_a'), 0, 3000, 'Earth on the home plate');
  yield* go(c, 26.6);
  yield* dropOutOfCell(c, 1, 6);
  yield* until(c, () => c.tx <= 4.5, IN_LEFT, 120, 'into the exit room');
  yield* wait(c, 3);
  yield* until(c, () => c.ent('gem_water').s.gone === 1, IN_JUMP, 40, 'her gem over the gate');
  yield* until(c, () => c.me.grounded === 1, 0, 90, 'land');
  yield* until(c, () => c.tx <= 3.6, IN_LEFT, 120, 'step into her door');
  yield* until(c, () => c.me.inDoor === 1, 0, 120, 'stand in the door');
}
const water = function* (c) {
  yield* waterToCellA(c);
  yield* waterAtoB(c);
  yield* waterBtoA(c);
  yield* waterGoesHome(c);
};

// ---------- Earth ----------
export function* earthStoneToIsland(c) {
  yield* until(c, () => frozen(c, 'lake_1'), 0, 3000, 'the first ice');
  yield* until(c, () => stone(c).x >= T(21.97), IN_RIGHT, 1500, 'push the stone onto the island plate');
}
export function* earthStoneToKeel(c) {
  yield* until(c, () => frozen(c, 'lake_2'), 0, 3000, 'the second ice');
  yield* until(c, () => stone(c).y > T(14.2), IN_RIGHT, 1500, 'push the stone over the second lake into the keel');
  yield* until(c, () => c.ent('keel').s.on === 1, 0, 120, 'the stone to float in the keel');
}
export function* earthHoldsTheIsland(c) {
  yield* go(c, 22.5);                                  // back over the second ice onto the island plate
  yield* until(c, () => c.player('water').x < T(24) && frozen(c, 'lake_1'), 0, 3000, 'Water on pad A');
}
export function* earthLetsHerOut(c) {
  yield* go(c, 7.5, { max: 1200 });                    // home over the first ice; her door shuts behind him
  yield* until(c, () => c.player('water').x > T(26.8), 0, 600, 'Water out of cell A');
  yield* go(c, 1.5);
  yield* wait(c, 3);
  yield* until(c, () => c.ent('gem_earth').s.gone === 1, IN_JUMP, 40, 'his gem in the corner');
  yield* until(c, () => c.me.grounded === 1, 0, 90, 'land');
  yield* until(c, () => c.tx >= 2.4, IN_RIGHT, 120, 'step into his door');
  yield* until(c, () => c.me.inDoor === 1, 0, 120, 'stand in the door');
}
const earth = function* (c) {
  yield* earthStoneToIsland(c);
  yield* earthStoneToKeel(c);
  yield* earthHoldsTheIsland(c);
  yield* earthLetsHerOut(c);
};

// ---------- shortcuts that must fail ----------
/** Earth does not wait for the ice: he pushes the stone straight into the first lake. */
const earthPushesIntoWater = function* (c) {
  yield* until(c, () => c.player('water').x > T(12), 0, 600, 'Water ahead');
  yield* until(c, () => stone(c).x >= T(21.97), IN_RIGHT, 1500, 'push the stone over the first lake');
};
/** Water stands in her far cell's doorway as the stone leaves the island, then goes home free;
 *  Earth races the thaw: stone into the keel and home over both lakes. */
const waterHoldsDoorB = function* (c) {
  yield* waterToCellA(c);
  yield* waterAtoB(c);
  yield* until(c, () => stone(c).x > T(22.1), 0, 3000, 'the stone to start moving');
  yield* until(c, () => c.tx <= 36.0, IN_LEFT, 60, 'step into the doorway');
  yield* wait(c, 40);
  yield* until(c, () => c.tx <= 33.6, IN_LEFT, 200, 'out of the cell');
  yield* dropOutOfCell(c, -1, 6);
  yield* until(c, () => c.tx <= 3.6, IN_LEFT, 300, 'into her door');
  yield* until(c, () => c.me.inDoor === 1, 0, 600, 'stand in the door');
};
const earthRacesHome = function* (c) {
  yield* earthStoneToIsland(c);
  yield* earthStoneToKeel(c);
  yield* go(c, 3.2, { max: 1500 });
  yield* until(c, () => c.tx <= 2.6, IN_LEFT, 120, 'step into his door');
  yield* until(c, () => c.me.inDoor === 1, 0, 600, 'stand in the door');
};
/** After the keel Earth walks straight home, leaving Water shut in the far cell. */
const waterWaitsInB = function* (c) {
  yield* waterToCellA(c);
  yield* waterAtoB(c);
  yield* waterBtoA(c);
  yield* waterGoesHome(c);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['water', 'earth'],
    scripts: { water, earth },
    shortcuts: [
      { name: 'Earth pushes the stone over the first lake without waiting for the ice', scripts: { water, earth: earthPushesIntoWater }, maxTicks: 2000 },
      { name: 'Water stands in her far doorway as the stone leaves and goes home while Earth races the thaw', scripts: { water: waterHoldsDoorB, earth: earthRacesHome } },
      { name: 'Earth walks straight home after the keel, leaving Water shut in the far cell', scripts: { water: waterWaitsInB, earth: earthRacesHome } },
    ],
  }],
  roles: {
    'water,earth': {
      water: 'Swims both lakes and keeps them frozen from her pads, shut into her cells each time the weight that props them leaves.',
      earth: 'Pushes the stone off the home plate, onto the island plate, into the keel; then stands in for it, on the island plate and the home plate, to let Water move and get out.',
    },
  },
};
