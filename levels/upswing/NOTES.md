# Upswing

**Introduces:** a gate whose only key is a stone lying on its plate can never let that stone
through, because pushing the stone toward it is what shuts it. The way through is a head: Fire
stands in the gateway, the gate comes down on him as the stone leaves its plate, and he steps out
only once the stone has nosed in under the edge, so the gate settles on the stone and then on
Earth behind it.

Group: Fire + Earth. Motor: on, two moments (Earth's race against the swing, and the handoff
under the gate), both retried in place. Solution 21.8 s, par 45 s.

## The machine

- **The trough.** A rolling stone in a V three deep with a two-tile flat bottom. Tipped off the
  pocket at the top of the left bank, it swings across, up the right bank and back, and settles
  on its plate at the bottom about 2.6 s later.
- **The shelf plate** (the whole floor of the pocket) and **the rest plate** (the bottom of the
  trough) are the stone's two resting places.
- **The walkway door** and **the wicket** are wired inverted to both plates: they are open exactly
  while the stone is on neither. That means while it swings, while Earth is pushing it, and while
  somebody holds it up a bank with his body. The sign in the start room says so.
- **The gate** at the top of the long right bank is wired to the rest plate alone. It is open only
  while the stone lies at the bottom of the trough.
- **Fire's cell** opens (and stays open) when Earth stands on the key at the end of the walkway,
  behind the walkway door.
- **The far side** is a corridor ending at a wall three tiles high, with both exits on the ledge on
  top. Neither of them can jump three tiles; the stone is a one-tile step.

## The intended solution

1. Earth hops the kerb into the pocket, goes down into the trough and over the stone, and pushes it
   back up the left bank into the pocket. The walkway door opens while he pushes, but he is the one
   pushing.
2. He jumps up through the wooden ledge over the pocket, walks left along it and drops down on the
   far side of the stone, then tips it off the shelf.
3. **The race.** The stone swings, and both small doors are open for 2.6 s. Earth jumps back up
   onto the walkway (taking his gem over it on the way, if he is quick), runs through the walkway
   door before the swing dies, and stands on the key. Fire's cell opens.
4. Fire comes out over the lava, but the wicket at the end of the ledge has shut: the swing is
   over. He is about 0.6 s too late, even if he was waiting pressed against his cell door.
5. Earth steps off the end of the walkway into the trough, beside the resting stone, and gets down
   on its left.
6. **The hold.** Earth pushes the stone a little way up the right bank and stays there under it.
   The stone is on neither plate, so the wicket opens and stays open for as long as Earth stands
   there. Fire walks through it and drops down into the far corridor.
7. Earth steps back. The stone rolls down after him onto its plate, and the gate opens.
8. Fire walks into the gateway and stands at its far side.
9. **The handoff.** Earth pushes the stone up the long right bank. As soon as it leaves its plate
   the gate starts to shut, and it comes to rest on Fire's head. Earth pushes the stone up into
   Fire. When it touches him it is already about 10 px under the gate. Fire walks on (and fetches
   his gem by the wall), the gate settles on the stone, Earth pushes it through, and the gate rests
   on Earth for the moment he follows it.
10. Earth pushes the stone along the corridor; Fire, waiting a little way along, hops onto it and
    rides it to the wall. Fire jumps from the stone onto the ledge, Earth climbs onto the stone and
    after him, and they walk into their exits.

## Why each player is needed

- **Earth** is the only one who can move the stone, so the only one who can wind it, release it,
  hold it up the bank and haul it through. Because he is also the only one near the trough during
  the first swing, the first swing is a race he must run himself: a body holding the stone keeps
  the walkway door open, but he cannot be the brake and the runner at once.
- **Fire** is the only one who can come out of the far cell, over the lava. Since Earth has to
  push the stone, the doorstop in the gateway has to be somebody else, and Fire is the only other
  body. On the far side the wall needs two climbs and only one stone: whoever goes second needs it.

## The insight

The gate that is opened by the stone resting on its plate cannot let the stone through: you have to
take the key out of the lock to carry it through the door. What gets it through is the thing that
is normally a cheat. A closing gate rests on whoever stands under it, and passes from one body to
the next as they file through, and here the "next body" is the stone.

The second insight is smaller. The doors that are open "while the stone moves" are equally open
while it is held still off its plates. Earth has to race them the first time, because nobody can
hold the stone for him. The second time he holds them open for Fire with his own body.

## Plausible wrong plans

- **Push the stone straight at the gate.** The gate starts to shut the moment the stone leaves its
  plate, and it is shut long before the stone reaches it. The stone rolls back into the trough when
  Earth lets go, and settles on its plate again. Cost: one haul up the bank.
- **Fire runs on the first swing.** He cannot be let out until Earth reaches the key, and by then
  there is too little swing left to reach the wicket. Cost: none; the hold lets him out.
- **Earth waits for the stone to settle before going up to the walkway door.** The door is shut by
  then. He goes back down, winds the stone into the pocket again and runs the next swing. Cost:
  about 8 s.
- **Leave the stone behind and climb the wall off each other's heads.** Whoever goes up first
  strands the other: from the floor neither reaches three tiles. Cost: a walk back through the gate,
  which is still open because the stone still lies on its plate.

## Likely failures and how players recover

