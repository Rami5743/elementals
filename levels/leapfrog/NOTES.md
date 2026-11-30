# Leapfrog — notes

**Introduces:** the throw. Stand on your partner's head while they jump, and jump off near the top
of their jump: you go far higher than anyone can jump, or climb from a partner who is standing
still. Measured for Fire and Water: alone 2.69 tiles; off a standing partner 3.63; off a partner who
jumped 6-26 ticks before you, 5 tiles or more (best 6.31, at about 16 ticks). Every shelf in this
level is four or five tiles up, so only a pair jumping together ever reaches one, and the one who
threw always stays on the ground.

Group: Fire + Water. Motor challenge: **on**. Two moments ask for timing, and both are the
five-tile throws (Fire onto the lava shelf, Water onto the water shelf). The two four-tile throws
forgive anything from jumping together to jumping half a second late, and nothing else in the level
is timed.

## The layout

- **Hall A** (x 1-11, ground row 20, ten tiles of headroom). At its west end, **Water's perch**
  (x 1-2), bare rock 4 up, with her first gem. At its east end, **Fire's shelf** (x 7-11), 5 up,
  surfaced with **lava**: Fire stands on it, Water dies on it. On the shelf: Fire's gem and **the
  lever**, which starts **on**. Under the shelf, a two-tile passage to **Water's door** (x 12).
- **Water's door** opens when the lever is **off** and then **latches** open for good.
- **Hall B** (x 13-26). At its east end, **Water's shelf** (x 24-26), 5 up, surfaced with **water**:
  Water stands on it, Fire dies on it. On it: Water's second gem and **the plate**, at the edge of
  the lift shaft. Under it, a passage to the foot of the shaft and on east under the storey.
- **The lift** (x 27-28), parked at the top, flush with the **storey** floor ten tiles up. It comes
  down only while the plate is held **and** the lever is **on** (`required: 2`), and goes back up
  when either stops. It is slow (0.8 px a tick): ten tiles take about seven seconds.
- **The storey** (x 29-38, floor row 10). **Fire's exit** stands on a perch 4 up at the east end.
  A one-way **trapdoor** (x 33) drops down a chute to the passage, where **Water's exit** is (x 31).

## The intended solution

1. **Hall A, Water first.** Fire stands at x 4 and Water climbs onto his head. Fire jumps; Water
   jumps off him near the top of it and steers west onto her perch (4 up, forgiving). She takes her
   gem and drops back down.
2. **Hall A, Fire second.** Now Water is the base at x 4. Fire climbs on, Water jumps, Fire jumps
   off her at the top of it and steers east onto the lava shelf (**5 up: the first timed throw**).
   Fire takes his gem.
3. **The lever, twice.** Fire pulls the lever **off**: Water's door opens and latches. Then he pulls
   it **on again**. The door stays open (it latched), and the lift in Hall B is armed again.
4. Fire drops off the west end of his shelf; both walk east under the shelf, through the door into
   Hall B.
5. **Hall B.** Fire is the base at x 22. Water climbs on, Fire jumps, Water jumps off at the top
   and steers east onto the water shelf (**5 up: the second timed throw**). She takes her gem and
   stands on the plate.
6. The lift comes down. Fire walks under the shelf to the foot of the shaft and gets on, on the
   right half.
7. **Water lets go.** The lift sets off up with Fire on it, and Water steps or jumps from her shelf
   onto its left half as it rises past (it rises past her shelf for several seconds: any time while
   it is below her and within a jump above her will do).
8. **The storey.** Water stands at x 32, Fire climbs on, and she throws him onto his perch (4 up,
   forgiving). He walks into his exit.
9. Water drops through the trapdoor at x 33 and walks along the passage into her exit at x 31.

Solved in about 31 seconds by the scripts; par is 100 s.

## Each player's role

- **Fire:** Water's base for her perch; thrown onto the lava shelf; works the lever (off, then on);
  Water's base for her shelf; rides the lift up; thrown home.
- **Water:** thrown onto her perch; Fire's base for the lava shelf; thrown onto the water shelf;
  calls the lift with the plate and sends it by letting go, then rides it; Fire's base on the
  storey; home down the trapdoor.

## Why each player is needed

- Nobody reaches any shelf alone (2.69 tiles against 4 and 5), and nobody reaches one from a partner
  standing still (3.63). Every shelf needs a throw, and a throw needs two.
- The lava shelf is Fire's alone (Water dies on it), so the lever is Fire's, and so is Water's door:
  she cannot leave Hall A without him.
- The water shelf is Water's alone (Fire dies on it), so the plate is hers, and the lift (the only
  way to the storey) answers only to her.
- Fire's exit is on a perch only a throw reaches, so Water has to come all the way up to throw him,
  though her own exit is down in the passage. Neither can finish while the other idles.

