import { useState, useEffect } from 'react';
import type { Painting, LeaderboardPainting } from '../types';

interface PaintingModalProps {
  painting: Painting | LeaderboardPainting | null;
  onClose: () => void;
}

function PaintingModal({ painting, onClose }: PaintingModalProps) {
  const [imageLoaded, setImageLoaded] = useState(false);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (painting) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [painting, onClose]);

  if (!painting) return null;

  const imageUrl = painting.imageUrlHighRes || painting.imageUrl;
  const wikiartUrl = `https://www.wikiart.org/en/${painting.artist.toLowerCase().replace(/\s+/g, '-')}/${painting.wikiartId}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-bg-card rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col md:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative md:w-2/3 bg-bg-secondary">
          {!imageLoaded && (
            <div className="absolute inset-0 loading-skeleton" />
          )}
          <img
            src={imageUrl}
            alt={painting.title}
            className={`w-full h-full object-contain max-h-[50vh] md:max-h-[80vh] transition-opacity duration-300 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            onLoad={() => setImageLoaded(true)}
          />
        </div>

        <div className="md:w-1/3 p-6 overflow-y-auto">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 md:static md:mb-4 w-8 h-8 flex items-center justify-center rounded-full bg-bg-secondary hover:bg-border text-text-secondary hover:text-text-primary transition-colors"
            aria-label="Zavřít"
          >
            ✕
          </button>

          <h2 className="text-2xl font-bold text-text-primary mb-2">
            {painting.title}
          </h2>
          <p className="text-lg text-text-secondary mb-4">
            {painting.artist}
          </p>

          <div className="space-y-3 text-sm">
            {painting.year && (
              <div className="flex justify-between">
                <span className="text-text-secondary">Rok:</span>
                <span className="text-text-primary">{painting.year}</span>
              </div>
            )}
            {painting.style && (
              <div className="flex justify-between">
                <span className="text-text-secondary">Styl:</span>
                <span className="text-text-primary">{painting.style}</span>
              </div>
            )}
            {painting.genre && (
              <div className="flex justify-between">
                <span className="text-text-secondary">Žánr:</span>
                <span className="text-text-primary">{painting.genre}</span>
              </div>
            )}

            {painting.totalVotes > 0 && (
              <>
                <hr className="border-border my-4" />
                <div className="flex justify-between">
                  <span className="text-text-secondary">Vítězství:</span>
                  <span className="text-green-400">
                    {painting.winPercentage.toFixed(1)}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary">Celkem hlasů:</span>
                  <span className="text-text-primary">
                    {painting.totalVotes.toLocaleString()}
                  </span>
                </div>
              </>
            )}
          </div>

          <a
            href={wikiartUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 block w-full py-3 px-4 bg-accent hover:bg-accent-hover text-white font-semibold rounded-lg text-center transition-colors"
          >
            Zobrazit na WikiArt →
          </a>
        </div>
      </div>
    </div>
  );
}

export default PaintingModal;
