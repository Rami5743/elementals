# Two by Two

**Introduces:** a bridge that stands only under a tower: one of you on another's head. A lone
walker drops through it, and so do two walking one behind the other, so nobody ever crosses alone.

Fire + Water + Earth + Air, motor challenge **off**: no jump at all on the critical path (the gate
is a walk-through tunnel), no gap to clear, no timed window anyone has to run. Every bridge builds
under a tower at walking pace, and every mistake drops you unhurt into the pit hall.

```
    0         1         2         3
    0123456789012345678901234567890123456789
 6  #^..####################################
 7  #^..####################################
 8  #^.....#########*.###..####F.*.####....#     ^  the draught (1.54): Air, and Air carrying one
 9  #^........pppp....###!...*.F...ppppXXXX#     pp the two rows of plates over each pit
10  #^.@.@@@..pppp.....D.!.....Fb.OppppXXXX#     D  x 19: the gate, in a one-tile tunnel
11  #^########DDDD#########LLLL###DDDDD#####     F  x 27: the flames;  b: the timed button
12  #^########....################p....#####     O  the stone, on a trapdoor over its seat (x 30, row 12)
13  #^########....#################....#####
14  #^.....................................#     the pit hall, under everything
17  #^.................p...................#     p  x 19: the post (heavy plate) for the gate
```

## The machine

- **Two tower bridges.** Pit P1 (x 10-13) and pit P2 (x 31-34) each have a floor that is a wide
  door, wired **inverted** to two plates with `required: 2`: one in the row just above the bridge
  (a body high) and one in the row above that (two bodies high). A plate senses only the bottom
  8 px of its tile, so a standing body presses only the low row; a body on somebody's head presses
  the high one. The bridge is there exactly while a stack is over it, and it grows from its west
  hinge at 4 px a tick, so a tower walking out from the west lip builds it underfoot. Both pits sit
  under a two-tile roof: room for a tower, no room for anyone to jump from a head or glide.
- **The pit hall** runs under the whole level. Anybody who drops through a pit lands there unhurt.
  Its only way up is a **draught** (1.54) at x 1 that lifts Air, and Air with one partner on her
  head, Earth included, and nobody else (Earth alone rises three tiles and falls back).