## The insight

**Jump together.** The level opens on two ledges nobody can reach, even standing on the other's
head. The trick is to time the second jump: the rider waits for the base to leave the ground and
jumps off them a quarter of a second later, and goes nearly twice as high as a climb from a standing
partner.

Two smaller ideas sit on top of it:

- **The one who throws stays behind.** That decides the order everywhere. Water's perch gem must be
  taken before Fire goes up onto the lava, because once Fire has been thrown nobody is left on the
  ground to throw Water. In Hall B the base cannot follow either, so the one who goes up has to
  bring a machine down for the one who stayed.
- **The lever goes back on.** The lever's visible job is opening Water's door, so the natural move
  is to pull it once and go. But the lift answers Water's plate only while the lever is on, and the
  door latches, so the right move is to pull it twice before leaving the shelf.

And one release: in Hall B, Water calls the lift by standing on the plate, and sends it, with Fire
aboard, by **stepping off**. The lift that carries her up is the one she let go of.

## Likely failures and how players recover

- **Jumping together, or too late.** Jumping at the same moment as the base gives about 3.9 tiles,
  not quite enough even for a four-tile perch; jumping after the base has already come down gives
  the standing figure. The rider just lands back on the floor; try again. The 5-tile window is about a third of a second wide, a quarter of a second after the base
  leaves the ground.
- **Throwing the wrong one.** Water thrown onto the lava, or Fire onto the water, dies and respawns
  at the start in Hall A. That costs time only: the lava shelf is in Hall A, and by the time anyone
  can reach the water shelf, Water's door has latched open.
- **Throwing Fire first in Hall A.** Then Water's perch gem is out of reach until Fire comes back
  down to be her base. That is allowed (he drops off the shelf), and the order is then the right one.
- **Pulling the lever only once.** Both walk into Hall B, Water is thrown onto her shelf, and the
  lift never comes. The door has latched, so both walk back to Hall A, Water throws Fire onto the
  lava again, he puts the lever on, and they come back. A whole extra crossing and a second timed
  throw: the real cost of the trap.
- **Letting go too early.** If Water steps off the plate before Fire is aboard, the lift goes back
  up empty. She steps on the plate again and it comes back.
- **Letting the lift go without her.** If Fire rides to the top and Water is still on her shelf, she
  stands on the plate again: the lift comes down (Fire can step off at the top first or ride it
  down), and she lets go and gets on it as it passes. If Water rode up and Fire did not, she drops
  through the trapdoor and walks back to Hall B, and Fire throws her onto her shelf again.
- **Standing in the pit under the lift.** The lift rests on whoever is there without harm and goes
  back up as soon as Water lets go.
- **Water going home first.** Her exit is reachable along the passage without ever going up, but
  then nobody can throw Fire onto his perch: she has to come back up by the shelf and the lift.

## Shortcuts that were closed

Each of these is a script in `shortcuts` in `solution.mjs`, and `check` proves it fails:

- **Climbing onto the lava shelf from a standing partner** (3.63 against 5): Fire never gets up,
  so the lever stays on and Water's door stays shut.
- **Pulling the lever once and walking through together**: the lift needs the lever on, so it
  never comes down for Fire.
- **Being thrown straight at the storey** from Hall B: the storey floor (and the parked lift) are
  10 tiles up, beyond any throw (6.31).
- **Letting the lift go and jumping up after it** from the water shelf: the lift stops five tiles
  above the shelf. Water lands back on her shelf or falls down the shaft.
- **Climbing onto Fire's perch from a standing partner** (3.63 against 4).

Closed by geometry rather than by a script:

- Hall A and Hall B are separated by rock up to the ceiling, except for Water's door. The partition
  over the lava shelf reaches the roof, so nobody is thrown over it.
- The only lethal surfaces are the two shelves, and each kills exactly the element that is not
  supposed to be thrown there.
- The trapdoor chute is one tile wide and ten tiles tall: no throw up it reaches the lid, and the lid
  is solid from above.
- The lift is never in reach of anybody standing on a floor except at its two stops, and is called
  only by Water's plate.

## Kinship with the campaign

The nearest campaign level is **Dust Devil** (l17), where Earth is the ladder: one player stands
still so another can climb a tile higher. Leapfrog's ladder moves: the base jumps and the rider
rides the jump, and the throw that comes out of it, nearly twice the height of a climb, is what
every shelf is measured against. In this repo, **Turnover** and **Pantograph** carry objects on
heads; nothing else uses the partner's jump as a launch.

Before settling on the throw I tried a few other things: a lock crossed in opposite directions in
one window (it could not be made unwinnable-proof without a bypass), ducking into one's own liquid
(liquids are floors to their owners), and a seesaw catapult (two equal weights do not move a plank).
