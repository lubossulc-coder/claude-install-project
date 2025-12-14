import { Hono } from 'hono';
import { cors } from 'hono/cors';

type Bindings = {
  DB: D1Database;
  ENVIRONMENT: string;
};

interface Painting {
  id: number;
  wikiart_id: string;
  title: string;
  artist: string;
  year: number | null;
  style: string | null;
  genre: string | null;
  image_url: string;
  image_url_high_res: string | null;
  wins: number;
  total_votes: number;
  win_percentage: number;
}

interface VoteRequest {
  paintingAId: number;
  paintingBId: number;
  winnerId: number;
}

const app = new Hono<{ Bindings: Bindings }>();

// CORS middleware
app.use('*', cors({
  origin: ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'],
  allowMethods: ['GET', 'POST', 'OPTIONS'],
  allowHeaders: ['Content-Type'],
}));

// Health check
app.get('/', (c) => {
  return c.json({ status: 'ok', message: 'Art Voting API' });
});

// GET /api/paintings - Get all paintings
app.get('/api/paintings', async (c) => {
  try {
    const { results } = await c.env.DB.prepare(
      'SELECT * FROM paintings ORDER BY id'
    ).all<Painting>();

    const paintings = results.map((p) => ({
      id: p.id,
      wikiartId: p.wikiart_id,
      title: p.title,
      artist: p.artist,
      year: p.year,
      style: p.style,
      genre: p.genre,
      imageUrl: p.image_url,
      imageUrlHighRes: p.image_url_high_res,
      winPercentage: p.win_percentage,
      totalVotes: p.total_votes,
    }));

    return c.json({ paintings });
  } catch (error) {
    console.error('Error fetching paintings:', error);
    return c.json({ error: 'Failed to fetch paintings' }, 500);
  }
});

// POST /api/vote - Record a vote
app.post('/api/vote', async (c) => {
  try {
    const body = await c.req.json<VoteRequest>();
    const { paintingAId, paintingBId, winnerId } = body;

    // Validation
    if (!paintingAId || !paintingBId || !winnerId) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    if (winnerId !== paintingAId && winnerId !== paintingBId) {
      return c.json({ error: 'winnerId must be one of the painting IDs' }, 400);
    }

    const loserId = winnerId === paintingAId ? paintingBId : paintingAId;

    // Check if paintings exist
    const winnerPainting = await c.env.DB.prepare(
      'SELECT id FROM paintings WHERE id = ?'
    ).bind(winnerId).first<{ id: number }>();

    const loserPainting = await c.env.DB.prepare(
      'SELECT id FROM paintings WHERE id = ?'
    ).bind(loserId).first<{ id: number }>();

    if (!winnerPainting || !loserPainting) {
      return c.json({ error: 'One or both paintings not found' }, 404);
    }

    // Insert vote record
    await c.env.DB.prepare(
      'INSERT INTO votes (painting_a_id, painting_b_id, winner_id) VALUES (?, ?, ?)'
    ).bind(paintingAId, paintingBId, winnerId).run();

    // Update winner stats
    await c.env.DB.prepare(`
      UPDATE paintings
      SET wins = wins + 1,
          total_votes = total_votes + 1,
          win_percentage = CAST((wins + 1) AS REAL) / CAST((total_votes + 1) AS REAL) * 100
      WHERE id = ?
    `).bind(winnerId).run();

    // Update loser stats
    await c.env.DB.prepare(`
      UPDATE paintings
      SET total_votes = total_votes + 1,
          win_percentage = CAST(wins AS REAL) / CAST((total_votes + 1) AS REAL) * 100
      WHERE id = ?
    `).bind(loserId).run();

    // Fetch updated paintings
    const updatedWinner = await c.env.DB.prepare(
      'SELECT id, win_percentage, total_votes FROM paintings WHERE id = ?'
    ).bind(winnerId).first<{ id: number; win_percentage: number; total_votes: number }>();

    const updatedLoser = await c.env.DB.prepare(
      'SELECT id, win_percentage, total_votes FROM paintings WHERE id = ?'
    ).bind(loserId).first<{ id: number; win_percentage: number; total_votes: number }>();

    return c.json({
      success: true,
      updatedPaintings: {
        winner: {
          id: updatedWinner?.id,
          winPercentage: updatedWinner?.win_percentage,
          totalVotes: updatedWinner?.total_votes,
        },
        loser: {
          id: updatedLoser?.id,
          winPercentage: updatedLoser?.win_percentage,
          totalVotes: updatedLoser?.total_votes,
        },
      },
    });
  } catch (error) {
    console.error('Error recording vote:', error);
    return c.json({ error: 'Failed to record vote' }, 500);
  }
});

// GET /api/leaderboard - Get top paintings
app.get('/api/leaderboard', async (c) => {
  try {
    const limitParam = c.req.query('limit');
    const limit = Math.min(Math.max(parseInt(limitParam || '3', 10), 1), 20);

    const { results } = await c.env.DB.prepare(`
      SELECT * FROM paintings
      WHERE total_votes > 0
      ORDER BY win_percentage DESC, total_votes DESC
      LIMIT ?
    `).bind(limit).all<Painting>();

    const leaderboard = results.map((p, index) => ({
      id: p.id,
      wikiartId: p.wikiart_id,
      title: p.title,
      artist: p.artist,
      year: p.year,
      style: p.style,
      genre: p.genre,
      imageUrl: p.image_url,
      imageUrlHighRes: p.image_url_high_res,
      winPercentage: p.win_percentage,
      totalVotes: p.total_votes,
      rank: index + 1,
    }));

    return c.json({ leaderboard });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return c.json({ error: 'Failed to fetch leaderboard' }, 500);
  }
});

export default app;
