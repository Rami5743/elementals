// Two Wells: each well's lift carries only what can stand on that well. Fire holds the call
// plate while Water rides her own well up; Water freezes the well and works the plate on the
// shelf (step off to let the lift down, back on once Fire stands on the ice) to bring Fire up;
// she works it again to send him up his lava well; Fire pushes the crate down the chute to her,
// she floats it in the lava and rides it while Fire pulls the lever. Written as each player's steps.
import { FOREVER, IN_INTERACT, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, climbOnto, companionScript, goHome, until, wait } from '../../kit.mjs';

const GALLERY = 12 * TILE;  // feet of someone standing on the gallery floor
const ATTIC = 6 * TILE;     // ... on the attic floor
const SHELF = 11;           // the freeze pad and the plate, on the shelf
const WELL_W = 6;           // Water's well (x)
const WELL_L = 24;          // Fire's lava well (x)

const lw = (c) => c.ent('lift_w').s;
const ll = (c) => c.ent('lift_l').s;
const wellIce = (c) => c.ent('well').s.on === 1;
const lwDown = (c) => lw(c).y >= 20 * TILE - 3;
const llDown = (c) => ll(c).y >= 13 * TILE - 3;
const crate = (c) => c.ent('crate').s;
const p = (c, who) => c.player(who);
const feet = (pl) => pl.y + 30;
const tx = (pl) => (pl.x + 11) / TILE;
const upGallery = (pl) => feet(pl) <= GALLERY + 2;
const inAttic = (pl) => feet(pl) <= ATTIC + 2;
const onTile = (pl, x) => Math.abs(tx(pl) - (x + 0.5)) < 0.45;
const crateDown = (c) => crate(c).y > 7 * TILE;                       // in the gallery (or the lava)
// floating in the lava well, pushed right up against its far wall (a crate left overhanging the doorway
// catches on the rock above it when the lift comes up)
const crateInLava = (c) => crate(c).x >= WELL_L * TILE + 2 && crate(c).x < (WELL_L + 1) * TILE && crate(c).y > 10 * TILE && crate(c).y < 13 * TILE;
const onShelfAt = (pl) => pl.grounded === 1 && Math.abs(feet(pl) - 10 * TILE) < 3 && onTile(pl, SHELF);
const onShelf = (c) => c.me.grounded === 1 && Math.abs(c.bottom - 10 * TILE) < 3 && onTile(c.me, SHELF);

/** Walk to the middle of tile x, hopping anything that stops us (a kerb, a partner). Walks into liquids. */
function* walk(c, x, max = 1500) {
  const goal = x * TILE + TILE / 2;
  let stuck = 0, held = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 4 && c.me.grounded === 1) return;
    let bits = Math.abs(d) < 4 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
    if (c.me.grounded === 1 && Math.abs(c.me.vx) < 0.3 && bits) stuck++; else stuck = 0;
    if (stuck > 4 && held === 0) { held = 14; stuck = 0; }
    if (held > 0) { held--; if (held > 1) bits |= IN_JUMP; }
    yield bits;
  }
  throw new Error(`${c.me.element} could not walk to ${x} (at ${c.tx.toFixed(1)})`);
}

/** A full jump straight up, from standing (Jump is edge-triggered: release first). */
function* hopUp(c) {
  yield* wait(c, 3, 0);
  yield* wait(c, 16, IN_JUMP);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
}
const gemStep = (x, say) => ({
  say,
  done: (c) => c.state.gems[c.me.element] >= 1,
  *run(c) {
    yield* walk(c, x);
    yield* hopUp(c);
  },
});

