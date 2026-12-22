# Resume: Long and Short (2p, Earth + Fire, motor ON)

## Design
One rolling stone thrown down the same chute twice: first long (into the far chute, which latches
the hatch that is Fire's road to the foot, and the return belt + lift bring the stone back), then
short (Fire, who alone can press the lava clock, races the stone to the foot, stops it, jumps up out
of its way, and it trickles onto the short ledge that opens the home hatch).

## Passes
- `node kit.mjs check long_and_short`: no problems, 27.4 s, 2/2 gems, par 3300, 6 shortcuts fail
  for the right reasons; one ! (gate jump, false positive, documented) and two ? notes (answered).
- `node levels/long_and_short/recovery.mjs`: 4/4 mistakes recovered.
- `node tools/novelty.mjs long_and_short`: PASS (new here).
- Race slack 122 ticks (2.0 s), measured with a dawdle probe.

## Fails
- nothing known. Remaining: audit, build, catalog, final commit.

## Next
- `node tools/audit.mjs --fast`, `node tools/build.mjs`, `node tools/catalog.mjs`, commit, push.
