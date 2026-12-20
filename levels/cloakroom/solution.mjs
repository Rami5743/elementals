// Cloakroom: the crate is Water's door key (on her rack upstairs) and her only way down the gale.
// Plain scripts with flags. Coordinates are tiles. Upper hall floor row 9, lower hall floor row 18.
// The gale fills columns 30..31; it stops while something heavy stands on the calm plate (33,17).
// The cloakroom (lower hall, west): Fire's rack (gratings 3..4 over lava), Air's rack (6..7 over mist),
// a beam at x 8 that scrapes a hat off, a hole at x 5..6 in its roof up to the loft.
import { FOREVER, IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, climbOnto, drop, go, holdAt, jump, until, wait } from '../../kit.mjs';

export const T = TILE;
export const calm = (c) => c.ent('gale').s.on === 0;
export const keyed = (c) => c.ent('gate').s.open >= 90;
export const crate = (c) => c.ent('crate').s;
export const onFloor = (c, row) => c.me.grounded === 1 && Math.abs(c.bottom - row * T) < 3;

/** From the upper hall, step into the shaft and fall to the lower hall (in a calm, or Earth). */
export function* fallDown(c) {
  yield* go(c, 28.5, { tol: 4 });
  yield* until(c, () => c.tx >= 30.9, IN_RIGHT, 120, 'into the shaft');
  yield* until(c, () => onFloor(c, 18), 0, 900, 'the foot of the shaft');
}

/** From the lower hall, walk into the wind, rise to the top and step out onto the upper floor. */
export function* rideUp(c, land = 27) {
  if (c.tx > 31) {
    yield* go(c, 32.5, { tol: 4 });
    yield* until(c, () => c.tx <= 31.3, IN_LEFT, 120, 'into the wind');
  } else {
    yield* go(c, 29, { tol: 4 });
    yield* until(c, () => c.tx >= 29.8, IN_RIGHT, 120, 'into the wind');
  }
  yield* holdAt(c, 31, () => c.me.y < 3.4 * T, 900, 'the top of the wind');
  yield* until(c, () => c.tx < 29.3, IN_LEFT, 120, 'out of the wind');
  yield* until(c, () => c.me.grounded === 1, IN_LEFT, 240, 'landing upstairs');
  yield* go(c, land);
}

/** Through the beam's one-tile passage into the cloakroom (bareheaded). */
export function* intoCloakroom(c, x) {
  yield* go(c, 9.5, { noHop: true });
  yield* go(c, x, { tol: 3, noHop: true });
}

/** Air in the cloakroom: jump straight up through the grating in the roof and land on it. */
export function* upThroughHole(c) {
  yield* go(c, 6, { tol: 3 });
  yield* jump(c, 0, { hold: 30 });
  if (c.bottom > 15 * T + 1) throw new Error(`${c.me.element} did not get up onto the roof grating`);
}

/** Air: up onto the loft from the hall, and down through the hole in the cloakroom's roof. */
export function* viaLoft(c) {
  yield* go(c, 10, { tol: 3 });
  yield* jump(c, -1, { hold: 30, steerUntil: 8 });
  if (c.me.y > 15 * T) throw new Error('air did not reach the loft');
  yield* go(c, 6, { tol: 3 });
  yield* drop(c);
}

/** Down through the grating we stand on, then along the pocket under the crate, and jump up into it. */
export function* underAndUp(c, standX, crateX) {
  yield* go(c, standX, { tol: 3 });
  yield* drop(c);
  yield* go(c, crateX, { tol: 3 });
  yield* wait(c, 3);
  yield* jump(c, 0, { hold: 20 });
  if (crate(c).y > c.me.y) throw new Error(`${c.me.element} did not get the crate`);
}

const earth = function* (c) {
  // 1. down the wind (he falls) onto the calm plate
  yield* fallDown(c);
  yield* go(c, 33);
  c.flag('calm1');
  // 4. once Air is at the foot in the crate, step off: the wind is back
  yield* until(c, () => c.has('airReadyUp'), 0, FOREVER, 'Air in the crate');
  yield* go(c, 34.6, { tol: 3 });
  // 7. once the crate is on Water's rack, calm again for Water and Air
  yield* until(c, () => keyed(c), 0, FOREVER, "the crate on Water's rack");
  yield* go(c, 33);
  c.flag('calm2');
  yield* until(c, () => c.has('airReady') && c.has('waterHome'), 0, FOREVER, 'Water home and Air down');
  // 8. onto Air's head and up
  yield* climbOnto(c, 'air', -1);
  c.flag('earthAboard');
  yield* until(c, () => c.has('stackLanded'), 0, FOREVER, 'carried up');
  yield* jump(c, -1, { hold: 12, steerUntil: 24 });
  yield* go(c, 17, { tol: 3 });
  yield* jump(c, 0);
  yield* go(c, 15);
};

