// Fly Ball: Earth winds the stone to the far end of the belt; Fire turns the belt round and
// outruns the stone to the bottom of the drop, where it falls on his head, then wades it
// across the lava to the scale. Written as each player's steps (docs/SOLUTIONS.md).
import { FOREVER, IN_INTERACT, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, goHome, until, wait } from '../../kit.mjs';

const BUTTON = 12;          // the timed button that turns the belt toward the drop
const HURDLES = [17, 22];   // the two kerbs in Fire's lane
const WELL = 29;            // the drop column, where Fire stands in the lava to catch

const stone = (c) => c.ent('stone').s;
const onLiftTop = (c) => Math.abs(stone(c).x - WELL * TILE) < 8 && stone(c).y < 12.5 * TILE;
const atFarEnd = (c) => stone(c).x <= 4.3 * TILE && stone(c).y < 12.5 * TILE;
const onHead = (c, who) => {
  const p = who ? c.player(who) : c.me;
  const s = stone(c);
  return Math.abs(s.y + 30 - p.y) < 6 && Math.abs(s.x + 16 - (p.x + 11)) < 22;
};
const scaleDown = (c) => c.ent('scale').s.on === 1;

/** A full-height jump straight up, from standing (releases Jump first: it is edge-triggered). */
function* hopUp(c) {
  yield* wait(c, 3, 0);
  for (let t = 0; t < 16; t++) yield IN_JUMP;
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
}

