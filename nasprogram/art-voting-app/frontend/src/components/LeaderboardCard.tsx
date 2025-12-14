import { useState } from 'react';
import type { LeaderboardPainting } from '../types';

interface LeaderboardCardProps {
  painting: LeaderboardPainting;
  onClick?: () => void;
}

const rankEmojis: Record<number, string> = {
  1: '🥇',
  2: '🥈',
  3: '🥉',
};

function LeaderboardCard({ painting, onClick }: LeaderboardCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const rankEmoji = rankEmojis[painting.rank] || `#${painting.rank}`;

  return (
    <div
      className="bg-bg-card rounded-xl overflow-hidden cursor-pointer transition-transform duration-200 hover:scale-[1.02]"
      onClick={onClick}
    >
      <div className="bg-bg-secondary px-4 py-2 flex items-center gap-2">
        <span className="text-2xl">{rankEmoji}</span>
        <span className="text-text-primary font-semibold">
          {painting.rank}. místo
        </span>
      </div>

      <div className="relative aspect-square bg-bg-secondary overflow-hidden">
        {!imageLoaded && !imageError && (
          <div className="absolute inset-0 loading-skeleton" />
        )}
        {imageError ? (
          <div className="absolute inset-0 flex items-center justify-center text-text-secondary">
            <span>Obrázek nelze načíst</span>
          </div>
        ) : (
          <img
            src={painting.imageUrl}
            alt={painting.title}
            className={`w-full h-full object-cover transition-opacity duration-300 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageError(true)}
            loading="lazy"
          />
        )}
      </div>

      <div className="p-4">
        <h3 className="text-lg font-semibold text-text-primary mb-1 line-clamp-2">
          {painting.title}
        </h3>
        <p className="text-text-secondary text-sm mb-1">
          {painting.artist} • {painting.year}
        </p>
        <p className="text-text-secondary text-xs mb-4">
          {painting.style}
        </p>

        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1 text-green-400">
            <span>✓</span>
            <span>{painting.winPercentage.toFixed(1)}% vítězství</span>
          </div>
          <div className="flex items-center gap-1 text-text-secondary">
            <span>📊</span>
            <span>{painting.totalVotes.toLocaleString()} hlasování</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LeaderboardCard;
