import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usePaintings } from '../hooks/usePaintings';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { selectRandomPair, hasVotedAllPairs } from '../utils/pairSelection';
import VotingCard from '../components/VotingCard';
import ProgressBar from '../components/ProgressBar';
import { VotingCardSkeleton } from '../components/LoadingSkeleton';
import type { Painting } from '../types';

const VOTES_PER_SESSION = 10;

function Voting() {
  const navigate = useNavigate();
  const { paintings, loading, error, vote } = usePaintings();
  const { sessionVotes, addVotedPair, getVotedPairKeys, resetVotedPairs } = useLocalStorage();

  const [currentPair, setCurrentPair] = useState<{
    painting1: Painting;
    painting2: Painting;
    pairKey: string;
  } | null>(null);
  const [isVoting, setIsVoting] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);
  const [allPairsVoted, setAllPairsVoted] = useState(false);

  const selectNewPair = useCallback(() => {
    const votedKeys = getVotedPairKeys();

    if (hasVotedAllPairs(paintings.length, votedKeys.length)) {
      setAllPairsVoted(true);
      return;
    }

    const pair = selectRandomPair(paintings, votedKeys);
    if (pair) {
      setCurrentPair(pair);
      setAllPairsVoted(false);
    } else {
      setAllPairsVoted(true);
    }
  }, [paintings, getVotedPairKeys]);

  useEffect(() => {
    if (paintings.length > 0 && !currentPair && !allPairsVoted) {
      selectNewPair();
    }
  }, [paintings, currentPair, allPairsVoted, selectNewPair]);

  useEffect(() => {
    if (sessionVotes >= VOTES_PER_SESSION) {
      navigate('/results');
    }
  }, [sessionVotes, navigate]);

  const handleVote = async (winnerId: number) => {
    if (!currentPair || isVoting) return;

    setIsVoting(true);
    setFadeOut(true);

    const loserId = winnerId === currentPair.painting1.id
      ? currentPair.painting2.id
      : currentPair.painting1.id;

    await vote(currentPair.painting1.id, currentPair.painting2.id, winnerId);
    addVotedPair(currentPair.painting1.id, loserId);

    setTimeout(() => {
      setCurrentPair(null);
      setFadeOut(false);
      setIsVoting(false);
    }, 200);
  };

  const handleResetPairs = () => {
    resetVotedPairs();
    setAllPairsVoted(false);
    setCurrentPair(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen p-4">
        <header className="max-w-6xl mx-auto mb-8">
          <div className="flex items-center justify-between mb-6">
            <Link to="/" className="text-text-secondary hover:text-text-primary transition-colors">
              ← Zpět
            </Link>
            <Link to="/results" className="text-accent hover:text-accent-hover transition-colors">
              Zobrazit výsledky
            </Link>
          </div>
          <div className="h-2 bg-bg-card rounded-full w-full max-w-md mx-auto loading-skeleton" />
        </header>
        <main className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <VotingCardSkeleton />
            <VotingCardSkeleton />
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-text-primary mb-4">Chyba při načítání</h2>
          <p className="text-text-secondary mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-accent hover:bg-accent-hover text-white font-semibold rounded-lg transition-colors"
          >
            Zkusit znovu
          </button>
        </div>
      </div>
    );
  }

  if (allPairsVoted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-6">🎉</div>
          <h2 className="text-2xl font-bold text-text-primary mb-4">
            Hlasovali jste pro všechny páry!
          </h2>
          <p className="text-text-secondary mb-6">
            Gratulujeme! Prošli jste všechny možné kombinace obrazů.
            Můžete začít znovu nebo si prohlédnout výsledky.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={handleResetPairs}
              className="px-6 py-3 bg-accent hover:bg-accent-hover text-white font-semibold rounded-lg transition-colors"
            >
              Hlasovat znovu
            </button>
            <Link
              to="/results"
              className="px-6 py-3 bg-bg-card hover:bg-border text-text-primary font-semibold rounded-lg border border-border transition-colors"
            >
              Zobrazit výsledky
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4">
      <header className="max-w-6xl mx-auto mb-8">
        <div className="flex items-center justify-between mb-6">
          <Link to="/" className="text-text-secondary hover:text-text-primary transition-colors">
            ← Zpět
          </Link>
          <Link to="/results" className="text-accent hover:text-accent-hover transition-colors">
            Zobrazit výsledky
          </Link>
        </div>
        <ProgressBar current={sessionVotes} total={VOTES_PER_SESSION} />
      </header>

      <main className="max-w-6xl mx-auto">
        <h2 className="text-center text-xl text-text-secondary mb-6">
          Který obraz se vám líbí více?
        </h2>

        {currentPair && (
          <div
            className={`grid grid-cols-1 md:grid-cols-2 gap-6 transition-opacity duration-200 ${
              fadeOut ? 'opacity-0' : 'opacity-100'
            }`}
          >
            <VotingCard
              painting={currentPair.painting1}
              onVote={handleVote}
              disabled={isVoting}
            />
            <VotingCard
              painting={currentPair.painting2}
              onVote={handleVote}
              disabled={isVoting}
            />
          </div>
        )}
      </main>
    </div>
  );
}

export default Voting;
