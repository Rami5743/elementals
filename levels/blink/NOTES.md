# Blink

**Introduces:** a gate that is open only while its lift is leaving. Each key here brings a lift and,
when it is let go, opens the gate at that lift's foot, and the same letting-go sends the lift away.
So you get off a lift, or onto one, in the two seconds after somebody lets go of it, never while it
waits for you.

Every gate is a sixteen-tile portcullis and a five-tile shutter in one doorway, on the same keys as
its lift, the shutter inverted. While a key is held the portcullis goes right up but the shutter is
down; let go, the shutter is up at once and the portcullis takes two seconds to come down. Nothing
else in the level changes on its own.

- **The well** (west): a one-seat lift from the upstairs gallery down to the vault. Held, it comes
  down; its gate lets a rider **off**.
- **The hoist** (east): a one-seat lift from a notch just below the vault floor up to the loft and
  the exits. Held, it comes down; its gate lets a boarder **on**, and it carries them up.
- **Water's key** (a plate in a pocket of water under a lid, upstairs) works the well.
- **Fire's key** (a plate in a pocket of lava under a lid, in the vault) works the well **and** the
  hoist.
- **Air's key** (a turbine in the loft) works the hoist.

## The intended solution

1. Fire stands on the well lift and Air climbs onto his head. Water drops into her pocket: the lift
   takes them down, and they wait at the shut gate at the bottom.
2. Water climbs out of her pocket. The gate opens and the lift starts back up, and Fire walks off
   it with Air on his head. Air hops off and goes to the loading gate in front of the hoist. Fire
   takes the gem under the vault roof and goes to his pocket.
3. The well lift has come back up empty, and Water boards it.
4. Fire drops into his pocket. The well lift brings Water down, and the hoist comes down empty into
   its notch.
5. Fire climbs out: **one release, two gates.** Water walks off the well lift into the vault, and
   at the other end of the vault Air steps onto the hoist as it leaves and rides up to the loft.
