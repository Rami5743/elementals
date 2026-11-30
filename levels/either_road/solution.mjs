// Either Road: the plate that opens the gate lies in the crawlway, the only other road, so
// whatever holds the gate open corks the crawlway. See NOTES.md.
import { IN_LEFT, IN_RIGHT, go, jump, leap, until } from '../../kit.mjs';

const gateOpen = (c) => c.ent('gate').s.open >= 90;
const gateShut = (c) => c.ent('gate').s.open === 0;
const at = (c, el) => c.player(el).x / 32; // left edge, in tiles
const stone = (c) => c.ent('stone');
const stoneX = (c) => stone(c).s.x / 32;
const stoneOnPlate = (c) => c.ent('plate').s.on === 1 && stoneX(c) > 14.5 && stoneX(c) < 19.5;

/** From the platform or the slope well up onto the road. */
function* climb(c) {
  if (c.tx > 9.5) { yield* go(c, 10); yield* leap(c, 7); } // up the slope, onto the platform
  yield* go(c, 8);
  yield* leap(c, 12); // platform onto the road
}

/** Up from the slope well (or the platform) onto the road, then home. */
function* upAndHome(c, x) {
  yield* climb(c);
  yield* go(c, x);
}

/** Fire is the first stand-in: holds the gate from the crawlway while Water and Earth go up and over. */
const fire = function* (c) {
  yield* go(c, 16); // down the slope, into the crawlway, onto the plate
  yield* until(c, () => at(c, 'water') > 19.2 && at(c, 'earth') > 19.2, 0, 2400, 'Water and Earth through the gate');
  yield* go(c, 36); // through the crawlway to the far room, up its slope for the gem
  yield* go(c, 13); // and back out of the crawlway before the stone comes through it
  yield* go(c, 10);
  yield* leap(c, 7);
  yield* go(c, 4);
  c.flag('fire_out');
  yield* until(c, () => stoneOnPlate(c) && gateOpen(c) && at(c, 'earth') > 13 && c.player('earth').y / 32 < 12, 0, 3000, 'the stone on the plate, and Earth up on the road');
  yield* upAndHome(c, 22);
};

/** Water puts out the flames in front of the stone, and goes home. */
const water = function* (c) {
  yield* until(c, () => gateOpen(c), 0, 1200, 'Fire to open the gate');
  yield* climb(c);
  yield* go(c, 24);
  yield* until(c, () => c.ent('flames').s.gone === 1, IN_RIGHT, 600, 'the flames to go out');
  yield* go(c, 27); // gem
  yield* go(c, 24);
  c.flag('water_home');
};

/** Earth's way to the stone: over the road behind Water, push it down the hole, follow it, get round it. */
function* earthFetches(c) {
  yield* until(c, () => gateOpen(c) && at(c, 'water') > 13, 0, 1200, 'the gate, and Water ahead');
  yield* climb(c);
  yield* go(c, 21);
  yield* until(c, () => c.has('water_home'), 0, 1800, 'Water home');
  yield* go(c, 27);
  yield* until(c, () => c.tx >= 30.2, IN_RIGHT, 600, 'the stone into the hole');
  yield* until(c, () => c.me.y / 32 > 12.2, IN_RIGHT, 300, 'into the hole');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'down the hole');
  c.flag('stone_down');
  yield* go(c, 37); // off the stone and up the far slope (gem): round to the east side of the stone
  yield* until(c, () => c.has('fire_out'), 0, 2400, 'Fire out of the crawlway');
}

/** Earth fetches the stone: down the hole after it, back through the crawlway past the plate, up the slope, let go. */
const earth = function* (c) {
  yield* earthFetches(c);
  yield* until(c, () => stoneX(c) <= 10.3, IN_LEFT, 1500, 'the stone through the crawlway and up the slope');
  yield* leap(c, 7); // over the stone onto the platform: let go, and it rolls back down
  yield* until(c, () => stoneOnPlate(c), 0, 600, 'the stone to roll back onto the plate');
  c.flag('earth_up');
  yield* upAndHome(c, 20);
};

// Shortcuts that must fail.

/** The obvious finish: push the stone straight onto the plate from the far room. The gate opens and
 *  Earth is corked in behind its own stand-in. */
const earthCorksItself = function* (c) {
  yield* earthFetches(c);
  yield* until(c, () => stoneOnPlate(c), IN_LEFT, 1500, 'the stone onto the plate from the east');
  c.flag('earth_up');
  // The gate is open, but the stone corks the crawlway: the far room's only other way out is the hole
  // six tiles up. Earth tries it.
  yield* go(c, 30);
  yield* jump(c, 0);
  yield* until(c, () => c.me.y / 32 < 12, 0, 300, 'Earth to get out of the far room up the hole');
  yield* go(c, 20);
};
/** Fire in the crawlway waits for the others to come home; Fire waits for Earth up on the road. */
const fireWaitsForEarth = function* (c) {
  yield* go(c, 16);
  yield* until(c, () => at(c, 'water') > 19.2 && at(c, 'earth') > 19.2, 0, 2400, 'Water and Earth through the gate');
  yield* go(c, 36);
  yield* go(c, 13);
  yield* go(c, 10);
  yield* leap(c, 7);
  yield* go(c, 4);
  c.flag('fire_out');
  yield* until(c, () => gateOpen(c) && c.has('earth_up'), 0, 5000, 'the gate open and Earth done');
  yield* upAndHome(c, 22);
};

/** Nobody fetches the stone: Fire just keeps holding the gate while the other two walk home. */
const fireHoldsTheGate = function* (c) {
  yield* go(c, 16);
  yield* until(c, () => at(c, 'water') > 19.2 && at(c, 'earth') > 19.2, 0, 2400, 'Water and Earth through the gate');
  yield* go(c, 13); // ...and then has to leave the plate to come home: the gate shuts in front of Fire
  yield* climb(c);
  yield* go(c, 22);
};
const earthStraightHome = function* (c) {
  yield* until(c, () => gateOpen(c) && at(c, 'water') > 13, 0, 1200, 'the gate, and Water ahead');
  yield* climb(c);
  yield* go(c, 20);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [
        { name: 'Earth pushes the stone onto the plate from the far room', scripts: { fire: fireWaitsForEarth, water, earth: earthCorksItself }, maxTicks: 6000 },
        { name: 'nobody fetches the stone: Fire holds the gate, then walks home', scripts: { fire: fireHoldsTheGate, water, earth: earthStraightHome }, maxTicks: 3000 },
      ],
    },
  ],
  roles: {
    'fire,water,earth': {
      fire: 'Holds the gate open from the crawlway while the others go over, fetches its gem from the far room and gets out of the crawlway before the stone comes through.',
      water: 'Puts out the flames in front of the stone.',
      earth: 'Pushes the stone down the hole, back through the crawlway past the plate and up the slope, and lets it roll back onto the plate.',
    },
  },
};
