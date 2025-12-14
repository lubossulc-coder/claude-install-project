import { useState, useCallback } from 'react';
import type { VotedPair, LocalStorageData } from '../types';

const STORAGE_KEY = 'art-voting-data';

const getInitialData = (): LocalStorageData => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error reading from localStorage:', error);
  }
  return { votedPairs: [], sessionVotes: 0 };
};

export function useLocalStorage() {
  const [data, setData] = useState<LocalStorageData>(getInitialData);

  const saveData = useCallback((newData: LocalStorageData) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
      setData(newData);
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }, []);

  const addVotedPair = useCallback((paintingAId: number, paintingBId: number) => {
    const pairKey = [paintingAId, paintingBId].sort((a, b) => a - b).join('-');
    const newPair: VotedPair = {
      pair: pairKey,
      votedAt: Date.now(),
    };

    const newData: LocalStorageData = {
      votedPairs: [...data.votedPairs, newPair],
      sessionVotes: data.sessionVotes + 1,
    };
    saveData(newData);
  }, [data, saveData]);

  const hasVotedForPair = useCallback((paintingAId: number, paintingBId: number): boolean => {
    const pairKey = [paintingAId, paintingBId].sort((a, b) => a - b).join('-');
    return data.votedPairs.some((vp) => vp.pair === pairKey);
  }, [data.votedPairs]);

  const getVotedPairKeys = useCallback((): string[] => {
    return data.votedPairs.map((vp) => vp.pair);
  }, [data.votedPairs]);

  const resetSession = useCallback(() => {
    saveData({ votedPairs: [], sessionVotes: 0 });
  }, [saveData]);

  const resetVotedPairs = useCallback(() => {
    saveData({ ...data, votedPairs: [] });
  }, [data, saveData]);

  return {
    votedPairs: data.votedPairs,
    sessionVotes: data.sessionVotes,
    addVotedPair,
    hasVotedForPair,
    getVotedPairKeys,
    resetSession,
    resetVotedPairs,
  };
}
