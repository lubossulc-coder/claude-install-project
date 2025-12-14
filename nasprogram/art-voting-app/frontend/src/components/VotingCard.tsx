import { useState } from 'react';
import type { Painting } from '../types';

interface VotingCardProps {
  painting: Painting;
  onVote: (paintingId: number) => void;
  disabled?: boolean;
}

function VotingCard({ painting, onVote, disabled = false }: VotingCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  return (
    <div className="bg-bg-card rounded-xl overflow-hidden transition-transform duration-200 hover:scale-[1.02]">
      <div className="relative aspect-[4/3] bg-bg-secondary overflow-hidden">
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
        <h3 className="text-lg font-semibold text-text-primary mb-1 line-clamp-1">
          {painting.title}
        </h3>
        <p className="text-text-secondary text-sm mb-4">
          {painting.artist}
          {painting.year && ` • ${painting.year}`}
        </p>

        <button
          onClick={() => onVote(painting.id)}
          disabled={disabled}
          className="w-full py-3 px-4 bg-accent hover:bg-accent-hover disabled:bg-border disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all duration-200 hover:scale-105 disabled:hover:scale-100 flex items-center justify-center gap-2"
        >
          <span className="text-xl">❤️</span>
          <span>Líbí se mi více</span>
        </button>
      </div>
    </div>
  );
}

export default VotingCard;
