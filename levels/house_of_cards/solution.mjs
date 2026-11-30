// House of Cards: the party climbs onto Air in the order it will get off again, top first.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, leap, until, wait, waitFlag, steerTo, interact, drop } from '../../kit.mjs';

const onHeadOf = (c, el) => {
  const p = c.player(el);
  return c.me.grounded === 1 && Math.abs(c.bottom - p.y) < 3 && Math.abs(c.me.x - p.x) < 26;
};
const onFloor = (c, row) => c.me.grounded === 1 && c.bottom === row * TILE;
const liftAtBottom = (c) => c.ent('e2').s.y === 19 * TILE;
const l0 = (c) => c.ent('lift').s.y;
const onL0 = (c) => c.me.grounded === 1 && Math.abs(c.bottom - l0(c)) < 2 && Math.abs(c.cx - 8.5 * TILE) < 12;

// ---- prologue: Earth starts on the heavy plate, which stops the only lift up ----------------
/** Board the pit lift (one tile above the pit floor) while it is down. */
function* boardL0(c) {
  yield* go(c, 9.4);
  yield* until(c, () => l0(c) === 19 * TILE, 0, 1500, 'the pit lift to be down');
  yield* leap(c, 8.5, 12);
  yield* until(c, () => c.cx <= 8.6 * TILE, IN_LEFT, 60, `${c.me.element} centred on the pit lift`);
  yield* until(c, () => onL0(c), 0, 60, `${c.me.element} on the pit lift`);
}
/** Climb onto the head of whoever stands on the pit lift. */
function* climbL0(c, base) {
  yield* go(c, 11);
  yield* until(c, () => c.has(base + '-on-l0'), 0, 1500, base + ' on the pit lift');
  yield* go(c, 9.6);
  yield* leap(c, 8.5, 16);
  yield* until(c, () => onHeadOf(c, base), 0, 60, `${c.me.element} on ${base}`);
}

/** Jump off whatever you ride, holding right, steer to land centred on tile x, and walk there. */
function* dismount(c, x) {
  for (let i = 0; i < 14; i++) yield IN_JUMP | IN_RIGHT;
  yield* steerTo(c, x);
  yield* go(c, x);
}

/** Hop up onto the lift platform in the exit hall (one tile above the floor) and stand centred on it. */
function* boardLift(c) {
  yield* go(c, 33.2);
  yield* until(c, () => liftAtBottom(c), 0, 900, 'the hall lift to be down');
  yield* leap(c, 34, 12);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * TILE, 0, 60, `${c.me.element} on the hall lift`);
}

