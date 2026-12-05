import { type Element } from '../../shared/src/constants.js';
import type { Step } from '../companion.js';
import { type Ctl } from '../director.js';
/** Waiting for a partner has no time limit: the player may be slow. */
export declare const FOREVER: number;
/** The last step of every companion: walk into the door at tile x and stay there. */
export declare function goHome(x: number, say?: string): Step;
/** A step that waits for something only a partner can do. */
export declare function waitFor(say: string, ready: (c: Ctl) => boolean, alsoDone?: (c: Ctl) => boolean): Step;
/** Drop through one-way ledges until standing on the floor whose top is at row `floorRow`. */
export declare function toFloor(c: Ctl, floorRow: number): Generator<number, void, unknown>;
/** The entity is gone (ice melted, fire wall put out, gem taken), or doesn't exist in this group. */
export declare function gone(c: Ctl, id: string): boolean;
/**
 * Climb onto a partner standing still: walk up beside them (on `side`), jump straight up, and only
 * steer once clear of their height, toward their middle in either direction, so a narrow partner
 * isn't overshot. Sturdier than a long leap, which can meet the partner's side on the way up.
 */
export declare function climbOnto(c: Ctl, partner: Element, side?: -1 | 1): Generator<number, void, unknown>;
