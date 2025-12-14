import type { Painting } from '../types';

interface PairResult {
  painting1: Painting;
  painting2: Painting;
  pairKey: string;
}

export function selectRandomPair(
  paintings: Painting[],
  votedPairKeys: string[]
): PairResult | null {
  if (paintings.length < 2) {
    return null;
  }

  const maxAttempts = 100;
  let attempts = 0;

  while (attempts < maxAttempts) {
    const index1 = Math.floor(Math.random() * paintings.length);
    let index2 = Math.floor(Math.random() * paintings.length);

    // Ensure different paintings
    while (index2 === index1) {
      index2 = Math.floor(Math.random() * paintings.length);
    }

    const painting1 = paintings[index1];
    const painting2 = paintings[index2];

    // Create normalized pair key (smaller id first)
    const pairKey = [painting1.id, painting2.id]
      .sort((a, b) => a - b)
      .join('-');

    // Check if this pair hasn't been voted on
    if (!votedPairKeys.includes(pairKey)) {
      return { painting1, painting2, pairKey };
    }

    attempts++;
  }

  // All pairs have been voted on
  return null;
}

export function calculateTotalPossiblePairs(paintingCount: number): number {
  // Combination formula: n! / (2! * (n-2)!) = n * (n-1) / 2
  return (paintingCount * (paintingCount - 1)) / 2;
}

export function hasVotedAllPairs(
  paintingCount: number,
  votedPairsCount: number
): boolean {
  const totalPairs = calculateTotalPossiblePairs(paintingCount);
  return votedPairsCount >= totalPairs;
}
