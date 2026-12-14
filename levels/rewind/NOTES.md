# Rewind

**Introduces:** a clock that is wound only in passing. The gale's turbine hangs halfway up a breeze
shaft that only Air rides, so nobody can stand at it. Its 2-second run-down is shorter than any
climb, so every ride has to be wound by pumping Air past it: the breeze is let go so she falls back
through the turbine, then held again so she rises through it once more.

Four players (Fire, Water, Earth, Air), motor challenge **on**. Solution 28.1 s, par 60 s.

## The map

- **The gale** (strength 2.7, two tiles wide, x=1–2) runs from a lava pit at the far left of the
  hall up to the gallery. Its foot is reached only through a lava tunnel two tiles high, so only
  Fire can stand there. It lifts Fire, and Fire carrying Earth on his head. The gale blows only
  while the **turbine** is turning.
- **The breeze** (0.9, one tile wide, x=33) is Air's shaft. Air gets into it through a crawl one
  tile high at the right end of the hall. The turbine (run-down 120 ticks, 2 s) hangs inside it
  at row 12, eight tiles above the crawl. The breeze blows while **Earth stands on the heavy post**
  in the hall, or while **Water stands on the plate in her pool**.
- **Water's pocket**, past the crawl, is shut by a one-tile door that the **torch** on the gallery
  opens. Only Fire can light the torch, and it stays lit.
- Fire's, Earth's and Air's exits are on the gallery. Water's exit is in her pocket.

## The intended solution

1. Earth stands on the post and the breeze blows. Air walks through the crawl into her shaft and
   rises through the turbine (**pass 1**), which starts the gale. Fire is waiting in the lava at
   the gale's foot and starts to climb.
2. **Pump.** One pass gives 2 s, and Fire needs 3 s. When Air reaches the top, Earth steps off the
   post. The breeze stops and Air falls back through the turbine (**pass 2**). Earth steps back on,
   and she rises through it again (**pass 3**) and steps out onto the gallery. Fire steps out on
   the left.
3. Fire walks along the gallery, lighting the torch on the way (Water's pocket opens) and taking
   his gem.
4. **Fire goes back down.** Once the gale has died, he hops over the lip into its shaft and falls
   into his lava, then wades out to the tunnel mouth.
5. Earth leaves the post (the breeze stops), walks to the tunnel mouth and climbs onto Fire's head.
   Fire carries him through the lava to the gale's foot. Meanwhile Water has gone into her pocket
   and **waits off her plate**.
6. **The second wind is wound falling.** With the breeze let go, Air hops over the lip into her
   own shaft and drops through the turbine (**pass 1**), and the gale lifts Fire and Earth. When Air
   has fallen past the turbine, Water steps on her plate. The breeze catches Air and she rises
   through it (**pass 2**). Water pumps once more: off when Air is at the top (Air falls back,
   **pass 3**), on again (Air rises, **pass 4**). The pair step out on the left, and Air steps out
   on the right.
7. Everyone goes to their exit. Water steps off her plate into her door last.

## Why each player is needed

- **Fire** is the only one who can stand at the gale's foot (lava) and the only one who can carry
  Earth up through it, because a rider is safe over his carrier's own liquid. He is also the only
  one who can light the torch that opens Water's plate.
- **Earth** is the only weight that holds the post. Before the torch is lit, the post is the only
  way to make the breeze blow, so the first wind (and everything after it) depends on him.
- **Air** is the only one the breeze lifts, and the only one who can touch the turbine. She is the
  winder on both rides.
- **Water** is the only one who can stand on the plate in her pool. Once Earth has gone up, she
  is the only one left who can hold the breeze. She is needed twice: for the take-hold half of the
  second ride's pump (one falling pass alone drops the pair back), and to bring Air up last.

No two roles can be swapped. `check` confirms that the level can't be finished with any one of the
four waiting in their door.

## The insight

The turbine can't be held. Nobody can stand at it, and Air is carried straight past it, so the
only way to keep the gale blowing is to keep **moving Air through the turbine**. The breeze is the
lever: let go and she falls through it, take hold and she rises through it. A player who thinks of
the breeze as something to hold down as long as possible (the natural reading of a plate) never
lets go, and gets one pass: the climber falls back two tiles short of the top. The second ride
turns this inside out: Air starts at the top, so the breeze has to be **off** before she can wind
anything, and the second ride begins by everyone letting go.

The order is forced but can't be read off the map:

- Earth can't ride the first wind, because he is the one holding the breeze.
- Water can't take over the breeze until Fire is up (the torch).
- So Fire goes up alone, and then has to come back down for Earth.

## Likely failures and how players recover

All of these are proven in `recovery.mjs` (`node levels/rewind/recovery.mjs`). Each case makes the
mistake, recovers in place, and wins with nobody dead.

- **Nobody pumps.** Earth stays on the post, and Fire falls back into his lava two tiles short.
  Recovery: Earth steps off, Air hops back into her shaft and falls through the turbine, Earth
  steps on again, and Fire (still standing in the lava) rides up. (Case 1, won at 31.7 s.)
- **Water is late on the second ride.** Air's falling pass alone gives 2 s, and Fire and Earth fall
  back together onto the lava. Earth lands on Fire's head and stays there, and both survive
  (measured). Water then steps on and pumps, and the pair ride up. (Case 2, won at 30.5 s.)
- **Water holds her plate as soon as it opens.** The breeze is held, so Air is pinned at the top of
  her shaft and can't drop through the turbine. Water steps off, and Air drops. (Case 3, won at
  29.7 s.)
