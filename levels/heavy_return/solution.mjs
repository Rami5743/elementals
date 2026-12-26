// Heavy Return: the stone (3 on the rope) outweighs all three light players (2 1/2), and the gale
// lifts everyone but Earth, so Earth must ride up on the lights' weight and then ride back down as
// the stone's counterweight. Plain scripts, sequenced by watching the game.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, gone, until, wait, jump, climbOnto } from '../../kit.mjs';

export const LOFT = 11 * TILE; // feet on the loft
export const YARD = 19 * TILE; // feet in the yard
const P = (c, el) => c.player(el);
export const ptx = (c, el) => {
  const p = P(c, el);
  const w = { fire: 22, water: 22, earth: 26, air: 20 }[el];
  return (p.x + w / 2) / TILE;
};
export const pbot = (c, el) => P(c, el).y + (el === 'air' ? 28 : 30);

/** Ride the gale from the yard to the loft and step off on side `dir` (-1 left, 1 right),
 *  hovering at the top until `ready()` says the landing is clear. */
export function* fly(c, dir, ready = () => true, G = 5.5) {
  const fromLeft = c.tx < G;
  yield* until(c, () => (fromLeft ? c.tx >= G - 0.15 : c.tx <= G + 0.15), fromLeft ? IN_RIGHT : IN_LEFT, 900, 'into the tunnel under the gale');
  yield* until(c, () => c.bottom < 17 * TILE, IN_JUMP, 60, 'jump up into the wind');
  yield* until(c, () => c.bottom <= 10.6 * TILE, 0, 600, 'rise up the gale');
  yield* until(c, ready, 0, 4000, 'the landing to clear');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= LOFT - 2 && c.bottom <= LOFT + 40 && (dir < 0 ? c.tx < G - 0.6 : c.tx > G + 0.6), dir < 0 ? IN_LEFT : IN_RIGHT, 300, 'step off the gale');
}

export const hatchOpen = (c) => c.ent('hatch').s.open >= 8 * TILE - 8;
export const inPit = (c, el) => pbot(c, el) === 14 * TILE && ptx(c, el) > 11 && ptx(c, el) < 19;

export function* waterStart(c) {
  yield* until(c, () => gone(c, 'flames'), IN_LEFT, 600, 'the flames to go out');
  yield* until(c, () => c.ent('lamp').s.on === 1, 0, 900, 'Fire to light the lamp');
  yield* fly(c, -1);
  yield* go(c, 1); // far end of Earth's counterweight pan
}
export function* waterRest(c) {
  yield* until(c, () => c.bottom === YARD, 0, 900, 'ride down');
  yield* until(c, () => pbot(c, 'fire') < 12 * TILE, 0, 900, 'Fire and Air off the pan');
  yield* go(c, 3);
  yield* jump(c, 0); // Water's gem up the empty shaft
  yield* go(c, 1);
  yield* until(c, () => inPit(c, 'fire'), 0, 5000, 'Fire home');
  yield* fly(c, 1);
  yield* go(c, 12);
}
function* water(c) { yield* waterStart(c); yield* waterRest(c); }

export function* fireStart(c) {
  yield* go(c, 9);
  yield* jump(c, 0); // Fire's gem over the stone rope's pan
  yield* go(c, 13); // the lamp starts the gale
  yield* until(c, () => gone(c, 'flames') && pbot(c, 'water') < 12 * TILE, 0, 900, 'Water up the gale');
  yield* fly(c, -1);
  yield* go(c, 2);
}
export function* fireRest(c) {
  yield* until(c, () => c.bottom === YARD, 0, 900, 'ride down');
  yield* until(c, () => pbot(c, 'air') < 12 * TILE, 0, 900, 'Air up the gale');
  yield* fly(c, 1);
  yield* go(c, 7); // onto the stone rope's pan beside Air and Earth
  yield* until(c, () => c.bottom === YARD && hatchOpen(c), 0, 900, 'ride down and the hatch');
  // step off into the gale: without me the stone takes Earth and Air back up
  yield* fly(c, 1, () => inPit(c, 'air') && inPit(c, 'earth'));
  yield* go(c, 14);
}
function* fire(c) { yield* fireStart(c); yield* fireRest(c); }

