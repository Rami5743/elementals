// Sieve Shaft: flames across the lift shaft stop every rider but Water, and Water puts them out.
import { IN_LEFT, IN_RIGHT, TILE, go, until, interact, wait, jump } from '../../kit.mjs';

const gemTaken = (c, el) => c.world.ents.some((e, i) => e.type === 'gem' && e.def.element === el && c.state.ents[i].gone === 1);

const TOP = 4 * TILE;      // lift platform y at the top stop
const BOT = 19 * TILE;     // lift platform y at the bottom stop (a pit two deep below it)
const liftY = (c) => c.ent('lift').s.y;
const open = (c, id) => c.ent(id).s.open >= 90;
const flamesGone = (c) => c.ent('flames').s.gone === 1;
const W = 1800;

/** board the lift from the left when it stands at a stop, then stand still on it */
function* board(c, stopY, what) {
  yield* until(c, () => Math.abs(liftY(c) - stopY) < 1, 0, 3000, `the lift at ${what}`);
  yield* until(c, () => Math.abs(c.cx - (20 * TILE + 16)) < 4, IN_RIGHT, 120, 'onto the lift');
}

const fire = function* (c) {
  yield* go(c, 18);
  yield* board(c, TOP, 'the top');
  // ride down: the flames take Fire off the platform
  yield* until(c, () => c.bottom === 11 * TILE && c.me.grounded === 1 && liftY(c) > 12 * TILE, 0, 600, 'set down on the flames');
  yield* go(c, 27);                                  // the gem in the loft's far corner
  yield* jump(c, 0);
  yield* go(c, 26);                                  // at the lever
  yield* interact(c);                                // Earth's door opens, the loft door shuts
  yield* until(c, () => c.player('earth').x > 7 * TILE, 0, W, 'Earth out of his cell');
  yield* interact(c);                                // loft door opens again (Earth's door shuts)
  yield* go(c, 21.4);                                // wait by the shaft for the platform to be below the flames
  yield* until(c, () => liftY(c) > 13 * TILE && c.player('earth').x < 19.5 * TILE, 0, W, 'the platform below the flames, and Earth off it');
  yield* go(c, 20);                                  // back onto the flames, to be picked up
  yield* until(c, () => c.bottom === TOP && c.me.grounded === 1, 0, W, 'carried up to the top');
  yield* go(c, 36);
};

const earth = function* (c) {
  yield* until(c, () => open(c, 'earthgate'), 0, W, 'his cell door');
  yield* go(c, 18);
  yield* board(c, BOT, 'the bottom');
  // ride up: the flames stop the platform under them
  yield* until(c, () => c.me.grounded === 1 && Math.abs(c.bottom - (13 * TILE - 2)) < 3, 0, 600, 'stopped under the flames');
  yield* go(c, 15);                                  // the gem under the cellar roof
  yield* jump(c, 0, { hold: 8 });
  yield* go(c, 17);                                  // on the post: Water's cell opens
  yield* until(c, () => c.player('water').x > 6 * TILE, 0, W, 'Water out of her cell');
  yield* until(c, () => c.tx < 14.6, IN_LEFT, 200, 'into the chute');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * TILE, 0, 200, 'down the chute');
  yield* until(c, () => flamesGone(c), 0, W, 'the flames out');
  yield* go(c, 18);
  yield* until(c, () => c.player('water').x < 19 * TILE && c.player('water').grounded === 1, 0, W, 'Water off the lift');
  yield* board(c, BOT, 'the bottom');
  yield* until(c, () => c.bottom === TOP && c.me.grounded === 1, 0, W, 'up to the top');
  yield* go(c, 33);
};

const water = function* (c) {
  yield* until(c, () => open(c, 'cellgate'), 0, W, 'her cell door');
  yield* go(c, 18);
  yield* until(c, () => (c.player('fire').y + 30) !== TOP || c.player('fire').x > 21 * TILE, 0, W, 'Fire clear');
  yield* board(c, TOP, 'the top');
  yield* until(c, () => c.bottom === BOT && c.me.grounded === 1, 0, 900, 'down to the bottom');
  yield* go(c, 8);                                   // the gem over the bottom hall
  yield* jump(c, 0);
  yield* go(c, 16);
  yield* until(c, () => c.player('earth').y < 10 * TILE, 0, W, 'Earth on his way up');
  yield* go(c, 18);
  yield* board(c, BOT, 'the bottom');
  yield* until(c, () => c.bottom === TOP && c.me.grounded === 1, 0, W, 'up to the top');
  yield* go(c, 30);
};

export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth': {
      fire: 'Rides down onto the flames to the loft lever that frees Earth.',
      earth: 'Rides up until the flames stop him at the post that frees Water.',
      water: 'Rides last, and puts the flames out on the way down.',
    },
  },
};
