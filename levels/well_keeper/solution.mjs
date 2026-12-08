// Well Keeper: the solution as each player's steps (see docs/SOLUTIONS.md).
//
// The rope: left pan at x=2-3, from the hall floor (row 10) down to the pocket (row 20), where
// the freeze pad hangs; right pan at x=7-8, geared 2:1 and weighing 1 of its own, from the hall
// floor up to the bank (row 5). On this rope Fire + Water lift Earth, Earth lifts Water, and
// nobody light lifts Earth alone. `rope.s.d` is how far the left pan has sunk, 0..320 px.
// The gale (x=24) needs Earth on the far plate AND Water in her seat (the pit at x=1) at once.
import { FOREVER, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, climbOnto, drop, go, goHome, jump, until, wait } from '../../kit.mjs';

// HALL: the hall floor; BLOW: the right pan resting a tile above it; BANK: the bank upstairs;
// CHAMBER: the floor of Fire's chamber; POCKET: the bottom of the well; SEAT: Water's seat.
const HALL = 10 * TILE, BLOW = 9 * TILE, BANK = 4 * TILE, CHAMBER = 5 * TILE, POCKET = 20 * TILE, SEAT = 11 * TILE;
const P = (c, el) => c.player(el);
const tileX = (p) => (p.x + (p.element === 'earth' ? 13 : p.element === 'air' ? 10 : 11)) / TILE;
const feet = (p) => p.y + (p.element === 'air' ? 28 : 30);
const lakeFrozen = (c) => c.ent('lake').s.on === 1;
const keyOn = (c) => c.ent('key').s.on === 1;
const galeOn = (c) => c.ent('gale').s.on === 1;
const ropeDown = (c) => c.ent('rope').s.d >= 318;
const onB = (p, row) => Math.abs(tileX(p) - 8) < 0.9 && Math.abs(feet(p) - row) < 3;
const onA = (p) => tileX(p) > 2 && tileX(p) < 4 && p.grounded === 1;
// The right pan rests a tile above the hall floor: hop onto it from either side.
function* boardB(c) {
  if (c.tx > 10.6) yield* go(c, 9.7);
  // (landing on a partner's head on the way is fine: hop again from there)
  for (let i = 0; i < 3 && !onB(c.me, BLOW); i++) yield* jump(c, c.tx > 8 ? -1 : 1, { steerUntil: 8 });
  yield* go(c, 7.5);
}
// Hop over the right pan while it rests in the hall (dir 1: from the left side to the right).
function* hopOverB(c, dir) {
  yield* go(c, dir > 0 ? 5.3 : 9.7);
  yield* jump(c, dir, { steerUntil: dir > 0 ? 10 : 6 });
  if (onB(c.me, BLOW)) yield* go(c, dir > 0 ? 9.7 : 6); // landed on it: walk off the far side
}
const inSeat = (p) => tileX(p) < 1.9 && Math.abs(feet(p) - SEAT) < 3;

