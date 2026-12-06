# Heavy Hat — design notes

**Introduces:** a crate worn on the head weighs on a rope with its wearer, so Air, who pulls with
only half a body, becomes heavier than Fire by putting the crate on (idea `air-wears-her-weight`).

Fire + Air, motor off. One rope: Air's platform rises to her gallery (top left), Fire's to his room
(top right). Fire cannot climb at all; Air flies up a gentle draught that lifts only her.

## The intended solution

1. Fire walks along the hall onto his platform (bottom right). The plate under him opens the gate
   in Air's gallery that leads onto her platform, and only while he stands there.
2. Air flies up the draught to her gallery.
3. Air steps onto her platform bareheaded: nothing moves. On a rope Air is half a body and Fire a
   whole one (the sign says so).
4. Air walks under the crate in its notch and jumps up through the grating: she lands on the
   grating wearing the crate, then jumps out of the notch. Wearing it she pulls 1½ against Fire's 1.
5. She hops over the sludge under the gate onto her platform. It sinks to the bottom, into a
   closed pocket, and Fire rides up to his room. His platform stops three tiles above the floor, so
   once he steps off he can never board it again.
6. Fire lights the torch (Air's door in the gallery opens), then takes a crate of his own: he jumps
   up through its grating, lands wearing it, and jumps out. A plate hangs just out of reach of his
   jump; with the crate on his head a jump under it reaches it, which opens his own gate and the
   door of Air's pocket. Both latch.
7. Air is at the bottom wearing her crate, and the draught will not lift a wearer. She walks along
   the hall into the one-tile crawl, whose roof scrapes the crate off, comes back out pushing it
   ahead of her, and rides the draught up, bareheaded again, to her door.
8. Fire walks through his gate home.

Gems: Air's sits in the draught above the gallery floor, so she takes it by riding the wind a
little higher on the way home, which only works once the hat is off. Fire's sits straight above
his crate's grating: he takes it by jumping once more from the grating while wearing the crate.

## Why each player is needed

- **Air** is the only counterweight there is. Fire cannot climb, the rope is his only way up, and
  nothing but Air wearing the crate outweighs him. Only Air can reach the crate (its grating is
  three tiles up, beyond Fire's jump) and only Air can fly to the gallery.
- **Fire** lights the torch for Air's door and, wearing the second crate, presses the high plate
  that lets Air out of the pocket she rides down into. Air never reaches his room.

## The insight

The lightest player has to be the weight. Nobody puts a crate *on* the platform: Air puts it on
her head, and the rope counts it. Then the same crate that sent Fire up keeps Air down: the wind
will not lift a wearer, so she has to find what takes a hat off (a low roof) before she can go
home. Fire then meets the other face of the hat: it makes him taller, which reaches a plate his
own jump cannot.

## Likely failures and how players recover

- **Air steps onto her platform bareheaded.** Nothing moves (½ against 1). She steps off and
  thinks again. No cost.
- **Air tries to push the crate onto the platform.** It sits in a notch with rock either side:
  it cannot be pushed, only worn.
- **Air tries to fly home still wearing the crate.** She stands in the draught and nothing
  happens; she looks for a way to take it off. The crawl is the only low roof on her side.
- **Fire jumps for the high plate bareheaded.** He falls about a third of a tile short, every
  time; the crate on his head is the extra height.
- **Fire wanders off his platform before Air is aboard.** Air's gate shuts again; he steps back on.
- Nothing can be lost: the gate onto Air's platform opens only while Fire stands on his, so the
  rope can never send his platform up empty; he can never ride back down; both crates are only
  ever worn or scraped off where nothing needs them again.

## Shortcuts that were closed

- **Air rides down without the crate**: half a body never lifts Fire (shortcut script: Fire waits
  to rise and times out).
- **Air holds the gate with her head**: Fire steps on, then off; the gate comes down on Air. One
  tile of sludge lies under the gate, so the holder stands at its edge and nobody can pass her.
  Without Fire on his platform her ride would strand his platform at the top empty, which is why
  the gate exists (shortcut script: Air cannot get past the gate).
- **Fire climbs the draught**: it lifts only Air (shortcut script fails).
- **Air flies home in the hat**: the draught ignores a wearer (shortcut script fails).
- **Fire presses the high plate without the crate**: his jump tops out 12 px under the plate's
  sensing strip, and the only higher footing (the notch walls) is three tiles up.

### The `?` and `!` notes from `check`

- `? door "door" at (12,6) can be held open`: Air's door is opened by the torch, which stays lit,
  so once it opens it never closes; there is nothing to hold.
- The gate onto the rope gets no `?` note: the sludge under it is the block, tested above.
  The pocket door and Fire's gate latch on the hat plate, so neither ever closes on anyone.
- `! fire can jump over door "door" at (12,6)`: a false positive. The rock above that door is
  solid to the top of the map, and Fire can never be in the gallery at all (no climb, the draught
  does not lift him: the shortcut "Fire climbs the draught" proves it).

## Kinship with the campaign

The nearest campaign level is **Hod Carrier** (Fire + Air): a crate carried on Air's head, a low
ceiling that scrapes it off, a fan as the way back up. There the hat is *cargo*: the crate has to
get across a gorge and only Air can glide it over. Here the crate goes nowhere that matters; the
hat is *weight*. What Air does with it is change which way a rope runs, which no campaign level
uses, and the scrape is the price of the ride, not the delivery. The rope's weights (Air ½,
Fire 1) are the campaign's own; nothing here asks a player to learn a new number.

What I tried to invent first: a second crate trade where Fire, wearing his crate, outweighs Air in
hers and lifts her back up. Every version of that left a state where an empty platform sat at the
top with nobody able to reach it, which is a restart, so the return leg is the draught instead.
