# Cloakroom

**Introduces:** a key that is also its keeper's only way down. Water's door, downstairs, opens only
while the crate lies on her rack upstairs, and worn, the same crate is the one thing that takes her
down the wind. She has to hang it up and come down on a calm, which only Earth can make, standing at
the foot of the wind, where the calm strands him.

Fire + Water + Earth + Air, motor challenge **off**: nothing is timed, the calm lasts as long as
Earth stands on his plate, every landing is two tiles or wider, and every mistake costs a walk, not
the level (`recovery.mjs`). Solved in 48.3 s (2898 ticks) with every gem; par 100 s (6000 ticks).

## The map

- **Upper hall** (start). The doors of Fire, Air and Earth. The **hand rack**: a trapdoor of three
  gratings in the floor (x 24..26) over a one-tile pocket; you leave the crate there by standing on
  it and dropping through, and take it by dropping in beside it and jumping up under it. At the west
  end, **Water's rack**: a grating over a one-tile pocket of her water, reached on top only over a
  four-tile channel of water under a two-tile roof, with the **key plate** on it. Sign: "In the
  crate, Fire and Water sink in the wind. Air still flies."
- **The wind**: a gale (strength 2), two tiles wide, is the only road between the halls. It is on
  unless something heavy stands on the **calm plate** beside its foot (wired inverted).
- **Lower hall**. The calm plate at the foot (x 33). East of it, **Water's gate** over a sill of her
  own water, and her door behind it. At the west end, **the cloakroom**: a two-tile alcove with
  **Fire's rack** (gratings over lava, the crate starts on it against the wall) and **Air's rack**
  (gratings over mist), a **beam** at its mouth that leaves a one-tile passage into the hall, and a
  grating in its roof up to a loft that opens over the hall three tiles up. Sign: "Something heavy
  on the plate at the foot stills the wind."

What the wind does, measured (scratch probes, and the shortcut scripts below):

| | goes up | goes down |
|---|---|---|
| Fire, Water bareheaded | yes | never: it holds them up |
| Fire, Water wearing the crate | never | yes: the crate sinks them |
| Air, bareheaded or in the crate | yes | never |
| Earth | only on a partner's head | yes, he falls through it |
| during a calm | nobody | everybody drops |

## The intended solution

1. **Earth jumps down the wind** (he falls through it) and stands on the calm plate. The wind stops.
2. **Fire and Air drop** down the still shaft.
3. **Fire** goes into the cloakroom by the beam's passage, drops through his rack into the lava,
   and jumps up into the crate. He walks out under the beam: it scrapes the crate off his head onto
   **Air's rack**, and he walks on bareheaded.
4. **Air** jumps up onto the loft, drops in through the roof grating, drops through her rack into
   the mist and jumps up into the crate. She jumps back up through the roof grating (her gem is at
   the far end of the loft) and down into the hall, to the foot of the wind.
5. **Earth steps off the plate.** The wind is back: Air rides up in the crate (in it she still
   flies) and leaves it on the hand rack; Fire rides up bareheaded and goes to his door.
6. **Water** drops in beside the crate, jumps up into it, walks over her channel to her rack and
   drops through it into her pocket. The crate stays on her rack: **her gate opens**.
7. Water may not wear the crate down; it is her key. **Earth stands on the plate again**: in the
   calm Water drops down and goes through her gate, and **Air drops down too**.
8. **Earth steps off the plate onto Air's head** and Air carries him up the wind. Everyone goes in.

## Why each player is needed

- **Fire** is the only one who can take the crate off his rack: the pocket under it is lava. Nobody
  can push it off from above either: it lies against the wall at the dead end of the alcove.
- **Air** is the only one who can take it off her rack (mist), and the only one the crate does not
  sink, so the only one who can take it up the wind.
- **Water** is the only one who can put it on her rack (water under it, and water all along the only
  way to the top of it), and it opens only her door.
- **Earth** is the only one heavy enough to hold the calm plate, so without him nobody light ever
  comes down, and nobody can wear the crate down to begin with: it starts downstairs.

`check` confirms each: the level cannot be finished while any one of them waits in their door. And
nothing reaches Air's job by another road: Earth, the one passenger Fire or Water can carry up the
wind (if he keeps hopping on their head), can never get the crate downstairs, because every grating
down there stands over somebody else's liquid.

## The insight

The obvious way down for Water is the crate: worn, it sinks her through the wind. But the crate is
also her key, and her door opens only while it lies on her rack, upstairs, where only she can put it.
So she has to give up the hat to open the door, and then she has no way down but a calm; a calm
needs Earth on the plate at the foot, and a calm strands Earth there in turn, since the wind lifts
him only on somebody's head. So Air, who has already been down once to fetch the crate, has to come
down a second time in that same calm, just to carry Earth home.

The same calm also opens the level: Earth, the one player who cannot get back up by himself, has to
be the first one down, because without him nobody light can come down at all.

## The design, held to the difficulty rules

- **Eight dependent steps, three states of the map**: calm or wind; the crate on Fire's rack, on
  Air's, on Air's head, on the hand rack, on Water's rack; who is upstairs.
- **Two mechanisms whose interaction is the puzzle**: the calm plate (who can move between the
  halls) and the crate as a hat (who the wind takes which way). Each calm changes who can wear the
  crate where; each move of the crate changes who needs a calm.
