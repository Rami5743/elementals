# Foothold — resume notes

## Design (two sentences)
Fire + Water, motor off. Every hole up is a one-tile hole over a one-tile pocket of one element's liquid, so each hole lets only its owner down (into their own liquid, which is exactly where they then stand as the other's ladder) and lets the other up only from the owner's head: Fire lifts Water up the lava hole to douse the flames, she drops back down the water hole as Fire's ladder, and Fire lights the torch that frees the only ladder that can be left behind (a crate held between two curbs in his lava trough), so Fire, already upstairs, has to come back down, lift Water again, and fetch the crate for his own last climb.

## What passes
level.json validates (`node kit.mjs show foothold`).

## What fails
No solution yet (the starter solution.mjs does not fit the map).

## Next
Write solution.mjs (companions for fire and water), run check, then shortcuts (Water jumps into the lava hole from the bank; Fire climbs the crate early; Fire stays up).
