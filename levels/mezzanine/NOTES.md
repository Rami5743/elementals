# Mezzanine

**Introduces:** a lift two tiles wide with a rock lintel over its left half. The platform runs
through rock but whatever rides on it does not, so anyone riding under the lintel stops the whole
lift at the mezzanine, and the lift carries on to the top the moment they step off. The lift sorts
its riders by which half they stand in.

## The intended solution

The stone starts in the right (open) half of the lift, so every ride takes it to the top and back.
The hall lever stands in Water's own water; the top lever stands in a lava nook beyond the gate.

1. **Air rides the low half.** Water throws the hall lever. Air's head meets the lintel and the lift
   stops at the mezzanine; Air steps off and walks to the far end, into the mist under the gratings.
   The lift goes on to the top with the stone, and Water brings it back down.
2. **Earth rides the low half, beside the stone.** Water throws the lever again. Earth is set down at
   the mezzanine; the stone goes on to the top alone and waits there (Water leaves the lever on).
3. **Earth climbs.** He jumps onto Air's head (Air stands in the mist) and from there onto the first
   grating, three tiles up, which no one else's head reaches; then up the gratings to the loft. Air
   climbs after him on her own jump (her gem is at the back of the second grating), and Earth takes
   his gem with a jump above the loft floor.
4. **Earth unloads the stone.** From the loft he steps onto the lift's low half at the top and
   pushes the stone out of the open half into the scale's notch. The heavy plate opens the gate to
   the exits. Earth and Air go home; Water brings the lift down, empty for the first time.
5. **Fire rides the open half** to the top (Water's lever), crosses the gate and stands in the lava
   at the top lever; his gem is past it, through the lava.
6. **Water rides last.** She lets her lever go (the lift comes down), walks to the open half and
   Fire throws his lever. Everyone goes home.

About 49 seconds; par 100 s (twice the solution, rounded up).

## Why each player is needed

- **Earth** is the only one who can push the stone, and the stone on the scale is the only thing that
  holds the gate open once everyone is through it (sludge under the gate: nobody can stand there to
  hold it).
- **Air** is the only ladder: the first grating is three tiles above the mezzanine floor, only a
  rider standing on someone's head reaches it, and the floor under it is mist. Fire or Water
  standing beside the mist are under the mezzanine's roof and their rider cannot jump (scripted).
- **Water** is the only one who can work the hall lever (it stands in her water under a one-tile
  roof), so every ride from the hall is hers, and she is therefore the one person who can never ride
  on her own lever: the lever is sixteen tiles from the lift.
- **Fire** is the only one who can work the top lever (in lava), which is the only way Water gets up.

## The insight

The stone always goes to the top, and Earth, who must meet it there, never can. With the stone
filling the open half, the only half Earth can ride is the low one, so the lift always sets him down
halfway. The plan is therefore "send Earth up with the stone so that he is dropped off, and have the
ladder already waiting at the mezzanine": Air must be sent to the mezzanine first, on a ride of her
own, even though she is the one player who looks as if she needs no lift at all.

## Likely failures and how players recover

- **Earth rides beside the stone expecting to arrive with it.** He is set down at the mezzanine with
  nobody to climb on. Recovery: he drops back down the shaft to the hall (the empty shaft is a way
  down) and Air is sent first; or Air is sent to the mezzanine now and Earth waits there for her.
- **Earth climbs onto the stone to ride up on it.** He arrives standing on the stone with rock above
  him and rock over the spot beside it, so he cannot step behind the stone to push it (scripted). He
  rides back down when Water lets the lever go.
- **Fire or Water offers to be the ladder.** They cannot stand in the mist, and outside it their
  rider is under the roof. A rider who jumps from beside the mist lands in it and dies; it is
  plainly a mist floor.
- **Water rides first, or Fire goes up before the stone is off.** The open half is full of stone
  until Earth unloads it, so nobody but the stone can ride to the top; and Water can never ride while
  she is the only one at a lever. Nothing is lost: the lift always comes back.
- **The stone is never lost.** It cannot leave the open half at the hall or the mezzanine (rock on
  its right, the only push is to the right), and once in the notch it can neither be pushed on nor
  taken out. A player who walks into the empty shaft falls to the hall; one caught under the platform
  is freed the next time it goes up.

## Shortcuts that were closed

- **Earth rides on top of the stone** in the open half, alone, so the lift takes him straight up.
  The open half has exactly enough headroom at the top for a rider on the stone, so he is never
  shoved aside, and there is rock over the low half's top step, so he cannot step down behind the
  stone (an earlier draft with one tile less headroom shoved him sideways into exactly that spot,
  which a trace caught). Scripted: *Earth rides up on top of the stone*.
- **Fire (or Water) as the ladder outside the mist.** Scripted: *Fire is the ladder, outside the
  mist* (Earth falls into the mist).
- **Earth stands on the scale himself.** He can only reach it after the climb anyway, and then the
  gate is open only while he stands there: with sludge under the gate nobody can hold it for him, so
  he can never follow the others through. `check` lists no ? note for the gate.
- **Water rides without Fire.** Her lever is sixteen tiles from the lift and the lift leaves at once.
  Fire's lever is past the gate, so it cannot run the lift until the stone is on the scale.
- **Boosts.** The hall's ceiling and the mezzanine's roof are three tiles; nothing reachable by a
  boost skips the climb or the unloading.

## Kinship with the campaign

The nearest campaign level is **Weighbridge** (l90), whose lift drops anything heavy halfway when its
lever is on. There the lift decides by weight and the heavy stone is what gets off; here the lift
decides by which half you stand in, the stone is the thing that always goes to the top, and Earth is
set down halfway because the stone has taken the other half. In this repo, *roof-reads-the-load-height*
parks a one-column lift by the height of its load; here the column, not the load, picks the stop, and
the puzzle is that the unloader and the load can never arrive together, so a ladder has to be sent
ahead to the place the lift will leave him. The stone strands nobody, but every ride strands the
lever-holder: Water runs every ride except her own.
