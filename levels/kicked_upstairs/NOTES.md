# Kicked Upstairs

**Introduces:** a clock that throws whoever presses it straight out of its pocket into the very
wind it starts. So Fire can ride his own clock only as Air's passenger, caught on her head on the
way up. When Air presses it herself, it launches her alone.

Fire + Air, motor challenge on. Solved in 31.1 s (par 65 s). There is no liquid anywhere in the
level: nobody can die, and every mistake costs a clock, never the run.

## The machine

- **The clock pocket** (west wall, x 4–6). A timed button (470 ticks, 7.8 s) sits at the dead end
  of a pocket one tile high, three tiles above the floor. The pocket's floor is a belt the
  button runs at 6 px a tick. Pressing sweeps the presser straight out of the pocket's two-tall
  mouth, and nobody can walk back in against the belt, or jump in under the one-tile roof, until
  the clock has run out.
- **The west wind** (x 7, rows 3–17). A breeze (0.9) that runs only on the clock, rising from the
  floor right under the pocket's mouth to the top of the hall. It lifts only Air, but it lifts her
  at full speed with a rider on her head (measured).
- **The shelf** (x 20–33, rows 6–9). It hangs high in the east under a rock lintel. Its only
  entrance is a four-tile slot in its west face, reached by a glide from the top of the west
  wind. A grating at x 33 drops to the undercroft below.
- **The shelf's shaft** (x 24). A second breeze on the same clock rises from the shelf floor up a
  one-wide shaft. The shaft is shut by a one-tile **hatch** (row 5), and the **torch** under it
  opens the hatch for good once Fire lights it. Above the hatch hangs Air's **turbine** (row 4,
  2 s run-down). There is no foothold beside it, so Air touches it only while the wind carries
  her up past it, or when she falls past it. At the top is **Air's nook**, with her door.
- **Fire's trapdoor** (x 9–10, hall floor). It is wired to the turbine, and Fire's door is in the
  pit under it. It is the far end of the level from the shelf's grating.
- Gems in the undercroft's east corner: Fire's at (35,15), a hop up; Air's at (37,13), higher,
  which only her jump reaches. Each is a short detour after dropping through the grating.

## The intended solution

1. **Air is the ladder.** Fire cannot reach the pocket (three tiles up). He climbs onto Air's
   head at the foot of the draught and jumps into the mouth.
2. **Air stays where she is**, at the foot of the dead draught, right under the mouth.
3. **Fire presses the clock.** The belt throws him out of the mouth, and the same press starts the
   wind under him. Air lifts off at once and rises into him as he falls out: he lands on her
   head, and she carries him up.
4. **The glide.** From the top of the wind Air glides east, with Fire aboard, through the slot
   into the shelf, and straight into the shelf's shaft. Its wind lifts them until Fire's head
   reaches the torch; the hatch opens. (He can also light it by jumping off her head on the shelf
   floor.)
5. **Back down, both of them.** When the clock dies they drop to the shelf floor. Fire steps off
   Air's head. Air drops through the grating first, takes her gem and heads west; Fire drops after
   her, takes his gem, walks the whole hall back and **stands on his trapdoor**.
6. **Air presses the clock herself.** She jumps into the pocket (she can, three tiles up) and
   presses. The belt shoves her into the wind's corner under the mouth; she steers out and the
   wind takes her up, alone.
7. **The second flight.** She glides into the shelf and straight into its shaft. The shelf wind
   carries her up past the turbine, which drops Fire into his door, and on to the top, where she
   steps into her nook before the wind dies.

## Why each player is needed

- **Fire** is the only one who can light the torch that opens the shaft. Without it Air can never
  reach the turbine or her own door. He is also the only one who can be thrown *onto* someone: a
  0.9 breeze never lifts him, so his throw lands him on whoever rises under the mouth.
- **Air** is the only one the wind lifts and the only one who glides, so she is Fire's only way
  onto the shelf, and the only one who can turn the turbine that opens Fire's door. She is also the
  ladder into the pocket.

## The insight

