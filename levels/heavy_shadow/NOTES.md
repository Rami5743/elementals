# Heavy Shadow: design notes

**Introduces:** a bridge held up from the sky. Heavy plates hang along Air's glide line over the
pit, out of everyone's reach, and they hold up the bridge's spans, so the bridge stands only while
something heavy is flying over it. Air on her own is light and casts no shadow. With Earth on her
head every span closes as she launches and each one falls away behind her as she passes it. Fire
and Water cross on foot in her wake. (New idea key: `bridge-stands-under-a-heavy-flier`.)

Fire + Water + Earth + Air. Motor challenge on: one precision moment, the run in the wake of the
flight. There is no liquid anywhere, so nobody can die, and a miss drops you into a pit whose lift
loops you back up to the hall.

## The map

- **The hall** (rows 4 to 12, floor row 13), the start. At its west end a **lift** one tile wide
  (`lift`) runs from the hall floor to the **launch ledge**. It moves only while **both** light
  plates `h1` and `h2` are held (`required: 2`), and comes back down when either is let go.
- **The launch ledge** (row 3, two tiles high under the level's roof) runs from the lift's top
  stop to its east edge at x=11. At the start **the stone sits in its doorway**, right beside the
  lift's top stop. Its first tile is a grating, so a load that overhangs the one-tile shaft
  (Air wearing the stone, Earth on Air's head) passes up through it instead of jamming the lift.
- **The keeper's grating** (x=12, row 9) hangs in the hall directly under the ledge's edge, with
  the heavy plate `keep` on it. A stone pushed off the ledge falls onto it, above everybody's
  heads. Nobody reaches it from the floor: Air's jump stops a quarter of a tile short, and Air
  jumping under it only bumps the stone, which drops back. `keep` holds **span 0**.
- **The pit** (x=16 to 28, seven rows deep, safe floor) and the bridge over it, all wide doors at
  row 13 wired inverted:
  - **span 0** (x=16 to 23, eight tiles): the near span, there while something heavy is on the
    keeper's grating;
  - **span 1** (x=24 to 26) and **span 2** (x=27 to 28): the sky spans. 33 heavy plates hang
    along the measured line of Air's glide with Earth on her head, from x=14 to x=33. Every one
    of them holds span 2. Those up to x=31 also hold span 1. So both close the moment the load
    leaves the ledge, span 1 falls away once it has passed x=31, and span 2 once it has passed
    x=33 or landed.
- **The pit lift** (`ladder`, x=15): a loop lift from the pit floor to the hall, the way back up
  for anyone who falls. While it is down its shaft is a one-tile gap between the hall and span 0,
  which everyone hops.
- **The far bank** (x=29 on) with the four doors. Sign at the start: "The bridge only stands under
  something heavy flying over it."

## The intended solution

1. **Earth rides up alone.** He steps on the lift, and Fire and Water stand on `h1` and `h2`
   together. The stone fills the ledge's doorway, so nobody wearing anything (and no stack) can
   get off at the top. Earth alone can.
2. **Earth pushes the stone along the ledge and off its end.** It drops onto the keeper's grating:
   span 0 closes, and stays closed for the rest of the level. He hops at the end of the ledge for
   his gem.
3. **Fire and Water let go**, so the lift comes back down for **Air**. They stand on their plates
   again and she rides up.
4. **Earth climbs onto Air's head** under the ledge's low roof (straight up, then across).
5. **Fire and Water let go** (Fire hops for his gem over his plate now that he may), hop the pit
   lift's gap onto span 0, and walk to its end. Water hops for her gem on the way.
6. **Air walks off the end of the ledge and glides east with Earth on her head.** The sky spans
   close under them at once. **Fire and Water run** along the bridge behind the flight and onto
   the far bank before the spans fall away behind it.
7. Once both runners are over, **Air dips** for her gem low over the far edge of the pit (the dip
   takes Earth's weight out of the plates and the spans go, which is why she has to wait). She
   lands on the far bank, Earth hops off her head, and everyone goes home.

23 seconds scripted. Par is 50 s (twice the solution, rounded up to 5 s).

## Why each player is needed

- **Air** is the only flier: nothing else ever passes through the plates over the pit.
- **Earth** is the only heavy body that can be in the sky, and the only one who can push the stone
  off the ledge. He has to be in two places, on the ledge to clear the stone and on Air's head for
  the flight, and that is why the lift goes up twice.
- **Fire and Water** are the lift's two hands: it moves only while both plates are held, and nobody
  else is free to hold them (Earth and Air are the ones riding). Then both are the runners. They
  can swap places with each other, the one pair of roles in the level that can.
- `check` confirms the level can't be finished while any one of the four waits at the door.

## The insight

The plates over the pit are heavy, so the shadow that holds the bridge up has to be cast by
something heavy in the air. There are exactly two heavy things, the stone and Earth, and the
bridge wants one of each place at once: one on the keeper's grating holding the near span, one on
Air's head in the sky. The one that has to end up across is the one that flies. So the boulder,
the obvious thing to carry, stays behind on the ground, and the heavy player rides the light one.
The doorway is a smaller twist: Earth goes up first only to throw the stone *down*.

## Motor challenge

- The run: each sky span stands for at least 125 ticks (2.1 s) in the recorded solution, cut short
  there by Air's dip for her gem; in a plain flight longer. A runner from the end of span 0 needs
  about 70 ticks to the far bank. Measured (a sweep of start times, `D` ticks after Air leaves the
  ledge): every start from `D = 0` to `D = 155` gets over, about **2.6 s of start window**.
  Starting before Air has left the ledge runs off the end of span 0 into the pit (the sky spans are
  not there yet). A span that is still closing carries whoever stands on it forward at 4 px a tick,
  which is why an early runner is thrown off the front, and why the solution waits for span 2 to
  be fully out.
- Air's dip for her gem is a second, optional moment (only the third star depends on it).
- No other timing: the lift, the stone and the boarding all wait for the players.
- **Every miss is retried without a restart.** A runner who falls rides the pit lift back to the
  hall. The flight can then be flown again (Air and Earth come back through the pit, Earth climbs
  on Air in the hall now that the doorway is clear, one lift trip, and the runners go again). The
  stone stays on its grating the whole time. `recovery.mjs` plays three such mistakes to a win.

## Likely failures and how players recover

- **"Air glides across and we run under her."** Nothing heavy is in the sky, so no span closes and
  the runners drop into the pit. Recovery: everyone rides the pit lift back up (Air drops into the
  pit from the far bank to use it too), and they fly again with Earth on Air's head. Played in
  `recovery.mjs`.
- **"Carry the boulder over."** The stone can be taken off the keeper's grating: Air stands on a
  partner's head under it, jumps up through, and comes down wearing it. If it flies, something
  heavy must keep the near span instead, and that is Earth, stepping off the end of the ledge onto
  the empty grating. Fire and Water get over; Earth never can. Recovery: Earth steps down, Air
  brings the stone back through the pit, puts it on the grating again (up from Fire's head, Down
  through the grating), and they fly with Earth. Played in `recovery.mjs`.
- **"Earth just runs too."** With the stone on the grating and only Air flying, nothing heavy is in
  the sky. Same recovery as the first.
- **A runner sets off before Air has left the ledge** and runs off the end of span 0. Back up the
  pit lift. The flight has to be flown again, and the runner who did get over comes back through
  the pit to be a hand on the lift. Played in `recovery.mjs`.
- **A stack or a stone-wearer tries the lift at the start**: the stone in the doorway stops them at
  the top; ride back down (let go of a plate).
- **Someone knocks the stone off the grating** by jumping up through it from a partner's head:
  span 0 opens. Whoever wears it puts it back the same way.

## Shortcuts that were closed

- **Air flies alone** (the plates are heavy and read the heaviest single body: Air is light).
  Shortcut script "Air flies alone and the runners go": the runners drop into the pit.
- **Earth jumps into the sky plates**: the plates over span 0 hang seven to eleven rows above
  it. Shortcut script "Earth is thrown up into the sky plates from Fire's head": Earth, jumping off
  the top of Fire's jump at the end of span 0, gets his head up to row 8.6. That is a row and a half
  short of the lowest plate there, and no span closes.
- **The stone keeps the sky and Earth the ground**: shortcut script "The stone flies and Earth
  keeps the near span": the runners cross, Earth is stranded and falls into the pit trying.
- **A light player on the keeper's grating** or a stack on it: the plate is heavy, and a stack is
  not heavy.
- **One body on both lift plates**: `h1` and `h2` are two tiles apart.
- **Gates held open with a head**: there are no gates. Every door here is a floor, and a floor
  can't be propped. `check` lists no `?` notes.
- **Crossing the pit without the bridge**: it is thirteen tiles wide, and seven deep with nothing on
  its far wall. Throw-offs top out at 6.3 rows, so the far bank can't be reached from the pit floor.
  The pit lift only goes back to the near side.
- **Riding Air across instead of running**: possible for one light player, but it is no shortcut.
  The lift needs both hands for Earth's flight, so whoever rode over has to come back through the
  pit.

## Kinship with the campaign

The nearest campaign level is **Grand Works** (a bridge that needs a prop), and in its action
**Counterpoise** (it takes everyone to lift what only two can move). In neither does anything
in the air hold anything on the ground. Air carrying a partner over a gap is common in the
campaign, but there the passenger is the point of the flight. Here the passenger is ballast whose
whole job is to be heavy over the plates, and the people the flight is for are running underneath
it. The two-posts reasoning (two heavy things, two places that each need one) is this repo's
`two-weights-trade-posts`, never used at four players before. Here one of the posts is in the sky.

`novelty.mjs`: PASS (invented). It flags the core tag's words "bridge", "load", "heavy" and "under"
as close to Falsework, Carried Across and Under the Ice. Those cores are about a bridge whose two
halves hold each other up (Falsework), a heavy player who crosses only as a rider and a stone
that only falls (Carried Across), and a bridge-maker stranded under her own bridge (Under the
Ice). None of them has a bridge held from the sky, and none has the flight casting a moving
bridge for runners below.
