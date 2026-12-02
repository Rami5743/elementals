// Still Aboard: Earth rides the right-hand pan up to the gallery, Fire and Water are its counterweight
// on the left-hand pan, and Fire leaves that pan by the gale without getting off it: until Fire lands
// somewhere else the rope still counts it, so Earth stays up while Fire hovers on the cap plate that
// opens the gallery door. To bring Earth back down, somebody has to really get off: Water walks onto
// the floor.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, holdAt, until } from '../../kit.mjs';

const rope = (c) => c.ent('rope').s;
const panDown = (c) => rope(c).d >= 8 * TILE - 1; // the left pan at the hall, Earth's pan at the gallery
const panUp = (c) => rope(c).d <= 1;

/** Walk under the gale and jump up into it from the hall floor, then ride it to the roof. */
function* upTheGale(c) {
  yield* go(c, 10.5);
  yield* until(c, () => c.me.y < 14 * TILE, IN_JUMP, 60, 'into the gale');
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
  yield* until(c, () => c.tx >= 10.6 && c.me.y < 15 * TILE, IN_RIGHT | IN_JUMP, 120, 'jumping into the gale');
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
  // Hover on the cap (the gallery door is open) until Earth is back on its pan and has gone down.
  yield* holdAt(c, 10.5, () => panUp(c));
  yield* outToTheCorridor(c);
  c.flag('fireOut');
  yield* go(c, 31);
};

const water = function* (c) {
  yield* until(c, () => c.has('fireOnPan'), 0, 1200, 'Fire on the pan');
  yield* upTheGale(c);
  yield* ontoThePan(c, 8);
  yield* until(c, () => panDown(c), 0, 1200, 'the pan to sink to the hall');
  // Water stays aboard until Earth has been to the scale and is back on its pan ...
  yield* until(c, () => c.has('earthBack'), 0, 2400, 'Earth back on the lift pan');
  // ... and then really gets off: walking onto the floor takes Water's weight off the rope.
  yield* go(c, 11.5);
  yield* until(c, () => c.has('fireOut'), 0, 1200, 'Fire out of the gale');
  yield* upTheGale(c);
  yield* outToTheCorridor(c);
  yield* go(c, 35);
};

const earth = function* (c) {
  yield* go(c, 26);
  c.flag('earthOn');
  yield* until(c, () => panDown(c), 0, 2400, 'the lift to reach the gallery');
  yield* until(c, () => c.ent('gallery_door').s.open >= 3 * TILE - 2, 0, 1200, 'the gallery door');
  yield* go(c, 37); // onto the scale: the top door latches open
  yield* go(c, 26); // back onto the pan while Fire still holds the gallery door
  c.flag('earthBack');
  yield* until(c, () => panUp(c), 0, 2400, 'the lift to come down');
  yield* go(c, 13);
};

// ---- Shortcuts that must fail ----

/** Fire steps off the pan onto the floor and goes up the gale from there: the rope lets go of it. */
const fireWalksOff = function* (c) {
  yield* until(c, () => c.has('earthOn'), 0, 600, 'Earth on the lift pan');
  yield* upTheGale(c);
  yield* ontoThePan(c, 9);
  c.flag('fireOnPan');
  yield* until(c, () => panDown(c), 0, 1200, 'the pan to sink to the hall');
  yield* go(c, 11.5); // onto the hall floor: landed somewhere else
  yield* upTheGale(c);
  yield* holdAt(c, 10.5, () => c.has('earthBack') && panUp(c), 3000);
  yield* outToTheCorridor(c);
  c.flag('fireOut');
  yield* go(c, 31);
};

/** Leave Earth behind: Fire and Water go straight up the gale and along the top corridor. */
const fireStraightUp = function* (c) {
  yield* upTheGale(c);
  yield* outToTheCorridor(c);
  c.flag('fireOut');
  yield* go(c, 31);
};
const waterStraightUp = function* (c) {
  yield* until(c, () => c.has('fireOut'), 0, 600, 'Fire out of the gale');
  yield* upTheGale(c);
  yield* outToTheCorridor(c);
  yield* go(c, 35);
};
const earthWalksHome = function* (c) {
  yield* go(c, 13);
};

/** No counterweight at all: Earth climbs Water's head beside the lift shaft while Fire holds the cap. */
const fireOnCap = function* (c) {
  yield* upTheGale(c);
  yield* holdAt(c, 10.5, () => c.player('earth').x > 30 * TILE, 3000);
  yield* outToTheCorridor(c);
  yield* until(c, () => c.ent('top_door').s.open >= 3 * TILE - 2, 0, 1500, 'the top door');
  yield* go(c, 31);
};
const waterLadder = function* (c) {
  yield* go(c, 26.5);
  c.flag('ladder');
  yield* until(c, () => c.player('earth').x > 30 * TILE, 0, 3000, 'Earth in the gallery');
  yield* upTheGale(c);
  yield* outToTheCorridor(c);
  yield* go(c, 35);
};
const earthClimbs = function* (c) {
  yield* go(c, 24);
  yield* until(c, () => c.has('ladder') && c.ent('gallery_door').s.open >= 3 * TILE - 2, 0, 1500, 'ladder and door');
  // onto Water's head, then the biggest jump there is towards the gallery
  for (let t = 0; t < 40; t++) yield IN_RIGHT | (t < 16 ? IN_JUMP : 0);
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 120, 'on the head');
  for (let t = 0; t < 60; t++) yield IN_RIGHT | (t < 30 ? IN_JUMP : 0);
  yield* until(c, () => c.tx > 30, IN_RIGHT, 300, 'the gallery');
  yield* go(c, 37);
  yield* go(c, 13);
};

export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [
        { name: 'Fire walks off the pan and takes the gale from the floor', scripts: { fire: fireWalksOff, water, earth } },
        { name: 'Fire and Water go straight up the gale and leave Earth in the hall', scripts: { fire: fireStraightUp, water: waterStraightUp, earth: earthWalksHome } },
        { name: 'Earth jumps to the gallery from Water\'s head while Fire holds the cap', scripts: { fire: fireOnCap, water: waterLadder, earth: earthClimbs } },
      ],
    },
  ],
  roles: {
    'fire,water,earth': {
      fire: 'Counterweight on the left pan, then leaves it by the gale and hovers on the cap plate that opens the gallery door, still counted on the rope.',
      water: 'The second counterweight: stays aboard until Earth is back on its pan, then walks off onto the floor so the rope lets Earth down.',
      earth: 'Rides the right pan up to the gallery, latches the top door with the scale, and rides back down to its door in the hall.',
    },
  },
};
