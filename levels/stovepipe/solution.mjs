import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, jump, until, wait, waitFlag, climbOnto, drop } from '../../kit.mjs';

// Drop through the wooden ledge underfoot: hold Down until we are below it.
export function* down(c) {
  const from = c.bottom;
  yield 0;
  for (let t = 0; t < 60 && c.bottom <= from + 4; t++) yield IN_DOWN;
  yield* until(c, () => c.me.grounded === 1, 0, 240, 'landing after the drop');
}

// True while Fire stands squarely on Air's head.
export const fireAboard = (c) => {
  const f = c.player('fire'), a = c.player('air');
  return f.grounded === 1 && Math.abs(f.y + 30 - a.y) <= 2 && Math.abs(f.x + 11 - (a.x + 10)) < 12;
};

const UPPER = 11 * TILE; // feet on the upper hall floor
const LOFT = 5 * TILE; // feet on the loft floor

// Keep a body centred on a flue column while the wind carries it.
export function* centre(c, col, pred, max, what) {
  const mid = (col + 0.5) * TILE;
  for (let t = 0; t < max; t++) {
    if (pred()) return;
    yield c.cx > mid + 1.5 ? IN_LEFT : c.cx < mid - 1.5 ? IN_RIGHT : 0;
  }
  throw new Error(`${c.me.element} timed out: ${what} (at ${c.tx.toFixed(2)},${(c.bottom / TILE).toFixed(2)})`);
}

// A rider keeps itself over the carrier's centre until pred().
export function* ride(c, pred, max, what) {
  for (let t = 0; t < max; t++) {
    if (pred()) return;
    const a = c.player('air');
    const mid = a.x + 10;
    yield c.cx > mid + 2 ? IN_LEFT : c.cx < mid - 2 ? IN_RIGHT : 0;
  }
  throw new Error(`${c.me.element} timed out riding: ${what} (at ${c.tx.toFixed(2)},${(c.bottom / TILE).toFixed(2)})`);
}

// Fire jumps from beside the carrier onto whatever she wears.
export function* mount(c) {
  const top = () => c.player('air').y - 28; // the crate's top
  for (let t = 0; t < 160; t++) {
    const mid = c.player('air').x + 10;
    const above = c.bottom < top() - 1;
    const steer = !above ? 0 : c.cx > mid + 2 ? IN_LEFT : c.cx < mid - 2 ? IN_RIGHT : 0;
    yield (t < 20 ? IN_JUMP : 0) | steer;
    if (t > 6 && c.me.grounded === 1) {
      if (c.bottom <= top() + 1) break;
      throw new Error('fire missed the crate');
    }
  }
  yield* ride(c, () => Math.abs(c.cx - (c.player('air').x + 10)) < 3, 120, 'settle on the crate');
}

// Phase 1 for both: Air carries Fire up the flue and his head melts the cap.
export function* fireRideUp(c) {
  yield* waitFlag(c, 'airReady');
  yield* climbOnto(c, 'air');
  c.flag('mounted');
  yield* ride(c, () => c.player('air').x + 10 > 12.3 * TILE, 300, 'carried to the flue');
  yield* centre(c, 12, () => c.ent('lid').s.gone, 900, 'the cap to melt');
  yield* until(c, () => c.bottom < UPPER - 8, 0, 300, 'rise above the upper floor');
  yield* until(c, () => c.me.grounded === 1 && c.tx < 11.5, IN_LEFT, 300, 'step off west');
  yield* go(c, 10);
  c.flag('fireUp');
}
export function* airRideUp(c) {
  yield* go(c, 10);
  c.flag('airReady');
  yield* waitFlag(c, 'mounted');
  yield* until(c, () => fireAboard(c), 0, 300, 'Fire aboard');
  yield* until(c, () => c.tx >= 12.3, IN_RIGHT, 120, 'into the flue');
  yield* centre(c, 12, () => c.bottom < UPPER - 8 && c.ent('lid').s.gone, 900, 'rise');
  yield* waitFlag(c, 'fireUp');
  yield* until(c, () => c.me.grounded === 1 && c.tx > 13.5, IN_RIGHT, 300, 'step off east');
  yield* go(c, 14);
}