- **Interlock**: racking the key strands Water upstairs; every calm strands Earth downstairs.
- **Counter-intuitive steps**: the one who cannot climb back up goes down first; Water must not use
  the obvious way down; Air goes down twice.
- **One resource, two claims**: the crate is Water's key and Water's way down.
- **Wrong plans**: Water wears the crate down (her gate stays shut); Air carries Earth up early on
  the crate, which the gale allows (then nobody is at the foot to make Water's calm); Fire tries to
  carry the crate up himself (the beam takes it off him, and the wind would sink him anyway).
- **One sentence**: the crate is Water's key and her only way down the wind, so she goes down on
  Earth's calm, and his calm strands him until Air comes back for him.

## Likely failures and how players recover

All three are played through in `recovery.mjs` and win with nobody dead.

- **Earth steps off the plate while someone is still falling.** The wind comes back and blows them
  up to the top again. Earth steps back on; they drop on the second try.
- **Air carries Earth up early, standing on the crate on her head.** It works (the gale lifts all
  three), but now nobody is at the foot to make Water's calm. Earth jumps back down the wind, which
  he can always do, and stands on the plate when Water is ready.
- **Water wears the crate down.** Her gate stays shut. She walks it under the beam, which scrapes it
  off in the hall; Earth pushes it back in under the beam onto Air's rack; a calm brings Air down
  for it, she takes it up again, Water rides up bareheaded and racks it properly this time. About
  50 s lost.
- **The crate is walked into the shaft** (it is wider than its wearer, so stepping in leaves it on
  the lip; jumping in keeps it on): it can be pushed down the shaft, and anything that ends up loose
  in the lower hall can always be pushed in under the beam onto Air's rack. In the upper hall a loose
  crate can be pushed back onto the hand rack, which is level with the floor. The crate never ends
  anywhere it cannot be fetched from.
- **Someone walks into lava, mist or water.** Every liquid lies at the bottom of a pocket under a
  rack or under a gate, at the end of a crawl or a dead end, or under Water's channel: nobody walks
  over one on the way anywhere.

## Shortcuts that were closed

Each is a script in `shortcuts` in `solution.mjs`, and `check` reports the reason it fails.

1. **Water wears the crate down instead of racking it** (the plain plan): she gets down, and is
   stopped at her shut gate (`water could not reach x=38`).
2. **Fire carries the crate up himself**: he can only leave the cloakroom under the beam, which
   scrapes the crate off (and worn, it would sink him in the wind).
3. **Air glides the crate over Water's channel onto Water's rack**: she lands in the water and dies.
   The channel is four tiles of water under a two-tile roof.
4. **Water steps into the wind with nobody on the calm plate**: the wind holds her up.
5. **Earth goes under Air's rack for the crate** (so that Fire could carry him and it up, see below):
   the pocket is mist, and he dies.

Also checked:

- **Holding Water's gate with a head.** `check` lists the gate as a ? note, but its sill is one tile
  of Water's own water, so only Water can stand under it; and she cannot be under it at the moment
  the key comes off, because only she can take the key off her rack, upstairs.
- **The key plate sits on a grating** (pressed from below by a head): only Water can stand in the
  pocket under it, and a press from there opens nothing she can use.
- **Fire or Water can carry Earth up the wind if he keeps hopping on their head** (measured, most
  hop rhythms work at strength 2). It is a harder alternative to Air carrying him, not a shortcut:
  it changes who comes down in the second calm, never whether someone has to. What it must not do
  is carry the crate up too (Earth wearing it, on Fire's head): Earth can never get the crate in the
  lower hall, where both racks stand over other players' liquids (shortcut 5).
- **The gale is two tiles wide** so that Air can carry Earth up without lining him up to a pixel;
  stacking a tower in the shaft during a calm needs Earth on the plate, so he is never in it.

## Kinship with the campaign

The nearest campaign level is **Bucket Brigade** ("Pass one crate through lava, water, mud and mist.
Each of you can only carry it through your own"): one crate handed from owner to owner. Here the
hand-over is the first phase only, and it works differently: the liquids are where the crate can be
put on or taken off (a rack over each owner's pocket), and it passes from Fire to Air under a beam
that scrapes it off one head onto the next owner's rack. The puzzle is what happens after: the crate
is Water's key and her way down at once.

In this repo, **Foot of the Gale** (4 players) shares the other half: Earth holding a gale's plate at
its foot is stranded there and has to be carried up by a light partner who stayed behind. There the
plate keeps the wind on for the riders; here it stills it, and the calm is the only way anyone light
comes down, so the stranding is the price of letting Water down, and Air has to come back down for
Earth. **Change of Hats** (2 players) and **Top Hat** (2 players) built the crate-as-hat in the wind;
neither has a key that is also its keeper's only way down. `novelty.mjs`: PASS (invented) on
`key-is-the-keyholders-only-way-down` and `beam-hands-the-hat-on`; its core-tag warnings (Round
Robin, Ballast Band) share only the words "only" and "down".

## Length

48 s with every gem, from four phases that are each puzzle: the first calm and the hand-over under
the beam, the crate's trip up, Water's rack, and the second calm. No phase is a walk added for time.