- **Earth lets go too early on the first ride.** Air falls back down her shaft before reaching the
  top. That is still a pass through the turbine, so nothing is lost; Earth takes hold again.
- **The gale gives out under anyone, at any time.** The gale's foot is Fire's lava: Fire lands in
  it, and Earth lands on Fire's head. Nobody else can ever be in the gale. Air's shaft has a rock
  floor. No timed beat in the level can kill anyone or strand anything, and every beat can be
  tried again on the spot.
- **No soft-lock.** Fire can always go back down the gale. Air can always drop back down her shaft
  while nobody holds the breeze. Earth, Water or Air can always make the breeze blow again from
  below (the torch stays lit). Lips of rock at both shaft mouths on the gallery keep anyone from
  walking into a shaft by accident.

## Motor challenge (measured)

- **Every window is 2.0 s (120 ticks) per pass through the turbine.** It is restarted by every
  pass, so the gale stays up as long as the pumping goes on. In the recorded solution it blows for
  5.8 s on the first ride and 7.2 s on the second, and the riders step out about 3 s before it
  dies. A climb to the gallery takes 3.0 s (Fire alone, 180 ticks) or 3.2 s (Fire carrying Earth,
  193 ticks), so one pass is never enough and two always are.
- **Two precision moments:** the first ride's pump (Earth and Air) and the second ride's
  drop-and-pump (Air and Water). Both are retryable in place, as described above.
- Nothing in the level needs a jump wider than a tile or onto a ledge narrower than two tiles.

## Length

28.1 s, under the 30 s mark. The phase that was added to reach it is the pumping itself. With a
4 s clock the level solved in 23.7 s, and one pass per ride was enough; the 2 s clock makes every
ride a two-player pump. **The further phase I tried was giving Water a way up as well**: a third
gale ride, Water on Fire's head (she is safe over his lava). With Water upstairs, nobody is left
below to hold the breeze for Air's last ride. Giving Air a second plate to fix that only adds the
same pumped ride a third time, with nothing new to work out, so it was walking and repetition, not
puzzle. I left it out.

## Shortcuts that were closed

Each of these is a script in `solution.mjs`'s `shortcuts`, and `check` shows it fails, for the
reason given:

- **One pass is enough** (nobody lets go of the breeze): the gale gives out and drops Fire back
  into the lava.
