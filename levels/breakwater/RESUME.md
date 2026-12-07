# RESUME (2p Water+Earth, motor ON, order 194)

Design: Earth's rolling stone runs a circuit (lift top -> slope -> one-tile lake at the lip of a drop ->
basin -> return belt -> lift), and it moors (heavy plate over the lake tile, opens both exits, and is
Earth's only footing across) only if something stops it right at the lake's edge, where the only place
to stand is mid-air in a timed updraft over the drop: Water floats there, Earth falls through.

Measured: stone floats/stops on liquid; Water cannot push a float in open water; unbraked stone crosses
a short lake and falls into the drop; belt + 1-wide lift with heavy plates in every shaft row returns it
(~11 s); Earth cannot jump a 2-tile lake under a 2-tile roof.

Passes: level.json validates (`kit.mjs show`). Fails: no solution.mjs yet (scaffold is for fire+water).
Next: write solution.mjs (water: lever, fan, ledge button, hover; earth: push from lift top, cross).
