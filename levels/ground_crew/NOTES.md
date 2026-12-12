# Ground Crew

**Introduces:** a launch pad in the mud. A gale rises out of the middle of a strip of mud, so the
only way into it is on Earth's head, and no wind ever lifts Earth: he wades a partner out, the wind
takes them off his head, and he stays where he is. Earth throws people up and can never be thrown,
so his own way up has to be somebody else's wind, with him as the cargo.

Fire + Water + Earth. Motor challenge off: no timers, no windows, no jump wider than a one-tile hop,
and every ride waits for its rider.

## The map

- **West bank** (start), then a **mud strip** ten tiles wide under a roof two tiles high. In the
  middle of it the **mud gale** (2.7) rises to the **loft**. It blows once the **torch** is lit, and
  the torch stays lit.
- **Middle hall**: Earth's **heavy plate**, and where the loft chute lands.
- **Lava strip**, ten tiles wide, with the **lava gale** (2.7) in its middle, rising to the
  **gallery**. It blows while Earth stands on the heavy plate, or while Water stands in her
  **pocket** in the loft (a plate over one tile of water: only Water can hold it).
- **East bank**, where the gallery chute lands.
- **Loft** (Water's exit, her pocket, a chute down to the middle hall) and **gallery** (the torch,
  Fire's and Earth's exits, a chute down to the east bank). There is no way between the loft and
  the gallery.

## The intended solution

