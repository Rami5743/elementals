# Sand Kite — design (written before the JSON)

4 players (fire, water, earth, air), motor ON.

**Core (one sentence):** Air hovering sinks at one steady rate whatever she carries, so a net of
plates hung over the landing is a sand-glass: the landing deck exists only while she sinks through
the net, and her passengers have to get off her head and clear of the deck before she sinks out.

**Second mechanism:** two launch lifts side by side to the same launch ledge. Lift A is keyed by a
heavy plate on the near side (Earth only). Lift B is keyed from the far side by two pool plates at
once (Fire in his lava pocket AND Water in her water pocket). So the heavy operator is stranded by
his own lift and can only cross last, carried, on the lift his passengers hold from across the wall.

Ideas: `hover-is-the-clock` (coined), `machine-strands-operator`, `twist-order`.

## Roles
- **Air** — the clock and the ferry. Only she glides; while she hovers in the net the deck stands.
  She can never use the deck herself (she is the thing holding it).
- **Earth** — the only body heavy enough for lift A's plate; the last passenger, slow (2.6 px/t),
  so his run off the deck is the second motor moment.
- **Fire** — rides flight 1, then sits in the lava pocket (only Fire can) as half of lift B's key.
- **Water** — rides flight 1, then sits in the water pocket (only Water can) as the other half.

## Forced order (not readable off the map)
1. Earth holds the heavy plate; Air with Water and Fire stacked on her head rides lift A up.
2. Flight 1: Air glides into the net and hovers; the deck forms; both riders drop off and run
   into the far corridor before the deck is eaten away (precision moment 1, window >= 1.5 s).
3. Air falls through the vanishing deck back to the near hall (the survivable way back).
4. Fire and Water take their pockets: lift B rises. It has to be DOWN with Air and Earth on it
   first, so the pockets are taken only once the pair has boarded.
5. Flight 2: Air carries Earth; Earth drops off and lumbers off the deck (precision moment 2).
6. Fire and Water leave the pockets; everyone to the exits; Air glides to her own shelf.

## Twist
The heavy player, the obvious anchor, has to be the LAST to cross — and the two who crossed first
have to go and sit in pools on the far side to send the lift back for him.

## Wrong plans
- Carry Earth first: nobody else can hold lift A's plate, and lift B wants two keys across.
- Wait on the far side for later: there is no floor there unless Air is in the net.
- Send only one rider on flight 1: lift B needs both Fire and Water across (a third flight works,
  but costs a whole extra launch and fall).

## Recovery
Every missed dismount drops the rider through the deck to the near hall floor (no liquid under
it): ride again. Lifts are powered both ways, so they come back.
