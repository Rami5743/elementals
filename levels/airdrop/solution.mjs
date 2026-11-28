// Airdrop: Earth tips the only stone onto Air's head from the top of the lift, and Air flies it
// through the window between two lintels; the second one knocks it off into the chute.
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, until, wait, waitFlag } from '../../kit.mjs';

const T = (x) => x * TILE + TILE / 2;
const stone = (c) => c.ent('stone').s;
const lift = (c) => c.ent('lift').s;
const lightsUp = (c) => c.has('fireUp') && c.has('airUp');

/** Ride the gale up from the hall and step off onto the deck to the right of the fan. */
function* rideGale(c, deckX) {
  yield* go(c, 8.5, { noHop: true });
  yield* until(c, () => c.bottom <= 7 * TILE, 0, 600, 'the gale to lift ' + c.me.element);
  yield* until(c, () => c.tx >= 10.2, IN_RIGHT, 300, c.me.element + ' to step onto the deck');
  yield* until(c, () => c.me.grounded === 1, 0, 300, c.me.element + ' to land on the deck');
  yield* go(c, deckX);
}

/** Walk off the deck into the fan hole (the gale is off by now) and drop to the hall. */
function* dropHome(c, exitX) {
  yield* until(c, () => c.tx <= 9.2, IN_LEFT, 600, c.me.element + ' to reach the fan hole');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE, 0, 600, c.me.element + ' to land in the hall');
  yield* enterHome(c, exitX);
}

/** Hop the sludge under the home door and walk to the exit. */
function* enterHome(c, exitX) {
  yield* until(c, () => c.ent('home').s.open >= 90, 0, 3000, 'the home door');
  yield* go(c, 8.5, { noHop: true });
  yield* until(c, () => c.ent('home').s.open >= 96, 0, 600, 'the home door to open fully');
  yield* until(c, () => c.tx <= 6.4, IN_LEFT, 120, c.me.element + ' to run at the door');
  const hop = { air: 3, fire: 4, earth: 5 }[c.me.element];
  for (let t = 0; t < hop; t++) yield IN_LEFT | IN_JUMP;
  yield* until(c, () => c.me.grounded === 1, IN_LEFT, 120, c.me.element + ' to land in the closet');
  yield* go(c, exitX);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* wait(c, 20);
  yield* rideGale(c, 11);
  yield* go(c, 2); // the gem at the back of the deck
  yield* go(c, 11);
  c.flag('fireUp');
  yield* waitFlag(c, 'loaded');
  yield* go(c, 12); // the lift's call plate
  yield* waitFlag(c, 'tipped');
  yield* go(c, 11); // let the lift take Earth back down
  yield* until(c, () => c.has('dropped') && c.ent('gale').s.on === 0, 0, 3000, 'the stone to reach the chute and the gale to stop');
  yield* go(c, 10.4);
  yield* dropHome(c, 1);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* rideGale(c, 10.6);
  c.flag('airUp');
  // across the empty lift shaft and down onto the launch ledge under its lip
  yield* until(c, () => c.tx >= 15.2, IN_RIGHT | IN_JUMP, 300, 'air to cross the shaft');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'air to land on the launch ledge');
  yield* go(c, 15.45, { tol: 3 });
  c.flag('airReady');
  // the stone lands on Air's head
  yield* until(c, () => stone(c).y + 30 >= c.me.y - 2 && stone(c).y < c.me.y && Math.abs(stone(c).x + 15 - c.cx) < 16 && stone(c).vy === 0 || (stone(c).y > c.me.y - 34 && stone(c).y < c.me.y - 20 && Math.abs(stone(c).x + 15 - c.cx) < 16), 0, 900, 'the stone to land on Air');
  yield* wait(c, 10);
  // run for the lip, jump, glide
  const hold = +(process.env.AIRHOLD ?? 13);
  yield* until(c, () => c.tx >= 19.3, IN_RIGHT, 300, 'air to reach the lip');
  for (let t = 0; t < hold; t++) yield IN_RIGHT | IN_JUMP;
  yield IN_RIGHT;
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT | IN_JUMP, 600, 'air to land after the flight');
  yield* until(c, () => c.has('dropped'), 0, 1500, 'the stone to reach the chute');
  // home: back west along the shelf, hop the chute, glide down into the pit
  yield* until(c, () => c.tx <= 29.6, IN_LEFT, 600, 'air to walk back to the lintel');
  for (let t = 0; t < 12; t++) yield IN_LEFT | IN_JUMP;
  yield* until(c, () => c.me.grounded === 1, IN_LEFT, 300, 'air to clear the chute');
  yield* until(c, () => c.tx <= 26, IN_LEFT, 300, 'air to leave the island');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE, IN_LEFT | IN_JUMP, 600, 'air to glide into the pit');
  yield* go(c, 11.5);
  yield* enterHome(c, 2);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* until(c, () => lightsUp(c), 0, 1200, 'Fire and Air to ride the gale');
  // push the stone off the fan plate and onto the lift (the gale dies)
  yield* until(c, () => c.tx >= 13.45, IN_RIGHT, 600, 'earth to push the stone onto the lift');
  c.flag('loaded');
  yield* until(c, () => lift(c).y <= 8 * TILE + 1, 0, 900, 'the lift to reach the deck');
  yield* waitFlag(c, 'airReady');
  // tip it off the right-hand edge of the lift onto Air
  yield* until(c, () => stone(c).x >= 15 * TILE + 2, IN_RIGHT, 300, 'earth to tip the stone off the lift');
  yield* wait(c, 2);
  c.flag('tipped');
  // back down, and stand where the stone used to sit: only something heavy there opens the chute
  yield* until(c, () => lift(c).y >= 20 * TILE - 1, 0, 900, 'the lift to come down');
  yield* go(c, 11.5);
  yield* until(c, () => c.ent('drop').s.on === 1, 0, 1500, 'the stone to drop down the chute');
  c.flag('dropped');
  yield* enterHome(c, 3);
};

