# Sieve — notes

**Introduces:** a door in the shaft that sieves the lift. A shut door across a lift shaft lets the
empty platform straight through but stops whatever rides on it: going up, the load stops with its
head under the door and the lift waits beneath it; coming down, the load is set down on top of the
door and the platform goes on without it. So the door, not the lift's path, decides where a load
gets off, and the stone can only be set down on the door by a lift that comes from *above* it.

Fire + Earth + Air, motor off. Solve 33.7 s (par 70 s). One gem each.

## The map

- **The shaft** (x 20): one tile wide, from the **foot** (a one-way ledge at row 18, with the lift
  parked just under it) to a notch in the **top hall** (floor row 4). The lift is slow (1.2 px a
  tick) and is the only way up for Earth and Fire.
- **The shaft door** (x 20, row 10): one tile, opened only while Air touches the **turbine** in the
  top hall (x 23). Heavy plates hang just **over** it (row 9) and just **under** it (row 11); either
  opens the **gate** in the middle room.
- **The middle room** (rows 8–11, floor 12), right of the shaft. A rider stopped under the shut door
  stands exactly level with its floor and walks off. A heavy **plate** on its floor (x 24) also works
  the lift, for as long as something heavy stands on it: only Earth can. The
  **gate** (x 27, four tiles, with a tile of sludge under it) shuts off the **bay** where Fire's and
  Earth's exits are.
- **The bottom**: Earth's pocket left of the foot; right of it a one-tile corridor through Fire's
  **lava nook**, where the bottom **lever** (x 24) stands over the lava, into the right hall where
  Fire and Air start. A one-tile tunnel leads into Air's **breeze** (0.9, Air only) up to the top
  hall, where Air's exit is. A second breeze, the **back draught** (x 16, also 0.9 and also entered
  by a one-tile tunnel), rises from Earth's pocket to the top hall: it is Air's way back up if she
  ever comes down the shaft.
- The **stone** starts on the foot, on top of the parked lift.

## The intended solution

1. Air takes the breeze to the top hall and stands on the turbine: the shaft door opens.
2. Fire, in the lava nook, throws the lever: the lift rises from under the foot, picks up the stone,
   and carries it through the open door all the way to the top.
3. Air steps off the turbine: the door shuts **behind** the stone.
4. Fire throws the lever back: the lift comes down, the shut door keeps the stone (now on the plate
   over the door: the gate opens) and the empty platform goes on to the bottom.
5. Earth steps onto the foot; Fire sends the lift up. Earth stops under the door, level with the
   middle room, and walks off. Fire sends the lift straight back down before the empty platform
   rises into the stone and lifts it off the door.
6. Fire walks through the lava nook to the foot and steps aboard; Earth stands on the middle room's
   heavy plate: the lift comes up, Fire stops under the door too and steps off, and Earth steps off
   the plate so the lift goes back down.
7. Fire and Earth hop the sludge sill through the open gate into the bay; Air is already home above.

## Why each player is needed

- **Air** is the only one the turbine answers, and the only one who can reach the top hall (the
  breeze lifts nobody else). Without her the door never opens and the stone can never get above it.
- **Fire** is the only one who can stand in the lava nook, so he is the only one who can work the
  lift from the bottom, and he has to ride it himself afterwards.
- **Earth** is the only other rider, and the only one heavy enough to work the lift from the middle
  room's plate, which is how Fire gets up. So the two riders must go in this order: Earth first,
  because the one already up has to be heavy enough to bring the other.

## The insight

The plates over and under the door both open the gate, and the obvious move is to send the stone up
against the shut door: it stops under it, presses the plate under the door, and the gate opens. But
a lift never passes its own load, so now the lift stands stalled under the stone, and nobody else
can ride up at all. The stone has to press the gate from **above** the door instead, and the only
way to put it there is backwards: take it up *past* the door while Air holds it open, let the door
shut behind it, and bring the lift down. The shut door is not in the lift's way at all; it is where
the lift puts things down.

## Likely failures and how players recover

- **Stone sent up against the shut door** (the plausible wrong plan): the gate opens, but the lift is
  stalled under the stone and nobody can board. Throwing Fire's lever back brings the stone down to
  the foot again, or Air touches the turbine and the stone goes on up to the top: both recover it.
  Proven: shortcut 1.