- **Earth leaves the post the moment the clock is wound** and rides the first wind on Fire's head,
  skipping Fire's return. The post is 19 tiles from the tunnel mouth: Earth's walk, climbing onto
  Fire, and the wade take longer than the run-down plus Air's falling pass. Fire waits at the foot
  for a gale that never comes back.
- **Water stays home** (she never takes hold of the breeze): Air can wind the second ride only by
  falling, once. That is 2 s, and the pair fall back. (Fire ferrying Air up a third time, so that
  nobody has to hold the breeze for her, would need yet another wind, and only Air can make one.)
- **Air jumps for the turbine with no breeze:** it hangs eight tiles above the crawl. Her jump is
  3.75 tiles. The crawl is one tile high and the shaft one tile wide, so nobody can stand under her
  or boost her. The gale never starts.

Not scripted, because they are closed by geometry:

- **Air (or Water, or Earth on Air's head) in the gale:** the gale's foot is lava, reached only
  through a lava tunnel two tiles high. Air can't jump more than two tiles under a two-tile roof,
  and only Fire can wade it. Water could ride up on Fire's head, but upstairs she is useless:
  nobody below could hold the breeze any more.
- **Earth up the breeze:** a 0.9 breeze lifts neither Earth nor Air carrying Earth. Earth can't get
  onto Air's head in the one-tile crawl, so the hopping trick from Hop to It is impossible here.
- **Towers to the gallery:** the hall roof is solid except at the two shafts. The gallery is 13
  tiles above the hall floor.
- **? note: the pocket door can be held open.** This skips nothing. It is opened by a torch, which
  stays lit, so it never closes again once it has opened, and there is nothing to hold it open
  for.

## Kinship with the campaign

The nearest campaign levels are **Windmill** (`l11_windmill`), a chain in which every element
powers the next, and **Grand Works** (`l43_grand_works`), whose shaft needs a thermal. In both, a
switch for a wind is something you stand at or touch once. Here the switch is one nobody can stand
at. It is pressed only by Air being blown past it or falling past it, and its run-down is shorter
than the ride it powers. The action the players perform, letting go of a plate to make the wind
stronger, is new: the breeze-holder controls the gale by releasing and re-taking her own wind. In
this repo, **Stone Ferry** and **Round Robin** use a turbine's run-down as a self-timer, and
**One-touch** (the idea `one-touch-is-a-press-then-a-release`) presses a turbine by flying past it.
None of them uses a clock that must be pumped by two players, or wound by falling.

## Review checklist

1. Campaign idea? No (see above).
2. One barrier per element? One element barrier in all (Fire's torch opening Water's pocket, as
   `tools/audit.mjs` counts it). The rest is one mechanism used twice, with the holders swapped.
3. Order forced? Yes, and each shortcut is scripted.
4. Invisible rule? The turbine's ring shows its run-down, and Air visibly passes through it. Hint 2
   names the pump.
5. A quirk as the whole level? No.
6. Interchangeable roles? None (see "Why each player is needed").
7. Bookkeeping? One turbine, two plates, one torch.
8. Padding? Walking is short. The time is the two pumped rides and Fire's return.
9. A demanding ending with no retry? The last beat is Air's pumped ride, which can be retried
   endlessly.
10. Every player has a gem? Yes, four: Fire's above the gallery past the torch, Water's over her
    plate, Earth's over the floor before the post, and Air's under the roof by her lip. Each was
    proven with `tools/gem-spots.mjs`.
11. Campaign name? "Rewind" isn't one (`tools/audit.mjs`).
12. Gate held with a head? Only the torch-door, which skips nothing.
13. A rider goes where only the carrier should? Earth on Fire is the intended ride. Water on Fire
    gains nothing.
14. A plate on a one-way ledge? None; there are no one-way tiles.
15. Too long or too abstract? 28 s, with one visible mechanism.
16. Nothing to do but the solution? There are two natural wrong plans: holding the breeze as long
    as possible, and Water taking her plate as soon as it opens.