const fire = function* (c) {
  yield* until(c, () => c.has('calm1') && calm(c), 0, FOREVER, 'the first calm');
  yield* fallDown(c);
  c.flag('fireDown');
  // 3. into the cloakroom, down into the lava under his rack and up into the crate
  yield* intoCloakroom(c, 4);
  yield* underAndUp(c, 4, 3);
  // east under the beam: it scrapes the crate off onto Air's rack
  yield* until(c, () => c.tx > 9.6, IN_RIGHT, 300, 'out under the beam');
  if (Math.abs(crate(c).x / T - 7) > 0.2) throw new Error("the crate did not land on Air's rack: x=" + (crate(c).x / T).toFixed(2));
  yield* go(c, 12);
  c.flag('crateOnAirsRack');
  // 5. up the wind bareheaded once Air is up
  yield* until(c, () => c.has('airUp') && !calm(c), 0, FOREVER, 'Air up');
  yield* rideUp(c, 21);
  yield* go(c, 10, { tol: 3 });
  yield* jump(c, 0);
  yield* go(c, 11);
};

const air = function* (c) {
  yield* until(c, () => c.has('fireDown') && calm(c), 0, FOREVER, 'Fire down');
  yield* fallDown(c);
  yield* go(c, 14);
  yield* until(c, () => c.has('crateOnAirsRack'), 0, FOREVER, 'the crate on her rack');
  yield* viaLoft(c);
  yield* underAndUp(c, 6, 7);
  // up through the hole in the roof into the loft, and out over the hall
  yield* upThroughHole(c);
  yield* go(c, 4, { tol: 4 });
  yield* go(c, 9.6);
  yield* until(c, () => onFloor(c, 18), IN_RIGHT, 300, 'down into the hall');
  yield* go(c, 28.5);
  c.flag('airReadyUp');
  yield* until(c, () => !calm(c), 0, 600, 'the wind');
  yield* rideUp(c, 27);
  c.flag('airUp');
  // leave the crate on the trapdoor rack upstairs: stand on it, drop through, climb back out
  yield* go(c, 25, { tol: 3 });
  yield* drop(c);
  yield* go(c, 26, { tol: 3 });
  yield* jump(c, 0, { hold: 20 });
  yield* go(c, 27.5);
  c.flag('crateOnHandRack');
  // 7. down again in the second calm, to fetch Earth
  yield* until(c, () => c.has('calm2') && calm(c) && c.has('waterDown'), 0, FOREVER, 'the second calm');
  yield* fallDown(c);
  yield* go(c, 34.6);
  c.flag('airReady');
  yield* until(c, () => c.has('earthAboard'), 0, FOREVER, 'Earth aboard');
  yield* rideUp(c, 26);
  c.flag('stackLanded');
  yield* until(c, () => c.player('earth').x < 25 * T, 0, 600, 'Earth off');
  yield* go(c, 13);
};

const water = function* (c) {
  yield* go(c, 20);
  yield* until(c, () => c.has('crateOnHandRack'), 0, FOREVER, 'the crate upstairs');
  yield* underAndUp(c, 24, 25);
  // west to her channel, up onto the ledge, over her water to the rack, and down through it
  yield* go(c, 8.5, { tol: 3 });
  yield* jump(c, -1, { hold: 24, steerUntil: 7 });
  yield* go(c, 2, { tol: 3 });
  yield* drop(c);
  yield* until(c, () => keyed(c), 0, 300, 'the gate');
  yield* go(c, 9);
  yield* go(c, 28.5);
  // 7. down on the second calm
  yield* until(c, () => c.has('calm2') && calm(c), 0, FOREVER, 'the second calm');
  yield* fallDown(c);
  c.flag('waterDown');
  yield* go(c, 37, { tol: 3 });
  yield* jump(c, 0);
  yield* go(c, 38);
  c.flag('waterHome');
};


// ---- Shortcuts that must fail ---------------------------------------------------------------
const crateOnHead = (c) => Math.abs(crate(c).x + 14 - c.cx) < 12 && crate(c).y < c.me.y;

