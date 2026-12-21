# Weight Upstairs

**Introduces:** a makeweight that starts on the wrong floor. On the rope Fire and Water together
weigh exactly what Earth weighs, so only the crate as well lifts him, and the crate is downstairs
with him. The rope is the only thing that can take it up, so the pair's first ride down is spent
sending the makeweight *up*, away from the one who needs it, and only their second ride brings it
back down beside them as the weight that lifts Earth.

Fire, Water and Earth start downstairs. Earth's door is upstairs; Fire's and Water's are downstairs.
One rope runs two three-tile cages: the **east cage** starts upstairs (its stop is flush with the
upper hall) and lands on a dais downstairs; the **west cage** starts downstairs, flush with the hall
floor. The crate floats in a lava dock at the west end, behind a strip of water and a gate on the
dock's lip, right over the west cage. Fire and Water each have a private way up: one gale shaft at
the east end, reached only through a one-tile crawl floored with water (Water's, at floor level) or
lava (Fire's, one storey up, off a ledge). The gale (2.0) lifts Fire and Water but never Earth and
never the crate, and nobody can go down it. Upstairs, a gallery of one-way ledges runs over the whole
upper hall, so they can drop onto whichever cage they want. Two signs: "On the rope: Fire 1,
Water 1, Earth 2, crate 1." and "Equal sides never move."

## The intended solution

1. **Water** stands on her freeze pad: the strip between the lava and the lip freezes (for good).
2. **Earth** walks into the **west cage** and sits there. Its bottom stop carries a heavy plate, and
   the **gate** on the dock's lip opens only while something heavy sits in that cage down there.
3. **Fire** hops onto the lava behind the crate and floats it east: lava is his floor, so only he
   can walk a crate along it. At the seam the crate is on water, where he cannot follow, but it is
   ice now: he walks it on over the strip and through the open gate, and it drops off the lip into
   the west cage beside Earth.
4. Earth gets out of the west cage (the gate shuts behind him) and waits on the dais by the east
   cage's pit. This is the step that looks wrong: Earth is the one who needs lifting, and the crate
   that will lift him is sitting with him in a cage. But Earth (2) and the crate (1) together are 3,
   and nothing the pair can put on the other cage is more than 2.
5. **Fire** and **Water** climb: Water along her water crawl, Fire up onto the ledge and along his
   lava crawl, into the gale, up to the gallery. They have no business upstairs; they are going up
   only to come down as weight.
6. Fire drops into the upper hall beside the east cage (over his gem) and steps aboard: 1 against
   the crate's 1, nothing moves. Water drops onto it beside him: **2 against 1**. The east cage sinks
   to the dais and the west cage carries the **crate up**, away from Earth. **Second state of the
   map**: the makeweight is upstairs, its cage's pit is open downstairs, the east cage is down.
7. **Earth boards the east cage at its west end before the second of the pair steps off.** Fire
   steps off first (Water alone ties the crate, nothing moves), Earth steps on (3 against 1), Water
   steps off (Earth's 2 holds it down). If both leave first, the crate is heavier than the empty
   cage and drops straight back down.
8. Fire and Water climb again. Water drops into the upper hall west of the crate's cage (over her
   gem) and walks into it beside the crate: 2 against Earth's 2, a tie. Fire drops in too:
   **3 against 2**. The west cage brings the pair and the crate down, the east cage carries **Earth
   up**. **Third state**: Earth upstairs, everyone else down.
9. Earth steps west off his cage, jumps for his gem on the way, and walks into his door. Fire and
   Water step out of the west cage (the crate alone holds it down against the empty east cage) and
   walk into theirs.

The recorded solution takes 34.6 s (par 70 s, twice the solution rounded up to the next 5 s).

## Why each player is needed

- **Fire** is the only one who can move the crate at all at first: it floats in lava, and only the
  wader of a liquid pushes a float in it. He is also half of the weight, twice.
- **Water** is the only one who can freeze the strip the crate has to cross; without ice, the crate
  stalls at the seam where Fire's lava ends (Fire cannot step onto water, and Water cannot get
  behind the crate, which would put her in lava). She is the other half of the weight, twice.
- **Earth** is the passenger, and his 2 is exactly the pair's 2: the tie that makes the crate
  necessary. He also opens the dock gate, by sitting in the crate's own cage at its bottom stop:
  without him, the crate (and Fire, who starts behind the gate) never leaves the dock. `check`
  confirms that no player can idle in their door and let the other two finish.
- Fire and Water are interchangeable as rope weights (both 1), but not as players: each has a job
  only their element can do (the lava push, the freeze) and a way up only their liquid opens.

## The insight

The crate is the answer, and it is in the wrong place. Everyone sees quickly that two of you only
tie Earth and that the crate is the third pound; the step nobody wants to take is to ride down
against the crate alone, sending the makeweight upstairs, away from Earth, so that it can come back
down as weight. It has to go up before it can come down.

## Likely failures and how players recover

`levels/weight_upstairs/recovery.mjs` plays four of these and wins after each.

- **Earth stays in the crate's cage, to be hauled up with it** (the plan the gate invites: he is
  already sitting there). Fire and Water on the east cage are 2 against 3; nothing moves. He steps
  out and the crate goes up as it should. *Recovery script 2.*
- **The pair rides down to fetch Earth with the crate left out** (or Earth waits in the east cage's
  pit for them). 2 against nothing: the east cage sinks; then the pair in the west cage against
  Earth is 2 against 2, a tie, and nothing moves. The cages come home as soon as somebody gets off;
  the pair climbs again. Proved never to finish by the first shortcut script.