/** Run along the lane to tile x (either way), hopping each kerb, until the centre reaches it. */
function* dash(c, x) {
  let held = 0;
  const goal = x * TILE + TILE / 2;
  for (let t = 0; t < 900 && Math.abs(c.cx - goal) > 4; t++) {
    const dir = goal > c.cx ? 1 : -1;
    const front = c.cx + dir * 11;
    const ahead = HURDLES.some((h) => {
      const edge = dir > 0 ? h * TILE - front : front - (h + 1) * TILE;
      return edge < 30 && edge > -2;
    });
    let bits = dir > 0 ? IN_RIGHT : IN_LEFT;
    if (ahead && c.me.grounded === 1 && held === 0) held = 12;
    if (held > 0) { bits |= IN_JUMP; held--; }
    yield bits;
  }
}

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Going down to my lane through the lava',
    done: (c) => c.me.y > 14 * TILE,
    *run(c) {
      yield* until(c, () => c.me.y > 14 * TILE, IN_LEFT, 600, 'the shaft');
      yield* until(c, () => c.me.grounded === 1, 0, 200, 'the lane floor');
    },
  },
  {
    say: 'Holding the gallery door open for you',
    done: (c) => c.player('earth').x > 16.5 * TILE,
    *run(c) {
      yield* go(c, 3);
      yield* until(c, () => c.player('earth').x > 16.5 * TILE, 0, FOREVER, 'Earth to get through');
    },
  },
  {
    say: 'Taking my gem',
    done: (c) => c.ent('fire_gem').s.gone === 1,
    *run(c) {
      yield* go(c, 7);
      yield* hopUp(c);
    },
  },
  {
    say: 'Waiting for the stone to reach the far end of the belt',
    undoable: true,
    done: (c) => atFarEnd(c) || onHead(c) || scaleDown(c) || c.ent('send').s.on === 1,
    *run(c) {
      if (c.me.y > 14 * TILE) yield* dash(c, BUTTON);
      yield* go(c, BUTTON);
      yield* until(c, () => atFarEnd(c), 0, FOREVER, 'the stone at the far end');
    },
  },
  {
    say: 'Turning the belt round',
    undoable: true,
    done: (c) => c.ent('send').s.on === 1 || onHead(c) || scaleDown(c),
    *run(c) {
      if (c.me.y > 14 * TILE) yield* dash(c, BUTTON);
      yield* go(c, BUTTON);
      yield* until(c, () => c.ent('send').s.on === 1, IN_INTERACT, 10, 'the button');
    },
  },
  {
    say: 'Racing the stone to the drop',
    undoable: true,
    done: (c) => onHead(c) || scaleDown(c),
    *run(c) {
      yield* dash(c, WELL);
      yield* until(c, () => onHead(c) || c.ent('send').s.on === 0, 0, 600, 'the stone to land on me');
    },
  },
  {
    say: 'Wading the stone over the lava to the scale',
    done: (c) => scaleDown(c),
    *run(c) {
      yield* until(c, () => scaleDown(c), IN_RIGHT, 400, 'the lintel to take the stone');
    },
  },
  {
    say: 'Riding the updraft up to the corridor',
    done: (c) => c.me.y < 15.5 * TILE || c.me.y < 13.5 * TILE,
    *run(c) {
      yield* until(c, () => c.me.y < 14.3 * TILE, IN_RIGHT, 300, 'the top of the updraft');
      yield* until(c, () => c.me.grounded === 1 && c.me.x < (WELL + 6.9) * TILE, IN_LEFT, 120, 'the shelf');
    },
  },
  {
    say: 'Waiting at the end of the corridor for the lift to sink',
    done: (c) => c.me.y > 16 * TILE || c.me.y < 13.5 * TILE,
    *run(c) {
      yield* go(c, WELL + 1.6);
      yield* until(c, () => c.ent('lift').s.d === 0, 0, FOREVER, 'the lift at the bottom');
      yield* until(c, () => c.cx < (WELL + 0.6) * TILE, IN_LEFT, 120, 'the well');
      yield* until(c, () => c.me.grounded === 1, 0, 120, 'the lava');
    },
  },
  {
    say: 'Riding the lift up',
    done: (c) => c.me.y < 12.5 * TILE && c.me.grounded === 1,
    *run(c) {
      if (c.me.y > 16 * TILE) yield* go(c, WELL, { tol: 3 });
      yield* until(c, () => c.me.y < 12.5 * TILE && c.ent('lift').s.d >= 224, 0, FOREVER, 'the lift at the top');
    },
  },
  {
    say: 'Riding the belt home',
    done: (c) => c.me.y < 11 * TILE,
    *run(c) {
      yield* until(c, () => c.cx < 5 * TILE, IN_LEFT, 300, 'the far end of the belt');
      yield* until(c, () => c.me.y < 11 * TILE && c.me.grounded === 1, IN_JUMP | IN_LEFT, 120, 'the grating');
    },
  },
  goHome(7),
];

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Waiting at the gallery door',
    done: (c) => c.me.x > 16.5 * TILE,
    *run(c) {
      yield* go(c, 14);
      yield* until(c, () => c.ent('pass').s.open >= 120, 0, FOREVER, 'the gallery door');
      yield* go(c, 18);
    },
  },
  {
    say: 'Going down to the lift',
    done: (c) => c.me.y > 11.5 * TILE && c.me.x > (WELL + 0.5) * TILE,
    *run(c) {
      yield* go(c, WELL + 3);
      yield* until(c, () => c.me.grounded === 1 && c.me.y > 11.5 * TILE, 0, 200, 'the ledge');
    },
  },
  {
    say: 'Cranking the lift up out of the lava',
    undoable: true,
    // done unless the stone is floating in the lava with the lift parked under it
    done: (c) => c.ent('crank').s.on === 0 || scaleDown(c) || stone(c).y < 17.5 * TILE,
    *run(c) {
      yield* go(c, WELL + 3);
      yield* until(c, () => c.ent('crank').s.on === 0, IN_INTERACT, 10, 'the lever');
    },
  },
  {
    say: 'Taking my gem while the lift comes up',
    done: (c) => c.ent('earth_gem').s.gone === 1,
    *run(c) {
      yield* go(c, WELL + 3);
      yield* hopUp(c);
    },
  },
  {
    say: 'Pushing the stone off the lift onto the belt',
    undoable: true,
    done: (c) => !onLiftTop(c),
    *run(c) {
      yield* until(c, () => c.ent('lift').s.d >= 224 && c.ent('hatch').s.open >= 30, 0, FOREVER, 'the lift and the hatch');
      yield* until(c, () => stone(c).x < (WELL - 0.55) * TILE || c.cx < (WELL + 0.8) * TILE, IN_LEFT, 400, 'the stone onto the belt');
    },
  },
  {
    say: 'Stepping back off the lift',
    done: (c) => c.me.x > (WELL + 1.6) * TILE || scaleDown(c),
    undoable: true,
    *run(c) {
      yield* go(c, WELL + 2.5);
    },
  },
  {
    say: 'Waiting for the stone on the scale',
    done: (c) => c.ent('home').s.open >= 60,
    *run(c) {
      yield* until(c, () => c.ent('home').s.open >= 60, 0, FOREVER, 'my door');
    },
  },
  {
    say: 'Sinking the lift for you',
    done: (c) => c.ent('crank').s.on === 1 || c.player('fire').y < 12.5 * TILE,
    *run(c) {
      yield* until(c, () => { const f = c.player('fire'); return f.y > 13.5 * TILE && f.y < 15.5 * TILE && f.x < (WELL + 6) * TILE; }, 0, FOREVER, 'Fire in the corridor');
      yield* go(c, WELL + 3);
      yield* until(c, () => c.ent('crank').s.on === 1, IN_INTERACT, 10, 'the lever');
    },
  },
  {
    say: 'Bringing you up',
    done: (c) => c.player('fire').y < 12.5 * TILE,
    *run(c) {
      yield* until(c, () => { const f = c.player('fire'); return c.ent('lift').s.d === 0 && f.y > 17 * TILE && Math.abs(f.x + 11 - (WELL + 0.5) * TILE) < 10 && f.grounded === 1; }, 0, FOREVER, 'Fire in the well');
      yield* go(c, WELL + 3);
      yield* until(c, () => c.ent('crank').s.on === 0, IN_INTERACT, 10, 'the lever');
      yield* until(c, () => c.player('fire').y < 12.5 * TILE, 0, FOREVER, 'Fire at the top');
    },
  },
  goHome(WELL + 6),
];

