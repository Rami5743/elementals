# Signal Box: resume

## Design
Water's freeze pad is a points switch (west pool frozen while pressed, east pool while not) that she can only press riding Air in the mist pit, and she is also the only ladder to Fire's torch beyond the west crossing. So she has to leave the box with Fire still across, and come back to it to bring him home, while Earth uses the east crossing in between to push the stone onto the exit hatch's plate.

## What passes
`node kit.mjs check signal_box`: no problems, solved in 16.1 s, 0/0 gems. One ? note (stall door can be held: it is opened by the torch, which never goes out, so it never closes).

## What fails
Solve time 16.1 s is under the 20 s floor. No gems yet. No shortcuts or recovery script yet.

## Next
Add the second phase: the stall also needs a heavy plate hung over the pond (Earth on Water's head), latched, so Earth goes west first and crosses east only after a third throw. Widen the west bank (3 tall) so Water can hop over the waiting riders.
