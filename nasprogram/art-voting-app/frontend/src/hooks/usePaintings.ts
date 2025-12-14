import { useState, useEffect, useCallback } from 'react';
import type { Painting, PaintingsResponse, VoteResponse } from '../types';

const API_BASE = '/api';

export function usePaintings() {
  const [paintings, setPaintings] = useState<Painting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPaintings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_BASE}/paintings`);
      if (!response.ok) {
        throw new Error('Failed to fetch paintings');
      }
      const data: PaintingsResponse = await response.json();
      setPaintings(data.paintings);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPaintings();
  }, [fetchPaintings]);

  const vote = useCallback(async (
    paintingAId: number,
    paintingBId: number,
    winnerId: number
  ): Promise<VoteResponse | null> => {
    try {
      const response = await fetch(`${API_BASE}/vote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          paintingAId,
          paintingBId,
          winnerId,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to record vote');
      }

      const data: VoteResponse = await response.json();

      // Update local state with new stats
      setPaintings((prev) =>
        prev.map((p) => {
          if (p.id === data.updatedPaintings.winner.id) {
            return {
              ...p,
              winPercentage: data.updatedPaintings.winner.winPercentage,
              totalVotes: data.updatedPaintings.winner.totalVotes,
            };
          }
          if (p.id === data.updatedPaintings.loser.id) {
            return {
              ...p,
              winPercentage: data.updatedPaintings.loser.winPercentage,
              totalVotes: data.updatedPaintings.loser.totalVotes,
            };
          }
          return p;
        })
      );

      return data;
    } catch (err) {
      console.error('Error voting:', err);
      return null;
    }
  }, []);

  return {
    paintings,
    loading,
    error,
    vote,
    refetch: fetchPaintings,
  };
}