6. Air stands on her turbine: the hoist comes down. Fire waits at the loading gate; Air steps off,
   the gate opens, and Fire boards as the hoist leaves. Air does it again for Water. Everyone is
   home. (The last two may also go up together, Water on Fire's head, in one ride.)

The recorded solution runs **41.9 s** and takes all three gems: Water's in the gallery corner, a
hop past her pocket; Fire's under the vault roof, a jump while he waits; Air's over her turbine.

## Why each player is needed

- **Water** owns the only key upstairs. Nobody else can stand in her pocket, so nobody else can
  bring the well lift down for the first ride, and the keyholder can never ride it herself.
- **Fire** owns the only key in the vault. He brings Water down (nobody is left upstairs to do it),
  and the same press holds the hoist down for Air, who is the only one who can then key the hoist
  from the loft. He can't catch the hoist with his own release: his pocket is eleven tiles from
  the loading gate, and the gate has shut before he gets there (shortcut 2).
- **Air** owns the only key in the loft. The last two players in the vault need someone up there to
  bring the hoist down and let it go, and only a turbine can be up there.

Water and Fire are a mirrored pair (each a plate in one's own liquid) whose places are what differ:
Fire's key is the one that also works the hoist. Air's role cannot be swapped with either.

## The insight

The obvious plan is to hold the key and wait for the gate, as with every other gate. But while the
key is held the gate stays shut, and letting go is the only thing that opens it, and letting go
also takes the lift away. So the rider has to be at the gate before the keyholder lets go, and step
off (or on) as the lift leaves. The keyholder is always left behind, which forces the order:
Water's ride first, Fire's press next, Air up before the others. Then the second insight: one
letting-go of Fire's key opens both gates at once, so a player gets off one lift at the same moment
another gets on the other, and no other order gets Air into the loft without Fire stranded below.

The one sentence: *the key that brings the lift is the key whose letting go opens its door.*

## Two plausible wrong plans

- **Hold the key and wait.** Water stays in her pocket with Fire and Air at the bottom, and the
  gate never opens: the portcullis is right up, but the shutter is down. Recovery: she climbs out,
  which is the answer.
- **Send Water down first.** There is no one upstairs to hold the well for her, and no other way
  down. The first ride has to be the other two, and Water's descent is then Fire's job.
- **Send Fire up the hoist first.** Fire's own release is the one that would let him board, and
  he is eleven tiles away in his pocket. Whoever goes up first on his release must be the one who can
  key the hoist from the loft, and that is Air.

## Likely failures and how players recover

Proved in `recovery.mjs` (each case recovers in place and wins with nobody dead):

1. **Water lets go too early,** while the lift is still on its way down. The gate opens with nobody
   at it and the lift carries the pair back up. She drops in again.
2. **The rider misses the well gate.** They ride back up to the gallery; Water holds the lift
   down again and lets go again.
3. **Air misses the hoist.** She is still in the vault; Fire presses and lets go again, and she
   catches it this time.
4. **Water boards the hoist in Air's place** and is in the loft with no key there. Fire holds the
   hoist down with her on it and lets go: she steps back off into the vault, and he presses once
   more for Air.

Nobody can die at either timed moment: there is no sludge or liquid at either gate, and a missed
step only means riding the lift back. The only deadly tiles are the two key pockets, each under a
one-way lid that has to be dropped through on purpose (Down).

## The motor challenge (motor: on)

Two precision moments, each a 1.9 s window, each retried in place:

- **Off the well lift** as it leaves: the gate is passable for **113 ticks (1.88 s)** after the key
  is let go (measured: shutter and portcullis both 30 px or more open from tick 7 to tick 119), and
  the rising lift is never the limit (it rises 1 px a tick, and the five-tile doorway lets a rider
  walk off until it is 130 px up).
- **Onto the hoist** as it leaves: the gate is passable for the same **113 ticks (1.88 s)**. The
  hoist starts a tile below the vault floor and rises 0.8 px a tick, so it is still within an easy
  hop (63 px) when the portcullis comes down.

No two players' jumps have to be synchronised. The press-and-release timing is the keyholder's
choice and has no window: the rider simply waits at the gate.

## Shortcuts that were closed

Scripted in `solution.mjs` under `shortcuts`; `check` runs each and reports why it fails.

- **Water lets go and runs for the well**, to drop down the shaft behind the lift and out under the
  same window. Her pocket is eleven tiles from the shaft: she lands on the rising lift after the
  gate has shut (fails: Water stuck at the shaft's foot, x 14.66).
- **Fire lets go and runs to catch the hoist himself.** The loading gate has shut before he
  arrives (fails: "fire reached the loading gate after it had shut").
- **Air props the well gate** on her head, so that Fire need never let go and Water walks off the
  held-down lift. A closing door rests at the height of whoever is under it, and Air is 28 px: the
  door rests too low for Water (30 px), so she cannot follow (fails: Water stuck at x 14.66).

The four **? notes** (each door can be held open by a body):

- **Well gate (`wellPort`, `wellShutter`).** Holding it from the vault skips nothing. The only ride
  that needs a vault-side release is Water's, and her lift has to be held down by Fire in his
  pocket the whole time. Air can hold the gate, but too low for Water (shortcut 3 above). If Fire
  and Air ride down separately, Fire could hold it for Air. That saves Water one letting-go, but
  she still has to hold the lift down.
- **Loading gate (`loadPort`, `loadShutter`).** Someone standing in the doorway after a release
  keeps it open, so the hoist can then be boarded while it waits, and a second player can follow
  onto the first one's head. That skips only the timing: the hoist still has to be brought down
  and sent up by a key, the only keys are Fire's (who can't reach the gate in time) and Air's (in
  the loft), so Air still has to go up first on Fire's release and still has to hold and let go
  for the last two. At most it saves one of her two trips.
- **Boosts:** a partner's head in either doorway reaches the slot above only during a window, and
  only climbs to where a ride would have taken the same player. The well's slot leads back up to
  the gallery, and the loading slot opens only on Fire's releases, when he is in his pocket and
  cannot be the springboard.

`check`'s door warnings do not fire: both slots are closed in rock to row 1.

## Novelty

`node tools/novelty.mjs blink`: **PASS (invented)** for `gate-opens-as-its-lift-leaves`, coined
here and added to `tools/ideas.mjs`. Ideas: `gate-opens-as-its-lift-leaves`,
`slow-door-outlives-its-signal`, `machine-strands-operator`.

The core tag `the-gate-opens-only-as-its-lift-leaves` set off word-overlap warnings against Key in
the Car, Caryatid, Anchorage, Either Road, The Drop and Thermal Stair (shared words: gate, lift,
only, opens). None of them hangs a lift and its gate on one key so that the release that opens the
gate is the one that sends the lift away. Changeover (`portcullis`, a four-player level) built
the two-speed doorway this level uses. There the problem is that the keyholder is too far from
the gate; here the problem is the lift on the same key, which the gate can never be open for while
it waits.

Before this I tried two ideas that did not survive. A **seesaw catapult** (Earth dropping on one
end to throw a partner off the other): probed, and a seesaw passes no speed to the rider, so
there is nothing to build on. **Two pools on one freeze pad in series**, one inverted, so the ice
holds only in the grace after Water steps on or off: it works, but a missed window drowns the
crosser, and motor-on levels here must let a miss be retried in place.

## Kinship with the campaign

Nearest are **Gondola** (`l26_gondola`) and **Ferryman** (`l33_ferryman`): a one-seat car that runs
while switches are held and comes back when they are let go. There, holding the switches IS the
crossing: the car arrives and the passenger walks off while it waits. Here the car never waits with
its door open. Holding brings it, but only letting go opens the door, and letting go sends it away.
Every crossing is a step off or onto a lift that is leaving, so who holds and who rides has to be
planned around the one moment of release, and one release can serve two lifts at once. **Portcullis**
(`l56_portcullis`) and **Flash** (`l73_flash`) have gates open for a moment; neither puts a lift
on the gate's own key.

## Length

41.9 s, all of it the puzzle's three phases (the first ride, the double release, the hoist), with
one repeat: Air's second hoist trip for Water, which players can fold into the first by riding up
as a stack.