Nothing kills except the lava, which only Fire ever has to walk on (Earth's exit is two tiles short
of it, and Earth never needs to be near it). The stone can never be lost. The trough always brings
it back to its plate. The pocket is five tiles wide, so even a stone swung in from high up the right
bank stops with room for Earth on its left. The wooden ledge over the pocket lets Earth get round
the stone whichever side he is on. `levels/upswing/recovery.mjs` plays four mistakes, recovers from
each in place, and wins every time:

1. Earth dawdles after the release and the walkway door shuts in front of him. He drops back
   through the ledge, rewinds and runs the next swing.
2. Fire steps out of the gateway before the stone is under the gate, so it shuts in front of the
   stone. Earth steps back down the bank, the stone rolls back after him onto its plate, the gate
   opens, Fire stands in it again, and they try once more.
3. Earth lets go of the hold before Fire has reached the wicket. Fire is shut in; Earth pushes the
   stone up the bank again and holds it until Fire is out.
4. Earth walks out through the open gate without the stone and finds he cannot climb the wall. He
   walks back through it (still open) and hauls the stone.

Motor numbers, measured on the recorded solution:

- the free swing keeps the walkway door and the wicket open for **158 ticks (2.6 s)**;
- Earth clears the walkway door **82 ticks (1.4 s)** before it shuts while also taking his gem,
  and 95 ticks before it shuts without the gem;
- the hold and the open gate last as long as the players want;
- the handoff has no clock. Fire only has to wait until the stone touches him, and a mistake there
  costs one haul.

These are the only two precision moments.

## Shortcuts that were closed

Each is a script in `solution.mjs`'s `shortcuts`, and `check` reports that each fails for the
reason given:

- **Fire runs out in the first swing, so nobody has to hold the stone.** Fire waits pressed
  against his cell door and sprints. The cell is three tiles further from the wicket than in the
  first draft, so he still arrives about 0.6 s after the wicket shuts (`fire could not reach
  x=25.5`).
- **Earth pushes the stone at the gate with nobody standing in it.** The gate shuts as the stone
  leaves its plate (`the stone through the gate without a doorstop`).
- **The stone stays behind and they climb the wall off each other.** Earth helps Fire up, then
  cannot follow (`earth could not get up the wall without the stone`).
- **Earth skips the race by jumping up the drop to the key.** From four take-off points on the
  right bank (`earth could not get up to the key from the trough`): the walkway behind the door is
  too high above the bank and too far across, and a lid of rock over the bank's middle stops the
  jump there.

Also thought through:

- **Holding the walkway door for himself.** Earth can keep the stone off its plates with his body,
  but then he is in the trough, not on the walkway, and Fire is shut in his cell. The race cannot
  be skipped.
- **Parking the stone off its plates without a body.** The pocket's plate covers the whole pocket,
  and the kerb keeps the stone in it. The banks are slopes, so the stone rolls back down. It can
  never sit on the long right bank, because it rolls back from the gate. The only resting places
  are the two plates and the far corridor, and it can reach the corridor only through the handoff.
- **Earth standing in for the stone.** Earth is heavy, so standing on the rest plate opens the gate
  for him. But it does not help the stone through (he cannot push it while standing there), and
  the stone is still needed on the far side as the step.
- **Jumping the gate or the doors.** All four doors reach rock to the ceiling.
- `check` lists no `?` gate notes. The gate is meant to be held. The walkway door and the wicket
  can only be held by the one person who needs to pass them, and he is through once he stands
  there.

The doors start open for 17 ticks at the very beginning, while the stone settles 2 px onto its
plate. Nobody can reach any of them in that time.

## Kinship with the campaign

The nearest campaign levels are **Portcullis** (somebody has to keep the gate from shutting) and
**Low Bow** (a gate stops at the height of whoever holds it up). Both are built on holding a gate up
with a body so that *people* can pass. Here the holder is the one who walks out, and what follows
through under the gate is the stone. The gate's own key is the thing that must pass it, so the gate
cannot simply be held open for the stone by keeping the stone where it is. **Express** and
**Rockslide** use rolling stones and timed gates, but the stone there is the cargo of a slope, not
a pendulum whose motion is itself the signal. The fuse (doors open while the stone moves) is the
pendulum fuse of this repo's 3-player Metronome, at two players for the first time. What is new is
the twist that a body holding the stone keeps the fuse lit for somebody else, never for the holder.

## Length

21.8 s. Under 30, so here is the phase that was tried and dropped. **A return trip:** the stone was
to come back through the gate into the trough at the end, so that Earth could run a last swing home
along the walkway. It deadlocks. From the far side nobody can weigh the rest plate, because Fire is
too light and Earth is the one pushing. With the stone not on its plate, the gate never opens to
let it back. Before that, a lake that the swinging stone kept frozen was the first design. It
was dropped because the validator only lets freeze pads drive a pool. A plate wired to one works in
the simulation, but the kit refuses it. Every phase that remains is puzzle: race, hold, handoff,
step.

## Novelty

`node tools/novelty.mjs upswing`: **PASS (invented)**, on two keys coined here:
`the-key-cannot-pass-its-own-gate` and `held-swing-keeps-the-fuse-lit`. It is built with
`pendulum-stone-is-a-fuse` (no 2-player level had used it) and `timed-window`.