// ---- phase 1: the deal ----------------------------------------------------------------------

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* boardL0(c);
  c.flag('air-on-l0');
  yield* until(c, () => l0(c) === 9 * TILE, 0, 1500, 'the pit lift up');
  yield* go(c, 4);
  c.flag('air-in-place');
  yield* waitFlag(c, 'stacked');
  yield* wait(c, 20);
  // run for the lip and jump with the whole stack aboard, gliding all the way
  let t = 0;
  while (c.me.grounded === 1 || t < 5) {
    t++;
    yield IN_RIGHT | (c.tx > 6.4 ? IN_JUMP : 0);
    if (t > 200) throw new Error('air never took off');
  }
  for (let i = 0; i < 600 && c.me.grounded !== 1; i++) yield IN_RIGHT | IN_JUMP;
  if (c.bottom !== 13 * TILE) throw new Error(`air landed at ${c.tx.toFixed(1)},${(c.bottom / TILE).toFixed(2)}`);
  c.flag('landed');
  // the gem up over the ice
  yield* go(c, 27);
  yield* jump(c, 0);
  // wait for Fire to melt the ice and drop, then down the hole too
  yield* waitFlag(c, 'fire-down');
  yield* go(c, 32);
  yield* until(c, () => onFloor(c, 20), 0, 300, 'air down the hole');
  // phase 2: Air needs nobody: from the lift platform it jumps three rows onto the gallery
  yield* leap(c, 34, 30); // over Fire onto the lift platform
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * TILE, 0, 60, 'air on the hall lift');
  yield* leap(c, 35.5);
  yield* go(c, 37);
  c.flag('air-up');
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* climbL0(c, 'air');
  c.flag('trip1');
  yield* waitFlag(c, 'air-in-place');
  // stand square on Air's head so the next one up lands on Fire, not beside it
  for (let i = 0; i < 60 && Math.abs(c.cx - (c.player('air').x + 10)) >= 3; i++) yield c.cx > c.player('air').x + 10 ? IN_LEFT : IN_RIGHT;
  c.flag('fire-on');
  yield* waitFlag(c, 'landed');
  yield* wait(c, 5);
  yield* until(c, () => c.ent('ice').s.gone === 1, IN_RIGHT, 600, 'the ice to melt');
  yield* go(c, 32);
  yield* until(c, () => onFloor(c, 20), 0, 300, 'fire down the hole');
  c.flag('fire-down');
  yield* interact(c); // the lever: G opens, the tunnel from the pit is clear
  c.flag('g-open');
  yield* go(c, 33.2); // out from under the drop
  // phase 2: the base of Earth's ladder, on the lift
  yield* waitFlag(c, 'air-up');
  yield* boardLift(c);
  c.flag('fire-on-lift');
  yield* until(c, () => c.ent('e2').s.y === 16 * TILE, 0, 1500, 'the hall lift to rise');
  yield* go(c, 35);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'air-in-place');
  yield* boardL0(c);
  c.flag('water-on-l0');
  yield* until(c, () => l0(c) === 9 * TILE, 0, 1500, 'the pit lift up');
  yield* waitFlag(c, 'earth-off-water');
  yield* go(c, 7.3); // off the lift before it goes down again
  yield* waitFlag(c, 'earth-on-step');
  yield* waitFlag(c, 'fire-on');
  yield* go(c, 6.5);
  yield* leap(c, c.player('fire').x / TILE + 11 / TILE);
  yield* until(c, () => onHeadOf(c, 'fire'), 0, 120, 'water on fire');
  c.flag('water-on');
  // ride until past the door, then up through the second ledge onto the freeze pad
  yield* until(c, () => c.tx >= 20.3, 0, 900, 'water past the door');
  yield* dismount(c, 22); // straight onto the pad
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 60, 'the pool to freeze');
  // once they are down, the gem at the far end of the ledge (the pool stays iced for 5 s)
  yield* waitFlag(c, 'landed');
  yield* go(c, 24);
  yield* go(c, 22);
  // stay on the pad until both are off the ice and the tunnel door is open
  yield* waitFlag(c, 'g-open');
  yield* until(c, () => c.player('air').y > 17 * TILE && c.player('fire').y > 17 * TILE, 0, 600, 'the others off the ice');
  yield* drop(c);
  yield* until(c, () => onFloor(c, 20), 0, 300, 'water in the pit');
  yield* go(c, 32.6);
  // phase 2: up onto Fire's head once Earth has gone up it
  yield* waitFlag(c, 'earth-up');
  yield* until(c, () => c.player('earth').y < 16 * TILE, 0, 300, 'earth clear');
  yield* leap(c, 34);
  yield* until(c, () => onHeadOf(c, 'fire'), 0, 120, 'water on fire in the hall');
  c.flag('water-aboard');
  yield* until(c, () => c.ent('e2').s.y === 16 * TILE, 0, 1500, 'the hall lift to rise');
  yield* wait(c, 30);
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // the door ahead stands open and the lift is dead: give up the plate first
  yield* waitFlag(c, 'trip1');
  yield* drop(c);
  yield* until(c, () => onFloor(c, 20), 0, 300, 'earth in the pit');
  yield* climbL0(c, 'water');
  yield* until(c, () => l0(c) === 9 * TILE, 0, 1500, 'the pit lift up');
  yield* leap(c, 6.5);
  c.flag('earth-off-water');
  yield* go(c, 3.2);
  yield* leap(c, 1.5); // onto the step at the back, and the gem
  yield* until(c, () => onFloor(c, 8), 0, 60, 'earth on the step');
  c.flag('earth-on-step');
  yield* go(c, 2.4);
  yield* waitFlag(c, 'water-on');
  yield* leap(c, 4);
  yield* until(c, () => onHeadOf(c, 'water'), 0, 120, 'earth on water');
  c.flag('stacked');
  // top of the stack, first off: up through the first ledge onto the heavy plate
  yield* until(c, () => c.tx >= 10.3, 0, 900, 'earth over the first ledge');
  yield* dismount(c, 11); // the gem at the near end
  yield* go(c, 13);
  yield* until(c, () => c.ent('p1').s.on === 1, 0, 60, 'the heavy plate');
  yield* waitFlag(c, 'g-open');
  yield* drop(c); // down through the ledge into the pit
  yield* until(c, () => onFloor(c, 20), 0, 300, 'earth in the pit');
  yield* go(c, 31.5);
  // phase 2: up Fire's back onto the gallery, then onto the heavy plate that raises the lift
  yield* waitFlag(c, 'fire-on-lift');
  yield* go(c, 33);
  yield* leap(c, 34);
  yield* until(c, () => onHeadOf(c, 'fire'), 0, 120, 'earth on fire in the hall');
  yield* leap(c, 35.5);
  c.flag('earth-up');
  yield* waitFlag(c, 'water-aboard');
  yield* go(c, 38);
};

// ---- shortcuts that must fail ---------------------------------------------------------------

/** Earth never gives up the plate: the door ahead is open all along, but the lift up is dead. */
const earthKeepsThePlate = function* (c) {
  yield* wait(c, 5900);
};