- **Water climbs first and drops onto the east cage before the crate is loaded.** She sinks alone
  and the empty west cage goes up. She steps off (0 against 0: both stay), climbs again and drops
  into the empty west cage upstairs, which brings her down and sends the east cage home: the level
  is as it started. *Recovery script 1.*
- **Both step off the east cage before Earth is aboard.** The crate outweighs the empty cage and
  drops back down. They climb and ride down again; Earth boards in time. *Recovery script 3.*
- **Earth stands up from the seat while the crate is under the gate.** The gate comes down and rests
  on the crate, and Fire cannot push it out from under (he is 30 px, the crate 28: he cannot follow
  it under a gate resting at the crate's height). Earth sits back down and the push goes on.
  *Recovery script 4.* This is also why the crate can never drop into the west cage's pit while
  that cage is upstairs: the gate opens only while something heavy sits in the cage at its bottom
  stop, a body in the empty pit stands below the plate, and Earth sitting there pins the cage down
  (2 against at most 2). A crate in that pit would be landed on and lost for good, so this was the
  soft-lock the gate exists to close.
- **Earth walks back across his cage after the others have stepped off.** His door and gem are both
  west of the cage, so the solution never does this, but if he does, 2 against the crate takes him
  back down, and the crate goes back up: the second ride is simply repeated.
- Deaths: only by walking into somebody else's liquid (the lava dock, a crawl). A checkpoint stands
  in the middle of the hall for the checkpoint mode. Nothing on anyone's route needs a jump over a
  liquid: the only jumps in the solution are Fire's hop onto the dock and onto the two-tile ledge,
  and Earth's hop for his gem.
- There is no timing anywhere: the ice stays, the gate stays open while Earth sits, the rope waits
  for whoever is on it. Motor challenge off.

## Shortcuts that were closed

- **Earth rides the gale on a partner's head.** Probed: a hopping Earth on Fire's head in an
  enclosed 2.0 gale climbs all the way up (Fire alone with Earth standing still does not rise, and
  in the open Earth's shoulder catches the corner). So Earth must never be in the gale at all: the
  shaft is sealed, and its only ways in are the two one-tile crawls floored with water and lava.
  Nobody rides a head through a one-tile crawl, and Earth dies on either floor. Earth jumping in the
  gale alone reaches 2.4 tiles.
- **Earth jumps from partners' heads up a cage shaft.** Both shafts rise 13 tiles; three stacked
  players reach about 11 (`catalog/PHYSICS.md`), and Earth is never upstairs with a partner to
  stack on.
- **Earth climbs onto the gallery.** It is 3 tiles above the upper hall's floor and Earth jumps
  2.38; he only ever gets upstairs alone.
- **The pair skips the crate.** Shortcut script 1 (`the crate is left in the dock...`): fails on the
  2-against-2 tie, with the pair in the west cage upstairs and Earth in the east cage downstairs.
- **Earth rides up with the crate.** Shortcut script 2 (`Earth waits in the crate's cage...`):
  fails on 2 against 3.
- **The crate is pushed somewhere it can be lost.** It can reach only the west cage: it cannot be
  pushed up the dais's step to the east cage's pit, cannot be pushed back up onto the lip, and the
  gate keeps it out of the west cage's pit (above). Fans never move it.
- **The `?` note on the gate** ("can be held open"): holding it open skips nothing. It opens only
  for Earth sitting in the west cage at its bottom stop, so Earth must do that at least once whatever
  happens; a body under it blocks the crate's way; and a gate resting on the crate stops the crate
  (recovery script 4). There is no other way through to the crate's cage that it guards.

## Kinship with the campaign

The nearest campaign level is **Ballast** (`l38_ballast`): "For once, someone has to lift Earth.
Fire and Air together are only just as heavy." There, on a seesaw, the pair ties Earth and the
answer is to bring the crate along. Weight Upstairs takes that lesson as its starting point: the
crate is the answer again, but it is on the wrong floor, and the only thing that can move it there is
the very rope it is needed on. What a player does here that they do not do in Ballast is spend a
whole ride sending the makeweight away from the passenger, and come back for it. Among this repo's
levels, **Ballast Band** (4 players) and **Swing Vote** (2 players) are the nearest: Ballast Band's climbers ride
down against a fixed ballast, Swing Vote's makeweight starts at the *top* and a light passenger
throws it down; here it starts at the bottom and has to be hauled up by the climbers' own descent.

## Novelty

`node tools/novelty.mjs weight_upstairs`: **PASS (invented)**, for two keys coined for this level:
`makeweight-rides-up-first` and `seat-in-the-cage-opens-its-loading-gate`. It also uses
`climb-up-to-ride-down`, which no 3-player level had used, and `twist-backwards`. The tool warns that
the core tag `makeweight-must-ride-up-before-it-can-ride-down` looks close to Down by the Door's
`the-door-must-shut-on-you-to-go-down` and Sieve's `stone-must-pass-the-shaft-door-to-be-set-down-on-it`.
The tags share only the words "must" and "down": those levels are about a door and a stone being
pressed through a shaft door, neither has a rope or a makeweight.

## Length

34.6 s, over the 30 s mark. Every phase is puzzle: the crate's crossing (three players, one job
each), the first ride (the makeweight goes up), the hand-over (Earth boards between the two of
them stepping off) and the second ride. The climbs between rides are short (the gale is quick) and
each one has a purpose.