1. Earth wades into the mud at the west lip. Fire climbs onto his head and Earth ferries him across
   under the shaft, where nothing blows yet (Fire is safe above Earth's own mud).
2. Earth stands on the heavy plate: the lava gale blows. Fire wades into it and flies up to the
   gallery.
3. Fire lights the torch: the mud gale starts, and it will never stop.
4. Fire drops down the gallery chute and walks back over the lava to its west lip.
5. Earth steps off his plate (the lava gale dies) and goes back through the mud to the west lip.
6. Water climbs onto Earth's head. Earth wades out into the mud gale: the wind lifts Water off his
   head and carries her up to the loft. Earth stays standing in the mud.
7. Water hops the loft chute and stands in her pocket: the lava gale blows again, now from above.
8. Earth walks to the lava lip and climbs onto Fire. Fire wades into the lava gale and carries him
   up to the gallery.
9. Everyone goes home. Water leaves her pocket last.

Solved in 23.5 s (par 50 s). Gems: Fire's above the torch (a jump), Water's in the west column of
the mud gale (steer left as she rises), Earth's above the middle hall (a jump on the way to his plate).

## Why each player is needed

- **Earth** is the only one who can stand in the mud, so he is the only ferry across it and the only
  launch pad into the mud gale. He is also the only weight for the heavy plate that starts Fire's
  first flight.
- **Fire** is the only one who can stand in the lava, so he is the only one the lava gale can lift
  from its foot, and the only carrier Earth can ride. He also lights the torch.
- **Water** is the only one who can hold the pocket plate, so she is the only one who can keep the
  lava gale blowing while Earth is riding it instead of standing on his plate.

Swap any two in your head and the level stops working: Water cannot stand in the lava, Fire cannot
hold a pocket of water, and neither can stand in the mud.

## The insight

Earth's plate is the obvious key to Fire's wind, and it is the right key exactly once. Earth has to
end up as the cargo on that wind, so somebody else has to take the wind over, from the loft. The only
way into the loft is the mud gale, and only Earth can launch from it. So the order runs backwards
from the end: Earth rides last, Water keeps the wind for him, Earth throws Water, the torch starts
the mud gale, and Earth's plate sends Fire up to light it. Fire then has to come straight back down,
because he is the only one who can carry Earth.

The core, in one line: *Earth throws everyone into the wind, and no wind will ever carry him.* The
same carry across the mud is a ferry before the torch and a launch after it.

The novelty check passed as invented (`launch-pad-in-the-mud`, new to tools/ideas.mjs). The core tag
was reworded once so that it says what is new here: an earlier wording ("throws the wind-keeper
first and rides up last") read too much like Clock Handover's and Borrowed Wind's tags. Neither has
a launch pad: in both, the keeper's problem is a clock.

## Likely failures and how players recover

The first four are played out in `recovery.mjs`, each ending in a win with nobody dying.

- **The obvious plan: Earth holds his plate and Fire flies Water up the lava gale.** Water lands in
  the gallery, and the loft (her pocket) cannot be reached from there. Fire lights the torch anyway;
  Water drops down the gallery chute to the east bank. Fire comes down too, ferries her back over
  the lava on his head, and Earth throws her from the east lip of the mud. This costs about ten
  seconds.
- **Earth steps off his plate while Fire is rising.** The wind dies and Fire drops back into his own
  lava. Earth steps back on and Fire goes up again.
- **Water steps out of her pocket during the carry.** The wind dies and Fire and Earth fall back
  together, Earth still on Fire's head (measured: he lands on Fire, not in the lava). She steps back
  in and the wind lifts them again from where they landed.
- **Earth throws Fire instead of Water.** Fire lands in the loft, where he can do nothing, and drops
  down the loft chute. The loft chute is placed between the landing and Water's pocket, so a Fire
  who lands there never has to walk past water.
- **Fire stays up in the gallery after lighting the torch.** Nobody is left who can carry Earth.
  Fire drops down the chute whenever he notices.

Nothing in the level can be lost: the torch only ever turns a wind on, both gales come back
whenever their plates are held again, and every storey has a chute back to the hall.

## Shortcuts that were closed

Each one is a script in `solution.mjs`'s `shortcuts`, and `check` reports each one failing:

- **Water leaps for the mud gale from the bank.** The mud strip has a roof two tiles high from one
  tile in, and the gale is four tiles from either lip. Her running jump hits the roof and drops her
  into the mud (`water died`).
- **Earth hops in the mud gale.** No wind lifts Earth, hopping or not (`the mud gale never lifted
  Earth`).
- **Fire flies Water up the lava gale on Earth's plate, then fetches Earth.** Once Earth is the
  cargo, his plate is empty, and Water, in the gallery, cannot reach the pocket that would keep the
  wind blowing (`a wind to lift Fire and Earth`).
- **Gallery to loft, or hall to either.** There is no passage between the loft and the gallery, and
  both chutes are a single tile wide, with nine tiles or more of drop. The middle and east halls have a
  roof three tiles up, so nobody stacks or boosts out of them.
- **A rider scraped off.** The lava strip has a roof three tiles high: an earlier draft had two, and
  a Fire who overshot the gale's column with Earth on his head scraped him off into the lava
  (found by `recovery.mjs`). It is three now, which costs nothing: the lava gale only goes to the
  gallery, so a jump into it from the bank skips nothing.
- **Gates held open:** there are no doors in the level.

## Kinship with the campaign

The nearest campaign levels are **Updraft** (`l09_updraft`), where a torch wakes the fan Air rides,
and **Hoist** (`l72_hoist`), where a gale lifts Earth. Ground Crew borrows Updraft's torch-starts-the-
fan and the 2.7 gale that lets Fire carry Earth. What players do here, they do in neither: stand a
partner on Earth's head in the mud so the wind takes them, watch Earth stay behind, and work out
that the one person who can never fly has to be flown up last, on a wind someone else is keeping.

## Review checklist

1. *A campaign level's idea?* No. The launch pad in the mud is in no level, campaign or repo
   (novelty: invented).
2. *One barrier per element?* There are no element barriers at all; the torch is a switch.
3. *Order forced?* Yes. The mud gale needs the torch, the torch is reached only by the lava gale,
   and before Water is in the loft only Earth's plate can work that. Both shortcuts that try another
   order are scripted. No objects, so nothing can stand in for anything.
4. *A rule nobody can see?* The two rules are that only Earth stands in mud and no wind lifts Earth.
   Players see the first at once, and the second the first time Earth walks into a gale. The hints
   name both.
5. *A quirk as the whole level?* No: the quirk sets up the order puzzle.
6. *Interchangeable roles?* No (see above).
7. *Bookkeeping?* Three switches and two winds, each with one meaning that can be seen.
8. *Padding?* About 6 of the 23.5 s are walking: Fire's walk back over the lava and Earth's walk
   back through the mud. Every other phase is a step of the puzzle.
9. *A demanding ending?* No: the last ride waits for its riders and can be repeated.
10. *A gem for every player?* Yes, one each, each on a short detour.
11. *A campaign level's name?* No (`tools/audit.mjs --fast`).
12. *A gate held with a head?* No gates.
13. *A rider where only the carrier should go?* A rider on Fire reaches the gallery, which skips
    nothing (scripted). A rider on Earth in the mud is the design.
14. *A plate on a one-way ledge?* None.
15. *Too long or too abstract?* 23.5 s, built from fans, plates and a torch from the campaign.
16. *Nothing to do but the solution?* There are three plausible wrong plans (above).

## Weak spots, honestly

- The level is 23.5 s against the 30 s mark. Each added phase I tried was either a repeat of a
  throw or more walking, so I left it at 23.5 s.
- The heavy plate has one use, Fire's first flight, but that flight is what lights the torch, so
  it is not decoration.
