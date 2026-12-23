# Wipe Your Feet — resume notes

## Design (two sentences)
Fire, Water, Earth. The stone sits on a heavy doormat that holds the gate east shut (and the exit door open); a heavy body walking over the mat shuts the gate in its own face, so Earth and the stone can only pass while carried on a head (a rider weighs nothing on a floor plate), and the stone has to be lifted off the mat (Fire, from his lava pit under the bridge it sits on), carried through the very gate it was holding shut, and posted back by a lintel that scrapes it off his head so it rolls home down the slope and shuts the gate behind everyone.

## Plan (before any JSON)
West hall (spawns) | water ditch 2 wide under a 2-tile roof (only Water wades, carrying Earth) | landing (1 higher than the mat) | bridge `=` over Fire's lava pit (stone on it, inside the mat) + mat (heavy plate, inverted -> gate G, normal -> exit door X) | G (2 tall) | slope up east | 1x1 door T at the mouth of a one-tile tunnel (the lintel) | drop into the lower hall, X, exits.
Fire's only way east: a one-tile lava tunnel from the west hall to under the bridge; he jumps up through the bridge and comes up wearing the stone (G opens, X shuts).
Water carries Earth over the ditch, the mat and through G (Fire's head is taken). Earth climbs from Water's head into an alcove over the slope onto heavy plate P_E, which opens T. Water goes through T and the tunnel.
Fire walks up the slope through T: the lintel scrapes the stone off, it rolls back down, through G, across the mat and stops against the landing's step: home, G shut, X open. Fire on through the tunnel; Earth comes down from the alcove by his own passage; all home.
Revised: no return lift (it would reach the exit door, open from the start). Instead T (1x1 door at the tunnel mouth) latches open from heavy plate P_E in an alcove over the tunnel, and a one-tile lava corridor joins the lava pit to the lower hall, so Fire alone can always walk back under the bridge and lift the stone again.

## What passes
check: solved in 21.3 s (par 45 s), 3/3 gems, co-op necessity for all three. Phases: Water ferries Earth to the landing, Earth pushes the stone onto the bridge (gate shuts, Fire's hatch opens), Water ferries Fire, Fire drops into the lava, Water carries Earth over the mat, Fire lifts the stone (gate opens), Earth pounds from the alcove into the tunnel and holds the lintel's post on the lava island, Water and Fire through the lintel (scrape, roll home, exit door opens), Fire ferries Water then Earth over the lava strip.

## What fails
Nothing in check. Not yet: shortcut scripts, recovery.mjs, NOTES.md, meta.json, ideas.mjs key, novelty, build/catalog.

## Next
Shortcuts (Earth on foot over the mat behind a head-held gate; Fire carries Earth through the lava tunnel; stone pushed through), recovery.mjs, NOTES, meta, novelty.