// ---- shortcuts that must fail -------------------------------------------------------------

/** Fire catches the stone instead of Air and tries to carry it over: Fire cannot glide. */
const fireCatches = function* (c) {
  yield* wait(c, 20);
  yield* rideGale(c, 11);
  c.flag('fireUp');
  yield* until(c, () => c.tx >= 15.2, IN_RIGHT | IN_JUMP, 300, 'fire to cross the shaft');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'fire to land on the launch ledge');
  yield* go(c, 15.45, { tol: 3 });
  c.flag('airReady');
  yield* waitFlag(c, 'tipped');
  yield* wait(c, 20);
  yield* until(c, () => c.tx >= 19.3, IN_RIGHT, 300, 'fire to reach the lip');
  for (let t = 0; t < 30; t++) yield IN_RIGHT | IN_JUMP;
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 600, 'fire to land');
  yield* until(c, () => c.ent('drop').s.on === 1, IN_RIGHT, 3000, 'the stone to reach the chute');
};
/** Air holds the lift's call plate for Earth instead. */
const airHoldsTheLift = function* (c) {
  yield* rideGale(c, 10.6);
  c.flag('airUp');
  yield* waitFlag(c, 'loaded');
  yield* go(c, 12);
  yield* waitFlag(c, 'tipped');
  yield* go(c, 11);
  yield* until(c, () => c.ent('drop').s.on === 1, 0, 4000, 'the stone to reach the chute');
};
/** Earth tries to ride the gale up on Fire's head and skip the lift. */
const fireCarriesEarth = function* (c) {
  yield* go(c, 6, { noHop: true });
  yield* until(c, () => c.has('earthOn'), 0, 900, 'earth to climb on');
  yield* go(c, 8.6, { noHop: true }); // into the gale with Earth on its head
  yield* until(c, () => c.bottom <= 7 * TILE, 0, 600, 'the gale to lift fire with earth aboard (fire at 8.6 in the gale)');
};
const earthRidesFire = function* (c) {
  yield* until(c, () => c.player('fire').x <= 7 * TILE && c.player('fire').grounded === 1 && c.state.tick > 200, 0, 600, 'fire to wait by the gale');
  yield* go(c, 7.3, { noHop: true });
  for (let t = 0; t < 14; t++) yield IN_JUMP | (t > 5 ? IN_LEFT : 0);
  yield* until(c, () => c.me.grounded === 1, IN_LEFT, 120, 'earth to land');
  yield* until(c, () => Math.abs(c.bottom - c.player('fire').y) <= 2, 0, 5, 'earth to be standing on fire');
  c.flag('earthOn');
  yield* until(c, () => c.bottom <= 7 * TILE, 0, 900, 'earth to be carried up to the deck');
};
const airWaits = function* (c) {
  yield* rideGale(c, 10.6);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'earth', 'air'],
      scripts: { fire, earth, air },
      shortcuts: [
        { name: 'Fire catches the stone while Air holds the lift', scripts: { fire: fireCatches, earth, air: airHoldsTheLift }, maxTicks: 4000 },
        { name: 'Earth rides the gale on Fire\'s head instead of the lift', scripts: { fire: fireCarriesEarth, earth: earthRidesFire, air: airWaits }, maxTicks: 2000 },
      ],
    },
  ],
  roles: {
    'fire,earth,air': {
      fire: 'Rides the gale while the stone still powers it, then holds the lift up from the deck.',
      earth: 'Takes the stone off the fan plate, rides up beside it and tips it onto Air.',
      air: 'Catches the stone on its head and flies it through the lintels into the chute.',
    },
  },
};
