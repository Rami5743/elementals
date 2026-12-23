// Homeward: the solution, one script per player.
//
// The gate east (K) opens only for Earth with somebody on his head, so Earth has to come home
// twice. His only way home is the loft: Air lifts him up the thermal, and the loft's west door
// is held open by Fire, standing in his lava seat in the west hall. Air is then shut in the loft
// until Water, across, sits in her pool seat and opens the loft's east door. So Air crosses
// first, Water second, and Fire, who holds the way home, last.
import { FOREVER, IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, climbOnto, go, gone, jump, until, wait } from '../../kit.mjs';

export const SIZE = { fire: [22, 30], water: [22, 30], earth: [26, 30], air: [20, 28] };
export const P = (c, el) => c.player(el);
export const tileX = (p) => (p.x + SIZE[p.element][0] / 2) / TILE;
export const feetRow = (p) => (p.y + SIZE[p.element][1]) / TILE;
export const onHeadOf = (c, top, bottom) => {
  const a = P(c, top), b = P(c, bottom);
  return Math.abs(feetRow(a) * TILE - b.y) < 3 && Math.abs(tileX(a) - tileX(b)) * TILE < 16;
};
export const grounded = (c, el) => P(c, el).grounded === 1;

// Earth, in the west hall: wait for a rider, carry it east through K to the foot of the stair.
export function* earthThroughK(c, rider) {
  yield* go(c, 8);
  yield* until(c, () => onHeadOf(c, rider, 'earth') && grounded(c, rider), 0, FOREVER, `${rider} on Earth's head`);
  yield* wait(c, 6);
  yield* go(c, 13, { noHop: true });
  yield* until(c, () => c.ent('kOut').s.open >= 60, 0, 600, 'the gate east to open');
  // through the mud to the tunnel mouth, and up onto the step
  yield* until(c, () => c.tx >= 20.55, IN_RIGHT, 600, 'the tunnel mouth');
  // the rider steps forward against the wall too, clear of the tunnel roof, before Earth jumps
  yield* until(c, () => P(c, rider).x / TILE >= 20.03, IN_RIGHT, 120, `${rider} clear of the roof`);
  yield* jump(c, 1, { steerUntil: 21.6 });
  if (!gone(c, 'gemEarth')) yield* jump(c, 0); // Earth's gem hangs over the step
  yield* go(c, 22.5, { noHop: true });
}

// A rider: climb onto Earth in the west hall, ride through K, walk off his head to the east.
export function* rideThroughK(c, flag) {
  yield* until(c, () => c.has(flag) && Math.abs(tileX(P(c, 'earth')) - 8.5) < 0.3 && grounded(c, 'earth'), 0, FOREVER, 'Earth back in the west hall');
  yield* go(c, 6.6); // hops over a partner waiting in between
  yield* climbOnto(c, 'earth', -1);
  yield* until(c, () => tileX(P(c, 'earth')) >= 20.5, 0, FOREVER, 'Earth at the tunnel mouth');
  yield* until(c, () => tileX(P(c, 'earth')) > 21, IN_RIGHT, 240, 'Earth up out of the tunnel');
  yield* until(c, () => tileX(P(c, 'earth')) > 22.4 && grounded(c, 'earth'), 0, FOREVER, 'through the gate');
}

// Earth, in the east hall: climb onto Air, ride up, walk the loft west and drop home.
export function* earthGoesHome(c, n) {
  yield* until(c, () => c.has(`airReady${n}`), 0, FOREVER, 'Air ready to lift');
  yield* climbOnto(c, 'air', -1);
  c.flag(`earthOnAir${n}`);
  yield* until(c, () => c.has(`airLanded${n}`), 0, FOREVER, 'the loft');
  yield* go(c, 8);
  yield* until(c, () => c.ent('loftWest').s.open >= 60, 0, FOREVER, 'Fire to open the loft door');
  yield* until(c, () => c.tx < 6.6, IN_LEFT, 300, 'through the loft door');
  yield* until(c, () => feetRow(c.me) > 19.5 && c.me.grounded === 1, 0, 600, 'down into the west hall');
  c.flag(`earthHome${n}`);
}

// Air lifts Earth into the loft: stand under the thermal, take Earth aboard, jump into it.
export function* airLiftsEarth(c, n) {
  yield* go(c, 26);
  c.flag(`airReady${n}`);
  yield* until(c, () => onHeadOf(c, 'earth', 'air') && grounded(c, 'earth'), 0, FOREVER, 'Earth on my head');
  yield* wait(c, 6);
  yield* until(c, () => feetRow(c.me) < 16.5, IN_JUMP, 60, 'into the thermal');
  yield* until(c, () => feetRow(c.me) < 5, 0, 600, 'up the shaft');
  yield* until(c, () => c.me.grounded === 1 && c.tx < 25.4, IN_LEFT, 300, 'onto the loft floor');
  c.flag(`airLanded${n}`);
}