// The intended solution, with optional mistakes (m) that recovery.mjs plays and recovers from:
//   airAloneFirst  Air tries the flue alone first and hangs under the cap until Fire stills it.
//   fireStaysUp    Fire pushes the crate down but stays upstairs; Air can't get down the flue.
//   fireFirst      after the first descent Air carries Fire up again instead of fetching the crate.
//   threeHigh      Fire climbs on the crate on Air's head; the stack can't rise; they split up.
//   nearLedge      Air leaves the crate on the near ledge, not on the key, and pushes it across.
export function make(m = {}) {
  const fire = function* (c) {
    if (m.airAloneFirst) {
      yield* waitFlag(c, 'pinned');
      yield* go(c, 5, { noHop: true }); // still the wind so Air drops back down
      yield* waitFlag(c, 'airBack');
      yield* go(c, 7, { noHop: true });
    }
    yield* fireRideUp(c);
    // 2. push the crate down the flue
    yield* until(c, () => c.ent('crate').s.y > 12 * TILE, IN_RIGHT, 300, 'the crate to drop');
    yield* until(c, () => c.ent('crate').s.y >= 18 * TILE, 0, 300, 'the crate at the foot');
    if (m.fireStaysUp) yield* waitFlag(c, 'airTried'); // Air is blown back up: so he goes down
    // 3. follow it down and still the wind
    yield* go(c, 12, { noHop: true, tol: 2 });
    yield* until(c, () => c.bottom > 15 * TILE, 0, 300, 'fall down the flue');
    yield* until(c, () => c.me.grounded === 1, 0, 400, 'land at the foot');
    yield* go(c, 4, { noHop: true });
    yield* jump(c, 0); // the gem over the plate
    yield* go(c, 5, { noHop: true });
    c.flag('calm1');
    if (m.fireFirst) {
      // wrong load first: ride up again, then come straight back down
      yield* waitFlag(c, 'airOutEmpty');
      yield* go(c, 8, { noHop: true });
      yield* climbOnto(c, 'air');
      c.flag('mounted3');
      yield* ride(c, () => c.player('air').x + 10 > 12.3 * TILE, 300, 'carried to the flue');
      yield* centre(c, 12, () => c.bottom < UPPER - 8, 900, 'the wasted ride');
      yield* until(c, () => c.me.grounded === 1 && c.tx < 11.5, IN_LEFT, 300, 'step off west');
      yield* go(c, 10);
      yield* go(c, 12, { noHop: true, tol: 2 });
      yield* until(c, () => c.me.grounded === 1 && c.bottom > 17 * TILE, 0, 600, 'back down');
      yield* go(c, 5, { noHop: true });
      c.flag('calm1b');
    }
    if (m.threeHigh) {
      yield* waitFlag(c, 'airOutWithCrate');
      yield* go(c, 8, { noHop: true });
      yield* mount(c);
      c.flag('stacked');
      yield* waitFlag(c, 'stackDown');
      yield* jump(c, -1, { steerUntil: 8.5 }); // off the crate
      yield* go(c, 7, { noHop: true });
    } else {
      // 4. let the wind back once Air is under the crate
      yield* waitFlag(c, 'inCrawl');
      yield* go(c, 7, { noHop: true });
    }
    // 5. still it again to let Air back down
    yield* waitFlag(c, 'airWantsDown');
    yield* go(c, 5, { noHop: true });
    c.flag('calm2');
    // 6. Air comes down empty; climb on and ride up last
    yield* waitFlag(c, 'airOut');
    yield* go(c, 8, { noHop: true });
    yield* climbOnto(c, 'air');
    c.flag('mounted2');
    yield* ride(c, () => c.player('air').x + 10 > 12.3 * TILE, 300, 'carried to the flue');
    yield* centre(c, 12, () => c.bottom < UPPER - 8, 900, 'second ride');
    yield* until(c, () => c.me.grounded === 1 && c.tx > 13.5, IN_RIGHT, 300, 'step off east');
    yield* waitFlag(c, 'airInTunnel');
    yield* go(c, 15, { noHop: true });
    yield* down(c);
    yield* until(c, () => c.me.grounded === 1 && c.bottom > 12 * TILE, 0, 100, 'into the pocket');
    yield* go(c, 19, { noHop: true });
    yield* jump(c, 1, { steerUntil: 21.5 });
    yield* go(c, 24, { noHop: true });
  };

  const air = function* (c) {
    if (m.airAloneFirst) {
      yield* go(c, 12, { noHop: true, tol: 2 });
      yield* centre(c, 12, () => c.bottom < 13 * TILE, 300, 'up under the cap');
      yield* wait(c, 60);
      c.flag('pinned');
      yield* until(c, () => c.ent('flue').s.on === 0, 0, 600, 'Fire to still the wind');
      yield* until(c, () => c.me.grounded === 1 && c.bottom > 18 * TILE, 0, 600, 'back down');
      yield* go(c, 10, { noHop: true });
      c.flag('airBack');
    }
    yield* airRideUp(c);
    if (m.fireStaysUp) {
      // she tries the flue with the wind still on and is carried straight back up
      yield* until(c, () => c.ent('crate').s.y >= 18 * TILE, 0, 600, 'the crate at the foot');
      yield* go(c, 12, { noHop: true, tol: 2 });
      yield* centre(c, 12, () => c.bottom < UPPER - 8, 600, 'blown back up');
      yield* until(c, () => c.me.grounded === 1 && c.tx > 13.5, IN_RIGHT, 300, 'step off east');
      yield* go(c, 14);
      c.flag('airTried');
    }
    // 2. down the still flue
    yield* waitFlag(c, 'calm1');
    yield* go(c, 12, { noHop: true, tol: 2 });
    yield* until(c, () => c.bottom > 15 * TILE, 0, 300, 'drop into the flue');
    yield* until(c, () => c.me.grounded === 1, 0, 300, 'land on the crate');
    if (m.fireFirst) {
      yield* go(c, 10, { noHop: true });
      c.flag('airOutEmpty');
      yield* waitFlag(c, 'mounted3');
      yield* until(c, () => fireAboard(c), 0, 300, 'Fire aboard');
      yield* until(c, () => c.tx >= 12.3, IN_RIGHT, 120, 'into the flue');
      yield* centre(c, 12, () => c.bottom < UPPER - 8, 900, 'the wasted ride');
      yield* until(c, () => c.me.grounded === 1 && c.tx > 13.5, IN_RIGHT, 300, 'step off east');
      yield* go(c, 14);
      yield* waitFlag(c, 'calm1b');
      yield* go(c, 12, { noHop: true, tol: 2 });
      yield* until(c, () => c.me.grounded === 1 && c.bottom > 17 * TILE, 0, 600, 'down again');
    }
    // 3. under the floor, up under the crate, and up the flue with it
    yield* go(c, 11, { noHop: true });
    yield* down(c);
    yield* until(c, () => c.me.grounded === 1 && c.bottom > 20 * TILE, 0, 100, 'into the crawl');
    yield* go(c, 12, { noHop: true });
    if (m.threeHigh) {
      yield* wait(c, 12, IN_JUMP); // the wind is still off: she lands on the foot wearing the crate
      yield* until(c, () => c.me.grounded === 1, 0, 200, 'stand at the foot with the crate');
      yield* go(c, 10, { noHop: true });
      c.flag('airOutWithCrate');
      yield* waitFlag(c, 'stacked');
      yield* until(c, () => c.tx >= 12.3, IN_RIGHT, 120, 'stack into the flue');
      // the stack only hovers: give it two seconds, then step out west and come down
      for (let t = 0; t < 120; t++) yield c.cx > 12.5 * TILE + 1.5 ? IN_LEFT : c.cx < 12.5 * TILE - 1.5 ? IN_RIGHT : 0;
      if (c.bottom < UPPER) throw new Error('the three-high stack rose after all');
      yield* until(c, () => c.me.grounded === 1 && c.tx < 11.2, IN_LEFT, 300, 'out of the column');
      yield* go(c, 10, { noHop: true });
      c.flag('stackDown');
      yield* until(c, () => c.player('fire').grounded === 1 && c.player('fire').y + 30 > 18 * TILE, 0, 300, 'Fire off');
      yield* until(c, () => c.tx >= 12.3, IN_RIGHT, 120, 'into the flue with the crate alone');
    } else {
      c.flag('inCrawl');
      yield* until(c, () => c.ent('flue').s.on === 1, 0, 300, 'the wind back');
      yield* wait(c, 12, IN_JUMP);
    }
    yield* centre(c, 12, () => c.bottom < UPPER - 4, 600, 'flight with the crate');
    yield* until(c, () => c.me.grounded === 1 && c.tx > 13.5, IN_RIGHT, 300, 'step off east with the crate');
    // 4. leave the crate on the key ledge and climb back out of the pocket
    if (m.nearLedge) {
      yield* go(c, 15, { noHop: true });
      yield* down(c);
      yield* until(c, () => c.me.grounded === 1 && c.bottom > 12 * TILE, 0, 100, 'into the pocket');
      yield* go(c, 16, { noHop: true });
      yield* jump(c, 0);
      yield* until(c, () => c.me.grounded === 1 && c.bottom <= UPPER, 0, 100, 'back on the floor');
      yield* jump(c, -1, { steerUntil: 14.3 }); // over the crate
      yield* until(c, () => c.ent('crate').s.x >= 16 * TILE, IN_RIGHT, 200, 'push the crate onto the key');
      yield* go(c, 14, { noHop: true });
    } else {
      yield* go(c, 16, { noHop: true });
      yield* down(c);
      yield* until(c, () => c.me.grounded === 1 && c.bottom > 12 * TILE, 0, 100, 'into the pocket');
      yield* go(c, 15, { noHop: true });
      yield* jump(c, 0);
      yield* until(c, () => c.me.grounded === 1 && c.bottom <= UPPER, 0, 100, 'back on the floor');
    }
    if (c.ent('crate').s.x < 16 * TILE) {
      // left straddling the ledges: nudge it home against the wall
      yield* until(c, () => c.ent('crate').s.x >= 16 * TILE, IN_RIGHT, 200, 'push the crate onto the key');
      yield* go(c, 14, { noHop: true });
    }
    c.flag('airWantsDown');
    // 5. down again
    yield* waitFlag(c, 'calm2');
    yield* until(c, () => c.ent('flue').s.on === 0, 0, 300, 'still');
    yield* go(c, 12, { noHop: true, tol: 2 });
    yield* until(c, () => c.bottom > 15 * TILE, 0, 300, 'drop into the flue again');
    yield* until(c, () => c.me.grounded === 1, 0, 300, 'land at the foot');
    // 6. step out of the column, carry Fire up last
    yield* go(c, 10, { noHop: true });
    c.flag('airOut');
    yield* waitFlag(c, 'mounted2');
    yield* until(c, () => fireAboard(c), 0, 300, 'Fire aboard');
    yield* until(c, () => c.tx >= 12.3, IN_RIGHT, 120, 'into the flue');
    yield* centre(c, 12, () => c.bottom < UPPER - 8, 900, 'second ride');
    yield* until(c, () => c.me.grounded === 1 && c.tx > 15.2, IN_RIGHT, 300, 'step off east');
    // 7. through the pocket and the gate
    yield* go(c, 15, { noHop: true });
    yield* down(c);
    yield* until(c, () => c.me.grounded === 1 && c.bottom > 12 * TILE, 0, 100, 'into the pocket');
    yield* until(c, () => c.ent('gate').s.open >= 3 * TILE - 2, 0, 300, 'the gate');
    yield* go(c, 19, { noHop: true });
    yield* jump(c, 1, { steerUntil: 21.5 });
    c.flag('airInTunnel');
    yield* go(c, 29, { noHop: true });
    yield* jump(c, 0); // the gem in the corner
    yield* go(c, 27, { noHop: true });
  };
  return { fire, air };
}
const { fire, air } = make();

