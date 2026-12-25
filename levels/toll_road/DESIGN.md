# Toll Road: design (written before any JSON)

Group: Fire, Water, Earth. Motor challenge OFF.

## Core
Fire and Water each have a private road (a channel of their own liquid, under a roof, that nobody
else survives) between two of the three halls, so they can always walk round; Earth and the one
stone cannot, and go only through the gates. Every gate needs a key held on EACH of its banks at
once (a seat over a pocket of Fire's lava, a seat over a pocket of Water's water, or a heavy post
that only Earth or the stone holds), so the two people who open a gate are never the one it lets
through, and they are on opposite sides of it: the roads decide who can be on which bank.

Core tag (provisional): `walkers-go-round-so-the-stone-and-earth-go-through`.

## Roles
- Earth: the only one who moves the stone, and the only one with no road: every hall he reaches,
  he reaches through a gate somebody else is holding from both sides.
- Fire: the only one who can sit in a lava seat, and the only one whose road joins the halls his
  road joins.
- Water: likewise with her water seats and her road.

## Forced order / twist (to be tuned with an abstract solver before building)
The stone has two claims: it is the heavy key on one bank of one gate and the only stand-in that
can take over a seat (a float in a pocket is there for good). Which gate it spends itself on, and
when, decides whether Earth can ever be let through the last gate. The plausible wrong plan is to
use the stone as soon as it is useful.

## Length
Three halls, two gates, plus a phase where the stone must go back the way it came. Aim 30 s.