/** Up onto the shelf from the floor beside it. */
function* ontoShelf(c) {
  if (onShelf(c)) return;
  yield* walk(c, SHELF + 2.2);
  yield* wait(c, 2, 0);
  const goal = SHELF * TILE + TILE / 2;
  for (let t = 0; t < 120; t++) {
    const d = goal - c.cx;
    const steer = t > 8 && Math.abs(d) > 3 ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0;
    yield steer | (t < 16 ? IN_JUMP : 0);
    if (t > 6 && c.me.grounded === 1) break;
  }
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  if (!onShelf(c)) yield* walk(c, SHELF);
}
/** Off the shelf, to the right of it. */
function* offShelf(c) {
  if (c.bottom > 10 * TILE + 3) return;
  yield* walk(c, SHELF + 3);
}

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Standing on the call plate while you ride your well up',
    done: (c) => upGallery(p(c, 'water')) || upGallery(c.me),
    *run(c) {
      // stand on the plate only while Water is on her well, so the lift does not go up without her
      for (;;) {
        yield* walk(c, 10);
        yield* until(c, () => onTile(p(c, 'water'), WELL_W) && lwDown(c), 0, FOREVER, 'Water on her well');
        yield* walk(c, 11);
        yield* until(c, () => upGallery(p(c, 'water')) || !onTile(p(c, 'water'), WELL_W), 0, FOREVER, 'Water to reach the gallery');
        if (upGallery(p(c, 'water'))) return;
      }
    },
  },
  gemStep(9, 'Jumping for my gem while you get ready'),
  {
    say: 'Waiting by the well for your ice and the lift',
    done: (c) => upGallery(c.me),
    *run(c) {
      if (!onTile(c.me, WELL_W)) {
        yield* walk(c, WELL_W + 1);
        // on only when it is ice and the lift is down below it
        yield* until(c, () => wellIce(c) && lwDown(c), 0, FOREVER, 'the well to be ice with the lift down');
        yield* walk(c, WELL_W);
      }
      yield* until(c, () => upGallery(c.me), 0, FOREVER, 'the lift to carry me up');
      yield* walk(c, 8);
    },
  },
  {
    say: 'Riding my lava well up to the attic',
    done: (c) => inAttic(c.me),
    *run(c) {
      if (!onTile(c.me, WELL_L)) {
        yield* walk(c, WELL_L - 2);
        yield* until(c, () => llDown(c), 0, FOREVER, 'the lava lift to be down');
        yield* walk(c, WELL_L);
      }
      yield* until(c, () => inAttic(c.me), 0, FOREVER, 'the lava lift to carry me up');
    },
  },
  {
    say: 'Pushing the crate down the chute to you',
    done: (c) => crateDown(c),
    *run(c) {
      yield* walk(c, 23);
      yield* walk(c, 21);
      yield* until(c, () => crateDown(c), IN_LEFT, 300, 'the crate to drop down the chute');
      yield* walk(c, 20);
    },
  },
  {
    say: 'Pulling the lever when you are on the crate',
    done: (c) => c.ent('lever').s.on === 1 || inAttic(p(c, 'water')),
    *run(c) {
      yield* walk(c, 28);
      yield* until(c, () => crateInLava(c) && llDown(c) && onTile(p(c, 'water'), WELL_L) && p(c, 'water').grounded === 1 && feet(p(c, 'water')) < GALLERY - 20, 0, FOREVER, 'Water to stand on the floating crate');
      yield* wait(c, 2, 0);
      yield* wait(c, 3, IN_INTERACT);
    },
  },
  goHome(37),
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Riding my own well up while you hold the plate',
    done: (c) => upGallery(c.me),
    *run(c) {
      yield* walk(c, WELL_W + 1);
      yield* until(c, () => lwDown(c), 0, FOREVER, 'the lift to be down');
      yield* walk(c, WELL_W);
      yield* until(c, () => upGallery(c.me), 0, FOREVER, 'the lift to carry me up');
      yield* walk(c, 8);
    },
  },
  gemStep(15, 'Jumping for my gem'),
  {
    say: 'Freezing my well and bringing the lift down under your feet',
    done: (c) => upGallery(p(c, 'fire')),
    *run(c) {
      for (;;) {
        // freeze it (this calls the lift up too), then step off so the lift goes back down
        yield* ontoShelf(c);
        yield* until(c, () => wellIce(c), 0, 60, 'the well to freeze');
        yield* wait(c, 10, 0);
        yield* offShelf(c);
        yield* until(c, () => lwDown(c), 0, 600, 'the lift to go down');
        // wait for Fire on the ice, while the ice lasts
        const t0 = c.state.tick;
        yield* until(c, () => onTile(p(c, 'fire'), WELL_W) || c.state.tick - t0 > 500, 0, FOREVER, 'Fire on the ice');
        if (onTile(p(c, 'fire'), WELL_W)) break;
      }
      yield* ontoShelf(c);
      yield* until(c, () => upGallery(p(c, 'fire')), 0, FOREVER, 'Fire to reach the gallery');
    },
  },
  {
    say: 'Sending the lava lift down, then up with you on it',
    done: (c) => inAttic(p(c, 'fire')),
    undoable: true, // Fire can fall back down the chute
    *run(c) {
      yield* offShelf(c);
      yield* until(c, () => onTile(p(c, 'fire'), WELL_L) && llDown(c), 0, FOREVER, 'Fire on the lava well');
      yield* ontoShelf(c);
      yield* until(c, () => inAttic(p(c, 'fire')), 0, FOREVER, 'Fire to reach the attic');
    },
  },
  {
    say: 'Floating the crate in the lava',
    done: (c) => crateInLava(c) || inAttic(c.me),
    undoable: true, // the crate can go up the lava well without me, and come back down the chute
    *run(c) {
      yield* offShelf(c);
      if (onTile(c.me, WELL_L)) yield* walk(c, WELL_L - 2); // off a crate that is not right in the well
      // the crate resting on the gallery floor (or floating, not yet right in), with the lava lift down
      const ready = () => Math.abs(crate(c).y - (GALLERY - 28)) < 4 && crate(c).x < WELL_L * TILE + 2 && llDown(c);
      yield* until(c, ready, 0, FOREVER, 'the crate to come down the chute');
      // get behind (left of) the crate: hop over it if we are on its right
      for (let i = 0; i < 4 && c.cx > crate(c).x; i++) {
        yield* walk(c, Math.round(crate(c).x / TILE) + 1.2);
        yield* wait(c, 2, 0);
        for (let t = 0; t < 50; t++) { yield IN_LEFT | (t < 14 ? IN_JUMP : 0); if (t > 6 && c.me.grounded === 1) break; }
        yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
      }
      yield* walk(c, Math.round(crate(c).x / TILE) - 1);
      // push it right in; never walk past the doorway
      yield* until(c, () => crateInLava(c) || c.tx > 23.76, IN_RIGHT, 900, 'the crate to float in the lava');
      if (!crateInLava(c)) throw new Error('the crate is not in the lava');
    },
  },
  {
    say: 'Riding the crate up the lava well',
    done: (c) => inAttic(c.me),
    undoable: true,
    *run(c) {
      if (!onTile(c.me, WELL_L)) {
        yield* walk(c, WELL_L - 1);
        yield* wait(c, 2, 0);
        for (let t = 0; t < 60; t++) {
          yield (t > 6 ? IN_RIGHT : 0) | (t < 14 ? IN_JUMP : 0);
          if (t > 6 && c.me.grounded === 1) break;
        }
        yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on the crate');
        yield* walk(c, WELL_L);
      }
      yield* until(c, () => inAttic(c.me), 0, FOREVER, 'the lever');
      yield* walk(c, 26);
    },
  },
  goHome(34),
];