export function* airStart(c) {
  yield* until(c, () => pbot(c, 'fire') < 12 * TILE && ptx(c, 'fire') < 6, 0, 1200, 'Fire up the gale');
  yield* fly(c, -1);
  yield* go(c, 3);
}
export function* airRest(c) {
  yield* until(c, () => c.bottom === YARD, 0, 900, 'ride down');
  yield* fly(c, 1);
  yield* go(c, 8);
  yield* until(c, () => hatchOpen(c), 0, 1200, 'the hatch');
  yield* until(c, () => c.bottom < 14 * TILE, 0, 1200, 'the pan to start back up');
  yield* until(c, () => c.bottom === LOFT && c.me.grounded === 1, 0, 600, 'back at the loft');
  yield* until(c, () => inPit(c, 'earth') && ptx(c, 'earth') > 17, 0, 900, 'Earth ahead');
  yield* go(c, 15);
  yield* jump(c, 0); // Air's gem, up out of the pit through the open hatch
  yield* go(c, 16);
}
function* air(c) { yield* airStart(c); yield* airRest(c); }

export function* earthStart(c) {
  yield* go(c, 23); // onto his pan in the yard
  yield* until(c, () => c.bottom === LOFT, 0, 1500, 'the lights to pull me up');
}
export function* earthRest(c) {
  yield* go(c, 21);
  yield* jump(c, -1, { steerUntil: 19.4 }); // over the far gale's shaft
  yield* go(c, 13);
  yield* jump(c, 0); // Earth's gem over the shut hatch
  yield* go(c, 9); // over the shut hatch onto the stone rope's pan, far end
  yield* until(c, () => c.bottom === YARD, 0, 1500, 'ride down with the stone going up');
  yield* until(c, () => c.bottom === LOFT, 0, 1500, 'the stone to bring me back');
  yield* go(c, 18);
}
function* earth(c) { yield* earthStart(c); yield* earthRest(c); }

// ---- Shortcuts that must fail ----

/** The three lights fly up and load the stone rope's pan themselves: 2 1/2 against the stone's 3. */
const lightsOnStoneRope = {
  water: function* (c) {
    yield* until(c, () => gone(c, 'flames'), IN_LEFT, 600, 'the flames to go out');
    yield* until(c, () => c.ent('lamp').s.on === 1, 0, 900, 'the lamp');
    yield* fly(c, 1);
    yield* go(c, 9);
    yield* until(c, () => hatchOpen(c), 0, 2500, 'the hatch to open with three lights on the pan');
    yield* go(c, 12);
  },
  fire: function* (c) {
    yield* go(c, 13);
    yield* until(c, () => pbot(c, 'water') < 12 * TILE, 0, 900, 'Water up');
    yield* fly(c, 1);
    yield* go(c, 8);
    yield* until(c, () => hatchOpen(c), 0, 2500, 'the hatch to open with three lights on the pan');
    yield* go(c, 14);
  },
  air: function* (c) {
    yield* until(c, () => pbot(c, 'fire') < 12 * TILE && ptx(c, 'fire') > 6, 0, 1500, 'Fire up');
    yield* fly(c, 1);
    yield* go(c, 7);
    yield* until(c, () => hatchOpen(c), 0, 2500, 'the hatch to open with three lights on the pan');
    yield* go(c, 16);
  },
  earth: function* (c) {
    yield* until(c, () => hatchOpen(c), 0, 3000, 'the hatch');
  },
};

/** Earth stands on Air's head at the tunnel mouth and she carries him into the gale; then he tries
 *  jumping up the shaft on his own. */
