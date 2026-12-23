import type { RepeatMode } from "./player";

export const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(value, max));

export const getNextQueueIndex = (
  index: number,
  length: number,
  shuffle: boolean,
  repeatMode: RepeatMode,
  random = Math.random,
): number | null => {
  if (length <= 0) return null;
  if (shuffle && length > 1) {
    const offset = 1 + Math.floor(random() * (length - 1));
    return (index + offset) % length;
  }
  if (index + 1 < length) return index + 1;
  return repeatMode === "all" ? 0 : null;
};

export const getPreviousQueueIndex = (
  index: number,
  length: number,
  shuffle: boolean,
  random = Math.random,
) => {
  if (length <= 0) return null;
  if (shuffle && length > 1) return Math.floor(random() * length);
  return Math.max(0, index - 1);
};

export const reorderItems = <T>(items: readonly T[], fromIndex: number, toIndex: number): T[] => {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length ||
    fromIndex === toIndex
  ) {
    return [...items];
  }
  const nextItems = [...items];
  const [moved] = nextItems.splice(fromIndex, 1);
  nextItems.splice(toIndex, 0, moved);
  return nextItems;
};

export const getNextRepeatMode = (mode: RepeatMode): RepeatMode =>
  mode === "off" ? "all" : mode === "all" ? "one" : "off";
