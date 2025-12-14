interface LoadingSkeletonProps {
  className?: string;
}

function LoadingSkeleton({ className = '' }: LoadingSkeletonProps) {
  return (
    <div className={`loading-skeleton rounded-lg ${className}`} />
  );
}

export function VotingCardSkeleton() {
  return (
    <div className="bg-bg-card rounded-xl overflow-hidden">
      <LoadingSkeleton className="w-full aspect-[4/3]" />
      <div className="p-4 space-y-3">
        <LoadingSkeleton className="h-6 w-3/4" />
        <LoadingSkeleton className="h-4 w-1/2" />
        <LoadingSkeleton className="h-12 w-full mt-4" />
      </div>
    </div>
  );
}

export function LeaderboardCardSkeleton() {
  return (
    <div className="bg-bg-card rounded-xl overflow-hidden">
      <LoadingSkeleton className="h-8 w-full" />
      <LoadingSkeleton className="w-full aspect-square" />
      <div className="p-4 space-y-3">
        <LoadingSkeleton className="h-6 w-3/4" />
        <LoadingSkeleton className="h-4 w-1/2" />
        <LoadingSkeleton className="h-4 w-1/3" />
        <div className="flex gap-4 mt-4">
          <LoadingSkeleton className="h-4 w-20" />
          <LoadingSkeleton className="h-4 w-24" />
        </div>
      </div>
    </div>
  );
}

export default LoadingSkeleton;
