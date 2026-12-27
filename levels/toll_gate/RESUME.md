# RESUME — toll_gate

## Design
A seesaw whose right half lies in a one-tile crawl and whose left half can only sink is a gate that
lets a walker through only if the right pan outweighs (or ties) the toll on the left pan. Earth + Air
move a stone and their own weights between toll pans so that each can pay the other's toll.

## What passes
Design written (DESIGN.md). level.json validates (kit show: no problems). Planks pass through rock and only bodies stop them (kit source), so the design uses full 32 px travel.

## What fails
Nothing built yet.

## Next
Write solution.mjs: stack Earth+Air on crawl A's outer tile, Earth pushes stone off toll A, Air follows, Air rides breeze to crawl B outer tile, Earth crosses gate B.