// ---- Shortcuts that must fail -------------------------------------------------------------

/** Fire waits in the well; Earth raises the lift with the stone and cranks it down onto him. */
const fireWaitsInTheWell = function* (c) {
  yield* until(c, () => c.me.y > 14 * TILE, IN_LEFT, 600, 'the shaft');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'the lane floor');
  yield* go(c, 3);
  yield* until(c, () => c.player('earth').x > 16.5 * TILE, 0, 3000, 'Earth through the gallery door');
  yield* dash(c, WELL);
  // stand under the lift and wait for the stone to come down with it, then wade to the scale
  yield* until(c, () => c.ent('crank').s.on === 1 && c.ent('lift').s.d < 150, 0, 3000, 'the lift coming down');
  yield* wait(c, 120);
  yield* until(c, () => false, IN_RIGHT, 600, 'the scale');
};
/** Earth's half: crank the stone up, then crank it straight back down onto Fire. */
const earthSinksTheStoneOntoFire = function* (c) {
  yield* go(c, 14);
  yield* until(c, () => c.ent('pass').s.open >= 120, 0, 3000, 'the gallery door');
  yield* go(c, 18);
  yield* go(c, WELL + 3);
  yield* until(c, () => c.ent('crank').s.on === 0, IN_INTERACT, 10, 'the lever');
  yield* until(c, () => c.ent('lift').s.d >= 224 && Math.abs(c.player('fire').x + 11 - (WELL + 0.5) * TILE) < 10, 0, 3000, 'Fire in the well');
  yield* wait(c, 3);
  yield* until(c, () => c.ent('crank').s.on === 1, IN_INTERACT, 10, 'the lever');
  yield* wait(c, 1200);
};

