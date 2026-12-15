# One-Way Streets — design (written before any JSON)

4 players (Fire, Water, Earth, Air), motor OFF, order 431.

**Core:** two floors joined by one rope lift, which moves only when the side going down is
heavier, and every element has its own one-way street besides: Air's breeze goes only up, Fire's
lava chute goes only down, Earth and Water have none. Everyone's door is upstairs. Each climb has
to be paid for by something heavier going down, and the stone that only Earth can push off a pan
rides the rope as ballast whenever he is not there to unload it.

Core tag: `every-element-has-its-own-one-way-street-and-the-rope-charges-for-climbs`.

## Roles (nobody interchangeable)
- **Air** (½ on the rope): the only one who can come back up for free (a 0.9 breeze lifts only
  her). She is the shuttle: rides down as the half that tips a tie, flies back up.
- **Fire** (1): the only one who can go down for free (a lava chute). 
- **Water** (1): the only one who can move the crate — it floats in a water canal upstairs,
  and a float moves only for whoever stands in the liquid beside it.
- **Earth** (2): the only one who can push the boulder (3) on or off a pan.

## Forced order / twist
Found by an exhaustive search over the rope's states (scratch model): the stone has to be sent
down with nobody to unload it, so it stays on its pan as ballast that drags that pan down
whenever it is empty, and later rides back up. Counter-intuitive step: the heaviest thing has to
go DOWN (away from where it is useful) twice so that the people come up.

## Wrong plans
1. Send everyone up one at a time with the stone as the counterweight: after the first ride the
   stone is downstairs with nobody heavy enough upstairs to bring it back.
2. Unload the stone downstairs: then it is a dead weight at the bottom, Earth has to fetch it.

## No soft-lock
The scratch model checks every reachable state of the rope for a way to the goal; the level
ships only if none is dead (or the dead ones are closed off in the map).
