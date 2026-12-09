# Moorings: on hold

Not ready to merge: the recorded solve is 22.0 s, and 30 s is the firm minimum.

Done since the hold: recovery case 3 (the stone pushed past the plate) restored and proven
(`recovery.mjs`: 3/3 win). check still clean, novelty PASS (invented), audit ok.

Blocked: a second phase on the same rule (the stone moves only on ice and is moored by a thaw).
Every version tried failed one of two ways:
- Two plates, the stone needed on each in turn. Earth can stand on the first plate while the lake
  is ice and the stone sits on the second, so the phase is skipped.
- The stone has to move again after the climb. Moving it needs Earth on the ice, and the gate he
  must then pass shuts the moment the stone leaves its plate.

A real fix needs a key Earth cannot stand in for (for example a plate he cannot reach, or one that
must be held through a thaw) on the second mooring. I found no such key that keeps every route safe
and every mistake recoverable, so none was built.