// Shortcuts that must fail. Each plays the intended steps up to the point of the cheat.
/** Play a player's own steps until `stop` holds. */
function* stepsUntil(c, steps, stop) {
  const g = companionScript(steps)(c);
  for (;;) {
    if (stop(c)) return;
    const r = g.next();
    if (r.done) return;
    yield r.value;
  }
}
const idle = function* () { for (;;) yield 0; };

/** Fire holds the call plate for Water, then walks onto her well while it is still water. */
const fireOnTheWater = function* (c) {
  yield* stepsUntil(c, fire, (c) => upGallery(p(c, 'water')));
  yield* walk(c, WELL_W + 1);
  yield* walk(c, WELL_W);
  yield* until(c, () => upGallery(c.me), 0, 600, 'a ride up the water well');
};
/** Once Fire is in the attic, Water walks straight onto his lava well, no crate. */
const waterOnTheLava = function* (c) {
  yield* stepsUntil(c, water, (c) => inAttic(p(c, 'fire')));
  yield* walk(c, WELL_L - 1);
  yield* walk(c, WELL_L);
  yield* until(c, () => inAttic(c.me), 0, 600, 'a ride up the lava well');
};
/** Fire sends the crate down, then drops down the chute after it, climbs onto Water standing on the
 * floating crate in the lava shaft, and jumps for the attic's one-way mouth from her head. */
