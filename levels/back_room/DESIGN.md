# Back Room — design (written before any JSON)

4 players (Fire, Water, Earth, Air), motor OFF, order 431.

(First draft, "One-Way Streets", was a rope lift with a one-way street per element. An exhaustive
search of its states found no solution longer than three rides, so it was dropped before any JSON.)

**Core, one sentence:** every home is behind an airlock whose doorstep is somebody else's liquid,
so you get home only on that partner's head, and Air's airlock stands *inside Earth's home*, so
Fire, who carries people into Earth's home, has to carry Air in as well as Earth.

Ideas: `airlock-inside-a-home` (coined), `airlock-with-no-room`, `doorstep-owner-is-the-only-wedge`,
`carriers-in-a-circle` (none used at 4 players), `twist-order`.

## Map
- West room (spawns, timed key W). Earth's home behind a LAVA doorstep (Fire carries); Water's home
  behind a MIST doorstep (Air carries). Key W drives both airlocks.
- Inside Earth's home: key A and Air's airlock, a MUD doorstep (Earth carries), Air's home beyond.
- East room, through the crawl: key F and Fire's home behind a WATER doorstep (Water carries).
- Water's home holds a freeze pad that turns Fire's water doorstep to ice for 30 s.
- Every home has a hatch out into the crawl (way out, never way in).

## Roles
- Fire: the only one who stands in lava, so the only way into Earth's home, for Earth AND for Air.
- Water: the only one who stands in water (Fire's carrier, the wrong plan); her pad, from her home,
  is the cut that lets Fire go home alone.
- Earth: the only one who stands in mud, so Air's only way home, from inside his own home.
- Air: the only one who stands in mist, so Water's only way home.

## Order and why it is not readable
Circle: Fire needs Water, Water needs Air, Air needs Earth (inside Earth's home), Earth needs Fire.
The cut is the pad, only usable once Water is home, so Water goes first and Fire last. Air must stay
out until Water is home, then be CARRIED INTO SOMEBODY ELSE'S HOME by Fire (the step nobody plans:
her own door is not in the room). Earth may ride in during Water's carry (one key drives both).

## Wrong plans
1. Water carries Fire home first (water is in front of his door): then nobody can carry Earth into
   his home, so Air never gets home either. Fire drops out through his hatch.
2. Fire carries Earth in and goes home over the ice: Air is left in the west room with her door in a
   home nobody can open for her. Fire comes back out through his hatch.
3. Air rides Fire in before Water is home: Water has no carrier. Air drops out through Earth's hatch.
