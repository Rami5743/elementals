# Sounding

**Introduces:** the deeper Fire stands, the higher the cage stops. Fire's pan and Air's cage hang
on one rope, and Fire's pan sinks into a well with two lava steps in it, a shallow one under its
left half and a deep one under its right. His own lava catches Fire on the way down and the rope
stops there, so the cage opposite stops at a height equal to his depth: four up when he stands on
the shallow step, ten up when he stands on the deep one. That is how the two crates get into their
slots, and the slot that looks far has to come first.

Fire + Air, motor challenge **off**: nothing is timed, every halt holds for as long as Fire stands
in his lava, the one jump that matters is a two-tile running jump over the well mouth with a wide
landing, and every mistake below is undone by walking round. The solution runs 23.0 s; par is 45 s.

## The machine

- **The rope.** One pulley, range 14, speed 1.2. Its first platform is **the dial**, Fire's pan,
  two tiles wide, in his well; it carries a weight of **1** of its own. The second is **the cage**,
  Air's, two tiles wide, in the shaft on the right. On a rope Fire pulls 1, Air ½, a crate 1. So:
  the empty cage, or Air alone, is lighter than the dial and rises to the top; Air with a crate
  (1½) brings it down; a crate alone balances the dial and stays wherever it is; Fire on the dial
  (2) lifts Air and a crate together.
- **The lava steps.** One tile of lava four down under the dial's left column (row 9), one ten
  down under its right column (row 15). A pan passes through lava; the rider standing over it is
  set down on the surface and the rope goes on without him (measured). With Fire set down, the dial
  weighs 1 against the cage's 1½ and comes back up under him, picks him up, sinks again: the rope
  stops with Fire standing in his lava, and the cage stands at the height that equals his depth.
- **The slots.** Two one-tile slots in the shaft's east wall, the lower one four up (row 14) and
  the upper one ten up (row 8), each with a plate in it and a one-tile **lid**. A lid opens only
  while Fire stands on its own step (a plate hung over each step at his body height); the lower lid
  also needs the upper slot full (the sign in Fire's hall says so).
- **The crates.** Crate 1 starts on the cage at the bottom of the shaft. Crate 2 waits on a
  one-tile **shelf** right above the cage's east column at the top; the shelf opens once a slot is
  full and Air is standing on the cage's west column at the top (a plate there), so crate 2 always
  lands on the cage beside her, never on her.
- **The pits.** Both stops of the cage are a tile below the floor around them, so nothing can push
  a crate off the cage: a crate is always on the cage or in a slot.
- **Fire's side** (left): the hall with the well mouth (the dial is flush with the floor when it is
  up); tunnel A west from the shallow step to door **DF** and Fire's exit, with ladder A up to the
  hall; tunnel B east from the deep step, with ladder B up to the hall and a spur to Fire's gem.
- **Air's side** (right): the landing (her start, her gem high in its corner), the shaft, a
  passage one tile high east of the pit to door **DA** and Air's exit; a way out of the shaft bottom
  and a ladder back to the landing, for anyone who falls past the cage. DA and DF need both slots.
- The two sides never meet: only the rope joins them.

## The intended solution

