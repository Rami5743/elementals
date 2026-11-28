# Wind Cap (`wind_cap`): Earth + Air

**Introduces:** a plate hung in an updraft's own column and wired to it inverted. A rider is lifted
only until its head reaches the plate, so nobody ever rides out of the shaft. And whoever *stands*
in the plate stills every draught in the level for as long as they stay. That one spot decides
whether Air may go up or down, never both at once, and the player standing in it has to give it up
and take it back in turn.

## The machine

- **The shaft** (x19–20) is a 1.54 updraft from the bottom hall up to a two-tile **one-way shelf**
  that is flush with the floor of the upper hall. The **cap** plate hangs just above the shelf.
- The shaft lifts Air, and Air carrying Earth, but never Earth alone. A rider's head reaches the
  cap, the wind dies, the rider sinks, the wind comes back, and so it bobs (measured: Air's feet stay
  0.6–1.0 tiles under the shelf; with Earth aboard, Earth's feet stay 0.6–2.0 under it). **No rider
  ever gets out onto the shelf or the hall floor.** Only a passenger jumping off the rider's head
  gets up, so the shaft is the way up for Earth, and only with Air underneath.
- **Standing on the shelf** presses the cap. Every draught wired to it goes still: the shaft, and
  the weak **second draught** (0.9, Air only) in the column at x8, which runs from the bottom hall up
  through a one-way lid into the upper hall.
- The cap also holds open the **gate** (x27) to the turbine. It is open only while somebody stands on
  the shelf, and it is too far away to reach before it shuts after you step off.
- The **turbine** latches open the **door** in front of Earth's exit (top left). Air's exit is at
  the bottom right.
- The **brake**, a heavy plate in the bottom hall, also stills both draughts, but does not open the
  gate. It is the way to rescue an Air stranded up top (see below).

So the rules a player has to discover are these:

- Air can **fly up** (either draught) only while nobody stands in the cap.
- Air can **come down** (either column) only while somebody does: in any wind it is carried back up.
- Earth can **go up** only on Air's head, jumping off at the top of the ride.
- Air can **reach the turbine** only while Earth stands in the cap.

## The intended solution

1. Earth fetches its gem in the bottom-right corner. Air waits beside the shaft foot, and Earth
   climbs onto Air's head.
2. Air walks into the shaft. The wind carries the pair up until Earth's head meets the cap, and they
   bob there. Earth jumps off Air's head and steers onto the upper-hall floor beside the shaft.
3. Earth steps onto the shelf. Every draught goes still and Air drops back down the shaft. This is
   the first surprise: **the ride that brought Earth up has sent Air back to the bottom.**
4. Air walks to the foot of the second draught, which is still now.
5. **Earth steps off the cap** (to the right). The draughts blow again and Air flies up the second
   draught into the upper hall.
6. **Earth steps back onto the cap.** The gate opens. Air hops over Earth, goes through the gate,
   takes its gem and spins the turbine, which latches Earth's door open.
7. Air comes back and drops through the shelf beside Earth. The shaft is still, so Air comes down to
   the bottom, takes its last gem and goes home.
8. Only once Air is clear of the shaft does Earth leave the cap. It takes its upper gem and walks
   through the latched door to its exit.

Recorded solve: about 36 s (par 100 s).

## Why each player is needed

- **Earth** is the only thing that can stand in the cap while Air is somewhere else. Nothing else in
  the level can press it: there is no crate or boulder. That makes Earth the only way the gate opens
  for Air, and the only way Air can come down the shaft with the turbine done.
- **Air** is the only one the turbine answers to, the only one who can fly, and the only lift Earth
  has. Earth cannot reach the upper hall without riding Air's head.

## The insight

The cap is not a button for one thing but a choice between two. While Earth stands in it, Air can
come down and can get through the gate, but cannot go up. While Earth is out of it, Air can go up
but can never come down. So Earth has to step *off* the spot that is obviously its job, to let Air
fly up, and then step back on. And the joint ride, which looks like it brings both players up,
leaves Air at the bottom.

## Likely failures and how players recover

- **Air flies up alone first** (wrong plan 1: "Air does the turbine while Earth waits"). The gate is
  shut, and Air standing in the cap opens it only until Air walks off the shelf. Now Air cannot come
  down, and Earth cannot come up without Air. *Recovery:* Earth stands on the **brake** in the bottom
  hall, both draughts go still and Air drops down either column. This costs a round trip, and is the
  reason the brake exists.
- **Earth stays in the cap after the joint ride, waiting for Air** (wrong plan 2: "Earth holds the
  switch, Air comes up"). The draughts are still, so Air cannot fly. Earth has to step off.
- **Earth brakes from below while Air goes for the turbine** (wrong plan 3). The brake stills the
  draughts but does not open the gate.
- **Earth leaves the cap while Air is still in the shaft or at its foot.** Air is carried back up to
  bob under the shelf. Earth steps back on and Air drops again; it only costs time.
- **Earth falls back down** (drops through the shelf or the lid). It rides up again. If Air is
  stranded up top at that point, the brake brings Air down first.
- **A missed jump off Air's head** lands Earth back on Air's head. Press again, steering towards the
  hall floor. Every timing works, which I checked by delaying the jump 0–60 ticks.

Nothing in the level can be lost: there is no object to drop, no melting ice, no lethal liquid,
and every state has a way back to the start.

## Shortcuts that were closed

Each one is scripted in `solution.mjs` (`shortcuts`), and `check` confirms each fails:

- **Air holds the cap itself and runs for the gate.** The gate is 6.5 tiles from the shelf and shuts
  in 24 ticks; Air gets to x=26.7 against the shut gate.
- **Earth stills the wind from the brake while Air goes for the turbine.** The brake is not wired to
  the gate; Air stops at x=26.7.
- **Air carries Earth up the weak draught.** 0.9 lifts Air alone, not Air with a passenger.
- **Air rides the shaft and steps out onto the shelf or hall floor.** Its feet never rise above the
  shelf; it bobs under it whichever way it steers.
- Not scripted, closed by the map: the upper hall is reached only through the two columns. Every
  door and the gate run floor to roof. Earth's door is latched by the turbine, and nothing else
  opens it.

A known slower alternative for step 7: Earth can drop down to the brake to let Air down, but then
Earth has to ride Air up again (and the ride sends Air back down). The cap is the short way, not the
only one. Either way, Earth has to be in the cap while Air is at the turbine.

## Novelty

What I invented first: a draught whose stop is a plate rather than the end of its column. Probing
showed two things the vocabulary did not have. First, a capped rider bobs *under* the plate and never
gets its feet onto the shelf beneath it. Second, someone standing in the cap stills every draught
wired to it. `node tools/novelty.mjs wind_cap` reports **PASS (invented)** for
`cap-plate-stills-its-own-draught`. Air coming down because the wind has gone still is the existing
`wind-off-enables-descent` (Windfall Switch, Selective Draught), and it is tagged. The difference
is that here the wind is stilled by a body standing in it, and that same body is the gate key.

## Kinship with the campaign

The nearest campaign levels are **Crosswind** and **Flue** (an updraft that has to carry a
passenger) and **Dust Devil** (Earth + Air, with Earth as the ladder and Air as the key). In those,
the draught is a fixed fact of the map and the puzzle is getting the right pair into it. Here the
draught is switched by whoever is standing at its top, so the question is never "can we fly" but
"who has to be standing where for Air to go up, and again for Air to come down".
