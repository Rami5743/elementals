// Firebreak: flames across the lift shaft stop every rider but Water, and Water puts them out.
// The loop lift never stops anywhere but the top and the bottom; the flames make the only other
// landings: a rider going up stalls under them (the cellar, left), a rider coming down is set on
// top of them (the loft, right). Water ends both the moment the lift carries her into them.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, interact, wait, jump } from '../../kit.mjs';

export const TOP = 4 * TILE;   // lift platform y at the top stop
export const BOT = 19 * TILE;  // lift platform y at the bottom stop (a pit two deep below it)
export const liftY = (c) => c.ent('lift').s.y;
export const isOpen = (c, id) => c.ent(id).s.open >= 90;
export const flamesGone = (c) => c.ent('flames').s.gone === 1;
export const leverOn = (c) => c.ent('lever').s.on === 1;
const W = 3000;

/** Board the lift from the left when it stands at a stop, then stand still on it. */
export function* board(c, stopY, what) {
  yield* until(c, () => Math.abs(liftY(c) - stopY) < 1, 0, W, `the lift at ${what}`);
  yield* until(c, () => Math.abs(c.cx - (20 * TILE + 16)) < 4, IN_RIGHT, 120, 'onto the lift');
}
/** Ride until standing at the top stop. */
export function* rideToTop(c) {
  yield* until(c, () => c.bottom === TOP && c.me.grounded === 1, 0, W, 'up to the top');
}

// ---- Fire -------------------------------------------------------------------------------------
/** From the top hall, ride down: the flames take Fire off the platform. Into the loft. */
export function* fireDownToLoft(c) {
  yield* go(c, 18);
  yield* board(c, TOP, 'the top');
  yield* until(c, () => c.bottom === 11 * TILE && c.me.grounded === 1 && liftY(c) > 12 * TILE, 0, 900, 'set down on the flames');
  yield* go(c, 27);                                  // the gem in the loft's far corner
  yield* jump(c, 0);
}
/** Back onto the flames while the platform is below them, to be picked up and carried to the top. */
export function* fireUpFromFlames(c) {
  yield* go(c, 21.4);
  yield* until(c, () => liftY(c) > 13 * TILE && !(c.player('earth').y < 13 * TILE && c.player('earth').x > 19.5 * TILE), 0, W, 'the platform below the flames');
  yield* go(c, 20);
  yield* rideToTop(c);
}
const fire = function* (c) {
  yield* fireDownToLoft(c);
  yield* go(c, 26);
  yield* interact(c);                                // Earth's door opens; the loft door shuts behind Fire
  yield* until(c, () => c.player('earth').x > 7 * TILE, 0, W, 'Earth out of his cell');
  yield* interact(c);                                // the loft door opens again; Earth's door shuts
  yield* fireUpFromFlames(c);
  yield* go(c, 36);
};

// ---- Earth ------------------------------------------------------------------------------------
/** From the bottom hall, ride up: the flames stop the platform under them. Into the cellar. */
export function* earthUpToCellar(c) {
  yield* go(c, 18);
  yield* board(c, BOT, 'the bottom');
  yield* until(c, () => c.me.grounded === 1 && Math.abs(c.bottom - (13 * TILE - 2)) < 3, 0, 900, 'stopped under the flames');
  yield* go(c, 19);
}
/** From the cellar, down the chute to the bottom hall. */
export function* earthDownChute(c) {
  yield* until(c, () => c.tx < 14.6, IN_LEFT, 300, 'into the chute');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * TILE, 0, 300, 'down the chute');
}
const earth = function* (c) {
  yield* until(c, () => isOpen(c, 'earthgate'), 0, W, 'his cell door');
  yield* earthUpToCellar(c);
  yield* go(c, 15);                                  // the gem under the cellar roof
  yield* jump(c, 0, { hold: 8 });
  yield* go(c, 17);                                  // on the post: Water's cell opens
  yield* until(c, () => c.player('water').x > 6 * TILE, 0, W, 'Water out of her cell');
  yield* earthDownChute(c);
  yield* until(c, () => flamesGone(c), 0, W, 'the flames out');
  yield* go(c, 18);
  yield* until(c, () => c.player('water').x < 19 * TILE && c.player('water').grounded === 1, 0, W, 'Water off the lift');
  yield* board(c, BOT, 'the bottom');
  yield* rideToTop(c);
  yield* go(c, 33);
};

