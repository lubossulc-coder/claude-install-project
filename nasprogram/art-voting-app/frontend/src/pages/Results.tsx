import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import LeaderboardCard from '../components/LeaderboardCard';
import PaintingModal from '../components/PaintingModal';
import { LeaderboardCardSkeleton } from '../components/LoadingSkeleton';
import type { LeaderboardPainting, LeaderboardResponse } from '../types';

function Results() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardPainting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPainting, setSelectedPainting] = useState<LeaderboardPainting | null>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        setLoading(true);
        const limit = showAll ? 20 : 3;
        const response = await fetch(`/api/leaderboard?limit=${limit}`);
        if (!response.ok) {
          throw new Error('Failed to fetch leaderboard');
        }
        const data: LeaderboardResponse = await response.json();
        setLeaderboard(data.leaderboard);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, [showAll]);

  if (loading && leaderboard.length === 0) {
    return (
      <div className="min-h-screen p-4">
        <header className="max-w-6xl mx-auto mb-8">
          <div className="flex items-center justify-between mb-6">
            <Link to="/" className="text-text-secondary hover:text-text-primary transition-colors">
              ← Domů
            </Link>
            <Link to="/vote" className="text-accent hover:text-accent-hover transition-colors">
              Hlasovat znovu
            </Link>
          </div>
          <h1 className="text-3xl font-bold text-center text-text-primary">
            Nejoblíbenější obrazy
          </h1>
        </header>
        <main className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <LeaderboardCardSkeleton />
            <LeaderboardCardSkeleton />
            <LeaderboardCardSkeleton />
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

  if (leaderboard.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-6">🗳️</div>
          <h2 className="text-2xl font-bold text-text-primary mb-4">
            Zatím žádné hlasy
          </h2>
          <p className="text-text-secondary mb-6">
            Buďte první, kdo bude hlasovat pro své oblíbené obrazy!
          </p>
          <Link
            to="/vote"
            className="inline-block px-8 py-4 bg-accent hover:bg-accent-hover text-white font-semibold rounded-lg transition-colors"
          >
            Začít hlasovat
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4">
      <header className="max-w-6xl mx-auto mb-8">
        <div className="flex items-center justify-between mb-6">
          <Link to="/" className="text-text-secondary hover:text-text-primary transition-colors">
            ← Domů
          </Link>
          <Link to="/vote" className="text-accent hover:text-accent-hover transition-colors">
            Hlasovat znovu
          </Link>
        </div>
        <h1 className="text-3xl font-bold text-center text-text-primary mb-2">
          Nejoblíbenější obrazy
        </h1>
        <p className="text-center text-text-secondary">
          Klikněte na obraz pro zobrazení detailu
        </p>
      </header>

      <main className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {leaderboard.map((painting) => (
            <LeaderboardCard
              key={painting.id}
              painting={painting}
              onClick={() => setSelectedPainting(painting)}
            />
          ))}
        </div>

        {!showAll && leaderboard.length >= 3 && (
          <div className="text-center mt-8">
            <button
              onClick={() => setShowAll(true)}
              className="px-6 py-3 bg-bg-card hover:bg-border text-text-primary font-semibold rounded-lg border border-border transition-colors"
            >
              Zobrazit více obrazů
            </button>
          </div>
        )}

        <div className="text-center mt-12">
          <Link
            to="/vote"
            className="inline-block px-8 py-4 bg-accent hover:bg-accent-hover text-white font-semibold rounded-lg text-lg transition-all duration-200 hover:scale-105"
          >
            Hlasovat znovu
          </Link>
        </div>
      </main>

      <PaintingModal
        painting={selectedPainting}
        onClose={() => setSelectedPainting(null)}
      />
    </div>
  );
}

export default Results;
