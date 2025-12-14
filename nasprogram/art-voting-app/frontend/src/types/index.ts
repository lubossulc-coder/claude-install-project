export interface Painting {
  id: number;
  wikiartId: string;
  title: string;
  artist: string;
  year: number | null;
  style: string | null;
  genre: string | null;
  imageUrl: string;
  imageUrlHighRes: string | null;
  winPercentage: number;
  totalVotes: number;
}

export interface LeaderboardPainting extends Painting {
  rank: number;
}

export interface VotedPair {
  pair: string;
  votedAt: number;
}

export interface LocalStorageData {
  votedPairs: VotedPair[];
  sessionVotes: number;
}

export interface VoteResponse {
  success: boolean;
  updatedPaintings: {
    winner: {
      id: number;
      winPercentage: number;
      totalVotes: number;
    };
    loser: {
      id: number;
      winPercentage: number;
      totalVotes: number;
    };
  };
}

export interface PaintingsResponse {
  paintings: Painting[];
}

export interface LeaderboardResponse {
  leaderboard: LeaderboardPainting[];
}
