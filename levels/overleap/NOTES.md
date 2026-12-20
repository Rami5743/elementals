# Overleap

**Introduces:** a lift and its riders that must part at a wall and meet again beyond it. The shuttle
slides through a slit at the wall's foot that only its deck fits, and the wall scrapes off anyone
riding it; so every crossing is a jump off before the wall, a flight over the top, and a landing
back on the same shuttle as it comes out of the slit over a pit.

Fire + Water + Earth + Air, motor challenge **on**. Solved in 49.2 s (2952 ticks) with every gem;
par 100 s (6000 ticks). Two precision moments, both retried in place (`recovery.mjs`):

- **Catching the shuttle** (three times, the same move): Air may step off the wall top anywhere from
  130 ticks *before* the holders start the shuttle to 60 ticks after, a window of 190 ticks (3.2 s),
  measured for each of the three riders. That is also how closely the holders' press and Air's
  departure have to agree. A miss drops Air and her rider into the pit; nobody dies.
- **Earth's climb on Air's head**: the breeze (0.9) lifts Air but not Air with Earth sitting on her;
  Earth hopping lifts the pair. Any steady hopping from once every 12 ticks to once every 24 gets
  them up (80 to 190 ticks, measured). Sitting still sinks them through the hole under the breeze
  into the tunnel, where they start again from the bottom.

## The map

- **Start hall** (west, floor row 10, a four-tile roof). Water's **near notch**: a one-tile alcove at
  the west wall with a pocket of water and a plate over it (only Water can stand in it). Earth's
  **heavy plate** at x 3. A grating shaft (x 5..6) down to the tunnel. Sign: "Any two keys run the
  shuttle."
- **The breeze** (x 9..10, strength 0.9): from the roof down through a hole in the hall floor to the
  tunnel under the wall. There is no floor in it.
- **The wall** (x 11..12): its top (row 3) is the only perch, two tiles under the ceiling, so Air
  with one rider fits over it and Air with two does not. At its foot, the **slit**, one tile high,
  where the shuttle waits at home.
- **The shuttle**: one tile wide, runs east along row 10 out of the slit, across the chamber and a
  two-tile-high tunnel over the pit, then up a one-tile shaft to the far bank. It runs while **any
  two** of its four keys are on and goes home when fewer are. Sign in the chamber: "Only its deck
  fits the slit."
- **The chamber** beyond the wall, eight tiles tall, then the tunnel, roofed two tiles above the
  deck from x 21. Under all of it, **the pit** (floor row 20), which drains west along a tunnel
  under the wall to the grating shaft and the foot of the breeze.
- **Far bank** (floor row 5, five tiles above the deck). Fire's **torch** (x 30, three tiles up),
  the four doors, and Water's **far notch** under a low roof at the east end.

## The intended solution

1. **Fire climbs onto Air.** Air walks into the breeze and rises with him (slowly), over the wall
   onto its top.
2. **Earth stands on his plate and Water in her near notch**: two keys, the shuttle starts.
3. **Air steps off the wall top** and comes down through the chamber onto the shuttle as it slides
   out of the slit (gliding to steer, dropping when over the deck). Fire rides on her head.
4. The shuttle takes them across and up to the far bank. **Fire lights the torch**: a key that
   stays on.
5. **Water leaves her notch** (Earth and the torch still hold) and waits by the breeze; then
   **Earth steps off**: one key, the shuttle goes home **with Air on it**, the wall scrapes her
   off into the pit, and she rides the breeze, which blows down there too, back up to the hall.
6. **Water climbs onto Air**, over the wall. **Earth steps back on**: torch + Earth, the shuttle
   runs, Air catches it. On the far bank Water waits by her far notch, **not in it**.
7. **Earth steps off**: the shuttle goes home with Air on it, the pit, the breeze, the hall.
8. **Earth climbs onto Air** and hops all the way up the breeze. On the wall top, **Water steps
   into her far notch**: torch + Water, the shuttle runs from the far bank, and Air brings Earth.
9. Everyone goes in.

## Why each player is needed

- **Air** is the only one the breeze lifts and the only one who can come down slowly enough to
  meet the shuttle: everyone else crosses as her one rider. Without her nobody gets over the wall.
- **Earth** is the only heavy body, so the heavy plate is his alone, and he is one of only two
  keys at home: the first two crossings cannot start without him.
- **Water** is the only one who can stand in either notch. She is the other home key for the first
  crossing and the only possible second far key for the last.
- **Fire** is the only one who can light the torch, the far key that lets the shuttle run while
  the people at home ride it.

## The insight

The shuttle can never carry anyone past the wall, so it is not a ferry but a **landing**: it has to
be under you after you have gone over. And because it goes home whenever fewer than two keys are on,
the people who send it can never be on it: every crossing takes all four players, two holding and
two travelling. Who can hold where then fixes the order. Only Earth and Water can key it from home,
so the first rider must be Fire, and he must leave a key behind on the far bank; Water's far notch is
the only other far key, so she goes second; and Earth, the obvious strong first traveller, has to
be last, carried up the breeze on Air's head by his own hopping.

