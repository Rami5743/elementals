// Carry Me Home: Fire + Water.
// Upstairs, Fire walks his lava tunnel to the flames he stands on, lighting the lamp that opens
// Water's trapdoor on the way; she drops first and puts his flames out from below. Downstairs,
// Water ferries Fire to his island to light the lamp that opens the lava gate, and has to fetch him
// straight back out: he is the only one who can carry her through the lava to her shore, where her
// door stands on her freeze pad. The pond she freezes from home is Fire's only way back to his.
import { go, jump, until, wait, waitFlag, TILE, IN_LEFT, IN_RIGHT, IN_JUMP } from '../../kit.mjs';
import { climbAboard, rideAlong } from '../_lib.mjs';

const FLOOR = 19 * TILE;
export const at = (c, who, x) => Math.abs(c.player(who).x + 11 - (x * TILE + TILE / 2)) < 6;
export const onHead = (c, rider, carrier) => {
  const r = c.player(rider), k = c.player(carrier);
  return r.grounded === 1 && r.y + 30 === k.y && Math.abs(r.x - k.x) < 20;
};
export function* landBelow(c) {
  yield* until(c, () => c.me.grounded === 1 && c.bottom === FLOOR, 0, 300, 'landing below');
}

// ---- Water's phases
export function* waterDown(c) {               // her trapdoor opens on the lamp in Fire's tunnel
  yield* until(c, () => c.ent('torch').s.on === 1, 0, 3000, 'the lamp in the lava tunnel');
  yield* go(c, 3);
  yield* landBelow(c);
}
export function* waterDouses(c) {             // across the lower pond, the flames from below
  yield* go(c, 16);
  yield* jump(c, 0);                          // her gem, under the bank's roof
  yield* go(c, 27);
  yield* waitFlag(c, 'fireAtFlames');
  yield* jump(c, 0);
  yield* until(c, () => c.ent('flames').s.gone === 1, 0, 60, 'the flames to go out');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  yield* go(c, 17);
  c.flag('waterAside');
}
export function* waterFerriesFire(c, flag = 'backFromIsland') {   // to his island and back
  yield* until(c, () => onHead(c, 'fire', 'water'), 0, 3000, 'Fire on her head');
  yield* go(c, 11);
  c.flag('atIsland');
  yield* until(c, () => c.ent('lamp').s.on === 1 && onHead(c, 'fire', 'water'), 0, 3000, 'the lamp, and Fire back aboard');
  yield* go(c, 17);
  c.flag(flag);
}
export function* waterRidesHome(c) {          // onto Fire's head, through the lava, home
  yield* waitFlag(c, 'fireReady');
  yield* go(c, 18);
  yield* climbAboard(c, 'fire');
  c.flag('waterOn');
  yield* rideAlong(c, 'fire', () => at(c, 'fire', 36), 900);
  yield* go(c, 37);
}

// ---- Fire's phases
export function* fireTunnel(c) {              // lights the lamp, waits on his flames, drops
  yield* go(c, 25);
  c.flag('fireAtFlames');
  yield* until(c, () => c.ent('flames').s.gone === 1, 0, 3000, 'the flames to go out');
  yield* waitFlag(c, 'waterAside');
  yield* go(c, 26.5);
  yield* landBelow(c);
}
export function* fireRidesToLamp(c) {         // on Water's head to his island, steps off, lamp
  yield* go(c, 18);
  yield* climbAboard(c, 'water');
  yield* rideAlong(c, 'water', () => c.has('atIsland'), 900);
  yield* go(c, 9);
  yield* until(c, () => c.ent('lamp').s.on === 1, 0, 120, 'the lamp');
}
export function* fireRidesBack(c) {
  yield* climbAboard(c, 'water');
  yield* rideAlong(c, 'water', () => c.has('backFromIsland'), 900);
  yield* go(c, 19.5);
  c.flag('fireReady');
}
export function* fireCarriesWater(c) {
  yield* waitFlag(c, 'waterOn');
  yield* go(c, 36);
  yield* until(c, () => c.player('water').inDoor === 1, 0, 300, 'Water home');
}
export function* fireWalksHome(c) {
  yield* until(c, () => c.ent('pondB').s.on === 1, 0, 300, 'the pond to freeze');
  yield* go(c, 33);
  yield* jump(c, 0);                          // his gem, in the notch over the lava
  yield* go(c, 10);
}

/** @type {import('../../kit.mjs').Script} */
export const water = function* (c) {
  yield* waterDown(c);
  yield* waterDouses(c);
  yield* waterFerriesFire(c);
  yield* waterRidesHome(c);
};

