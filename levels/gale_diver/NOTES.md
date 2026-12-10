# Gale Diver

**Introduces:** a gale strong enough to lift Earth, which Air can only ever go up and Earth can dive
straight back down (`pound-dives-through-the-gale`).

Earth + Air, motor off. One sentence: *Air is stuck at the top of a gale that only the stone at
its foot keeps blowing, so Earth has to dive down the wind he rode up and take the stone off to let
her down, then put it back to ride up again.*

## The measured behaviour

A fan of strength 3.7 or more lifts Earth on his own; nothing in the campaign or this repo goes
above 2.7, where he never rises. In this level's 4.0 gale Earth rises thirteen tiles from a
standstill in about 140 ticks, and a ground pound (Down) in it dives him straight back to its foot
in about 20 ticks. Air in the same gale goes to its roof and stays there whatever she presses. So
the usual roles swap: the heavy one goes both ways, and the flier can only go up.

## The intended solution

The lower hall has the stone shut in its pen (left), the gale's heavy **foot plate**, the gale
itself (two columns wide, from the lower hall to the roof of the upper hall), a light **step plate**
and Air's latched gate and door (right). The upper hall has the **loft** (left, behind a door), the
**turbine** on the right floor, and Earth's gate and door (right).

1. Earth stands on the foot plate: the gale blows. Air rides it up and steps onto the right floor.
2. Air touches the turbine: the stone's pen latches open (the turbine also holds the loft door open,
   but only while she touches it).
3. Earth steps off the plate (the gale dies), hops over the stone into the pen, and pushes it out
   onto the foot plate in his own place. The gale blows again.
4. Earth rides up and steers onto the left floor. Air stands on the turbine, holding the loft door
   open; Earth walks in, stands on the loft plate (Air's gate downstairs latches open) and walks out.
5. Now Air is stranded: the gale holds her at its top, and only the stone keeps it blowing. Earth
   walks into the gale and presses Down: he dives to its foot.
6. Earth pushes the stone off the foot plate (and steps off it himself). The gale dies; Air walks
   into the shaft and drops to the lower hall, and stands on the step plate: Earth's gate upstairs
   opens.
7. Earth hops back over the stone and pushes it onto the foot plate again, rides up, and walks home
   through the gate Air holds. Air walks home through her latched gate.

About 36 seconds scripted; par is 75 s.

## Each player's role

- **Earth**: the weight. He holds the gale on for Air at the start, puts the stone there in his
  place, latches Air's gate in the loft, dives, and takes the stone off and puts it back.
- **Air**: the flier and the hand that holds. She spins the turbine (pen, loft door), comes down
  when Earth stills the gale, and holds Earth's gate from the step plate below.

## Why each player is needed

- Only Earth (or the stone) holds the heavy foot plate and the heavy loft plate, and only Earth can
  push the stone.
- Only Air turns the turbine; it is in the upper hall, which nobody reaches without the gale.
- Earth's gate opens only while someone stands on the step plate downstairs, and Earth cannot be on
  that plate and walk through the gate upstairs at the same time.
- Earth cannot reach the loft without Air at the turbine at that moment, which is what puts her
  upstairs while the gale blows, and so strands her.

## The insight

The gale is a lift that only goes up for Air. Once Air has to be upstairs while the stone holds the
gale on, she can come down only if the stone comes off, and the only one who can take it off is
upstairs too. Earth has to go back down the wind he just rode up (the dive), undo the stone he
placed, let her down, and redo it. The plan that feels right, "everyone up, then walk to the doors",
leaves Air pinned at the top; the fix uses the gale backwards.

Both phases ask different things of both players. In the first, Earth is a counterweight and Air
the flier who opens things up top. In the second, Earth is the diver who switches the wind off and
on, and Air is the one waiting on the floor below to hold his gate.

## Likely failures and how players recover

All of these are played and won by `levels/gale_diver/recovery.mjs` (`node
levels/gale_diver/recovery.mjs`, six cases, each also checking that the mistake really happened):

- **Earth steps off the foot plate while Air is still rising.** The gale dies and she falls back
  down the shaft (no damage). He steps back on and she rides up again.
- **Earth pushes the stone past the foot plate.** The floor is flat: he hops over it and pushes it
  back.
- **Air drops back down in the still moment while Earth fetches the stone**, to be ready
  downstairs. The loft door then has nobody at its turbine; she rides up again (the gale blows by
  then) and is stranded as intended.
- **Earth dives before standing on the loft plate.** The stone still holds the gale on; he rides up
  again.
- **Air leaves the turbine while Earth is in the loft.** The door comes down and shuts him in until
  she goes back to it.
- **Earth puts the stone back before Air is down.** The gale holds her at the top again; he takes
  it off a second time.

Nothing in the level is lethal: there are no liquids and no pits. There is no timed window: the
turbine is held, the pen and Air's gate latch, the plates are held as long as anyone likes, and a
miss of any hop over the stone just lands on it.

## Shortcuts that were closed

Scripted in `solution.mjs` under `shortcuts`; `check` fails if any of them finishes:

- **Earth rides the gale he holds on himself.** The gale dies the moment he steps off its plate
  (fails: Earth is never lifted).
- **Nobody takes the stone off; Air tries to come down the blowing gale** (walking into it,
  pressing Down). She is held at its roof (fails: Air never gets below x 20, row 7).
- **Air comes down early and Earth tries the loft without her.** The loft door is shut (fails: Earth
  stops at the door, x 11.4).

The two `?` notes from `check`:

- **`loftdoor` can be held open.** Only Earth ever goes through it, in and out, and he cannot be the
  doorstop for himself both ways (the plate is seven tiles behind the door). The only use a hold
  could have is to let Air leave the turbine and come down before Earth is out, and she cannot come
  down anyway while the stone holds the gale on. Holding it skips nothing.
- **`earthgate` can be held open.** Only Earth goes through it. It opens only while the step plate
  downstairs is pressed, and nobody upstairs but Earth can be there to hold it, so a hold never
  replaces Air on the plate. If Earth went through it early (Air on the plate at the start, Earth
  up on the stone's gale), he would still have to come out to the loft, which puts Air at the
  turbine, and the same stranding follows.

Also checked by reasoning:

- **The stone on the step plate** (pushed across the gale's foot) would hold Earth's gate open, but
  then nothing holds the gale on, and Earth cannot get up at all.
- **Air on Earth's head, or Earth on Air's:** the turbine is behind rock from the lower hall, and no
  ledge in either hall is reached by a stack that one player could not reach alone.
- Every plate stands on rock.

## Novelty

`node tools/novelty.mjs gale_diver`: PASS (invented). `pound-dives-through-the-gale` is new to the
vocabulary; nothing anywhere uses a fan strong enough to lift Earth. The novelty check's
nearest neighbours by ingredients (Flue, Wick, Quarry) share fans, boulders and turbines, not the
action.

## Kinship with the campaign

The nearest campaign level is **Flue** (l44_flue), "a gale strong enough for Fire, and for Fire
with a passenger": there the strong wind is a lift for the lighter players and the puzzle is who
can be carried. Here the gale lifts everybody, the heaviest included, and what matters is who can
get *down* it: only Earth, by diving. **Quarry** (l24_quarry) has boulders, heavy plates and a
turbine; its stones are parked once, while here the one stone is placed, taken off and placed again
because the wind it powers traps a partner.