// How far Fire has got: 0 in the hall, 1 down in the pocket, 2 out on the belt/room/ramp,
// 3 at the foot of the gale, 4 home. Steps read the game, so a character handed back
// mid-level carries on from where it is instead of starting over.
const fireStage = (c) => {
  const f = P(c, 'fire'), x = tileX(f), y = feet(f);
  if (f.inDoor === 1 || (x >= 25.3 && y <= CHAMBER + 1 && f.grounded === 1)) return 4;
  if (x >= 22.8 && y <= HALL + 1) return 3;
  if ((x >= 7.5 && y > HALL + 1) || (x >= 17 && y <= HALL + 1)) return 2;
  if (y >= POCKET - 1 && x < 7.5) return 1;
  return 0;
};
const fireHome = (c) => fireStage(c) === 4;
// Earth is back on the near side of the lake (in the hall or below) after Fire got home.
const earthBack = (c) => fireHome(c) && feet(P(c, 'earth')) >= BLOW - 1 && tileX(P(c, 'earth')) < 12;

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Riding the right pan up to the bank',
    done: (c) => feet(c.me) <= BANK + 1 || fireHome(c),
    *run(c) {
      yield* boardB(c);
      yield* until(c, () => feet(c.me) <= BANK + 1, 0, FOREVER, 'the rope to lift Earth');
    },
  },
  {
    say: 'Crossing the ice to the far plate',
    done: (c) => keyOn(c) || fireHome(c),
    *run(c) {
      yield* until(c, () => lakeFrozen(c), 0, FOREVER, 'the lake to freeze');
      yield* go(c, 20);
    },
  },
  {
    say: 'Holding the far plate until Fire is home',
    done: (c) => fireHome(c),
    *run(c) {
      yield* until(c, () => fireHome(c), 0, FOREVER, 'Fire to get home');
    },
  },
  {
    say: 'Back over the ice once Water has frozen it again, and down on the right pan',
    done: (c) => earthBack(c),
    *run(c) {
      yield* until(c, () => lakeFrozen(c) && ropeDown(c), 0, FOREVER, 'Water to ride down and freeze the lake');
      if (c.tx > 11) { yield* go(c, 10); yield* jump(c, 0); } // the gem, over the ice
      yield* go(c, 7.5);
      yield* until(c, () => feet(c.me) >= BLOW - 1, 0, FOREVER, 'the rope to lower Earth');
    },
  },
  {
    say: 'Getting off the pan so Water can take it',
    done: (c) => onB(P(c, 'water'), BLOW) || feet(P(c, 'water')) <= BANK + 1 || feet(c.me) >= POCKET - 1,
    *run(c) {
      // Water must be off the left pan first, or she sinks again the moment Earth steps off.
      yield* until(c, () => !onA(P(c, 'water')) && feet(P(c, 'water')) === HALL, 0, FOREVER, 'Water to step off her pan');
      yield* go(c, 6); // off to the left, between the pans: Water hops over
      yield* until(c, () => onB(P(c, 'water'), BLOW), 0, FOREVER, 'Water to take the right pan');
    },
  },
  {
    say: "Sinking into the well as Water's counterweight",
    done: (c) => feet(c.me) >= POCKET - 1,
    *run(c) {
      yield* go(c, 2.6);
      yield* until(c, () => feet(c.me) >= POCKET - 1, 0, FOREVER, 'the rope to lower Earth');
    },
  },
  {
    say: 'Staying on the pan until Water is off hers',
    done: (c) => feet(P(c, 'water')) <= BANK + 1 && tileX(P(c, 'water')) > 9.2,
    *run(c) {
      yield* until(c, () => feet(P(c, 'water')) <= BANK + 1 && tileX(P(c, 'water')) > 9.2, 0, FOREVER, 'Water to step onto the bank');
    },
  },
  goHome(4),
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Sinking with Fire to lift Earth',
    done: (c) => feet(c.me) >= POCKET - 1 || keyOn(c) || fireHome(c),
    *run(c) {
      yield* until(c, () => onB(P(c, 'earth'), BLOW), 0, FOREVER, 'Earth to board the right pan');
      yield* go(c, 2);
      yield* until(c, () => feet(c.me) >= POCKET - 1, 0, FOREVER, 'the rope to lower Water');
    },
  },
  {
    say: 'Keeping the lake frozen until Earth is on the far plate',
    done: (c) => keyOn(c) || fireHome(c),
    *run(c) {
      yield* until(c, () => keyOn(c), 0, FOREVER, 'Earth to stand on the far plate');
    },
  },
  {
    say: 'Out by the belt, up the ramp and into my seat',
    done: (c) => inSeat(c.me) || fireHome(c),
    *run(c) {
      if (feet(c.me) > HALL + 1) {
        yield* go(c, 9); // the belt carries Water out of the pocket
        yield* go(c, 19); // up the ramp
        yield* jump(c, -1, { steerUntil: 17.5 }); // up through the ledge into the hall
      }
      if (c.tx > 9.2) { yield* go(c, 9.7); yield* jump(c, -1, { steerUntil: 6 }); } // over the right pan, down in the hall
      if (c.tx > 6.5 || c.tx < 5.5) yield* go(c, 6);
      yield* jump(c, 0); // the gem, under the hall roof
      yield* go(c, 1); // into the pit
      yield* until(c, () => inSeat(c.me), IN_LEFT, 120, 'Water to sit in her seat');
    },
  },
  {
    say: 'Sitting in my seat until Fire is home',
    done: (c) => fireHome(c),
    *run(c) {
      yield* until(c, () => fireHome(c), 0, FOREVER, 'Fire to ride the gale home');
    },
  },
  {
    say: 'Riding down alone to freeze the lake for Earth',
    done: (c) => feet(c.me) >= POCKET - 1 || earthBack(c),
    *run(c) {
      if (inSeat(c.me)) yield* jump(c, 1, { hold: 12, steerUntil: 2 });
      yield* go(c, 2);
      yield* until(c, () => feet(c.me) >= POCKET - 1, 0, FOREVER, 'the rope to lower Water');
    },
  },
  {
    say: 'Keeping the lake frozen until Earth rides down',
    done: (c) => earthBack(c),
    *run(c) {
      yield* until(c, () => earthBack(c), 0, FOREVER, 'Earth to ride down and lift Water');
    },
  },
  {
    say: 'Taking the right pan up',
    done: (c) => feet(c.me) <= BANK + 1,
    *run(c) {
      yield* until(c, () => feet(c.me) <= HALL + 1, 0, FOREVER, 'the rope to lift Water');
      yield* go(c, 4.4);
      while (!onB(c.me, BLOW)) {
        yield* until(c, () => c.ent('rope').s.d === 0 && tileX(P(c, 'earth')) < 6.9 && feet(P(c, 'earth')) === HALL, 0, FOREVER, 'Earth to step off the right pan');
        yield* boardB(c); // over Earth's head and onto the pan
      }
      yield* until(c, () => feet(c.me) <= BANK + 1, 0, FOREVER, 'the rope to lift Water');
    },
  },
  {
    say: 'Swimming home',
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      yield* go(c, 17);
    },
  },
];

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Sinking with Water to lift Earth',
    done: (c) => fireStage(c) >= 1,
    *run(c) {
      yield* until(c, () => onB(P(c, 'earth'), BLOW), 0, FOREVER, 'Earth to board the right pan');
      yield* go(c, 3);
      yield* until(c, () => feet(c.me) >= POCKET - 1, 0, FOREVER, 'the rope to lower Fire');
    },
  },
  {
    say: 'Out along the belt once Earth is off his pan',
    done: (c) => fireStage(c) >= 2,
    *run(c) {
      // leaving before Earth is off the right pan would hand the rope back to him
      yield* until(c, () => feet(P(c, 'earth')) <= BANK + 1 && tileX(P(c, 'earth')) > 9.2, 0, FOREVER, 'Earth to step onto the bank');
      yield* go(c, 8.6);
    },
  },
  {
    say: 'Up the ramp to the gale',
    done: (c) => fireStage(c) >= 3,
    *run(c) {
      if (feet(c.me) > HALL + 1) {
        yield* go(c, 10);
        yield* jump(c, 0); // the gem, high in the room
        yield* go(c, 19); // up the ramp
        yield* jump(c, 1, { steerUntil: 21 }); // up through the ledge into the hall
      }
      yield* go(c, 23);
    },
  },
  {
    say: 'Riding the gale to my door',
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      yield* until(c, () => galeOn(c), 0, FOREVER, 'Earth and Water to hold the gale');
      yield* go(c, 24, { tol: 4 });
      yield* until(c, () => c.me.y < 2 * TILE, 0, 600, 'the gale to lift Fire');
      yield* until(c, () => c.tx >= 25.6 && c.me.grounded === 1, IN_RIGHT, 300, 'Fire to step into the chamber');
      yield* go(c, 26);
    },
  },
];