/** @type {import('../../kit.mjs').Script} */
export const fire = function* (c) {
  yield* fireTunnel(c);
  yield* fireRidesToLamp(c);
  yield* fireRidesBack(c);
  yield* fireCarriesWater(c);
  yield* fireWalksHome(c);
};

// ---- shortcuts that must fail

/** Fire stays home after lighting his lamp, and Water tries the lava lake on her own. */
const fireStaysHome = function* (c) {
  yield* fireTunnel(c);
  yield* fireRidesToLamp(c);
  yield* go(c, 10);                           // into his door, and he stays there
  yield* wait(c, 6000);
};
const waterJumpsTheLava = function* (c) {
  yield* waterDown(c);
  yield* waterDouses(c);
  yield* until(c, () => onHead(c, 'fire', 'water'), 0, 3000, 'Fire on her head');
  yield* go(c, 11);
  c.flag('atIsland');
  yield* until(c, () => c.ent('lamp').s.on === 1 && c.player('fire').grounded === 1 && !onHead(c, 'fire', 'water'), 0, 600, 'the lamp');
  yield* go(c, 17);
  yield* until(c, () => c.ent('lavagate').s.open >= 96, 0, 600, 'the lava gate');
  yield* go(c, 27);
  for (let t = 0; t < 40; t++) yield IN_RIGHT;          // run-up, and the best jump she has
  yield* jump(c, 1, { steerUntil: 37 });
  yield* wait(c, 300);
};

/** Fire tries to reach his island over the open pond, without the ice. */
const fireJumpsThePond = function* (c) {
  yield* fireTunnel(c);
  yield* go(c, 18);
  for (let t = 0; t < 30; t++) yield IN_LEFT;
  yield* jump(c, -1, { steerUntil: 10 });
  yield* wait(c, 300);
};
const waterWaitsBelow = function* (c) {
  yield* waterDown(c);
  yield* waterDouses(c);
  yield* wait(c, 6000);
};

/** Fire carries Water to the lava before anybody has been to his island: the gate is shut. */
const fireCarriesEarly = function* (c) {
  yield* fireTunnel(c);
  yield* go(c, 19.5);
  c.flag('fireReady');
  yield* waitFlag(c, 'waterOn');
  yield* go(c, 36, { max: 900 });
};
const waterRidesEarly = function* (c) {
  yield* waterDown(c);
  yield* waterDouses(c);
  yield* waitFlag(c, 'fireReady');
  yield* go(c, 18);
  yield* climbAboard(c, 'fire');
  c.flag('waterOn');
  yield* wait(c, 6000);                       // rides wherever he takes her
};

/** Fire rides Water down her own trapdoor instead of waiting on his flames. */
const fireRidesWaterDown = function* (c) {
  yield* go(c, 25);                           // the lamp, so that her trapdoor is open
  yield* go(c, 10);
  c.flag('fireBack');
  yield* climbAboard(c, 'water');
  yield* wait(c, 6000);                       // stays aboard as she walks into her tunnel
};
const waterCarriesFireDown = function* (c) {
  yield* until(c, () => c.ent('torch').s.on === 1, 0, 3000, 'the lamp');
  yield* go(c, 9);
  yield* waitFlag(c, 'fireBack');
  yield* until(c, () => onHead(c, 'fire', 'water'), 0, 600, 'Fire on her head');
  yield* go(c, 3);
  yield* landBelow(c);
  yield* go(c, 27);
  for (let i = 0; i < 6; i++) yield* jump(c, 0);        // the flames, so a way down is open
  yield* wait(c, 3000);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire, water },
      shortcuts: [
        { name: 'Fire stays home after his lamp, and Water jumps the lava lake alone', scripts: { fire: fireStaysHome, water: waterJumpsTheLava } },
        { name: 'Fire jumps the open pond to his island', scripts: { fire: fireJumpsThePond, water: waterWaitsBelow } },
        { name: 'Fire carries Water to the lava before anyone visits his island', scripts: { fire: fireCarriesEarly, water: waterRidesEarly } },
        { name: 'Fire rides Water down her trapdoor', scripts: { fire: fireRidesWaterDown, water: waterCarriesFireDown } },
      ],
    },
  ],
  roles: {
    'fire,water': {
      fire: 'Lights the lamp that opens her trapdoor, carries Water through the lava to her shore, and walks home over the ice she leaves.',
      water: 'Goes down first to put out the flames under Fire, ferries him to his island lamp and back, and freezes his pond from her door.',
    },
  },
};