1. **Fire rides deep.** He walks onto the dial and across to its right half. The dial sinks
   (Fire and its own weight, 2, against crate 1's 1); crate 1 rises in the cage. Fire is set down
   on the deep step; the dial's own weight balances the crate, and the cage stops at the upper
   slot. Its lid opens: Fire is on its step.
2. **Air drops in.** She steps off the landing into the shaft and lands on the cage beside crate 1.
   Air and the crate (1½) would sink it, but the dial comes back up under Fire and picks him up, and
   he (2) holds them: the cage stays at the upper slot.
3. **Air tips crate 1 into the upper slot.** Now she is half a body against the dial's whole one:
   the cage carries her straight back to the top. (She takes her gem in the corner of the landing
   while Fire is on his way down.)
4. **Fire goes round.** He cannot climb from the deep step to the shallow one, six tiles up. He
   walks out along tunnel B (his gem at the end of its spur), climbs ladder B to the hall, makes a
   running jump over the open well mouth, and steps down the well's left column onto the shallow
   step. With the upper slot full, the lower lid now opens: he is on its step.
5. **Air calls crate 2.** At the top she steps onto the cage's west column; the shelf drops crate
   2 onto the east column beside her. Air and crate 2 bring the cage down; the dial rises, picks
   Fire up at the shallow step, and the cage stops at the lower slot.
6. **Air tips crate 2 into the lower slot,** and the cage carries her home to the top again. DA
   and DF open.
7. **Home.** Air hops out of the pit and walks east through the low passage to her door. Fire
   walks west along tunnel A, through DF, to his.

## Why each player is needed

- **Fire** is the only weight that can lift a crate at all (the dial's own 1 only balances it),
  and the only body the lava steps catch, so he is the only one who can stop the cage anywhere but
  the top and the bottom. Which slot it stops at is decided by where he stands.
- **Air** is the only one who can be in the cage with a crate: someone has to ride along to tip it,
  because a crate cannot leave a moving cage and the slots are out of reach from anywhere else. And
  she is light enough (½ against the dial's 1) that tipping the crate sends her home; anybody
  heavier would be left hanging at the slot.
- Swap them and nothing works: Air would burn on the lava steps, and Fire riding the cage with a
  crate (2) would never be lifted by the dial.

## The insight

The cage stops where Fire's lava catches him, so its height is set by his depth, from the other
side of the map: **deeper is higher**. The obvious first move is the near one: Fire steps onto the
pan, it sinks, and he stops at the first step he reaches, the shallow one, so the first crate comes
up to the lower slot, whose lid stays shut. The upper slot has to be filled first, from the deep
step, and from there Fire can only go down, never up: to reach the shallow step for the second crate
he has to climb out of the well and come back in from the top. The second idea underneath is the
rope's arithmetic: Air alone cannot bring the cage down, Air with a crate can, and the moment the
crate is in its slot the cage takes her away again.

### The core, against its neighbours

`novelty.mjs` passes the level as **invented** (`deeper-catch-stops-the-cage-higher`, coined here),
and flags the core tag as close to Trapeze's (`fire-walks-off-his-counterweight-pan-into-airs-glide`).
They share the words *fire* and *air's* only: in Trapeze Fire walks off his pan into Air's glide; here
nobody leaves the rope except into a lava step or a slot. The nearest levels by ingredients:

- **Two Baths** (2p): the rider goes back up the rope when the crate is pushed off, "the delivery is
  the ride up". The same arithmetic appears here in step 3 and step 6, and I did not claim it as
  new. What Two Baths does not have is a halt chosen by the counterweight's depth: there the pan
  goes down to its stop; here where it stops is the whole puzzle.
- **Sash Weights** (2p): gratings on the counterweight's shaft take its load off and stop the lift
  opposite at the matching floor. That is the closest mechanism: a catch on the counterweight side
  picks the cage's floor. There, the catch is fixed by where the gratings are and the crate does the
  stopping; here the catch is a player, he picks between two depths by where he stands, can move only
  downwards between them, and the slots open only while he is on the matching step.
- **Plumb Line** (3p, Fire + Water + Earth): the same physical fact, Earth floating in his mud holds
  the far pan part-way. It is used there for one bridge held at one depth; different player counts
  may share freely.
- **Midstream** (2p): a rope with Fire's lava in it, but its platforms are bridges held by a weight
  at the bottom of a pit; nothing there stops part-way.

## Likely failures and how players recover

Proved in `recovery.mjs`, which plays each mistake and then finishes with the solution's own
phases; all six win, nobody dies.

- **Fire stops on the shallow step first** (the most likely plan): crate 1 comes up only to the
  lower slot, and its lid stays shut. Fire steps across onto the dial's right half; it sinks to the
  deep step and the cage rises to the upper slot.
- **Air drops onto crate 1 at the bottom before Fire moves:** nothing moves until Fire rides, and
  then he lifts them both.
- **Fire walks out of the deep step before crate 1 is tipped:** the cage drops back to the bottom
  with Air and the crate, and the dial comes up to the hall. Fire goes round and rides again.
- **Air calls crate 2 before Fire is on the shallow step:** the cage stops at the full upper slot
  (Fire is still deep), then sinks to the bottom when he leaves. He goes round, walks onto the dial's
  left half from the hall, and lifts them to the lower slot.
- **On his way round Fire steps into the well's right column** instead of jumping the mouth: he
  lands on the deep step again and goes round again.
- **Air steps into the empty lower slot herself:** she holds both exit doors open for a moment, but
  she cannot be home at the same time; she steps back out and tips the crate.
- **The cage does not take Air up after a tip:** she is still pressing against the crate, her edge
  a few pixels under the slot's rock lip, and a rider under a ceiling stalls the rope. One step back
  and up she goes.
- **Nobody can die** (the only liquid is Fire's lava, which Air never reaches), and **nothing can be
  stranded**: a crate is always on the cage or in the right slot, Fire can always get back to the
  hall by a ladder, and Air can always reach the cage from the landing, or climb back to it from the
  shaft bottom.

## Shortcuts that were closed

- **Tipping a crate in passing.** The first draft had plain slots, and a probe found that Air,
  holding right while the cage rode past, got a crate in: the crate starts to slide into the slot,
  catches its edge, stalls the rope and slides home. Each slot now has a lid held open only by Fire
  standing on its step, and whenever he stands there the cage stops there anyway. Shortcut script
  *"Air pushes crate 2 into the lower slot as the cage goes past, Fire off his step"*: the cage goes
  all the way to the bottom and the crate stays aboard.
- **The lower slot first.** The lower lid needs the upper slot full. Shortcut script *"Fire stops on
  the shallow step first"*: crate 1 halts at the lower slot and cannot be tipped in.
- **Air as a key.** Air can hold a slot's plate with her own body, but DA needs both slots and she
  has to be home; Fire's door DF needs both too, so neither can go home on her standing in a slot
  (recovery case 6).
- **Crates stranded on the landing.** Both cage stops are pits and crate 2 comes down from a shelf
  straight onto the cage, so no crate is ever pushed into a corner. Crate 2 sits on its shelf with
  rock to the west and above it, and nobody can ever stand level with it, so it can only fall.
- **A crate on Air's head.** The shelf opens only with Air on the cage's west column, under the open
  rock, away from the column it falls into. Should she still get it on her head, the passage to her
  door is one tile high and scrapes it off.
- **Riding along / doors held with a head.** `check` lists DA, DF and both lids as doors a body could
  hold. DA and DF open only at the very end, when everything is done. A lid that rests on Air
  standing in a slot skips nothing: from inside the slot she is on the wrong side of the crate to
  push it in.

## Kinship with the campaign

The nearest campaign level is **Dumbwaiter** ("A lift can carry a boulder past a ledge. The ledge
keeps it."). There the cargo is dropped off in passing by a ledge on the lift's way. Here a crate
can only leave a cage that has stopped, and what stops it is a player standing in his liquid on the
far side of the map. **Brake** (a boulder that has to be on a lift that comes and goes) shares the
idea of timing cargo onto a moving machine, which this level does without any timing at all.
