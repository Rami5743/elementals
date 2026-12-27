# Short Escort — notes

**Introduces:** one plate holds two gates, and when it is let go each gate comes down onto whatever
stands under it and stops at that height (Fire, Water, Earth and the stone 30 px; Air and the crate
28 px), so nothing taller than a gate's doorstop can follow it through. With only one tall body free,
the crate has to be the near gate's doorstop, and Air, the only one who can follow a crate, has to be
the last to let go.

Fire + Water + Earth + Air, motor off. Solve 26.4 s (par 55 s). One gem each.

## The map

- **The start** (x 1–5): Air (x 1), Earth (x 2, standing on the **plate**), the **crate** (x 3) and
  Water (x 5). The plate is light and holds up **gate 1** (x 12) and **gate 2** (x 16). It stands one
  tile off the wall so a crate pushed onto it can always be hopped and pushed off again.
- **The lake** (x 6–10): Water's water under a roof one tile high, so nobody jumps over it or into it.
  Water wades it; everyone else crosses only while it is ice, which is while Water stands on her
  **freeze pad** far to the east, and for two seconds after.
- **Room 1** (x 13–15) between gates 1 and 2, with a small light plate (x 14) that lifts **gate 1
  only**: the way back west for anyone shut in there.
- **Room 2** (x 17–19), then **gate 3** (x 20). Gate 3 is up only while somebody sits on **Fire's
  seat**, a plate over a one-tile lava pocket at x 30, so only Fire can hold it.
- **The low room** (x 21–27), a step lower: the **light plate** (x 21, just where a crate pushed
  through gate 3 lands), the **stone** (x 24) and the **heavy plate** (x 27, against the step). Neither
  object can be pushed up a step, so the stone can never be brought west to a gate, and neither can
  reach the ledge.
- **The ledge** (x 28–33): Water's pad (x 28), Fire's lava seat (x 30), then the **exit gate** (x 34)
  over a tile of sludge. It needs both the light and the heavy plate held at once. The four doors are
  beyond it.

## The intended solution

1. **Fire sits.** He climbs onto the ledge and steps into his lava seat: gate 3 goes up. Earth is on
   the plate from the start, so gates 1 and 2 are up too.
2. **Water to her pad.** She wades the lake, walks through all three gates and up onto her pad. The
   lake freezes.
3. **The plate changes hands.** Earth steps right off the plate and Air (on the wall side) steps on.
4. **The crate becomes a doorstop.** Earth pushes the crate over the ice and into gateway 1, hops over
   it and stands in gateway 2.
5. **Air lets go.** Gate 1 comes down onto the crate (28 px) and gate 2 onto Earth (30 px).
6. **The escort.** Air crosses the ice and pushes the crate out under gate 1. The gate settles on Air
   as the crate leaves, and Air follows: nobody taller could. She pushes it through room 1 until it
   is pressed against Earth.
7. **Through gate 2.** Earth walks on; the gate settles on the crate behind him, then on Air. Through
   room 2 and under gate 3, which Fire is still holding up.
8. **The stand-ins.** Earth drops into the low room and pushes the stone onto the heavy plate; Air
   pushes the crate off the step onto the light plate. The exit gate opens.
9. **Home.** Fire leaves his seat, Water leaves her pad, and everyone jumps the lava seat and the
   sludge sill into their doors.

## Why each player is needed

- **Water** is the only one who can freeze the lake, and the lake has to stay frozen until Air has
  crossed it *after* letting go. So she is on her pad far to the east at the moment of the release,
  and can be nobody's doorstop.
- **Fire** is the only one who can sit in the lava seat that holds gate 3. The train has to pass
  gate 3 after the release, so he is pinned there too.
- **Earth** is the only tall body left at the release, so he has to hold gate 2. He is also the only
  one who can push the stone onto the heavy plate at the end.
- **Air** is the only one who can follow the crate under a gate that has come down onto it, so she is
  the one who lets go of the plate and escorts the crate.

`check` confirms that the level cannot be finished with any one of the four idle in their door.

## The insight

When the plate is let go, both of its gates have to be standing on something, and what each one
stands on decides who can come after. Water and Fire are pinned to their posts, so there is exactly
one tall doorstop: Earth. The second doorstop can only be the crate, and the crate can only take the
**near** gate, because nothing taller than it may follow it. So Earth takes the far gate, and the
plate has to be let go by the one body short enough to follow the crate: Air.

**Counter-intuitive:** the crate looks like the plate's stand-in and is not: it is a doorstop, and the
plate is held by a player to the last. Air, the fastest and freest player, has to be the last one out
of the start. And the natural arrangement (Earth in the first gate, the crate in the second) is
exactly wrong.

**The interlock:** the release cannot be redone from the far side by anyone but the people it shut
in, and Water's ice runs out two seconds after she leaves the pad, so everything has to be in place
before Air steps off.