- **The gate** (x 19) is a one-tile door in a one-tile-high tunnel. It is open while something
  heavy is on the **post** (a heavy plate down in the pit hall, x 19) or on the **seat** (a heavy
  plate in a pocket under the stone's trapdoor).
- **Beyond the gate**: a landing, a lava strip four tiles wide under a two-tile roof (only Fire
  wades it; he carries one partner on his head), a wall of **flames** (only Water puts it out), and
  the stone room, where a timed **button** opens the trapdoor under the **stone**: it drops one tile
  into its pocket onto the seat and holds the gate open for good. Then P2, then the exits.

## The intended solution

1. **Earth walks off the west lip** of P1 (alone, the bridge is not there) and drops into the pit
   hall. He walks to the post: the gate opens.
2. **Water climbs onto Fire's head** and Fire walks the tower over P1. On the east bank she walks
   off his head; both walk through the tunnel to the landing.
3. **Air stays behind.** She is the one who will have to fetch Earth, so she must not cross yet.
4. Water climbs onto Fire again; **Fire wades the lava** with her on his head; she **puts out the
   flames**; Fire presses the **button**; the stone drops onto its seat. The gate is now held open
   for good. Water stays in the stone room. (Earth can leave the post for his gem.)
5. Fire wades back to the landing to wait.
6. **Air drops into the pit hall**, Earth climbs onto her head, and **the draught lifts them both**
   to the start. Air walks the second tower over P1 and Earth walks off on the east bank.
7. Earth walks through the tunnel (the stone holds the gate), climbs onto Fire, and Fire **ferries
   him over the lava**; Fire comes back and **ferries Air**.
8. Now all four are in the stone room. **Earth climbs onto Water** and she walks the third tower
   over P2; **Fire carries Air** over as the fourth. Everyone steps into their door.

Recorded solution: 1323 ticks (22.1 s). Par 2700 (twice the solution, rounded up).

## Why each player is needed

- **Earth** is the only heavy body: the only key to the gate until the stone falls, so he must go
  down into the pit hall first. The draught never lifts him.
- **Air** is the only one the draught lifts, and the only one who can carry Earth up out of the pit
  hall; so she is the one who has to be left behind by the first tower.
- **Fire** is the only one who can wade the lava, so he ferries Water to the flames and later Earth
  and Air to the second bridge, one at a time.
- **Water** is the only one who can put out the flames that stand between the lava and the stone
  (the level's one element barrier).

`check` proves all four: the level cannot be finished while any one of them waits in their door.

## The insight

Nobody crosses a bridge alone, so the party always moves in pairs, and the pairs are not free.
Earth has to be down in the pit hall holding the gate, which leaves three above: two cross, one
waits. The one who waits has to be **Air**, the best jumper and the most obvious one to send ahead,
because she is the only one who can bring Earth back up. Later the same arithmetic reappears at
the lava: Fire is the only ferry, so Fire and Water must not take the second bridge until Air and
Earth have been carried over to them; otherwise the count comes out odd on one side of a bridge
nobody crosses alone.

## Likely failures and how players recover

All four are played out in `recovery.mjs` (each wins with nobody dead).

- **Two walk out over the pit one behind the other** (a crowd, not a tower). Both drop into the
  pit hall. Air goes down and carries them up one at a time. Costs about 15 s.
- **Air crosses first, on Fire's head** (the wrong plan most likely: send the jumper). Water is left
  alone above and cannot cross; beyond the gate Fire cannot put out the flames. Air walks back
  through the tunnel (Earth still holds the gate), drops into the pit, rides the draught up and
  crosses again as Water's carrier; later she goes down a second time for Earth. Costs about 10 s.
- **Earth crosses first** to "do the heavy work". The gate is shut: its key is below. Earth steps
  back into the pit to the post; Air drops too and rides up alone. Costs about 10 s.
- **Fire and Water go on over the second bridge** as soon as the stone has fallen (it looks like
  their part is done). Air and Earth arrive at the lava and there is no ferry. Both step back into
  P2 and drop into the pit hall, Air carries each of them up, Earth goes back down so that Air has
  a partner over P1, and all four meet at the lava again. The longest recovery (about 30 s), and
  the clearest lesson: the count has to come out even at every bridge.
- **Water steps into the lava, or Air glides into it** from the landing: a death. The checkpoint on
  the landing (x 21) is there for the respawn mode.

## Shortcuts that were closed

Every one is a script in `shortcuts` in solution.mjs, and `check` reports the reason each fails.

- **A lone crossing.** Air's best leap off the west lip, with every take-off point and jump length
  tried in a probe, lands in the pit hall: the two-tile roof caps her jump and her glide. Scripted:
  *Air leaps the first pit alone* fails at "landed at 13.0, 18.0".
- **A crowd.** Fire and Water walking out one behind the other press only the low row: *fell
  through*.
- **A jump from a head.** Under the two-tile roof a rider cannot jump at all: *Water jumps over the
  first pit from Fire's head* fails with her still on his head.
- **Earth up the draught alone**: he rises three tiles and falls back.
- **The second bridge alone**: Air, ferried into the stone room, leaps P2 and lands short on its lip.
- **Fetching Earth before the stone has fallen**: Air and Earth cross P1 and find the gate shut.
- **The gate held with a head.** `check` lists the gate as a ? note. The gate is a one-tile door in
  a tunnel one tile high: it does rest on Fire's head, but nobody fits behind him, and the moment
  he walks on it shuts in Earth's face. Scripted: *Fire holds the gate on his head in its tunnel*.
- **The trapdoor held with a head** (the other ? note): somebody standing in the open trapdoor
  stands on the stone in its pocket; holding the trapdoor open skips nothing, its only job is to
  let the stone fall, and the stone, once seated, cannot be pushed out of its pocket.
- **Nothing can be used up.** The stone's seat is a one-tile pocket, so not even Earth can push it
  off (in the open hall he could have pushed it into a corner and lost it). The gate always
  reopens for Earth on the post. The draught always runs.

## Length

The recorded solution is 22.1 s, under the 30 s mark. It was designed for more: the first build
had only P1 and ran 19.3 s, and the second bridge with the lava ferry is the phase added for
length that is real puzzle (the even-count trap at the lava). Further phases I tried and dropped:
**exits back at the start**, so everyone has to return through the pit hall (three identical lifts
by Air, pure repetition); **the stone falling loose at the foot of a shaft**, for Earth to push to
the post (a long push with no decision in it); and **a third tower bridge** (the same pairing again,
with no new constraint on who pairs with whom). None of them added a decision, only walking.

## Novelty

`node tools/novelty.mjs two_by_two`: **PASS (invented)**, `bridge-bears-a-tower-never-a-crowd` is in
no other level. The core-tag warnings name Heavy Shadow (a bridge held up by heavy plates along
Air's glide line, so it stands under a heavy *flier*, a motor level) and Carried Across (a floor
that gives way under anything heavy, so Earth crosses as a rider). Here weight is irrelevant: any
two bodies stacked build the bridge and any one body alone falls through, and the puzzle is the
pairing and the count, not who is heavy.

## Kinship with the campaign

The nearest campaign level is **Ferryman** (a one-seat gondola, some of you start on the wrong
side): both are crossing puzzles where the vehicle has a fixed capacity. In Ferryman the gondola
is a machine run by switches; here there is no machine at all on the bridges, the capacity is the
players' own bodies, and it is a lower bound (two), not an upper one: you cannot be carried
across, you can only go as a pair. **Quorum** counts players on plates; here nothing counts how
many, only how high.