// ---- Shortcuts that must fail -------------------------------------------------------------
const forever = function* (c) { yield* until(c, () => false, 0, FOREVER, 'nothing'); };

// 1. The obvious plan: Earth is the heavy one, so Earth (with Water, for the ice) is the
//    counterweight and light Fire rides up. Fire crosses the ice, but his door is in the sealed
//    chamber at the top of the gale, and nothing on the bank leads there.
const fireRidesFirst = {
  fire: function* (c) {
    yield* until(c, () => tileX(P(c, 'earth')) < 7 && P(c, 'earth').grounded === 1, 0, 900, 'Earth over the pan');
    yield* boardB(c);
    yield* until(c, () => feet(c.me) <= BANK + 1, 0, 900, 'the rope to lift Fire');
    yield* until(c, () => lakeFrozen(c), 0, 600, 'the lake to freeze');
    yield* go(c, 26); // walls off the chamber
  },
  earth: function* (c) {
    yield* hopOverB(c, -1); // to the pans' side of the hall while the right pan is empty
    yield* until(c, () => onA(P(c, 'water')), 0, 900, 'Water on the left pan');
    yield* go(c, 3); // Water + Earth outweigh Fire: Fire goes up, Water freezes the lake
    yield* forever(c);
  },
  water: function* (c) {
    yield* until(c, () => onB(P(c, 'fire'), BLOW), 0, 900, 'Fire on the right pan');
    yield* go(c, 2); // Water alone ties with Fire, so nothing moves yet
    yield* forever(c);
  },
};

