// Still Aboard: Earth rides the right-hand pan up to the gallery, Fire and Water are its counterweight
// on the left-hand pan, and Fire leaves that pan by the gale without getting off it: until Fire lands
// somewhere else the rope still counts it, so Earth stays up while Fire hovers on the cap plate that
// opens the gallery door.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, holdAt, until, wait } from '../../kit.mjs';

const rope = (c) => c.ent('rope').s;
const panDown = (c) => rope(c).d >= 8 * TILE - 1; // the left pan at the hall, Earth's pan at the gallery
const panUp = (c) => rope(c).d <= 1;

/** Walk into the gale from the hall floor and ride it to the roof. */
function* upTheGale(c) {
  yield* until(c, () => c.tx <= 11.2, IN_LEFT, 600, 'the gale');
  yield* holdAt(c, 10.5, () => c.me.y < 4.2 * TILE);
}

/** From the top of the gale, drift left out of it and fall onto the left pan, standing at tile x. */
function* ontoThePan(c, x) {
  yield* until(c, () => c.tx < 9.9, IN_LEFT, 300, 'out of the gale over the pan');
  yield* until(c, () => c.me.grounded === 1, c.tx > x + 0.6 ? IN_LEFT : 0, 600, 'landing on the pan');
  yield* until(c, () => Math.abs(c.tx - (x + 0.5)) < 0.15, c.tx > x + 0.5 ? IN_LEFT : IN_RIGHT, 200, 'place on the pan');
}

/** Jump from the pan straight into the gale (never touching the floor) and rise to the roof. */
function* jumpIntoTheGale(c) {
  yield* until(c, () => c.tx >= 10.6, IN_RIGHT | IN_JUMP, 120, 'jumping into the gale');
  yield* holdAt(c, 10.5, () => c.me.y < 4.2 * TILE);
}

/** From the top of the gale, out to the right onto the top corridor. */
function* outToTheCorridor(c) {
  yield* until(c, () => c.me.grounded === 1 && c.tx > 12.6, IN_RIGHT, 400, 'the top corridor');
}

const fire = function* (c) {
  yield* until(c, () => c.has('earthOn'), 0, 600, 'Earth on the lift pan');
  yield* upTheGale(c);
  yield* ontoThePan(c, 9);
  c.flag('fireOnPan');
  yield* until(c, () => panDown(c), 0, 1200, 'the pan to sink to the hall');
  // Off the pan by the wind: the rope still counts Fire until it lands somewhere else.
  yield* jumpIntoTheGale(c);
  yield* holdAt(c, 10.5, () => c.ent('scale').s.on === 1); // hovering on the cap: the gallery door is open
  yield* outToTheCorridor(c);
  c.flag('fireOut');
  yield* until(c, () => c.ent('top_door').s.open >= 3 * TILE - 2, 0, 900, 'the top door');
  yield* go(c, 33);
  yield* go(c, 37);
};

const water = function* (c) {
  yield* until(c, () => c.has('fireOnPan'), 0, 1200, 'Fire on the pan');
  yield* upTheGale(c);
  yield* ontoThePan(c, 8);
  yield* until(c, () => panDown(c), 0, 1200, 'the pan to sink to the hall');
  // Water stays aboard until Earth is through the gallery door, and Fire is out of the gale.
  yield* until(c, () => c.player('earth').x > 29 * TILE && c.has('fireOut'), 0, 1500, 'Earth in the gallery');
  yield* until(c, () => c.tx >= 9.4, IN_RIGHT, 60, 'the edge of the pan');
  yield* jumpIntoTheGale(c);
  yield* outToTheCorridor(c);
  yield* until(c, () => c.ent('top_door').s.open >= 3 * TILE - 2, 0, 900, 'the top door');
  yield* go(c, 33);
  yield* go(c, 35);
};

const earth = function* (c) {
  yield* go(c, 26);
  c.flag('earthOn');
  yield* until(c, () => panDown(c), 0, 2400, 'the lift to reach the gallery');
  yield* until(c, () => c.ent('gallery_door').s.open >= 3 * TILE - 2, 0, 1200, 'the gallery door');
  yield* go(c, 31); // onto the scale: the top door opens
  yield* until(c, () => c.player('fire').x > 34 * TILE && c.player('water').x > 33 * TILE && c.player('water').y > 10 * TILE, 0, 2400, 'Fire and Water in the gallery');
  yield* go(c, 29);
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
      fire: 'Counterweight on the left pan, then leaves it by the gale and hovers on the cap plate that opens the gallery door, still counted on the rope.',
      water: 'The second counterweight: stays aboard the left pan until Earth is through the gallery door.',
      earth: 'Rides the right pan up to the gallery and stands on the scale that opens the top door for the others.',
    },
  },
};