const earthRidesTheGale = {
  water: function* (c) {
    yield* until(c, () => gone(c, 'flames'), IN_LEFT, 600, 'the flames to go out');
    yield* until(c, () => c.ent('lamp').s.on === 1, 0, 900, 'the lamp');
    yield* fly(c, 1); yield* go(c, 9);
  },
  fire: function* (c) {
    yield* go(c, 13);
    yield* until(c, () => pbot(c, 'water') < 12 * TILE, 0, 900, 'Water up');
    yield* fly(c, 1); yield* go(c, 8);
  },
  air: function* (c) {
    yield* until(c, () => gone(c, 'flames') && c.ent('lamp').s.on === 1 && pbot(c, 'fire') === LOFT && ptx(c, 'fire') > 7, 0, 1500, 'the way clear');
    yield* go(c, 7.5);
    c.flag('air_ready');
    yield* until(c, () => c.has('earth_on_air'), 0, 2000, 'Earth on her head');
    yield* until(c, () => c.tx <= 5.6, IN_LEFT, 300, 'into the tunnel');
    yield* until(c, () => c.bottom < 17 * TILE, IN_JUMP, 60, 'jump into the wind');
    yield* until(c, () => c.bottom <= 10.6 * TILE, 0, 600, 'rise');
    yield* go(c, 16);
  },
  earth: function* (c) {
    yield* until(c, () => c.has('air_ready'), 0, 1500, 'Air at the tunnel');
    yield* climbOnto(c, 'air', 1);
    c.flag('earth_on_air');
    yield* until(c, () => c.tx <= 6.5, IN_LEFT, 300, 'riding Air in');
    yield* until(c, () => c.tx <= 5.7 && c.tx >= 5.3, IN_LEFT, 300, 'into the gale myself');
    for (let i = 0; i < 4; i++) yield* jump(c, 0);
    yield* until(c, () => c.bottom <= LOFT, 0, 300, 'Earth to reach the loft by the gale');
  },
};

/** Earth, pulled up honestly, drops down the stone's shaft through its plate while the lights sit
 *  on the stone rope's pan (it cannot move without him). */
const earthDropsPastThePlate = {
  water: function* (c) { yield* waterStart(c); yield* until(c, () => c.bottom === YARD, 0, 900, 'ride down'); },
  fire: function* (c) { yield* fireStart(c); yield* until(c, () => c.bottom === YARD, 0, 900, 'ride down'); yield* fly(c, 1); yield* go(c, 8); yield* until(c, () => hatchOpen(c), 0, 3000, 'the hatch'); },
  air: function* (c) { yield* airStart(c); yield* until(c, () => c.bottom === YARD, 0, 900, 'ride down'); yield* fly(c, 1); yield* go(c, 7); yield* until(c, () => hatchOpen(c), 0, 3000, 'the hatch'); },
  earth: function* (c) {
    yield* earthStart(c);
    yield* go(c, 33); // over Earth's own (raised) pan to the stone shaft, and down it onto the stone
    yield* until(c, () => hatchOpen(c), 0, 1200, 'the hatch to open from Earth falling through the plate');
  },
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'the three lights load the stone rope without Earth', scripts: lightsOnStoneRope, maxTicks: 3000 },
        { name: 'Earth rides up the gale on Air\'s head', scripts: earthRidesTheGale, maxTicks: 3000 },
        { name: 'Earth drops down the stone shaft through its plate', scripts: earthDropsPastThePlate, maxTicks: 3000 },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Lights the lamp that starts the gale, and is one of the weights on both ropes.',
      water: 'Puts out the flames in the gale\'s tunnel, and is one of the three lights that pull Earth up.',
      earth: 'Rides up on the lights\' weight, then back down as the stone\'s counterweight: the only weight that can send it up.',
      air: 'Her half casts the vote that lifts Earth, and she rides the empty pan down to raise the bridge home.',
    },
  },
};
