# Chock and Block

**Introduces:** a chock under the geared pan of a pulley. A crate under the pan that hangs from the snatch
block stops the rope early, the gearing triples the shortfall, and the cage halts at a middle stop no weight
can produce; once the pan sits on the crate, only Air (exactly a crate tall) fits under it to knock it out.

## The machine

One pulley. Its first platform is **the cage**, one tile wide, in a shaft on the far left: its top stop is
Fire's station, reached only along a one-tile-high corridor floored with lava, and its bottom stop is nine
tiles down. Its second platform is **the geared pan**, hung from a snatch block (ratio 3) with a weight of
its own (1), in a shaft under the balcony: it travels three tiles, between the balcony (raised) and a stop
just above the tunnel floor (lowered). On this rope Fire in the cage weighs 1 and the geared pan weighs a
third of everything on it: empty 1/3, Earth 1 (exactly Fire), Earth with Air on its head 7/6.

Two slow belts in the tunnel floor run towards the pan's column, so the crate always ends up against the
pan, or under it whenever the pan is raised. Halfway up the cage shaft a side corridor holds Fire's gem and
the torch that opens the gate to the exits; its mouth is a one-tile door that opens only while the cage
stands still exactly level with it (two plates hung in the shaft, just above and just below Fire's body at
that stop, hold it shut otherwise).

## The intended solution

1. Earth, then Air, drop down the ladder well and go through the doorway onto the balcony.
2. Fire crosses the lava, drops onto the cage and rides it all the way down: alone, he outweighs the empty
   geared pan. The geared pan rises to the balcony, and the belt slides the crate in under it: the chock is
   set.
3. Earth steps onto the geared pan. Nothing happens: Earth exactly balances Fire.
4. Air jumps onto Earth's head. Now the pan is heavier; it sinks, and Fire's cage rises, until the pan lands
   on the crate eleven pixels above its stop. The gearing turns that into 34 px, and the cage halts level
   with the torch corridor, not at the top. The mouth door opens.
5. Air hops off Earth's head back onto the balcony. The rope holds: the pan is pressed on the chock (and Earth
   alone would only balance Fire anyway).
6. Fire walks into the corridor, takes his gem, lights the torch (the exit gate opens), and drops out of the
   far end into the lower passage. He climbs the ladder well to the hall.
7. Earth is now a prisoner: the pan sits on the chock in a shaft with rock on both sides, and the balcony is
   84 px above, more than Earth jumps (76 px).
8. Air goes back down the ladder well to the tunnel, crawls in under the pan (28 px of room, and Air is 28 px
   tall) and pushes the crate out along the belt to the right. The pan drops to its stop, the empty cage goes
   back to the top, and Earth walks off the pan to the right.
9. Air (over the crate, which the belt is already carrying back) and then Earth climb the right well; all
   three walk through the open gate home. Solved in 35 s by the script; par 120 s.

## Why each player is needed

- **Fire** is the only one who can reach the cage (the lava corridor has a one-tile roof, so nobody can
  jump over the lava) and the only one who can light the torch.
- **Earth** is the only counterweight heavy enough: Fire in the cage needs more than 3 on the geared pan, and
  the crate can never get onto the pan (it cannot climb to the balcony, and the pan's bottom stop is a tile
  above the belts). Earth alone gives exactly 3.
- **Air** gives the extra half that tips the rope, and is the only one who fits under the propped pan to take
  the chock out. Fire and Earth are 30 px tall and are stopped by the pan's edge two pixels before they touch
  the crate.

## The insight

Something exactly as tall as a crate, under the geared pan, makes the cage stop halfway, and the gearing
is what makes a small crate a whole stop. The twist comes afterwards: the chock has to come out again from
under a loaded pan, and the only one who fits under it is the player who has just made it heavy enough.
Air has to tip the rope with its weight and then give that weight up, without the rope moving, to crawl
underneath. The two halves of Air's job pull against each other, and only Earth's exact balance with Fire
lets Air do both.

## Likely failures and how players recover

- **Earth steps on the pan alone and waits.** Nothing moves (exact balance). Air joins.
- **The counterweight boards before the crate has slid under** (or someone stands in the pan's column so
  the crate cannot get in). The cage carries Fire past the corridor to the top, and the mouth door only
  flickers. Earth and Air step off at the bottom, Fire rides down again, the belt sets the chock, and they
  go round again. It costs one ride.
- **Air hops off before the pan reaches the chock.** Earth balances Fire and the rope stops wherever it
  is; Air jumps back on.
- **Air knocks the chock out while Fire is still in the cage.** With Air off, Earth only balances Fire, so
  nothing moves and nothing is lost: Fire finishes in the corridor, and the pan sinks the moment he steps
  out of the cage.
- **Fire walks off the cage at the bottom.** The empty cage goes back up to his station; he climbs out
  through the lower passage and the ladder well and takes it down again.
- **The crate** can never be lost. The belts on both sides run towards the pan's column, and every way out
  of the belt section is a one-tile step up that a crate cannot climb.

## Shortcuts that were closed

All are scripts in `shortcuts` in `solution.mjs`, and `check` reports each as failing:

- *Fire leans into the torch corridor from the moving cage.* Without a mouth door this worked (it is a
  one-pixel catch on the corridor floor). The door is shut while Fire's body overlaps either plate, and the
  two plates leave a gap of two pixels, so a passing cage opens it for a tick or two. Fails: "timed out
  waiting for the torch from a moving cage".
- *Air glides through the lava corridor to ride the cage.* The roof is one tile high: Air dies in the lava.
- *Earth alone is the counterweight.* Exact balance: "timed out waiting for the cage to start back up".
- *Earth jumps off the propped pan.* 84 px to the balcony, Earth jumps 76: "earth could not reach".
- *Fire pushes the chock out instead of Air.* Stopped by the pan's edge: "timed out waiting for the chock
  out from under the pan (Fire)".

## Kinship with the campaign

The nearest campaign levels are the rope levels (Counterpoise, Weighbridge), where the weights on two pans
decide which way they go. Here no weight can produce the middle stop: an object does, and the snatch
block, usually there to make a light load lift a heavy one, is used as a lever arm that multiplies a
crate-height shortfall into a stop for the cage. In this repo, *Three-Stop Dispatch* also stalls a hoist at a
middle stop against an obstruction (a retractable ceiling the cargo meets, switched by a third player). The
difference is in who can move the obstruction and when: there it is a control anyone with access can
throw; here it is a body under a loaded pan, and the 28 px gap it leaves is exactly Air's height, so
removing it is Air's alone, and it is also what frees the counterweight who is trapped on the pan.
I tried first for a chock that gives the cage a third stop at the top as well (two crates), but a stack
leaves room for everyone underneath, and the single-crate gap is what makes the idea.
