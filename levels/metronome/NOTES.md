# Metronome

**Introduces:** a rolling stone in a trough is a pendulum. Let go from the shelf at the top of one
flank, it swings down, up the other flank, back again, and only comes to rest after a few swings.
The gate is wired (inverted) to heavy plates under the stone's two resting places, the bottom of
the trough and the shelf, so the gate is open exactly while the stone is anywhere else: while it
swings, and while Earth is pushing it up the flank. The swing is a fuse.

Group: Water + Earth + Air. Motor: on (one race, retryable).

## The intended solution

1. Air rides the draught in the start room (it lifts only her) up into the loft, takes her gem
   from the loft's roof and drops into the far room. She waits under the ledge.
2. Water drops down the hole into the water-floored passage and walks to the hatch under the
   trough. The hatch is shut.
3. Earth goes through the mud tunnel (his alone) to the rim of the trough, takes his gem over the
   rim, walks down and pushes the stone up the far flank onto the shelf. **The stone on the shelf
   opens the hatch** (the shelf plate drives it, not inverted).
4. Water goes through the hatch and climbs the one-way ledges of the shaft to its top, which is
   the near end of the one-tile corridor, right at the gate.
5. Earth hops over the stone on the shelf and pushes it off. It swings; the gate opens; Water
   runs the swing: gate, then her own ford (water), then the far room. The hatch has shut behind
   her, because the stone has left the shelf.
6. The stone settles at the bottom and the gate shuts. Earth has the wrong half of the level: the
   ford beyond the gate is water, and he would drown in it.
7. Water climbs onto Air's head and from there onto the ledge (three tiles: neither can do it
   alone, Air cannot use a freeze pad) and stands on the freeze pad. The ford freezes.
8. Earth walks back down into the trough, hops over the stone to its left side and winds it up
   onto the shelf a second time. He hops over it, pushes it off, and **races its swing**: off the
   shelf, past the shaft top, through the gate before the stone settles, then over the ice. About
   1.4 s of slack in the recorded run; the swing also dips the gate for a moment each time the
   stone crosses the bottom plate, which costs a step, not the race.
9. Everyone goes home: Earth to the first door, Air the second, Water drops off the ledge into the
   third.

## Why each player is needed

- **Earth** is the only one who can push the stone, so he is the only one who can wind the
  clock, and the mud tunnel is the only way to the trough. He has to wind it twice.
- **Water** is the only one who can walk the water-floored passage to the hatch and cross the
  ford before it is frozen, and the only one who can stand on the freeze pad. Without the ford
  frozen Earth drowns in his race.
- **Air** is the only one the draught lifts, so the only one who reaches the far room without the
  gate, and she is the step Water needs to reach the freeze pad's ledge. Nobody else can be in
  the far room early enough to be that step.

## The insight

The gate is not opened by the stone, it is opened by the stone *moving*. Whoever lets the stone go
is standing on the shelf, the furthest point from the gate, so the swing is a fuse that Earth can
light for somebody else (Water, waiting at the gate) or for himself, but never for both in one go:
Water cannot be at the gate before the stone is wound (her hatch is open only while it sits on the
shelf), and Earth cannot race before the ford is frozen, which needs Water in the far room first.
So the stone is wound twice, and the first swing is not Earth's.

## Likely failures and how players recover

- **Earth lets the stone go before Water is up the shaft.** The hatch shuts as soon as the stone
  leaves the shelf, and the swing is wasted. Earth winds it again: costs about ten seconds.
- **Earth races first.** He reaches the gate in time and drowns in the ford: a restart, but one
  the level warns about (the ford is plainly water, and Water walks it in front of him). The
  sign says what the gate does.
- **Water misses the swing.** She is still at the shaft top; Earth winds again (the stone is at
  the bottom and he is on the near side), and she runs the next one.
- **Earth misses the race.** He is on the near side with the stone at the bottom: he winds again.
  Water stays on the pad, so the ford stays frozen. Nothing is lost but time.
- **Earth stands on the shelf after letting go.** He is heavy, so he holds the shelf plate down
  and the gate stays shut. He has to step off it.

## Shortcuts that were closed

- **Earth races before the ford is frozen** (scripted: Earth dies in the ford). The ford is one
  tile high under a roof, so nobody hops it.
- **Water reaches the freeze pad alone** (scripted: she cannot climb three tiles). Air is the step.
- **Air comes by the water passage instead of the draught** (scripted): the ford is water until
  Water stands on the pad, and Water cannot reach the pad without Air in the far room.
- **Holding the gate with a head:** the gate is a one-tile door in a one-tile-high corridor, so
  nobody fits behind a holder; `check` gives it no ? note.
- **Holding the hatch (the one ? note).** The hatch opens only while the stone is on the shelf,
  so it is never open before Earth's first wind, and holding it open afterwards only keeps open a
  way that Water has already used. It skips nothing: the passage leads only to the shaft, and the
  shaft only to the near side of the gate.
- **Water or Air holding the stone:** nobody but Earth can reach the trough (mud tunnel under a
  one-tile roof, no jumping), and the loft is sealed from it by rock.
- **Earth holding the stone mid-flank** opens the gate (it is a legitimate window: Water may use
  it instead of a swing), but Earth himself is in the trough, so it never lets him through.

## Kinship with the campaign

The nearest campaign levels are the ones with timed gates (a button and a run, *Portcullis*'s far
plates) and the rolling-stone levels (*Flash*, a boulder over a plate that opens a gate for a
moment). Here the timer is a visible machine nobody has built on before: the stone's own swing,
which the player watches die down, wound by the only player who can then use it last. *Flash*
opens its gate while the stone passes a plate; here the gate is open while the stone is anywhere
but at rest, and shuts when it stops.

**What was tried first:** a brake (a player standing in the trough to hold the swing open) and a
belt release; both made the race unnecessary, and a body in the trough holds the stone off its
plates, so the trough was given to Earth alone.
