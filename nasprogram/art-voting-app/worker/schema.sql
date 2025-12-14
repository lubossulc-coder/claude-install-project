-- Art Voting Database Schema

-- Tabulka obrazů
CREATE TABLE IF NOT EXISTS paintings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  wikiart_id TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  artist TEXT NOT NULL,
  year INTEGER,
  style TEXT,
  genre TEXT,
  image_url TEXT NOT NULL,
  image_url_high_res TEXT,
  wins INTEGER DEFAULT 0,
  total_votes INTEGER DEFAULT 0,
  win_percentage REAL DEFAULT 0
);

-- Tabulka hlasování (pro globální statistiky)
CREATE TABLE IF NOT EXISTS votes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  painting_a_id INTEGER NOT NULL,
  painting_b_id INTEGER NOT NULL,
  winner_id INTEGER NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (painting_a_id) REFERENCES paintings(id),
  FOREIGN KEY (painting_b_id) REFERENCES paintings(id),
  FOREIGN KEY (winner_id) REFERENCES paintings(id)
);

-- Index pro rychlejší dotazy
CREATE INDEX IF NOT EXISTS idx_win_percentage ON paintings(win_percentage DESC);
CREATE INDEX IF NOT EXISTS idx_votes_created ON votes(created_at);
