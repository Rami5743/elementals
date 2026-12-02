// Ballast Band: one cage on a rope against a fixed ballast of 3. On the rope Air weighs 1/2,
// Fire 1, Water 1, Earth 2. The cage sinks only for more than 3, climbs only for less than 3,
// and stays where it is on a tie. Everybody starts downstairs and every door is upstairs.
// Earth (mud), Water (water) and Air (the draught) each have a way up of their own; Fire has
// none, so the three of them climb up only to ride the cage back down and fetch him.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, waitFlag } from '../../kit.mjs';

const RANGE = 12 * TILE;
const cageDown = (c) => c.ent('cage').s.d >= RANGE - 1;
const cageUp = (c) => c.ent('cage').s.d <= 1;

/** Hop along to tile x: over a partner. */
function* bound(c, x, hold = 14, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 10 && c.me.grounded === 1) return;
    if (c.me.grounded === 1) h = hold;
    yield (d > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(2)})`);
}

/** Straight up a ladder well, rung by rung, until standing on the upstairs floor (row 6). */
function* climb(c, max = 1500) {
  let h = 0, released = true;
  for (let t = 0; t < max; t++) {
    if (c.me.grounded === 1 && c.bottom === 6 * TILE) return;
    if (c.me.grounded === 1 && released) { h = 14; released = false; }
    if (h > 0) { h--; yield IN_JUMP; } else { released = true; yield 0; }
  }
  throw new Error(`${c.me.element} could not climb the well (at row ${(c.bottom / TILE).toFixed(2)})`);
}

/** Up the draught and out of it on side `dir` (-1 left, 1 right). */
function* draught(c, dir) {
  yield* go(c, 27);
  yield* until(c, () => c.me.y < 3 * TILE, 0, 900, 'Air up the draught');
  if (dir < 0) yield* until(c, () => c.tx <= 26.3, IN_LEFT, 300, 'Air out of the draught, left');
  else yield* until(c, () => c.tx >= 27.7, IN_RIGHT, 300, 'Air out of the draught, right');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 6 * TILE, dir < 0 ? IN_LEFT : IN_RIGHT, 300, 'Air to land upstairs');
}

// Earth: up her well, first aboard (2), and at the bottom the anchor: last off, and her stepping
// off is what sends Fire up. Then up her well a second time.
const earth = function* (c) {
  yield* go(c, 2);                        // through the mud and into her well
  yield* climb(c);                        // her gem is half way up
  yield* go(c, 15);
  c.flag('E_on');
  yield* until(c, () => cageDown(c), 0, 3000, 'the cage to reach the bottom');
  yield* waitFlag(c, 'F_on');
  yield* go(c, 2);                        // off the cage: Fire and Water weigh 2 < 3 and go up
  yield* climb(c);
  yield* go(c, 6);
};

// Water: up her well, second aboard (3: a tie, it stays), and rides back up with Fire.
const water = function* (c) {
  yield* go(c, 35);                       // across her pool and into her well
  yield* climb(c);
  yield* go(c, 29);
  yield* jump(c, -1, { steerUntil: 25.5 });  // over the draught's hole
  yield* go(c, 20);
  yield* waitFlag(c, 'E_on');
  yield* go(c, 16);
  c.flag('W_on');
  yield* waitFlag(c, 'F_on');
  yield* until(c, () => c.ent('cage').s.d < RANGE - 8, 0, 1500, 'the cage to leave the bottom');
  yield* until(c, () => cageUp(c), 0, 1500, 'the cage to reach the top');
  yield* go(c, 12);
};

// Air: the half that tips 3 into 3.5; first off at the bottom (back to a tie), home on the draught.
const air = function* (c) {
  yield* waitFlag(c, 'W_on');
  yield* draught(c, -1);                  // its gem is in the shaft
  yield* go(c, 17);                       // 3.5 > 3: down they go
  yield* until(c, () => cageDown(c), 0, 3000, 'the cage to reach the bottom');
  yield* bound(c, 24);                    // off to the right, over Fire
  c.flag('A_off');
  yield* draught(c, 1);
  yield* go(c, 31);
};

// Fire: no way up but the cage.
const fire = function* (c) {
  yield* go(c, 21);
  yield* waitFlag(c, 'A_off');
  yield* go(c, 17);                       // onto the cage: 4, it stays down
  c.flag('F_on');
  yield* until(c, () => c.ent('cage').s.d < RANGE - 8, 0, 1500, 'the cage to leave the bottom');
  yield* until(c, () => cageUp(c), 0, 1500, 'the cage to carry Fire up');   // his gem is in the shaft
  yield* go(c, 21);
};

// ---------------------------------------------------------------------------------------------
// Shortcuts that must fail.

// 1. Earth and Water alone weigh exactly the ballast: the cage will not go down for a tie, however
//    much they jump on it. Fire waits beside the shaft for a cage that never comes.
const idle = function* (c) { yield* until(c, () => false, 0, 99999, 'nothing'); };
const earthTie = function* (c) {
  yield* go(c, 2);
  yield* climb(c);
  yield* go(c, 15);
  c.flag('E_on');
  for (let i = 0; i < 40; i++) { yield* jump(c, 0); }
  yield* until(c, () => cageDown(c), 0, 600, 'the cage to sink under Earth and Water (a tie)');
};
const waterTie = function* (c) {
  yield* go(c, 35);
  yield* climb(c);
  yield* go(c, 29);
  yield* jump(c, -1, { steerUntil: 25.5 });
  yield* go(c, 20);
  yield* waitFlag(c, 'E_on');
  yield* go(c, 16);
  for (let i = 0; i < 40; i++) { yield* jump(c, 0); }
  yield* until(c, () => cageDown(c), 0, 600, 'the cage to sink under Earth and Water (a tie)');
};
const fireWaits = function* (c) {
  yield* go(c, 21);
  yield* until(c, () => cageDown(c), 0, 4000, 'the cage to come down for Fire');
  yield* go(c, 17);
  yield* until(c, () => cageUp(c), 0, 1500, 'the cage to carry Fire up');
  yield* go(c, 21);
};

// 2. Fire takes the draught: it lifts only Air.
const fireDraught = function* (c) {
  yield* go(c, 27);
  for (let i = 0; i < 20; i++) yield* jump(c, 0);
  yield* until(c, () => c.me.y < 3 * TILE, 0, 600, 'Fire up the draught');
  yield* until(c, () => c.tx >= 27.7, IN_RIGHT, 300, 'Fire out of the draught');
  yield* go(c, 21);
};

// 3. Fire climbs Earth's well: the mud in front of it is Earth's alone.
const fireWell = function* (c) {
  yield* go(c, 2);
  yield* climb(c);
  yield* go(c, 21);
};

// 4. The wrong order at the bottom: Earth steps off before Air. Water and Air (1.5) are lighter
//    than the ballast, so the cage goes straight back up with them and Fire is left below.
const earthFirstOff = function* (c) {
  yield* go(c, 2);
  yield* climb(c);
  yield* go(c, 15);
  c.flag('E_on');
  yield* until(c, () => cageDown(c), 0, 3000, 'the cage to reach the bottom');
  yield* go(c, 12);
  c.flag('E_off');
  yield* go(c, 2);
  yield* climb(c);
  yield* go(c, 6);
};
const airLastOff = function* (c) {
  yield* waitFlag(c, 'W_on');
  yield* draught(c, -1);
  yield* go(c, 17);
  yield* until(c, () => cageDown(c), 0, 3000, 'the cage to reach the bottom');
  yield* waitFlag(c, 'E_off');
  yield* until(c, () => cageUp(c), 0, 1500, 'the cage to come back up');
  yield* go(c, 20);
  yield* go(c, 26);
  yield* jump(c, 1, { steerUntil: 29.5 });
  yield* go(c, 31);
};
const waterRidesBack = function* (c) {
  yield* go(c, 35);
  yield* climb(c);
  yield* go(c, 29);
  yield* jump(c, -1, { steerUntil: 25.5 });
  yield* go(c, 20);
  yield* waitFlag(c, 'E_on');
  yield* go(c, 16);
  c.flag('W_on');
  yield* waitFlag(c, 'E_off');
  yield* until(c, () => cageUp(c), 0, 1500, 'the cage to come back up');
  yield* go(c, 12);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Earth and Water ride down without Air (a tie)', scripts: { earth: earthTie, water: waterTie, fire: fireWaits, air: idle }, maxTicks: 4000 },
        { name: 'Fire takes the draught', scripts: { fire: fireDraught, water: idle, earth: idle, air: idle }, maxTicks: 1500 },
        { name: "Fire climbs Earth's well", scripts: { fire: fireWell, water: idle, earth: idle, air: idle }, maxTicks: 1500 },
        { name: 'Earth steps off before Air at the bottom', scripts: { earth: earthFirstOff, water: waterRidesBack, air: airLastOff, fire: fireWaits }, maxTicks: 6000 },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'The passenger: the only one with no way up but the cage, so the cage has to be brought down and sent back up with him.',
      water: 'Climbs her well only to ride back down as weight 1, then rides up again beside Fire.',
      earth: 'Weight 2 and the anchor: holds the cage at the bottom on a tie and sends it up by stepping off last, then climbs a second time.',
      air: 'The half that tips Earth and Water (3) past the ballast; rides down as dead weight and flies home.',
    },
  },
};