// 2. Water never leaves the pad: Earth holds the far plate and Fire waits in the gale, which
//    needs Water's seat as well and never blows.
const galeWithoutTheSeat = {
  earth: function* (c) { yield* boardB(c); yield* until(c, () => feet(c.me) <= BANK + 1, 0, 900, 'lift'); yield* until(c, () => lakeFrozen(c), 0, 600, 'ice'); yield* go(c, 20); yield* forever(c); },
  water: function* (c) { yield* until(c, () => onB(P(c, 'earth'), BLOW), 0, 900, 'Earth aboard'); yield* go(c, 2); yield* forever(c); },
  fire: function* (c) {
    yield* until(c, () => onB(P(c, 'earth'), BLOW), 0, 900, 'Earth aboard');
    yield* go(c, 3);
    yield* until(c, () => feet(c.me) >= POCKET - 1, 0, 900, 'the rope to lower Fire');
    yield* until(c, () => keyOn(c), 0, 900, 'Earth on the far plate');
    yield* go(c, 8.6);
    yield* go(c, 19);
    yield* jump(c, 1, { steerUntil: 21 });
    yield* go(c, 24, { tol: 4 });
    yield* until(c, () => c.me.y < 2 * TILE, IN_JUMP, 900, 'Fire to rise with only Earth on the far plate');
  },
};

// 3. Water walks down to the pad instead of riding: down through the ledge, down the ramp, and
//    into the pocket against the belt, which runs faster than anybody walks.
const waterWalksToThePad = {
  water: function* (c) {
    yield* until(c, () => tileX(P(c, 'earth')) > 20, 0, 900, 'Earth out of the way');
    yield* boardB(c); // over Fire's head and onto the right pan...
    yield* go(c, 9.7); // ...and off its far side
    yield* go(c, 18);
    yield* drop(c);
    yield* go(c, 9);
    yield* until(c, () => c.tx < 4, IN_LEFT, 600, 'Water to walk up the belt into the pocket');
    yield* until(c, () => lakeFrozen(c), 0, 300, 'the lake to freeze');
  },
  fire: forever,
  earth: function* (c) { yield* go(c, 22); yield* forever(c); },
};

// 4. Fire jumps off Earth's head in the gale column to reach his chamber with the gale off.
const fireOffEarthsHead = {
  earth: function* (c) { yield* go(c, 24, { tol: 3 }); yield* forever(c); },
  fire: function* (c) {
    yield* until(c, () => tileX(P(c, 'earth')) > 23.7 && P(c, 'earth').grounded === 1, 0, 900, 'Earth in the column');
    yield* hopOverB(c, 1);
    yield* go(c, 22);
    yield* climbOnto(c, 'earth');
    yield* wait(c, 10);
    yield* jump(c, 1, { steerUntil: 25.6 });
    yield* until(c, () => c.tx >= 25.3 && feet(c.me) <= CHAMBER + 1, 0, 120, "Fire to reach the chamber from Earth's head");
  },
  water: forever,
};

export { boardB, hopOverB, onA, onB, feet, tileX, BLOW, BANK, HALL, POCKET };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      companions: { fire, water, earth },
      shortcuts: [
        { name: 'Fire rides up first, with Earth and Water as the weight', scripts: fireRidesFirst },
        { name: 'The gale with only Earth on the far plate (Water stays on the pad)', scripts: galeWithoutTheSeat },
        { name: 'Water walks down to the pad instead of riding the rope', scripts: waterWalksToThePad },
        { name: "Fire jumps off Earth's head into the gale chamber", scripts: fireOffEarthsHead },
      ],
    },
  ],
  roles: {
    'fire,water,earth': {
      earth: "Rides the geared rope up, holds the far plate, then comes back over the ice and sinks into the well as Water's counterweight.",
      water: 'Sinks with Fire to lift Earth and freeze the lake, leaves the pad to sit in her seat for the gale, rides down alone to freeze it again, and is lifted last.',
      fire: "The other half of Earth's counterweight, then out along the belt and up the gale to his door.",
    },
  },
};
