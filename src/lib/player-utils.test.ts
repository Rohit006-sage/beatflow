import { describe, expect, it } from "vitest";
import {
  clamp,
  getNextQueueIndex,
  getNextRepeatMode,
  getPreviousQueueIndex,
  reorderItems,
} from "./player-utils";

describe("player utilities", () => {
  it("stops at the end in normal mode", () => {
    expect(getNextQueueIndex(2, 3, false, "off")).toBeNull();
  });

  it("wraps at the end in repeat-all mode", () => {
    expect(getNextQueueIndex(2, 3, false, "all")).toBe(0);
  });

  it("does not select the current track in shuffle mode", () => {
    expect(getNextQueueIndex(1, 3, true, "off", () => 0.5)).not.toBe(1);
  });

  it("moves to the previous track and clamps at the start", () => {
    expect(getPreviousQueueIndex(2, 3, false)).toBe(1);
    expect(getPreviousQueueIndex(0, 3, false)).toBe(0);
  });

  it("reorders items without mutating the original array", () => {
    const original = ["a", "b", "c"];
    expect(reorderItems(original, 0, 2)).toEqual(["b", "c", "a"]);
    expect(original).toEqual(["a", "b", "c"]);
  });

  it("cycles repeat modes", () => {
    expect(getNextRepeatMode("off")).toBe("all");
    expect(getNextRepeatMode("all")).toBe("one");
    expect(getNextRepeatMode("one")).toBe("off");
  });

  it("clamps progress and volume", () => {
    expect(clamp(-1, 0, 1)).toBe(0);
    expect(clamp(2, 0, 1)).toBe(1);
  });
});
