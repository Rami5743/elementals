# Last Aboard: design notes

**Introduces:** a rope lift that only Earth can drive and that only the stone can drive for Earth.
The rider pan carries half a body of its own, so Earth on the counterweight pan lifts either light
player, but Fire and Water together (1 + 1) never lift Earth (2 + ½). The only thing heavier than
Earth is the stone, and only Earth can push it, so it is staged on a shelf above the counterweight
pan behind a gate, and the gate opens when Earth steps onto the rider pan himself (a heavy plate on
the pan) and both light players stand on the two plates in the loft. The heaviest player lets his
own counterweight go by getting aboard.

Group: Fire + Water + Earth. Motor challenge: off. Every door and machine waits for the players: the
gate is held by three bodies standing still, the pool stays frozen while Water stands on its pad (and
five seconds after), the rope moves at 1.5 px a tick, and no jump is wider than one tile or higher
than two.

## The map

- **The loft** (top left): the three exits and two plates, reached only by the rider pan coming up
  its one-tile shaft (eight tiles: nobody climbs it, even off a partner's jump).
- **The hall** (middle left): the rider pan sits flush in its floor at x = 3, with a heavy plate on
  it. East of a one-tile step, the counterweight pan (two wide) sinks eight tiles into the cellar.
- **The gate** stands at the foot of a two-tile slope that climbs east to a one-tile **shelf**. A
  stone on the shelf, pushed off its west edge, rolls down against the shut gate; when the gate
  opens it rolls on onto the counterweight pan and stops against the step.
- **The east bank**: a three-tile pool (Water's freeze pad is at the far end, by the ladder), the
  stone, and a ladder of gratings down to **the cellar**, which runs under everything to a second
  ladder up into the hall.

## The intended solution

1. **Fire steps onto the rider pan; Earth steps onto the counterweight pan.** Earth (2) outweighs
   Fire and the pan (1½): Fire rises to the loft, Earth sinks to the cellar. Fire takes her gem and
   stands on her loft plate.
2. Water drops down the west ladder into the cellar (taking her gem) and waits east of the ladder.
3. Earth steps off in the cellar (the empty rider pan sinks back to the hall), takes his gem, climbs
   the east ladder and gets behind the stone on the bank.
4. **Water climbs up and stands on the freeze pad.** The pool freezes.
5. **Earth pushes the stone west** across the ice and off the shelf: it rolls down against the gate.
6. Water leaves the pad (the ice lasts five seconds more: Earth walks back across it), and both go
   back down the east ladder, along the cellar and up into the hall.
7. **Water steps onto the rider pan; Earth onto the counterweight pan** again. Water rises, takes the
   second loft plate. Earth is in the cellar again.
8. Earth climbs back into the hall and **steps onto the rider pan.** His weight on its plate, with
   Fire and Water on theirs, opens the gate. The stone rolls onto the counterweight pan (3 against
   Earth's 2½) and lifts Earth to the loft. Everyone walks home.

The recorded solution takes 45.9 s (par 120 s).

## Why each player is needed

- **Earth** is the only weight that lifts anybody: either light player alone on the counterweight pan
  (1) does not outweigh a rider on the rider pan (1 + ½), and both together cannot lift Earth. He is
  also the only one who can push the stone.
- **Water** is the only one who can freeze the pool, and the stone reaches the shelf only across it
  (Earth drowns in it unfrozen). She also holds one loft plate at the end.
- **Fire** holds the other loft plate. The gate wants three inputs at once, so with Fire idle the
  stone never goes, and Earth never goes up.

`check` confirms each of the three: the level cannot be finished while any one of them waits at their
exit from the start.

## The insight

Earth is the engine of the lift and can never be its passenger until the very end, because the
only thing that lifts him is a stone he would have to push onto the far pan from the far side of
himself. So the stone has to be made to fall by itself, at the moment he gets on, and it falls
only once everybody else is already up. Read backwards, that fixes the order: Earth rides last; both
light players must be lifted by Earth before that; and the stone must be on the shelf before Water
is lifted, because the stone crosses the pool only on Water's ice.

The counter-intuitive step is Water's: the natural plan sends both light players up first (the lift
is right there, and Earth is right there to work it), and that is exactly wrong. Water has to stay
in the cellar and go the long way round to the freeze pad before she is allowed to ride.

## Against the difficulty bar

- **Steps that depend on each other:** Fire's ride, Water's descent, Earth's crossing, the freeze,
  the staging, the return, Water's ride, Earth's ride on the stone. The map changes state three times
  (Fire up and Earth in the cellar; stone on the slope; both lights up).
- **Two mechanisms that change each other:** the rope, whose balance decides who can ride, and the
  stone gate, which is wired to the rope's own rider pan and to where the riders went.
- **Interlock:** every lift sends Earth into the cellar, a long walk from the hall, and the stone's
  staging needs Water below, so lifting Water early costs her the whole way back down.
- **One resource, several claims:** Earth's weight is wanted on the counterweight pan twice and on
  the rider pan once, and he is in the cellar after each of the first two.
- **Two plausible wrong plans:** (a) lift both light players first: there is nobody left to freeze
  the pool, so Water has to drop back down the lift shaft; (b) push the stone at the pool without
  ice: it floats, and Earth cannot follow it (he drowns).

## Likely failures and how players recover

- **Both light players ride up before the stone is staged.** The gate cannot fire without the stone
  behind it. Water drops back down the rider shaft whenever the rider pan is down in the hall (it
  is, whenever nobody is on the counterweight pan) and goes round to the freeze pad.
- **The stone is pushed onto the unfrozen pool.** It floats there. Water freezes the pool and Earth
  pushes it on; frozen or not, the stone sits at the same height.
- **A light player steps onto the counterweight pan alone.** It sinks (1 against ½) and lifts an
  empty rider pan; they walk out of the cellar and the rope settles back by itself.
- **Earth steps onto the rider pan too early** (stone not staged, or a light player still below):
  nothing happens. The gate wants all three plates.
- **Someone stands in the counterweight pit in the cellar.** The pan comes down onto them and stops
  ("a pulley never crushes"); they step out and it carries on.
- Nothing can be lost. The stone can only go west from the bank (a one-tile lip at the top of the
  east ladder stops it rolling down there), it reaches the counterweight pan only through the gate,
  and the gate opens only when the last ride is about to happen.

## Shortcuts that were closed

Each of these is a script in `shortcuts` in `solution.mjs`, and `check` confirms it fails.

- **Fire and Water together lift Earth.** Earth on the rider pan, both light players on the
  two-wide counterweight pan: 2 against 2½, nothing moves. (That is why the rider pan weighs half a
  body.)
- **Earth rides the stone with only Fire up.** The gate also wants Water's loft plate, so the stone
  stays behind it and Earth stays in the hall. Without that plate Water would be stranded below for
  good, which is why the gate counts her.
- **Earth pushes the stone over the unfrozen pool.** He drowns following it.
- **Climbing to the loft.** The rider shaft is one tile wide and eight tall; the best a thrown
  partner reaches is about six and a third tiles.
- **Pushing the stone onto the counterweight pan by hand.** The pan is reached from the stone's side
  only through the gate, which reaches the ceiling, and from the hall the stone cannot climb the
  step.

`check` prints three warnings, "can jump over door gate from the left", for all three players. They
are false: its probe walks right from four tiles west of the gate, steps onto the counterweight pan,
which sinks under anybody (a light player alone outweighs the empty rider pan), walks along the
cellar and comes up the east ladder behind the gate. That is a real route, but it goes under the
gate, not over it, and it is the route the solution uses.

## Kinship

- **Campaign:** the nearest is **Hoist** (a boulder to hold a plate, a gale to lift Earth): there
  Earth is lifted by wind and the stone is a plate weight. Here the stone is the only thing that can
  lift Earth, on a rope, and the puzzle is who has to be where when it falls.
- **This repo, three players:** **Rockfall** also drops a stone onto the pan that carries Earth, but
  Earth loads it, calls it and then races it to the pan (motor on). Here there is no race: the
  release is wired to Earth already standing aboard, and to the two light players standing upstairs,
  so the question is not speed but order: who must the lift carry first, and why Water may not be
  one of the first.
- **What I tried to invent first:** a door that comes down onto a raised pulley pan and is propped
  by it (measured: a closing door passes straight through a pan, so it cannot be propped) and a
  wedge under a door that only the element of its height can push through (Doorstop already has it).

## A warning that is not a hole

`check` warns that every player "can jump over door `gate` from the left". It cannot happen: the two
rows straight above the gate (rows 5 and 6) are solid rock, and the open space higher in that column
is the loft, a separate room. The warning looks only at the door's column up to the ceiling, not at
whether the open part is reachable from the door's side.