**Two plausible wrong plans:**
- *Earth holds the plate to the last* (he started on it, it is the heavy one's job). Then both gates
  need a tall doorstop, and there is none left: Air holding gate 1 lets only Air through.
- *Earth in gate 1, the crate in gate 2* (the tall one in front). Earth gets through gate 1 and is
  then stopped by gate 2, which has come down onto the crate.

## Likely failures and how players recover

`levels/short_escort/recovery.mjs` plays each of these and wins with nobody dead.

- **Air lets go with gate 2 empty** (Earth standing in room 2) **and pushes the crate into room 1.**
  Gate 2 is shut ahead of them. Air parks the crate on the room-1 plate, which lifts gate 1, walks
  back over the ice and takes the plate again; Earth steps into gateway 2; Air lets go, walks through
  the still-open gate 1 and pushes the crate off the room-1 plate into the train. (Scripted.)
- **Water steps off her pad before Air has crossed.** The lake thaws in front of Air, who waits on the
  shore; both gates keep resting on the crate and on Earth for as long as it takes. Water goes back.
  (Scripted.)
- **Fire leaves his seat too soon.** Gate 3 shuts in front of the train; he sits down again. (Scripted.)
- **The doorstops the wrong way round** (Earth in gate 1, the crate in gate 2). Earth and Air end up
  shut in room 1. Air stands on the room-1 plate, Earth walks back to the plate and holds it, Air
  takes it over again, and Earth fetches the crate back out of gateway 2 into gateway 1. (Scripted.)
- **The crate pushed onto the unfrozen lake** rests on it at floor level; once the lake is frozen
  anybody pushes it on (measured).
- **Earth holds the plate to the last with Air in gate 1**: Earth is still on the plate's side, so he
  simply steps back on it.

A death is possible in two places only: walking into the lava seat or the sludge sill (both are
jumped, with three tiles of floor beyond the seat), and walking onto the lake while it is water.

## Shortcuts that were closed

All four are scripts in `solution.mjs`'s `shortcuts`, and `check` reports each one failing for the
reason given.

- **Earth brings the crate through gate 1 himself.** Once the gate rests on the crate he is 2 px too
  tall (`earth timed out waiting for Earth through gate 1 behind the crate`).
- **Earth keeps the plate to the last and Air holds gate 1 for him.** Air is too short a doorstop for
  Earth (`Earth under gate 1 behind Air`).
- **Earth in gate 1 and the crate in gate 2.** Earth is stopped at gate 2 behind the crate.
- **Fire stands on the light plate instead of the crate.** The exit gate has a sludge sill, so nobody
  can hold it with a head: whoever stands on a plate in place of the crate or the stone is shut out.
- **The `?` notes on gates 1, 2 and 3** ("can be held open"): holding gates with heads is the
  mechanism of the level. Every gate on the plate needs a doorstop when it is let go, and the counting
  above is what forces who stands where; a head under a gate skips nothing. Gate 3 can be handed from
  Fire's seat to a doorstop (Earth standing under it lets Fire leave and take gate 2 instead), which is
  the same solution with Earth and Fire swapping posts: the crate still holds gate 1 and Air still lets
  go last.
- **The stone as a doorstop.** It sits a step below the gates and cannot be pushed up a step.
- **The room-1 plate as a short cut.** It lifts gate 1 only. A crate parked on it instead of standing
  in gateway 1 is the same plan (Air still lets go last and Earth still holds gate 2); nobody else can
  use it, because whoever stands on it is then on the wrong side of gate 2 with no doorstop left.
- **The lake** has a roof one tile high: nobody jumps over it, and Air cannot glide across.
- **Every gate reaches the roof**, with rock above it to the top of the map.
- **Water as a doorstop.** The ice lasts two seconds after she leaves her pad: long enough to finish a
  crossing, far too short for her to reach gate 2 (twelve tiles) before Air could let go and cross.

## Kinship with the campaign

Nearest is **Portcullis** (somebody has to keep a gate from shutting): there a body holds a gate and
the rest walk under. Here every gate on the plate needs a doorstop at once, and what the doorstop is
decides who may follow it. The puzzle is counting the bodies that are free at the moment of the
release, and the answer puts the crate, not a player, in the first gate.

In this repo, **Low Lintel** (3 players) introduced the height rule with one plate holding two doors.
There the crate is the plate's last holder and the stone is taken off its plate to be the second
doorstop. Here the stone can never reach a gate, and two players are pinned rather than one. So the
crate has to be a doorstop, and a *player* (Air) is the last holder. The core tag shares words with
Upper Hand's ("a crate replaces the weight"), but that level is a seesaw: nothing in it is a doorstop.

## Length

26.4 s. Every phase is the puzzle: two posts taken, the plate handed over, two doorstops set, the
release, the escort, the two stand-ins. I tried two further phases:
- **A third gate on the plate.** It only adds a third doorstop to the same count, and Fire's seat
  already gives a third gate whose post is pinned.
- **Starting the crate beyond the lake.** Fetching it is walking: Earth carries it back while Air holds
  the plate, which changes no decision.

Neither was real puzzle, so the level stays under 30 s.

## Review checklist

1. Not a campaign idea (above). 2. One element barrier at most: there is none; the liquids are posts.
3. Order forced: every alternative arrangement of holder and doorstops was counted out above, and the
three tempting ones are failing shortcuts. 4. The rule is visible: a gate visibly rests on a head, Air
is visibly shorter, and the first two hints name it. 5. Not a quirk plus a walk. 6. Roles are not
interchangeable: lava seat (Fire), freeze pad (Water), weight and stone (Earth), the short one (Air).
7. No bookkeeping: one plate, three gates. 8. No padding (see Length). 9. The ending (two plates,
then jumps) is retryable. 10. One gem each. 11. Name is unique. 12. Gate-holding is the mechanism
(see the `?` notes above). 13. No rider shortcut: the lake roof is one tile. 14. No plate stands on a
one-way ledge. 15. 26 s, concrete. 16. Two plausible wrong plans (above).