The interlock is the way home: Air gets back only on the shuttle going home, and it goes home only
when a holder lets go, so every return costs a key that the next crossing needs again, and a
holder who lets go a moment early strands the riders in the pit instead.

## Likely failures and how players recover

- **Riding the shuttle into the slit.** The wall scrapes the rider off; they fall into the pit and
  walk back along the tunnel and up the gratings. This is how the level teaches its rule.
- **Air leaves the wall top too late** (or too early): she and her rider land in the pit. The
  holders let go, the shuttle goes home, the rider climbs the gratings and Air rides the breeze
  (`recovery.mjs`, case 1).
- **Earth goes first.** With Earth on Air's head only Water keys the shuttle at home, and it never
  comes; if Earth sits still the pair sink through the hole under the breeze. Either way they end
  in the pit or the tunnel and come back up (case 2).
- **A holder lets go too soon**, before the riders are on the far bank: the shuttle turns for home
  and the wall scrapes them off into the pit (case 3).
- **Earth goes second** (Water holding at home for him): he arrives on the far bank where nothing is
  his to hold, and the last crossing cannot be keyed. He drops into the empty shaft when the
  shuttle is home, falls to the pit, and climbs back; Water crosses instead.
- **Water waits in her far notch after the second crossing**: torch + Water keep the shuttle at the
  far bank, so Air cannot get home on it. She steps out; it goes home.

Nothing in the level can be used up or lost: the torch only ever helps, there are no objects, and
the only deadly tiles are the two water notches, each at a dead end under a low roof.

## Shortcuts that were closed

All three are scripts in `solution.mjs` (`shortcuts`), and `check` reports each one failing for the
reason given here.

- **A tower of the three walkers to the wall top, without Air.** Three players jumping in turn reach
  9.6 tiles (measured, open sky), easily over a wall of seven. But the breeze has no floor, so no
  tower can stand under it, and in the hall the four-tile roof stops the lower two: the best of
  2,000 timings got Fire's feet to row 4.25, a tile and a quarter below the wall top, and he falls
  down the hole into the tunnel. Two-player boosts do worse.
- **Air carries two at once.** With Water and Fire stacked on her head the breeze does not lift her,
  and the passage over the wall is two bodies high in any case.
- **Air glides from the wall top to the far bank.** The roof drops to two tiles at x 21 and the far
  bank is five tiles above the deck, up a one-tile shaft: she comes down in the pit.
- **Towering out of the pit onto the passing shuttle, or the far bank.** The pit is ten tiles deep
  and the far bank fifteen above its floor. While the shuttle runs two players are on keys, so at
  most two are free to boost (about seven tiles); with the shuttle at home nobody is on it to reach,
  and even all four in a tower (14.2 tiles) fall short of the far bank.
- **Holding a key with the wrong body.** Each key is element-locked: a heavy plate (only Earth is
  heavy; there are no boulders), plates over one-tile water pockets under a one-tile roof (only
  Water can stand there), a torch (only Fire lights it). Air can press nothing.
- No doors, so nothing can be held open with a head.

## Kinship with the campaign

**Ferryman** (`l33_ferryman`) is the nearest: a one-seat gondola that crosses while enough switches
are on and comes back when they are not. Overleap shares that machine's rule and turns its use
inside out: nobody ever rides the shuttle across the hard part. The wall separates it from its
passengers at exactly the place they need to cross, so it is a moving landing, not a seat, and the
crossing is a flight over the wall that has to come down on it. **Updraft** (`l09_updraft`)
introduced Air carrying a partner in the breeze; here that is only the way up, and the point is
where she comes down.

## Review checklist

1. Campaign idea: the quorum ferry is Ferryman's; the action (part from the lift, go over, land on
   it again) is in no campaign level. 2. One element barrier at most: none here. 3. Order forced:
   Fire first, Water second, Earth last, by who can key which bank; tested by recovery cases. 4. The
   rule that matters (the slit scrapes riders off) is the first thing anyone sees who rides it, and
   both signs name it. 5. Not a quirk plus a walk: three dependent trips. 6. Roles: all four
   distinct (flier, heavy key, the two-bank notch key, torch). 7. No wiring diagram: one machine,
   four keys. 8. Walking: the returns are short rides plus the breeze; 49 s in all. 9. The demanding
   beats are retried in place (pit, breeze, gratings). 10. One gem each. 11. Name not in the
   campaign. 12. No doors. 13. Riders: the passage over the wall takes one rider; the shuttle's
   shaft is one wide. 14. No plate on a grating. 15. 49 s; one idea. 16. Wrong first plans: ride the
   shuttle, send Earth first or second.