/** Earth tries to reach Fire's button himself, through the lava crawl, so Fire can wait at the drop. */
const earthTakesTheCrawl = function* (c) {
  yield* until(c, () => c.me.y > 14 * TILE, IN_LEFT, 600, 'the lane');
  yield* go(c, BUTTON);
  yield* until(c, () => c.ent('send').s.on === 1, IN_INTERACT, 10, 'the button');
};
const fireWaitsAtTheDrop = function* (c) {
  yield* wait(c, 200);
  yield* until(c, () => c.me.y > 14 * TILE, IN_LEFT, 600, 'the shaft');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'the lane floor');
  yield* dash(c, WELL);
  yield* wait(c, 2000);
};

/** Play a player's own steps (from `list`, before the one starting with `say`) until `ready`. */
function* ownStepsUntil(c, list, say, ready) {
  const idx = list.findIndex((st) => st.say.startsWith(say));
  for (let g = 0; g < 20000 && !ready(c); g++) {
    const st = list.slice(0, idx).find((x) => !x.done(c));
    if (st) yield* st.run(c); else yield 0;
  }
}
/** Earth brakes the stone at the drop: as far out over the shaft as the ledge still holds him,
 *  waiting for the stone to come back to him, and steps aside only once Fire is under the drop.
 *  (He stays where he pushed from, half over the shaft: the hatch shuts on him there.) */
const earthBrakesAtTheDrop = function* (c) {
  yield* ownStepsUntil(c, earth, 'Stepping back off the lift', (x) => stone(x).x < (WELL - 0.4) * TILE && stone(x).y < 12.5 * TILE && stone(x).y > 11.5 * TILE);
  // He does not step back: this is as far out as he can ever stand, because once the stone has
  // left the lift the hatch shuts (it rests on his head here) and nobody can walk back out to it.
  yield* until(c, () => c.ent('send').s.on === 1, 0, 3000, 'Fire to press');
  yield* until(c, () => Math.abs(c.player('fire').x + 11 - (WELL + 0.5) * TILE) < 16 && c.player('fire').y > 17 * TILE, 0, 900, 'Fire under the drop');
  yield* until(c, () => c.me.x > (WELL + 2) * TILE, IN_RIGHT, 120, 'out of the way');
  yield* wait(c, 600);
};
/** Fire presses, then sets off `delay` ticks later (null: only once the stone has reached the end
 *  of the belt, treating it as no race at all), walks to the drop and waits for the stone. */
const fireRunsAfter = (delay) => function* (c) {
  yield* ownStepsUntil(c, fire, 'Turning the belt round', atFarEnd);
  yield* go(c, BUTTON);
  yield* until(c, () => c.ent('send').s.on === 1, IN_INTERACT, 10, 'the button');
  if (delay === null) yield* until(c, () => stone(c).x > (WELL - 1.8) * TILE, 0, 600, 'the stone at the end of the belt');
  else yield* wait(c, delay);
  yield* dash(c, WELL);
  yield* until(c, () => onHead(c), 0, 600, 'the stone on his head');
  yield* until(c, () => scaleDown(c), IN_RIGHT, 400, 'the scale');
};
const fireStrollsToTheDrop = fireRunsAfter(null);
export { fireRunsAfter, earthBrakesAtTheDrop };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'earth'],
      companions: { fire, earth },
      shortcuts: [
        { name: 'Earth cranks the lift down with the stone onto Fire waiting in the well', scripts: { fire: fireWaitsInTheWell, earth: earthSinksTheStoneOntoFire }, maxTicks: 3600 },
        { name: 'Earth brakes the stone at the drop so Fire need not race', scripts: { fire: fireStrollsToTheDrop, earth: earthBrakesAtTheDrop }, maxTicks: 4000 },
        { name: 'Earth goes through the lava crawl to press the button while Fire waits at the drop', scripts: { fire: fireWaitsAtTheDrop, earth: earthTakesTheCrawl }, maxTicks: 2400 },
      ],
    },
  ],
  roles: {
    'earth,fire': {
      fire: 'Holds the gallery door, turns the belt round from his lane, outruns the stone to the drop and wades it over the lava on his head.',
      earth: 'Pushes the stone off the lift and winds it to the far end of the belt; fetches it back off the lift after a miss.',
    },
  },
};
