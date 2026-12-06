# Heavy Hat — design notes

**Introduces:** a crate worn on the head weighs on a rope with its wearer, so Air, who pulls with
only half a body, becomes heavier than Fire by putting the crate on (idea `air-wears-her-weight`).

Fire + Air, motor off. Three ropes, one rule. Fire cannot climb at all; Air flies up a gentle
draught that lifts only her, and only bareheaded.

## The intended solution

1. Fire walks onto his platform (bottom right). The plate under him opens the gate in Air's
   gallery that leads onto her platform, and only while he stands there.
2. Air flies up the draught to her gallery.
3. Air steps onto her platform bareheaded: nothing moves. On a rope Air is half a body and Fire a
   whole one (the sign says so).
4. Air walks under the crate in its notch and jumps up through the grating: she lands on the
   grating wearing the crate, then jumps out. Wearing it she pulls 1½ against Fire's 1.
5. She hops over the sludge under the gate onto her platform. It sinks into a closed pocket at the
   bottom, and Fire rides up to his room. His platform stops three tiles above that floor, so once
   he steps off he can never board it again.
6. Fire's way home is a second rope down to the hall, whose far platform carries a crate in a
   sealed shaft. Bareheaded he only ties it (1 against 1) and nothing moves. He crosses the room to
   his own crate, puts it on the same way Air did (2 against 1), and rides down. The plate where
   he lands opens Air's pocket and her door; both latch. His exit is beside his landing.
7. Air is at the bottom wearing her crate, and the draught will not lift a wearer. She walks along
   the hall into the one-tile crawl, whose roof scrapes the crate off, comes back out pushing it
   ahead of her, and rides the draught up, bareheaded, through her door.
8. Beyond the door is a third rope down to her exit, whose far platform also carries a crate: the
   wind made her take her hat off, and now she must put one back on. She jumps up under the third
   crate, lands wearing it, and rides down (1½ against 1) to her exit.

Gems: each sits straight above that player's last crate's grating, taken by jumping once more
from the grating while wearing the crate.

## Why each player is needed

- **Air** is the only counterweight that can send Fire up. Fire cannot climb, the first rope is his
  only way up, and nothing but Air wearing a crate outweighs him. Only Air can reach that crate
  (three tiles up, beyond Fire's jump) and only Air can fly to the gallery.
- **Fire** opens Air's way out: she rides down into a sealed pocket, and only the plate at the
  bottom of Fire's second rope opens it (and her door). Fire reaches that plate only by riding
  down, wearing his own crate.

## The insight

The lightest player has to be the weight, and so does the heavy one. Nobody puts a crate *on* a
platform: you put it on your head, and the rope counts it. Air sinks Fire's rope with it; Fire,
who only ties a crate on his own, sinks his with his. In between, the rule bites back: the hat
that sent Fire up is the reason the wind will not take Air home, so she has to have it scraped
off, only to need another one at the very end.

## Likely failures and how players recover

- **Air steps onto a rope bareheaded** (first or last): nothing moves. No cost.
- **Fire steps onto his way down bareheaded**: a tie, nothing moves. He looks around and finds the
  crate he can reach.
- **Air tries to push a crate onto a platform**: each sits in a notch with rock either side, so it
  can only be worn.
- **Air tries to fly home in her hat**: nothing happens in the draught; the crawl is the only low
  roof on her side.
- **Fire wanders off his platform before Air is aboard**: her gate shuts again; he steps back on.
- **A crate scraped somewhere odd** (Air jumping into a roof edge near a notch): it lands on the
  floor or on a notch wall, where Air can push it back into the notch, or onto the two-tile
  platform beside her, which weighs the same as wearing it.
- Nothing can be lost: the gate onto Air's first platform opens only while Fire stands on his, so
  that rope can never send his platform up empty; he can never ride it back; the second and third
  ropes have crates as fixed counterweights, so an empty platform always comes back to its
  boarding stop, and each delivers its rider to their own exit.

## Shortcuts that were closed

- **Air rides down without the crate**: half a body never lifts Fire (script: Fire times out).
- **Air holds the gate with her head**: Fire steps on, then off; the gate comes down on Air. One
  tile of sludge lies under it, so the holder stands at its edge and nobody passes her. Without
  Fire on his platform her ride would strand his platform at the top empty, which is why the gate
  exists (script: Air cannot get past the gate).
- **Fire rides his way down without his crate**: a tie (script times out).
- **Air rides the last rope without a crate**: half against one (script times out).
- **Fire climbs the draught**: it lifts only Air (script fails).
- **Air flies home in the hat**: the draught ignores a wearer (script fails).

### The notes from `check`

- No `?` notes remain. The gate onto Air's platform is blocked by its sludge (tested above); the
  pocket door and Air's door latch on the plate where Fire lands, so neither ever closes on anyone.
- `! fire can jump over door "door" at (12,6)`: a false positive. The rock above that door is
  solid to the top of the map, and Fire can never be in the gallery (no climb; the draught does
  not lift him, as the "Fire climbs the draught" shortcut shows).

## Kinship with the campaign

The nearest campaign level is **Hod Carrier** (Fire + Air): a crate carried on Air's head, a low
ceiling that scrapes it off, a fan as the way back up. There the hat is *cargo*: the crate has to
cross a gorge and only Air can glide it over. Here no crate goes anywhere that matters; the hat
is *weight*, worn to change which way a rope runs, by both players, which no campaign level uses.
The rope weights (Air ½, Fire 1, crate 1) are the campaign's own.

What I tried first: a crate trade where Fire, wearing his crate, outweighs Air in hers on the same
rope and lifts her back up. Every version left an empty platform at the top that nobody could
reach, a restart, so the second and third ropes have fixed crate counterweights instead.

The last 0.8 s of the solve time comes from running the two short ropes at speed 1 rather than
1.5.