// ---- Shortcuts that must fail ----

// Air rides the flue alone: only Fire's head melts the cap, so she hangs under it.
const airAloneUp = function* (c) {
  yield* go(c, 12, { noHop: true, tol: 2 });
  yield* centre(c, 12, () => c.ent('lid').s.gone, 3000, 'the cap to melt under Air alone');
  yield* go(c, 27);
};
const fireWaitsBelow = function* (c) {
  yield* until(c, () => c.ent('lid').s.gone, 0, 3000, 'the cap to melt');
  yield* go(c, 24);
};

// One ride for both loads: Fire stands on the crate on Air's head (the wind can't lift three).
const fireOnTheCrate = function* (c) {
  yield* fireRideUp(c);
  yield* until(c, () => c.ent('crate').s.y > 12 * TILE, IN_RIGHT, 300, 'the crate to drop');
  yield* until(c, () => c.ent('crate').s.y >= 18 * TILE, 0, 300, 'the crate at the foot');
  yield* go(c, 12, { noHop: true, tol: 2 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom > 17 * TILE, 0, 400, 'land at the foot');
  yield* go(c, 5, { noHop: true });
  c.flag('calm1');
  yield* waitFlag(c, 'airOutWithCrate');
  yield* go(c, 8, { noHop: true });
  yield* mount(c);
  c.flag('stacked');
  yield* ride(c, () => c.bottom < UPPER - 8, 2400, 'the three-high stack to reach the upper hall');
};
const airCarriesBoth = function* (c) {
  yield* airRideUp(c);
  yield* waitFlag(c, 'calm1');
  yield* go(c, 12, { noHop: true, tol: 2 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom > 17 * TILE, 0, 300, 'land on the crate');
  yield* go(c, 11, { noHop: true });
  yield* down(c);
  yield* go(c, 12, { noHop: true });
  yield* wait(c, 12, IN_JUMP); // the wind is still off: she lands on the foot wearing the crate
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'stand at the foot with the crate');
  yield* go(c, 10, { noHop: true });
  c.flag('airOutWithCrate');
  yield* waitFlag(c, 'stacked');
  yield* until(c, () => c.tx >= 12.3, IN_RIGHT, 120, 'stack into the flue');
  yield* centre(c, 12, () => c.bottom < UPPER - 2, 2400, 'the three-high stack to rise');
};

// The key held by a body: Fire stands on it while Air goes through, then follows.
const fireHoldsTheKey = function* (c) {
  yield* fireRideUp(c);
  yield* until(c, () => c.player('air').grounded === 1 && c.player('air').x + 10 > 13.8 * TILE, 0, 300, 'Air aside');
  yield* go(c, 11, { noHop: true });
  yield* jump(c, 1, { steerUntil: 13.2 });
  yield* go(c, 16);
  c.flag('onKey');
  yield* until(c, () => c.player('air').x > 22 * TILE, 0, 900, 'Air through the gate');
  yield* go(c, 15, { noHop: true });
  yield* down(c);
  yield* go(c, 19, { noHop: true });
  yield* jump(c, 1, { steerUntil: 21.5 });
  yield* go(c, 24, { noHop: true });
};
const airThroughOnFiresKey = function* (c) {
  yield* airRideUp(c);
  yield* waitFlag(c, 'onKey');
  yield* go(c, 15, { noHop: true });
  yield* down(c);
  yield* until(c, () => c.ent('gate').s.open >= 3 * TILE - 2, 0, 300, 'the gate');
  yield* go(c, 19, { noHop: true });
  yield* jump(c, 1, { steerUntil: 21.5 });
  yield* go(c, 27, { noHop: true });
};

// The key pressed from below: Air jumps under it in the pocket while Fire goes for the gate.
const firePastThePump = function* (c) {
  yield* fireRideUp(c);
  yield* until(c, () => c.player('air').grounded === 1 && c.player('air').x + 10 > 13.8 * TILE, 0, 300, 'Air aside');
  yield* go(c, 11, { noHop: true });
  yield* jump(c, 1, { steerUntil: 13.2 });
  yield* go(c, 15);
  yield* down(c);
  yield* go(c, 19, { noHop: true });
  c.flag('fireAtGate');
  yield* until(c, () => c.ent('gate').s.open >= 3 * TILE - 2, 0, 1500, 'the gate to open fully while Air presses the key from below');
  yield* jump(c, 1, { steerUntil: 21.5 });
  yield* go(c, 24, { noHop: true });
  c.flag('fireThrough');
};
const airPumpsTheKey = function* (c) {
  yield* airRideUp(c);
  yield* waitFlag(c, 'fireAtGate');
  yield* go(c, 16, { noHop: true });
  yield* down(c);
  for (let i = 0; i < 40 && !c.has('fireThrough'); i++) {
    yield* wait(c, 14, IN_JUMP);
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'land');
    yield* wait(c, 2);
  }
  yield* go(c, 19, { noHop: true });
  yield* jump(c, 1, { steerUntil: 21.5 });
  yield* go(c, 27, { noHop: true });
};

export const solutions = {
  sets: [{
    elements: ['fire', 'air'],
    scripts: { fire, air },
    shortcuts: [
      { name: 'Air rides the flue alone (the cap holds her)', scripts: { fire: fireWaitsBelow, air: airAloneUp } },
      { name: 'One ride for both: Fire on the crate on Air\'s head', scripts: { fire: fireOnTheCrate, air: airCarriesBoth } },
      { name: 'Fire holds the key while Air goes through, then follows', scripts: { fire: fireHoldsTheKey, air: airThroughOnFiresKey } },
      { name: 'Air presses the key from below while Fire goes for the gate', scripts: { fire: firePastThePump, air: airPumpsTheKey } },
    ],
  }],
  roles: { 'fire,air': {
    fire: 'Rides up on Air so his head melts the cap; then goes back down to still the wind every time Air needs to come down; rides up last.',
    air: 'The only one the wind lifts: carries Fire up, comes down for the crate, takes it across to the key, comes down again for Fire.',
  } },
};
