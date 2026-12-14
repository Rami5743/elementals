# Lean In

**Introduces:** a door held open from upstairs. A closing portcullis stops on the first body in its
slot, and that body does not have to be on the floor: a player standing at the very lip of a ledge
halfway up, leaning a few pixels out over the slot, takes the door on their head, and every doorway
below them stays open for as long as they stand there. The floor can never hold it.

Fire + Earth + Air. Motor challenge on: two leans (stop at a ledge's lip with a few pixels of your
body over the slot) are the two precision moments. There is no timer anywhere in the level.

## The intended solution

Three rooms step down from west to east, two tiles and then four, and the two doors hang in the
slots between them: you go from room to room by walking off the edge into a slot while its door is
up and dropping into the room below.

- **The first door** is raised by a heavy plate in the west room (only Earth is heavy). It is six
  tiles tall and shuts in about 0.7 s, and the plate is five tiles from the slot: let go and run, and
  the door is down before Earth is halfway there.
- **Fire's ledge** is on the middle side of the first door, halfway up its slot, reached by one-way
  steps from the middle hall. Its lip is two tiles of lava, so only Fire can stand at the edge. A
  plate on the lip raises **the second door**.
- **Air's ledge** is on the middle side of the second door, halfway up its slot, on the same steps.
  Its lip is two tiles of mist, so only Air can stand at the edge.
- **Air's breeze** (0.9) in the west room's corner lifts her up a shaft into a crawl that runs over
  the first door and drops into the middle hall. Earth on her head is too heavy to rise; Fire on her
  head rides up with her.

1. Earth steps onto his plate: the first door goes up.
2. Fire climbs onto Air's head and she steps into her breeze; it carries both up to the crawl (Fire's
   and Air's gems are in it). Fire drops into the middle first and climbs the steps to his ledge.
   (Without the gems, both can just drop through the first slot while Earth holds the plate.)
3. **Fire leans in**: he walks along his ledge to the lava lip and stops with a few pixels of his
   body out over the first door's slot. Standing on the lip also raises the second door.
4. Air drops into the middle, climbs to her ledge, and **leans in** over the second door's slot.
5. Earth steps off his plate. The first door comes down onto Fire's head and stops there, three tiles
   above the west floor. Earth walks off the edge into the slot and drops into the middle hall,
   hopping for his gem under Fire's ledge on the way.
6. The second door is still up (Fire is still on his lip): Earth walks on and drops into the east
   room.
7. Fire leaves his ledge. The first door shuts behind him, and the second door, which only his lip
   was holding up, comes down onto Air's head and stops there. Fire goes down the steps and drops
   through under her.
8. Air steps out into the slot and falls into the east room. Everyone walks home.

Solution 21.4 s (1283 ticks); par 45 s (twice the solution, rounded up to the next 5 s).

**Length.** The level ends under 30 s. The further phase I designed was a third door, held by Earth
leaning in from a mud lip, raised by Air's lip the way Fire's lip raises the second, so each player
holds one door for the next (it would have run to about 30 s). I left it out because it is the same
beat a third time, with nothing new to work out, and because a third lean is a third precision
moment, over the motor cap of two. Nothing else in the room is puzzle that a further phase could add
to; I did not pad it with walking.

## Why each player is needed

- **Earth** is the only one heavy enough for the first door's plate, so he is the keeper: the one
  person in the level who can never get through his own door without help.
- **Fire** is the only one who can stand on the lava lip, so he is the only one who can hold the
  first door for Earth, and the only one who can stand on the plate that raises the second door.
- **Air** is the only one who can stand on the mist lip, so she is the only one who can hold the
  second door for Fire once he lets go of it. She also has the only private way over the first door
  (her breeze), which is how nobody is ever shut in the west room.

`check` confirms the level cannot be finished while any one player waits in their door.

## The insight

