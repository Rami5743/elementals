// Still Aboard: the gallery door needs two hands at once, the cap at the top of the gale and the plank
// held level by exactly one light body, and Earth's lift needs one light body on the rope. Two light
// players, three jobs: the one who flies up to the cap has to take off from the rope's pan, which goes
// on counting a flier until it lands, never from the plank, which lets go of a flier at once.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, holdAt, until } from '../../kit.mjs';

const rope = (c) => c.ent('rope').s;
const panDown = (c) => rope(c).d >= 12 * TILE - 1; // the near pan at the hall, Earth's pan at the gallery
const doorOpen = (c) => c.ent('gallery_door').s.open >= 3 * TILE - 2;
const topOpen = (c) => c.ent('top_door').s.open >= 3 * TILE - 2;
const earthIn = (c) => c.player('earth').x > 30 * TILE;

/** Jump straight up from under the gale and ride it to the roof. */
function* upTheGale(c, x = 10.5) {
  yield* go(c, x);
  yield* until(c, () => c.me.y < 14 * TILE, IN_JUMP, 60, 'into the gale');
  yield* holdAt(c, 10.5, () => c.me.y < 4.2 * TILE);
}

/** From the top of the gale, drift left out of it and fall onto the near pan, standing at tile x. */
function* ontoThePan(c, x) {
  yield* until(c, () => c.tx < 9.9, IN_LEFT, 300, 'out of the gale over the pan');
  yield* until(c, () => c.me.grounded === 1, c.tx > x + 0.6 ? IN_LEFT : 0, 600, 'landing on the pan');
  yield* until(c, () => Math.abs(c.tx - (x + 0.5)) < 0.15, c.tx > x + 0.5 ? IN_LEFT : IN_RIGHT, 200, 'place on the pan');
}

/** Jump from beside the gale's foot straight into it and rise to the roof. */
function* jumpIntoTheGale(c, dir = IN_RIGHT) {
  yield* until(c, () => c.tx >= 10.1 && c.tx <= 11.9 && c.me.y < 15 * TILE, dir | IN_JUMP, 120, 'jumping into the gale');
  yield* holdAt(c, 10.5, () => c.me.y < 4.2 * TILE);
}

/** From the top of the gale, out to the right onto the top corridor. */
function* outToTheCorridor(c) {
  yield* until(c, () => c.me.grounded === 1 && c.tx > 12.6, IN_RIGHT, 400, 'the top corridor');
}

/** Onto the near half of the plank (one hop up from the gale's foot). */
function* ontoThePlank(c) {
  yield* until(c, () => c.tx >= 12.9 && c.me.grounded === 1 && c.bottom <= 18 * TILE + 1, IN_RIGHT | (c.tx < 12 ? IN_JUMP : 0), 200, 'the plank');
  yield* until(c, () => c.tx >= 13.2, IN_RIGHT, 60, 'the near end of the plank');
}

/** Off the plank to the gale's foot, then up the gale and along the top corridor to tile x. */
function* offThePlankAndHome(c, x) {
  yield* until(c, () => c.tx < 11.6 && c.me.grounded === 1, IN_LEFT, 120, 'off the plank');
  yield* upTheGale(c);
  yield* outToTheCorridor(c);
  yield* until(c, () => topOpen(c), 0, 900, 'the top door');
  yield* go(c, x);
}

// ---- The intended solution ----

const fire = function* (c) {
  yield* ontoThePlank(c); // alone on the near end, Fire balances the crate: the plank is level
  c.flag('plankHeld');
  yield* until(c, () => earthIn(c) && c.has('waterOut'), 0, 4000, 'Earth in the gallery');
  yield* offThePlankAndHome(c, 32);
};

const water = function* (c) {
  yield* until(c, () => c.has('earthOn') && c.has('plankHeld'), 0, 600, 'Earth on the lift, Fire on the plank');
  yield* upTheGale(c);
  yield* ontoThePan(c, 9); // Water alone outweighs Earth on its geared pan
  yield* until(c, () => panDown(c), 0, 3000, 'the pan to sink to the hall');
  // Off the pan by the wind: the rope still counts Water until she lands somewhere else.
  yield* jumpIntoTheGale(c);
  yield* holdAt(c, 10.5, () => earthIn(c)); // on the cap until Earth is through
  yield* outToTheCorridor(c);
  c.flag('waterOut');
  yield* until(c, () => topOpen(c), 0, 900, 'the top door');
  yield* go(c, 35);
};