const fireJumpsFromTheCrateStack = function* (c) {
  yield* stepsUntil(c, fire, (c) => crateDown(c));
  yield* until(c, () => crateInLava(c) && onTile(p(c, 'water'), WELL_L) && p(c, 'water').grounded === 1 && feet(p(c, 'water')) < GALLERY - 20, 0, 3000, 'Water on the floating crate');
  yield* walk(c, 19);
  yield* until(c, () => feet(c.me) > 11 * TILE, IN_LEFT, 300, 'down the chute');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing in the gallery');
  yield* walk(c, WELL_L - 1);
  yield* climbOnto(c, 'water');
  for (let i = 0; i < 6 && !inAttic(c.me); i++) {
    yield* wait(c, 4, 0);
    for (let t = 0; t < 40; t++) yield IN_JUMP | (t > 20 ? IN_RIGHT : 0);
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  }
  if (!inAttic(c.me)) throw new Error('fire could not reach the attic from the stack');
};
/** Once Fire is up in the gallery, he climbs onto Water standing on the shelf and leaps for the chute. */
const fireLeapsFromTheShelfStack = function* (c) {
  yield* stepsUntil(c, fire, (c) => upGallery(c.me) && c.me.grounded === 1 && onShelfAt(p(c, 'water')));
  for (let i = 0; i < 4 && !inAttic(c.me); i++) {
    yield* walk(c, SHELF + 2);
    yield* climbOnto(c, 'water');
    yield* wait(c, 4, 0);
    for (let t = 0; t < 60; t++) yield IN_JUMP | (t > 3 ? IN_RIGHT : 0);
    yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
  }
  if (!inAttic(c.me)) throw new Error('fire could not reach the attic from the shelf');
};
const waterStaysOnTheShelf = function* (c) {
  yield* stepsUntil(c, water, (c) => upGallery(p(c, 'fire')) && onShelfAt(c.me));
  yield* idle();
};
const waterWaitsOnTheCrate = function* (c) {
  yield* stepsUntil(c, water, (c) => crateInLava(c) && onTile(c.me, WELL_L) && c.me.grounded === 1 && feet(c.me) < GALLERY - 20);
  yield* idle();
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      companions: { fire, water },
      // Water dropped back into the hall through the water lift's one-way mouth, with Fire upstairs and
      // the well no longer frozen: nobody can stand on the call plate for her, and Fire cannot come down.
      stuck: (c) => feet(p(c, 'water')) > 15 * TILE && feet(p(c, 'fire')) <= GALLERY + 2 && !wellIce(c),
      shortcuts: [
        { name: 'Fire rides Water\'s well while it is water', scripts: { fire: fireOnTheWater, water: companionScript(water) }, maxTicks: 3000 },
        { name: 'Water walks onto the lava well without the crate', scripts: { fire: companionScript(fire), water: waterOnTheLava }, maxTicks: 4000 },
        { name: 'Fire leaps for the chute from Water standing on the shelf', scripts: { fire: fireLeapsFromTheShelfStack, water: waterStaysOnTheShelf }, maxTicks: 4000 },
        { name: 'Fire jumps for the attic from Water standing on the floating crate', scripts: { fire: fireJumpsFromTheCrateStack, water: waterWaitsOnTheCrate }, maxTicks: 6000 },
      ],
    },
  ],
  roles: {
    'fire,water': {
      fire: 'Holds the call plate for Water, rides her well up on her ice and his own lava well up, sends the crate down the chute and pulls the lever that lifts Water on it.',
      water: 'Rides her own well up, freezes it and works the plate on the shelf so Fire can ride it, works it again for his lava well, then floats the crate in the lava and rides it up.',
    },
  },
};