A door that is closing can be stopped by standing in its way, and the place to stand is not the
floor but halfway up the slot: from there the door rests on your head and everything underneath you
stays open. The second half of the idea is the relay: Fire's lip is both the first door's prop and
the second door's key, so the moment he leaves it the second door falls, and only someone already
leaning into it from above turns that fall into a door held open for him.

The core tag shares words with Low Lintel's ("a held door sinks to the shortest thing under it"),
but that level is about who can follow a door held from the floor (whoever is no taller than the
doorstop). Here the floor cannot hold the door at all, and the holder is upstairs, out of the way of
the people going through.

## Likely failures and how players recover

- **Earth lets go of his plate and runs for the door.** It is down long before he gets there. He
  goes back onto the plate. (recovery.mjs, case 1.)
- **Somebody stands under the door on the west floor to hold it.** Standing at the edge, they hold
  it at their own height, but Earth behind them cannot get under it: his front edge reaches the slot
  only once the doorstop is wholly over the slot and falling, and by then the door is coming down.
  Standing under it in the middle hall, two tiles lower, holds it below the doorway. Either way they
  step aside and try something else.
- **Fire leans too far.** He falls down the slot into the middle hall, or (walking on) crosses the
  open slot and lands on the west floor, from where he drops through again while Earth still holds
  the plate. He climbs back to his ledge. (Case 4.)
- **Fire leaves his ledge before Air is leaning in.** The second door shuts, perhaps in front of
  Earth. Fire walks back onto his lip from the middle hall (the lip is on the middle side, so he can
  always reach it), the door goes up again, and Air leans in. (Case 2.)
- **Air walks through the second door while Fire holds it up, instead of leaning in.** Nobody is
  left to hold it for Fire. She cannot jump four tiles back up alone, but off Earth's head, standing
  under the slot in the east room, she can, while Fire's lip holds the door up. (Case 3.)
- **Air leans too far** and falls into the east room: the same way back up, off Earth's head.
- **Air is left in the west room** when the first door shuts: her breeze takes her over it.

`recovery.mjs` plays cases 1 to 4 and each still wins with nobody dead. Nothing in the level can be
lost: there are no objects, no timers, and the only liquids are the two lips, each visibly someone's.

## Shortcuts that were closed

All are scripts in `solution.mjs` under `shortcuts`, and `check` fails if any of them wins.

- **Earth runs for the closing door** (plate five tiles from the slot, door shut in about 0.7 s): Earth
  never reaches the slot.
- **Fire holds the first door from the west floor and Earth follows on his heels**: the door stops on
  Fire at 30 px, Earth presses up behind him, and the moment Fire drops into the slot the door comes
  down in front of Earth. A follower can never be under a door held from a floor edge, because the
  slot drops away beneath it. (Air holding it would be worse: 28 px is too low for Earth anyway.)
- **Earth rides Air up her breeze, over the first door**: with Earth on her head Air is not lifted
  at all.
- **Nobody leans into the second door before Fire leaves his ledge**: the second door shuts as he
  leaves, and Fire cannot reach it (fifteen tiles) before it is down.
- Not scripted, checked by hand: only Fire can stand on the lava lip (a non-Fire overhanging it from
  the rock beside it reaches 4 px into the outer lava tile, and the plate is on the inner one); only
  Air on the mist lip; nobody can lean into either door from any other ledge (every other tile beside
  both slots is rock); the 4-tile drop into the east room cannot be jumped back up except by Air off
  a head; Fire riding Air up her breeze only takes him where he has to go anyway. `check` lists no
  gate that can be held open from the floor.

## Kinship with the campaign

The nearest campaign level is **Portcullis** ("Each plate is far from its gate. Somebody has to keep
the gate from shutting"), where the gate is kept from shutting by somebody in it. Lean In is built so
that that does not work: no gate here can be held from the floor, and the only holds are from a ledge
halfway up the slot, by the one element whose liquid is on that ledge's lip, with the holder leaning
in from the side away from the people going through. The relay (the first holder's lip is the second
door's key, so the second holder must be in place before the first lets go) has no campaign
counterpart I know of.