// ---- Water ------------------------------------------------------------------------------------
/** Out of the cell and down the shaft: the flames go out as she meets them. */
export function* waterDown(c) {
  yield* until(c, () => isOpen(c, 'cellgate'), 0, W, 'her cell door');
  yield* go(c, 18);
  yield* until(c, () => (c.player('fire').y + 30) !== TOP || c.player('fire').x > 21 * TILE, 0, W, 'Fire clear');
  yield* board(c, TOP, 'the top');
  yield* until(c, () => c.bottom === BOT && c.me.grounded === 1, 0, 900, 'down to the bottom');
}
const water = function* (c) {
  yield* waterDown(c);
  yield* go(c, 8);                                   // the gem over the bottom hall
  yield* jump(c, 0);
  yield* go(c, 16);
  yield* until(c, () => c.player('earth').y < 10 * TILE, 0, W, 'Earth on his way up');
  yield* go(c, 18);
  yield* board(c, BOT, 'the bottom');
  yield* rideToTop(c);
  yield* go(c, 30);
};

// ---- Shortcuts that must fail -----------------------------------------------------------------
// Each is a complete attempt: if its block were missing, it would finish the level.

/** Water is the one the flames cannot stop: she goes first, rides down and clears the shaft. Then
 *  Fire rides down and up, Earth (if anyone let him out) rides up. Her cell is shut until Earth
 *  stands on the post, so she never reaches the lift. */
const waterFirst = function* (c) {
  yield* go(c, 18, { max: 400 });
  yield* board(c, TOP, 'the top');
  yield* until(c, () => c.bottom === BOT && c.me.grounded === 1, 0, 900, 'down to the bottom');
  yield* go(c, 16);
  yield* board(c, BOT, 'the bottom');
  yield* rideToTop(c);
  yield* go(c, 30);
};
const fireAfterWater = function* (c) {
  yield* until(c, () => flamesGone(c), 0, 1500, 'the flames out');
  yield* go(c, 36);
};
const earthAfterWater = function* (c) {
  yield* until(c, () => flamesGone(c), 0, 1500, 'the flames out');
  yield* go(c, 18);
  yield* board(c, BOT, 'the bottom');
  yield* rideToTop(c);
  yield* go(c, 33);
};
/** Earth climbs the cellar chute from the bottom hall to the post, instead of riding up to it and
 *  being stopped by the flames. The chute is four tiles of sheer wall: nobody jumps it. */
const earthClimbsChute = function* (c) {
  yield* until(c, () => isOpen(c, 'earthgate'), 0, W, 'his cell door');
  yield* go(c, 14);
  for (let k = 0; k < 8 && c.bottom > 13 * TILE; k++) { yield* jump(c, 0); yield* wait(c, 6); }
  yield* until(c, () => c.bottom <= 13 * TILE, IN_JUMP, 120, 'Earth up the chute');
  yield* go(c, 17);
  yield* until(c, () => c.player('water').x > 6 * TILE, 0, W, 'Water out of her cell');
  yield* earthDownChute(c);
  yield* until(c, () => flamesGone(c), 0, W, 'the flames out');
  yield* go(c, 18);
  yield* board(c, BOT, 'the bottom');
  yield* rideToTop(c);
  yield* go(c, 33);
};

export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [
        { name: 'Water goes first to clear the flames', scripts: { fire: fireAfterWater, water: waterFirst, earth: earthAfterWater } },
        { name: 'Earth climbs the cellar chute to the post instead of riding', scripts: { fire, water, earth: earthClimbsChute } },
      ],
    },
  ],
  roles: {
    'fire,water,earth': {
      fire: 'Rides down onto the flames to the loft lever that lets Earth out, and throws it back to get out himself.',
      earth: 'Rides up until the flames stop him at the post that lets Water out.',
      water: 'Rides last, and puts the flames out on the way down.',
    },
  },
};
