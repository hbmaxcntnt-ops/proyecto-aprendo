export function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Builds a non-repeating shuffled index queue.
 * Ensures the first item of the next cycle does not equal `avoidFirst`.
 */
export function buildIndexDeck(length: number, avoidFirst?: number): number[] {
  const indices = shuffleArray(Array.from({ length }, (_, i) => i));
  if (
    avoidFirst !== undefined &&
    indices.length > 1 &&
    indices[0] === avoidFirst
  ) {
    const swapIdx = randomInt(1, indices.length - 1);
    [indices[0], indices[swapIdx]] = [indices[swapIdx], indices[0]];
  }
  return indices;
}

export function drawNextFromDeck<T>(
  deck: T[],
  rebuild: (lastItem?: T) => T[],
  lastItem?: T
): { item: T; rest: T[] } {
  const source = deck.length > 0 ? deck : rebuild(lastItem);
  const [item, ...rest] = source;
  return { item, rest };
}