// Air, in the loft: wait for Water's seat to open the east door, then drop into the east hall.
export function* airComesDown(c) {
  yield* until(c, () => c.ent('loftEast').s.open >= 60, 0, FOREVER, 'Water to open the loft door');
  yield* until(c, () => c.tx >= 28.7, IN_RIGHT, 300, 'through the loft door');
  if (!gone(c, 'gemAir')) {
    // out of the bottom of the drop shaft, glide east through Air's gem
    yield* until(c, () => feetRow(c.me) > 9.3, 0, 300, 'out of the drop shaft');
    yield* until(c, () => c.tx > 32.4 || c.me.grounded === 1, IN_RIGHT | IN_JUMP, 300, 'gliding to the gem');
  }
  yield* until(c, () => c.me.grounded === 1 && feetRow(c.me) > 18.5, 0, 600, 'down into the east hall');
}

// Into a seat: a one-tile booth two tiles up the end wall, its floor a pool of your own liquid.
export function* intoSeat(c, dir) {
  const bits = dir < 0 ? IN_LEFT : IN_RIGHT;
  yield* go(c, dir < 0 ? 3 : 36);
  yield* until(c, () => c.me.grounded === 1 && (dir < 0 ? c.tx < 1.7 : c.tx > 38.3), bits | IN_JUMP, 120, 'into the seat');
}
export function* outOfSeat(c, dir, x) {
  const floor = 20;
  yield* until(c, () => c.me.grounded === 1 && feetRow(c.me) > floor - 0.5, dir < 0 ? IN_RIGHT : IN_LEFT, 120, 'out of the seat');
  yield* go(c, x);
}

export const earth = function* (c) {
  yield* earthThroughK(c, 'air');
  yield* earthGoesHome(c, 1);
  yield* earthThroughK(c, 'water');
  yield* earthGoesHome(c, 2);
  yield* earthThroughK(c, 'fire');
  yield* until(c, () => tileX(P(c, 'fire')) > 24.5, 0, FOREVER, 'Fire off my head');
  yield* go(c, 23);
};

export const air = function* (c) {
  c.flag('start');
  yield* rideThroughK(c, 'start');
  yield* airLiftsEarth(c, 1);
  yield* airComesDown(c);
  yield* airLiftsEarth(c, 2);
  yield* airComesDown(c);
  c.flag('airDown2');
  yield* go(c, 33);
};

export const water = function* (c) {
  yield* go(c, 5);
  yield* rideThroughK(c, 'earthHome1');
  yield* go(c, 30);
  yield* jump(c, 0); // Water's gem, on the way to her seat
  yield* intoSeat(c, 1);
  yield* until(c, () => c.has('airDown2'), 0, FOREVER, 'Air down for good');
  yield* outOfSeat(c, 1, 35);
};

export const fire = function* (c) {
  yield* go(c, 3);
  yield* until(c, () => c.has('airLanded1'), 0, FOREVER, 'Earth in the loft');
  yield* intoSeat(c, -1);
  yield* until(c, () => c.has('earthHome1'), 0, FOREVER, 'Earth home');
  yield* outOfSeat(c, -1, 3);
  yield* until(c, () => c.has('airLanded2'), 0, FOREVER, 'Earth in the loft again');
  yield* intoSeat(c, -1);
  yield* until(c, () => c.has('earthHome2'), 0, FOREVER, 'Earth home again');
  yield* outOfSeat(c, -1, 3);
  yield* rideThroughK(c, 'earthHome2');
  yield* go(c, 28);
  yield* jump(c, 0); // Fire's gem, beside the thermal
  yield* go(c, 31);
};

// ---- Shortcuts that must fail ----

// Water hugs Earth's back as he carries Air through the gate, hoping to slip through behind them.
const waterTailgates = function* (c) {
  yield* go(c, 7);
  yield* until(c, () => onHeadOf(c, 'air', 'earth') && grounded(c, 'air'), 0, FOREVER, 'Air aboard');
  yield* until(c, () => tileX(P(c, 'earth')) > 8.6, 0, 600, 'Earth to set off');
  // hug Earth's back all the way: the far door comes down on Water's head, not in front of her
  yield* until(c, () => c.tx > 20, IN_RIGHT, 900, 'east of the gate behind Earth');
  yield* go(c, 36);
};
const earthCarriesAirOnly = function* (c) {
  yield* earthThroughK(c, 'air');
  yield* go(c, 31);
};
const airRidesThenHome = function* (c) {
  c.flag('start');
  yield* rideThroughK(c, 'start');
  yield* go(c, 33);
};
const idle = function* () {};

// Earth tries the gate alone: without somebody on his head the far door never opens.
const earthAlone = function* (c) {
  yield* go(c, 8);
  yield* until(c, () => c.tx > 16, IN_RIGHT, 600, 'through the gate alone');
  yield* go(c, 31);
};

// Air, carried across first, tries to fly up the thermal alone: its lower half blows only while
// something heavy is in the column, so she never gets near the shaft.
const airFliesUpAlone = function* (c) {
  c.flag('start');
  yield* rideThroughK(c, 'start');
  yield* go(c, 26);
  for (let i = 0; i < 3; i++) yield* jump(c, 0);
  yield* until(c, () => feetRow(c.me) < 8, IN_JUMP, 120, 'up the shaft alone');
};