The clock looks like a timed door you press and then race. It is not. Whoever presses it never
runs anywhere: the belt kicks them straight upstairs into its own wind. So the question each time
is who should be standing at the foot of the draught. The first time it must be Air, to catch
Fire. The second time Fire must be far away on his trapdoor, and Air must press it herself.

The second idea is that the turbine can only be spun while a clock blows, and only someone on the
floor can start a clock. So after the first flight both players have to come all the way back
down, which feels like undoing the climb they just made.

**Motor (measured, `node kit.mjs check` replay and probes):**

- The catch needs no timing: Air stands at the foot, and the press itself sends both of them. With
  three tiles of pocket, Fire comes out about two tiles above Air's head as she lifts off. With six
  tiles he met her side and fell past, so the pocket is three tiles deep.
- **First run:** the torch is lit 326 ticks after the press, with **144 ticks (2.4 s)** of the
  clock to spare. The real deadline is only leaving the west wind before it dies: the glide needs
  no wind, and a late arrival can still light the torch from Air's head.
- **Second run:** Air reaches her nook 365 ticks after her press, with **105 ticks (1.75 s)** to
  spare. She passes the turbine 308 ticks after the press, 162 ticks (2.7 s) before the wind dies.
- **The turbine's run-down** is 120 ticks (2 s). Fire is already standing on the trapdoor when it
  opens.
- The glide's target is a slot four tiles tall. Gliding from the top of the wind, the pair arrive
  with about a tile to spare above and below.
- Two precision moments: the glide into the shelf (twice, the same skill), and the second flight's
  race up the shelf shaft.

## The design, against `difficulty.md`

- **Steps that depend on each other:** ladder, wait at the foot, press, catch, glide, light, both
  down, Fire to the trapdoor, Air into the pocket, press, glide, turbine, nook. That is more than
  eight, in three states of the map: start; hatch open with both on the shelf; both downstairs
  with Fire on his trapdoor.
- **Two mechanisms whose interaction is the puzzle:** the clock's throw and the two winds it
  drives. The throw decides who rides; the wind decides when the turbine can be reached.
- **Interlock:** the first flight's height has to be given up again. Both come back down, because
  the turbine is useless while Fire is up there, and the wind that reaches it only starts from
  below.
- **Counter-intuitive step:** stand at the foot of a dead draught, not by the gate. And come down
  from the shelf you have just reached.
- **One resource, several claims:** the clock, and who presses it: once for Fire as passenger,
  once for Air alone.
- **Two plausible wrong plans:** (a) Air waits at the shelf, or at the top, while Fire presses.
  He falls into an empty column, and they wait out the clock. (b) Air presses first because she
  is the one who flies. She goes up alone and cannot open the hatch. A third: (c) after the torch,
  Air spins the turbine at once and Fire races home. The trapdoor shuts long before he gets
  there.
- **One sentence:** the clock throws its presser into its own wind, so whoever waits at the foot
  decides who goes up.

## Likely failures and how players recover

All seven are played and won in `recovery.mjs` (7/7). Nobody can die: the level has no liquid,
and every fall lands on the hall floor or the shelf.

- **Air is not at the foot when Fire presses:** he falls to the floor in the column. They wait out
  the clock (the pocket cannot be re-entered while it runs); Fire steps off the foot, Air takes
  her place, and they go again.
- **Air presses the first clock herself:** she rises alone, glides to the shelf and finds the
  hatch shut. She drops through the grating and becomes Fire's ladder.
- **A glide falls short** (first or second run): down to the hall floor; press again once the
  clock has run out.
- **Air flies on into her nook after the first run:** she is home, but Fire's door needs the
  turbine. Once he is on his trapdoor she drops out of her nook past the turbine, which lets him
  in. She then needs a clock of her own to get home: down, press, fly.
- **Air presses the second clock before Fire is on his trapdoor:** it opens with nobody on it. Air
  drops out of her nook for him when he arrives, and presses a third clock.
- **Fire leaves the shelf before lighting the torch:** the hatch is still shut, and the first run
  is done again.

## Shortcuts that were closed

Scripted in `solution.mjs` under `shortcuts`; `check` reports each one failing:

1. **One clock for everything.** After the torch is lit, Fire races home at once, while Air steps
   out of the wind and goes back up at the last moment that still gets her into her nook, so the
   turbine runs as late as possible. It fails because the trapdoor shuts before Fire gets there
   (measured: by 105 ticks or more, whatever moment Air chooses). Blocked by distance: Fire has
   to go east to the grating at the shelf's far end and then walk the whole hall to the trapdoor
   at the west end.
2. **Falling past the turbine from the nook instead of pressing again.** Air waits in her nook
   after the first run and drops past the turbine when Fire is on his trapdoor. It works for
   Fire, but Air can never get back up to her nook without the wind. Her best jump in the dead
   shaft tops out below the turbine, and from Fire's head she still cannot reach the nook. So it
   costs her a second clock anyway (recovery case 4).
3. **Air presses the first clock and Fire tries to board her in the wind.** He cannot. She is
   rising before he can jump, and alone she cannot light the torch.

Also checked:

- The turbine is not reachable from the nook: Air standing in her nook is a whole tile above it.
  It was first placed at the top of the shaft, beside the nook, where a hop at the nook's edge
  would have spun it with no clock.
- Nobody reaches the shelf without the west wind: the shelf is eight tiles up, and five above the
  pocket ledge.
- The grating cannot be jumped up through: it is eight tiles above the undercroft floor.
- The level has no gates that a body could hold, so `check` lists none.

## Review checklist

1. **A campaign level's action?** No; see the kinship section. Being thrown onto your partner by
   your own clock is new.
2. **One barrier per element?** One: the torch and its hatch. The turbine is the machine's
   key, reachable only on the clock. `tools/audit.mjs` counts one barrier.
3. **Order forced?**
   - Fire cannot ride up any other way: the wind never lifts him, and nobody gets onto Air once
     she is rising (shortcut 3).
   - Air cannot spin Fire in from upstairs on the first clock (shortcut 1).
   - The lift and the gate are a wind and a slot: nobody can ride beside the cargo, and nothing
     can be held open.
4. **Invisible rule?** The sign says it outright: the clock throws whoever presses it into its own
   wind. The rest is visible: the belt, the wind's streaks, the turbine's run-down ring.
5. **A quirk plus a walk?** No: two presses by two different players for two different reasons,
   and the order of the whole level hangs on them.
6. **Interchangeable roles?** No. Only Fire lights the torch and only Fire is thrown onto a
   carrier. Only Air flies, glides and spins the turbine.
7. **Bookkeeping?** One clock, one torch, one turbine.
8. **Padding?** The walk back across the hall is the second idea itself: going back down for the
   clock. It is also where both gems are.
9. **A demanding ending with no retry?** The last flight is retried in place: press again.
10. **A gem each?** Yes, one each in the undercroft corner, at heights only that player's jump
    reaches.
11. **A campaign level's name?** No (`tools/audit.mjs`).
12. **A gate held with a head?** There are no gates on the route. The hatch and the trapdoor are
    one-tile doors that nobody stands under.
13. **A rider where only the carrier should go?** The rider is the point. Fire riding up the
    shelf shaft reaches the nook too, which does nothing for him.
14. **A plate on a one-way ledge?** No plates at all.
15. **Too long or abstract?** 31 s; a button, two winds, a torch, a turbine.
16. **A wrong idea first?** Yes: wait at the gate, or let Air (the flier) press.

## Kinship with the campaign

The nearest is **Catch the Lift** (`l58_catch_the_lift`): Fire presses a button far from a lift
that leaves at once, and has to chase it. Here the presser never chases anything. The clock's own
belt delivers him into the lift, and the puzzle is who stands where to catch him, then pressing
the same clock a second time with the roles reversed. **Crosswind** and **Hod Carrier** have Air
carry a passenger over a gap; here the carrying is the means, not the point.

## What I tried to invent first

A *kite*: Air hovering in a breeze as a mid-air doorstop, holding a closing gate up while a partner
walks under her. Measured, it does not work: a closing door pushes a hovering Air straight down
to the floor at any fan strength. A door also closes straight through an ice block in its
doorway, so ice cannot prop a gate either. The clock that throws its presser into its own wind
came out of the probes that followed.