/** Water takes the crate off the hand rack and wears it down the wind instead of racking it. */
const waterWearsItDown = function* (c) {
  yield* go(c, 20);
  yield* until(c, () => c.has('crateOnHandRack'), 0, FOREVER, 'the crate upstairs');
  yield* underAndUp(c, 24, 25);
  // jump in (walking in leaves the crate on the lip of the floor, it is wider than she is)
  yield* go(c, 26, { tol: 3 });
  yield* until(c, () => c.player('fire').y < 9 * T && c.player('fire').x < 26 * T, 0, FOREVER, 'Fire up');
  yield* go(c, 28.6, { tol: 3 });
  yield* jump(c, 1, { hold: 8, steerUntil: 31 });
  if (!crateOnHead(c)) throw new Error('water lost the crate on the way in');
  yield* until(c, () => onFloor(c, 18), 0, 900, 'down in the crate');
  yield* go(c, 38); // the gate is shut: the crate is on her head, not on her rack
};

/** Fire keeps the crate on his head and rides the wind up with it. */
const fireCarriesItUp = function* (c) {
  yield* until(c, () => c.has('calm1') && calm(c), 0, FOREVER, 'the first calm');
  yield* fallDown(c);
  yield* intoCloakroom(c, 4);
  yield* underAndUp(c, 4, 3);
  yield* until(c, () => c.tx > 9.6, IN_RIGHT, 300, 'out of the cloakroom');
  if (!crateOnHead(c)) throw new Error('the beam scraped the crate off Fire on his way out');
  yield* rideUp(c, 21);
};
const earthCalmsOnce = function* (c) {
  yield* fallDown(c);
  yield* go(c, 33);
  c.flag('calm1');
  yield* wait(c, 900);
  yield* go(c, 34.6, { tol: 3 });
};

/** Air glides the crate over Water's channel straight onto Water's rack. */
const airGlidesToWatersRack = function* (c) {
  yield* until(c, () => c.has('fireDown') && calm(c), 0, FOREVER, 'Fire down');
  yield* fallDown(c);
  yield* go(c, 14);
  yield* until(c, () => c.has('crateOnAirsRack'), 0, FOREVER, 'the crate on her rack');
  yield* viaLoft(c);
  yield* underAndUp(c, 6, 7);
  yield* upThroughHole(c);
  yield* go(c, 9.6);
  yield* until(c, () => onFloor(c, 18), IN_RIGHT, 300, 'down into the hall');
  yield* go(c, 28.5);
  c.flag('airReadyUp');
  yield* until(c, () => !calm(c), 0, 600, 'the wind');
  yield* rideUp(c, 12);
  yield* go(c, 8.5, { tol: 3 });
  yield* jump(c, -1, { hold: 24, steerUntil: 7 });
  // from the ledge, glide west over the water to the rack
  for (let t = 0; t < 200 && !c.me.dead; t++) yield IN_LEFT | (t < 40 || !c.me.grounded ? IN_JUMP : 0);
  yield* go(c, 2, { tol: 3 });
};

/** Water steps into the wind to go down without anybody making a calm. */
const waterJustDrops = function* (c) {
  yield* fallDown(c);
  yield* go(c, 38);
};

/** Earth goes into Air's mist pocket to get the crate himself. */
const earthTakesAirsCrate = function* (c) {
  yield* fallDown(c);
  yield* go(c, 33);
  c.flag('calm1');
  yield* until(c, () => c.has('crateOnAirsRack'), 0, FOREVER, "the crate on Air's rack");
  yield* go(c, 9.5);
  yield* go(c, 6, { tol: 3, noHop: true });
  yield* underAndUp(c, 6, 7);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Water wears the crate down instead of leaving it on her rack', scripts: { fire, water: waterWearsItDown, earth, air } },
        { name: 'Fire carries the crate up the wind himself', scripts: { fire: fireCarriesItUp, earth: earthCalmsOnce } },
        { name: "Air glides the crate over Water's channel onto her rack", scripts: { fire, earth, air: airGlidesToWatersRack } },
        { name: 'Water steps into the wind with nobody on the calm plate', scripts: { water: waterJustDrops } },
        { name: "Earth goes under Air's rack for the crate", scripts: { fire, earth: earthTakesAirsCrate } },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: "Takes the crate off his rack over the lava and walks it under the beam onto Air's rack.",
      water: 'Puts the crate on her rack over her water: the key to her door downstairs.',
      earth: 'Stills the wind from the plate at its foot, twice, and rides up last on Air.',
      air: 'Takes the crate off her rack over the mist, carries it up the wind, then comes down for Earth.',
    },
  },
};
