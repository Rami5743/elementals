# Updraft Relay

**Introduces:** the moat picks the carrier. An updraft whose foot is a pool of one element's own
liquid can only be stood in by that element, and whoever rides on its head is safe above the pool;
the wind decides who may ride along. Nothing lifts Earth from below, so Earth only ever goes up as
a passenger, and here it has to go first, because it is the only weight that can hold the plate
that switches on the shaft everybody else needs.

Three storeys: the **hall** (start), the **loft** in the middle, and the **top**, where the exits
are. The ways up are three two-wide shafts:

- **Lava gale** (hall to loft, strength 2.7). Its foot is five tiles of lava under a two-tile roof,
  so only Fire can stand in it, carrying one partner. It blows while someone stands on the **hall
  plate**.
- **Mist thermal** (loft to top, 1.54). Its foot is five tiles of mist under a two-tile roof, so
  only Air can stand in it, carrying one partner. It blows while someone stands on the **loft
  plate**.
- **Express thermal** (hall to top, 1.54). Open floor at its foot, so anybody can stand there, but
  a thermal lifts only Air and whatever rides on Air. It blows while something heavy stands on the
  **top plate**, and only Earth is heavy.

The ways down are two one-way chutes, loft to hall and top to hall: a wooden ledge over a one-wide
shaft that ends in a one-high doorway. Press Down to drop. Every arrival at the top of a shaft is
behind a one-tile lip, so nobody walks back into a shaft by accident.

Measured winds (bottom of the stack first): Air rises alone, or with any one rider at 1.54. Fire
rises alone at 2.0, and with Earth on its head only at 2.7. Earth never rises, alone or as the
bottom of a stack, at any strength.

## The intended solution

1. Water stands on the hall plate. Earth climbs onto Fire; Fire wades into the lava and the gale
   lifts them both to the loft.
2. Fire drops down the loft chute. Air climbs onto Fire and Fire carries it up the gale the same
   way (Water is still on the hall plate). In the gale Air lifts off Fire's head and flies up beside
   it.
3. Fire stands on the loft plate. Earth climbs onto Air, and Air wades into the mist and carries
   Earth to the top. Earth stands on the top plate: the express starts.
4. Fire now has no way up from the loft (the mist needs Air at its foot and somebody on the loft
   plate), so **Fire goes back down** the loft chute to the hall. Air drops down the top chute.
5. Fire climbs onto Air at the foot of the express; Air carries it up. Air drops down the top chute
   again, Water climbs on, and Air carries her up.
6. Earth steps off the top plate into its exit; everyone else walks home.

The recorded solution takes 40 s; par is 100 s. Equivalent variants: Air can hold the hall plate
for the first ride instead of Water. Fire can get down by jumping back into its own lava shaft. In
step 5 Fire can climb on top of Water inside the two-wide express shaft, so that Air lifts both at
once. None of these changes the plan.

The puzzle was checked as an abstract model before it was built (rooms, shafts, who may stand at
each foot, which stacks each wind lifts, who holds which plate, the chutes). The shortest plan is
9 moves with 5 rides. It cannot be done without any one of the four. All 56 reachable positions of
the four players stay solvable, so no mistake can lock the level.

## Why each player is needed

- **Fire** is the only one who can stand in the lava, so it is the only way anybody reaches the
  loft. It does that twice: first Earth, then Air. It is also the one free to hold the loft plate.
- **Air** is the only one who can stand in the mist, so it is the only way from the loft to the
  top. The express lifts only Air and its passenger, so Air also has to fetch every remaining
  player from the hall.
- **Earth** is the only weight that holds the top plate, and the express is dead without it.
- **Water** holds the hall plate while Fire ferries Air. By then Earth is already in the loft, Fire
  and Air are both riding, and nobody else is left in the hall.

## The insight

The heaviest, slowest player, the one no wind will lift, has to go up **first**, carried twice by
two different partners, because its weight at the top is what opens the easy road for everyone
else. Everything in the level reads the other way: Air is the obvious one to send up, and the
express is the obvious road. But the express is dead until Earth stands on the top plate. The only
road for Earth is two shafts, with a different carrier in each. Each carrier has to get into place
first, and each needs somebody else holding its plate.

The second, smaller insight comes after Earth is up. Fire is stranded in the loft holding a plate
nobody needs any more, and its way up is to go **down** first and take the express.

## Likely failures and how players recover

- **Sending Air up first** (through the express, or on Fire's head through the gale and then the
  mist with Fire on the loft plate). Air arrives at the top alone, and the express is still dead
  because Air is not heavy. Air drops down the top chute; nothing is lost.
- **Fire carries Earth to the loft and then holds the loft plate.** Air is still in the hall, and
  only Fire can bring it up. Fire has to drop back down, which is the right plan anyway.
- **Earth stands on the hall plate** (it is the obvious job for the one who cannot ride). Then
  Fire can ferry anyone except the one who matters. Earth steps off and climbs onto Fire.
- **Trying to bring Fire or Water up the mist** after Earth is on top. Nobody is left in the loft
  to hold its plate. Drop to the hall and ride the express with Air.
- **Walking off a lip into a shaft** is a deliberate hop, never an accident. Falling into the lava
  or mist shaft while its wind is off kills anyone but the owner of that liquid, and the level
  restarts. While the wind is on, it just blows them back up.
- Nothing is timed, every plate is held for as long as anyone likes, and both chutes undo any
  climb, so every mistake costs a walk and never the level.

## Shortcuts that were closed

All four are scripted in `solution.mjs` (`shortcuts`), and `check` confirms each one fails:

- **Air glides over the lava moat** into the gale by itself: the moat is five tiles under a
  two-tile roof. Air gets about three tiles out and dies in the lava.
- **Water jumps the mist moat** from the loft into the blowing thermal: the same width and roof.
  She lands in the mist.
- **Air springs Fire up the mist shaft with the thermal off** (Fire jumps off Air's head while Air
  jumps). Measured over every timing, the best boost puts the rider's feet at row 4.7 against a lip
  whose top is row 4.0, so Fire falls back. The same boost out of the lava shaft reaches row 11.6
  against the loft lip at 11.0. Those lips are what stop the boosts, which is why they are there.
- **Air carries Earth straight up the express** from the hall: the express needs the top plate,
  and only Earth can hold it.
- Also closed by construction, not scripted: both chutes are one wide and reached through a
  one-high doorway, so nobody can stack or boost up them. The two-tile roofs at every shaft foot
  stop three-high stacks from entering. Players walking in the hall are on the far side of the
  moat roofs from the shafts. The top plate is heavy, and Earth is the only heavy thing.

## Kinship with the campaign

Nearest is **Elementarium** (each wing sealed by one element's liquid; carry a friend in on your
head and carry them out). There the liquid is a horizontal barrier and carrying is the whole
answer. Here the liquids sit at the foot of updraft shafts, so they choose *who is at the bottom of
the stack*, and the wind chooses *whether the stack rises*. The puzzle is ordering: which passenger
goes first, and who stays behind on which plate. **Lofts** (this repo) uses one wind that treats
each element differently. Here three winds of two strengths combine with carriers, and the decisive
fact is the one Lofts never needed: Earth only rises as a passenger.

What I tried to invent first: a Lewis-Carroll tower on a pulley, where Air pulls only half on the
rope and the heavier basket goes down. It modelled well, but about 60% of its positions were dead
ends (weight at the top is used up), and Fire and Water were only ever passengers. So it was
dropped for this.