const earth = function* (c) {
  yield* go(c, 26);
  c.flag('earthOn');
  yield* until(c, () => panDown(c), 0, 3000, 'the lift to reach the gallery');
  yield* until(c, () => doorOpen(c), 0, 1500, 'the gallery door');
  yield* go(c, 37); // the scale holds the top door open ...
  const through = (e) => c.player(e).x > 23.5 * TILE && c.player(e).y < 7 * TILE;
  yield* until(c, () => through('fire') && through('water'), 0, 4000, 'Fire and Water through the top door');
  yield* go(c, 29); // ... until both are through
};

// ---- Shortcuts that must fail ----

/** The obvious plan: both light players on the rope, Water flies to the cap. Nobody holds the plank. */
const fireRidesToo = function* (c) {
  yield* until(c, () => c.has('earthOn'), 0, 600, 'Earth on the lift');
  yield* upTheGale(c, 11); // straight up from where Fire stands
  yield* ontoThePan(c, 8);
  c.flag('fireOnPan');
  yield* until(c, () => c.has('waterOut'), 0, 6000, 'Water out of the gale');
  yield* jumpIntoTheGale(c);
  yield* outToTheCorridor(c);
  yield* go(c, 32);
};
const waterFliesFromFullPan = function* (c) {
  yield* until(c, () => c.has('fireOnPan'), 0, 3000, 'Fire on the pan');
  yield* upTheGale(c);
  yield* ontoThePan(c, 9); // down the shaft onto the sunk pan beside Fire
  yield* until(c, () => panDown(c), 0, 3000, 'the pan at the hall');
  yield* jumpIntoTheGale(c);
  yield* holdAt(c, 10.5, () => earthIn(c), 6000);
  yield* outToTheCorridor(c);
  c.flag('waterOut');
  yield* go(c, 35);
};

/** The jobs the wrong way round: Fire weighs the rope, Water holds the plank and flies from it. */
const fireWeighsTheRope = function* (c) {
  yield* until(c, () => c.has('earthOn') && c.has('plankHeld'), 0, 600, 'Earth on the lift, Water on the plank');
  yield* upTheGale(c);
  yield* ontoThePan(c, 9);
  yield* until(c, () => earthIn(c), 0, 4000, 'Earth in the gallery');
  yield* jumpIntoTheGale(c);
  yield* outToTheCorridor(c);
  yield* go(c, 32);
};
const waterFliesFromPlank = function* (c) {
  yield* go(c, 11.4); // Fire has gone up; the foot is free
  yield* until(c, () => c.player('fire').y < 14 * TILE || c.state.tick > 30, 0, 60, 'a moment');
  yield* ontoThePlank(c);
  c.flag('plankHeld');
  yield* until(c, () => panDown(c), 0, 3000, 'Earth up');
  yield* jumpIntoTheGale(c, IN_LEFT); // the plank lets go of Water at once
  yield* holdAt(c, 10.5, () => earthIn(c), 6000);
  yield* outToTheCorridor(c);
  yield* go(c, 35);
};

/** Water steps off the pan onto the floor and takes the gale from there: the rope lets go of her. */
const waterWalksOff = function* (c) {
  yield* until(c, () => c.has('earthOn') && c.has('plankHeld'), 0, 600, 'Earth on the lift, Fire on the plank');
  yield* upTheGale(c);
  yield* ontoThePan(c, 9);
  yield* until(c, () => panDown(c), 0, 3000, 'the pan to sink to the hall');
  yield* go(c, 11); // onto the floor at the gale's foot: landed somewhere else
  yield* upTheGale(c);
  yield* holdAt(c, 10.5, () => earthIn(c), 6000);
  yield* outToTheCorridor(c);
  c.flag('waterOut');
  yield* go(c, 35);
};

export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [
        { name: 'both light players on the rope, Water flies to the cap, nobody on the plank', scripts: { fire: fireRidesToo, water: waterFliesFromFullPan, earth } },
        { name: 'Fire weighs the rope, Water holds the plank and flies to the cap from it', scripts: { fire: fireWeighsTheRope, water: waterFliesFromPlank, earth } },
        { name: 'Water walks off the pan and takes the gale from the floor', scripts: { fire, water: waterWalksOff, earth } },
      ],
    },
  ],
  roles: {
    'fire,water,earth': {
      fire: 'Stands alone on the near end of the plank, the only weight that holds it level.',
      water: "The rope's weight: rides the near pan down, then leaves it by the gale and hovers on the cap, still counted on the rope.",
      earth: 'Rides the lift to the gallery, and latches the top door open with the scale for the others.',
    },
  },
};