/** Water rides on to the landing instead of getting off: nobody has iced the pool Air lands in. */
const waterStaysAboard = function* (c) {
  yield* waitFlag(c, 'air-in-place');
  yield* boardL0(c);
  c.flag('water-on-l0');
  yield* until(c, () => l0(c) === 9 * TILE, 0, 1500, 'the pit lift up');
  yield* waitFlag(c, 'earth-off-water');
  yield* go(c, 7.3);
  yield* waitFlag(c, 'earth-on-step');
  yield* waitFlag(c, 'fire-on');
  yield* go(c, 6.5);
  yield* leap(c, c.player('fire').x / TILE + 11 / TILE);
  yield* until(c, () => onHeadOf(c, 'fire'), 0, 120, 'water on fire');
  c.flag('water-on');
  yield* wait(c, 5000);
};

/** Two flights: Air takes only Earth, who opens the door; Air drops into the pit to fetch the rest. */
const airTwoFlights = function* (c) {
  yield* boardL0(c);
  c.flag('air-on-l0');
  yield* until(c, () => l0(c) === 9 * TILE, 0, 1500, 'the pit lift up');
  yield* go(c, 4);
  c.flag('air-in-place');
  yield* waitFlag(c, 'stacked');
  yield* wait(c, 20);
  let t = 0;
  while (c.me.grounded === 1 || t < 5) { t++; yield IN_RIGHT | (c.tx > 6.4 ? IN_JUMP : 0); }
  yield* until(c, () => c.ent('p1').s.on === 1, IN_RIGHT | IN_JUMP, 300, 'earth on the plate');
  yield* until(c, () => onFloor(c, 20), 0, 600, 'air down in the pit'); // let go: down into the pit
  yield* boardL0(c);
  yield* until(c, () => l0(c) === 9 * TILE, 0, 1500, 'the pit lift to carry air back up');
};
/** The other two wait in the pit for the second flight. */
const waitsBelow = function* (c) {
  yield* wait(c, 5900);
};
const earthFliesAlone = function* (c) {
  yield* waitFlag(c, 'air-on-l0');
  yield* drop(c);
  yield* until(c, () => onFloor(c, 20), 0, 300, 'earth in the pit');
  yield* waitFlag(c, 'air-in-place');
  yield* boardL0(c);
  yield* until(c, () => l0(c) === 9 * TILE, 0, 1500, 'the pit lift up');
  yield* go(c, 6.5);
  yield* leap(c, 4); // straight onto Air
  yield* until(c, () => onHeadOf(c, 'air'), 0, 120, 'earth on air');
  c.flag('stacked');
  yield* until(c, () => c.tx >= 10.3, 0, 900, 'earth over the first ledge');
  yield* dismount(c, 13);
  yield* wait(c, 5000);
};

/** A tower in the pit beside the landing shelf: Air on top of three still cannot reach it. */
const earthTowerBase = function* (c) {
  yield* drop(c);
  yield* until(c, () => onFloor(c, 20), 0, 300, 'earth in the pit');
  yield* go(c, 23);
  c.flag('base');
  yield* wait(c, 5000);
};
const towerRider = (base, flag, x) => function* (c) {
  yield* waitFlag(c, base);
  yield* go(c, x);
  yield* leap(c, 23);
  yield* until(c, () => c.me.grounded === 1 && Math.abs(c.cx - 23.5 * TILE) < 14, 0, 120, `${c.me.element} on the tower`);
  c.flag(flag);
  yield* wait(c, 5000);
};
const airFromTheTower = function* (c) {
  yield* waitFlag(c, 'third');
  yield* go(c, 21);
  yield* leap(c, 23);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'air on the tower');
  for (let i = 0; i < 30; i++) yield IN_JUMP | IN_RIGHT;
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 200, 'air to land');
  if (c.bottom !== 13 * TILE) throw new Error(`air could not reach the landing shelf from the tower (landed at row ${(c.bottom / TILE).toFixed(2)})`);
  yield* wait(c, 5000);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Earth keeps the plate it starts on', scripts: { fire, water, earth: earthKeepsThePlate, air } },
        { name: 'Water rides on and nobody ices the landing', scripts: { fire, water: waterStaysAboard, earth, air } },
        { name: 'two flights: Earth alone first, then the rest', scripts: { fire: waitsBelow, water: waitsBelow, earth: earthFliesAlone, air: airTwoFlights } },
        { name: 'a tower in the pit up to the landing', scripts: { earth: earthTowerBase, fire: towerRider('base', 'second', 21), water: towerRider('second', 'third', 21), air: airFromTheTower } },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      air: 'The glider: carries the whole stack in one flight.',
      earth: 'Climbs on top last and gets off first, onto the heavy plate that opens the door ahead; at the end, climbs Fire to the gallery and raises the lift.',
      water: 'Gets off second, onto the freeze pad that ices the landing.',
      fire: 'Rides to the landing, melts the ice wall, opens the tunnel, and is the ladder at the end.',
    },
  },
};