// Air rides through, and as Earth steps out of the cell she walks back off his head into it,
// to leave him east alone: the cell's cap has come down at rider height.
const airStepsBackIntoTheCell = function* (c) {
  c.flag('start');
  yield* until(c, () => c.has('start') && Math.abs(tileX(P(c, 'earth')) - 8.5) < 0.3 && grounded(c, 'earth'), 0, FOREVER, 'Earth');
  yield* climbOnto(c, 'earth', -1);
  yield* until(c, () => tileX(P(c, 'earth')) > 14.4, 0, FOREVER, 'Earth out of the cell');
  yield* until(c, () => c.tx < 13.5, IN_LEFT, 120, 'back into the cell');
};
const earthCarriesOnAlone = function* (c) {
  yield* earthThroughK(c, 'air');
  yield* go(c, 23);
};

// After the first lift Earth walks back over the top of the shaft and presses Down, to drop back
// into the east hall (and leave Air shut in the loft): the hatch is shut once he is out of it.
const earthDropsBack = function* (c) {
  yield* earthThroughK(c, 'air');
  yield* until(c, () => c.has('airReady1'), 0, FOREVER, 'Air ready to lift');
  yield* climbOnto(c, 'air', -1);
  yield* until(c, () => c.has('airLanded1'), 0, FOREVER, 'the loft');
  yield* go(c, 26.5);
  yield* until(c, () => feetRow(c.me) > 9, IN_DOWN, 300, 'back down the shaft');
};
const airLiftsOnce = function* (c) {
  c.flag('start');
  yield* rideThroughK(c, 'start');
  yield* airLiftsEarth(c, 1);
};

// After the first lift, with Fire in his seat, Air walks west through the loft herself instead of
// Earth: the loft's west cell needs something heavy in it.
const earthWaitsInTheLoft = function* (c) {
  yield* earthThroughK(c, 'air');
  yield* until(c, () => c.has('airReady1'), 0, FOREVER, 'Air ready to lift');
  yield* climbOnto(c, 'air', -1);
  yield* until(c, () => c.has('airLanded1'), 0, FOREVER, 'the loft');
  yield* go(c, 24);
};
const airGoesWestAlone = function* (c) {
  c.flag('start');
  yield* rideThroughK(c, 'start');
  yield* airLiftsEarth(c, 1);
  yield* until(c, () => c.has('airLanded1') && c.player('earth').x > 23 * TILE, 0, FOREVER, 'Earth off');
  yield* until(c, () => c.tx < 6.6, IN_LEFT, 600, 'west through the loft alone');
};
const fireSits = function* (c) {
  yield* intoSeat(c, -1);
};

// After the first lift, Air tries to come down without Water: down the shaft, and at the east door.
const airComesDownAlone = function* (c) {
  c.flag('start');
  yield* rideThroughK(c, 'start');
  yield* airLiftsEarth(c, 1);
  yield* until(c, () => c.has('earthHome1'), 0, FOREVER, 'Earth home');
  yield* until(c, () => c.tx > 26.3, IN_RIGHT, 120, 'over the shaft');
  yield* wait(c, 120, IN_DOWN);
  yield* until(c, () => c.tx > 29 || feetRow(c.me) > 9, IN_RIGHT | IN_DOWN, 300, 'out of the loft without Water');
};
const earthHomeOnce = function* (c) {
  yield* earthThroughK(c, 'air');
  yield* earthGoesHome(c, 1);
};
const fireSitsWhenNeeded = function* (c) {
  yield* until(c, () => c.has('airLanded1'), 0, FOREVER, 'Earth in the loft');
  yield* intoSeat(c, -1);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Earth goes through the gate east alone', scripts: { fire: idle, water: idle, earth: earthAlone, air: idle }, maxTicks: 1200 },
        { name: 'Water tailgates Earth through the gate east', scripts: { fire: idle, water: waterTailgates, earth: earthCarriesAirOnly, air: airRidesThenHome }, maxTicks: 1500 },
        { name: 'Air steps back off Earth into the gate, leaving him east alone', scripts: { fire: idle, water: idle, earth: earthCarriesOnAlone, air: airStepsBackIntoTheCell }, maxTicks: 1500 },
        { name: 'Air flies up the thermal alone', scripts: { fire: idle, water: idle, earth: earthCarriesAirOnly, air: airFliesUpAlone }, maxTicks: 1500 },
        { name: 'Earth drops back down the shaft from the loft', scripts: { fire: idle, water: idle, earth: earthDropsBack, air: airLiftsOnce }, maxTicks: 2000 },
        { name: 'Air goes west through the loft alone', scripts: { fire: fireSits, water: idle, earth: earthWaitsInTheLoft, air: airGoesWestAlone }, maxTicks: 2000 },
        { name: 'Air comes down from the loft without Water', scripts: { fire: fireSitsWhenNeeded, water: idle, earth: earthHomeOnce, air: airComesDownAlone }, maxTicks: 2500 },
      ],
    },
  ],
};
