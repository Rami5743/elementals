# RESUME — clockwork_ferry (4p, motor ON)

## Design (two sentences)
A powered ferry over a dry chasm sails out only while TWO of its keys are on at once and drifts home the moment
fewer are: a plate in a mud pit on the home bank (Earth only), a plate in a lava pit on the far bank (Fire only),
Air's turbine clock over mid-chasm (reachable only by jumping from the moving deck) and a short starter button on
the docked deck. So every crossing needs a keeper left on one bank plus Air aboard: Earth anchors the first
crossing and is stranded, Air rides home empty to wind again, and only Fire keeping the far plate (Water douses
the firewall in front of it) can fetch Earth.

Paper design:
- Core: the ferry needs any two keys at once; a bank keeper is one, Air's mid clock the other.
- Roles: Earth = home keeper (mud pit plate); Fire = far keeper (lava pit plate); Air = mid clock from the deck,
  rides every crossing; Water = douses the firewall between far dock and Fire's pit (the one element barrier).
- Forced order: Earth must stay for crossing 1 (nobody else can key the home bank); Fire must be across before
  Earth can come; Air must ride back.
- Twist: the pilot (Air) never gets off; the one who stays behind is fetched from the far side.
- Wrong plans: all four board (only one key once the starter lapses: drifts home); Air steps off at the far
  dock (crossing 2 cannot pass mid-chasm; she walks home through the chasm).
- Motor: Air's wind from the moving deck while the starter still runs (window = notch passage, aim >= 1.8 s);
  unloading before the clock lapses (retry = ride home and go again). Falls land on the chasm floor, a stair
  climbs back to the home bank.

## What passes
check: no problems (25.1 s, par 55 s, 4/4 gems, four shortcuts fail for the blocked reason). recovery.mjs: 4/4
cases win in default mode. novelty: PASS (invented). NOTES.md and meta.json written (order 486, motor).
Wind window 124 ticks (2.1 s) from the back of the deck; the only precision moment.

## What fails
Nothing known.

## Next
Run tools/build.mjs and tools/catalog.mjs, commit and push. Level finished after that.