- **Door opened while the stone sits on it**: the stone drops onto the lift, which is always below
  it at that moment (the lift is what set it there), so it rides back down. Nothing is lost.
- **Earth or Fire stays on too long**: the lift waits under the door with them; stepping off or
  throwing the lever back both continue. If nobody sends the lift back down after the last rider gets
  off, the empty platform rises into the stone and carries it to the top: the gate shuts until the
  lift comes down again and sets the stone back on the door.
- **Air walks back left across the top hall** after the stone is set: she brushes the turbine, the
  door opens, and the stone drops back onto the lift below it. Bring it up and down again. Her exit
  is to the right of the turbine, so the solution never crosses it again.
- **Air drops into the shaft** from the top hall: she lands on the door (or the stone) and walks into
  the middle room. Her way back is down the shaft under the door to the foot, left through the
  pocket and up the back draught (checked with a probe script: middle room to top hall in about
  8 s).
- **The stone never strands.** It starts on the foot over the lift, so the only thing that moves it
  is the lift; it is never in the shaft with the lift above it, and nobody can push it into a
  corner (Earth only meets it when it is on the foot, where rock is on both sides).

## Shortcuts that were closed

1. **The stone holds the gate from under the door** (scripted: `The stone holds the gate from under
   the shut door`). Fails: the lift is stalled under the stone and Earth times out waiting to ride.
2. **Earth stands in for the stone on the door while Fire props the gate** (scripted: `Earth stands
   on the shaft door while Fire props the gate`). Earth jumps from the middle room onto the door
   (the plate over it opens the gate), Fire stands under the gate at the edge of the sludge sill and
   takes it on his head. Fails: nobody can pass Fire on the sludge, so Earth never reaches the bay.
   Without the sill, this is exactly the hold that `check` would list as a ? note; with it, `check`
   lists none.
3. **Air comes down and works the lift for Fire** (scripted: `Air comes down and works the lift for
   Fire`). With the back draught she could get home afterwards, so this would make Earth unnecessary;
   but the middle room's plate is heavy, Air stands on it and nothing moves, and Fire times out
   waiting aboard.
4. **Air props the gate** for Earth: she is 28 px, so the gate rests too low for Earth (30) to
   follow, and the sill stops it anyway.
5. **Riders beside the stone**: the shaft is one tile wide and the stone fills the foot, so nobody
   can board until it has gone, and nobody rides alongside it.
6. **Anyone but Air up the breezes**: 0.9 lifts only Air, and both are entered through a one-tile
   tunnel into a one-wide column, so nobody rides up on her head. **Anyone but Fire at the bottom lever**: it stands over lava under a
   one-tile roof.
7. **Heads**: the middle room is six tiles above the bottom hall and reached only through the
   shaft. Even the tallest tower the shaft allows (Fire on Air on Earth, standing on the stone at the
   foot, before it has left) jumps short of its floor, by about half a tile.

## Weak points

- Fire's and Earth's jobs are mostly working the lift (a lever, a plate) and riding; the thinking is
  all in *when* the stone goes up and with the door in which state. Fire's walk round through the nook is a short
  extra beat, not a puzzle.
- About a third of the solve time is the lift travelling (deliberately slow, 1.2 px a tick, so that
  players can watch the door sieve the load). Each trip is a decision, but players do wait on it.
- Gems are short jumps off the path (Air under the top hall's roof, Fire above the right hall,
  Earth over the middle room's floor near the shaft).

## Kinship with the campaign

The nearest campaign level is **Lend a Hand** (`t03_lend_a_hand`): an elevator for whoever stayed
below. There the lift is a plain ride. **Hoist** (`l72_hoist`) has a boulder holding a plate so
Earth can be lifted. In neither is a door in the shaft: here the action is choosing which side of a
shut door the load will end up on, and the counter-intuitive move is taking the stone *past* its
goal so that the lift can put it down from above. Within this repo, `lift-sheds-its-load` (a lift
through a one-way grating) is the closest idea, but a grating only ever catches a load coming down
and never stops one going up; a door does both, and can be opened.
