# Project: Art Voting Application

## Overview

This is a "Hot or NOT" style web application for famous paintings where users compare two artworks and vote for their preference. The app displays a global leaderboard of the most popular artworks.

**Project Type**: Full-stack web application
**Status**: Active development
**Target Platform**: Cloudflare (Workers + Pages + D1)

## Technology Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS (dark mode only)
- **State**: LocalStorage for voted pairs tracking
- **Hosting**: Cloudflare Pages

### Backend
- **Runtime**: Cloudflare Workers (serverless)
- **Framework**: Hono (lightweight web framework)
- **Database**: Cloudflare D1 (SQLite)
- **API**: RESTful JSON API

### Data Source
- 40+ curated paintings from WikiArt
- High-resolution images hosted externally
- Metadata includes: title, artist, year, style, genre

## Project Structure

```
nasprogram/
├── art-voting-prd.md          # Detailed product requirements document (Czech)
├── art-voting-app/
│   ├── README.md              # Setup and deployment instructions
│   ├── data/
│   │   ├── paintings.json     # Seed data with painting metadata
│   │   └── seed.sql           # SQL seed script
│   ├── frontend/              # React SPA
│   │   ├── src/
│   │   │   ├── components/    # React components
│   │   │   ├── hooks/         # Custom React hooks
│   │   │   │   ├── useLocalStorage.ts
│   │   │   │   └── usePaintings.ts
│   │   │   ├── types/         # TypeScript type definitions
│   │   │   └── utils/         # Helper functions
│   │   │       └── pairSelection.ts
│   │   ├── package.json
│   │   ├── vite.config.ts
│   │   ├── tailwind.config.js
│   │   └── tsconfig.json
│   └── worker/                # Cloudflare Worker API
│       ├── src/
│       │   └── index.ts       # Main worker entry point
│       ├── wrangler.toml      # Cloudflare configuration
│       ├── schema.sql         # Database schema
│       └── package.json
```

## Key Features

1. **Voting Flow**: Users compare two random paintings and select their preference
2. **Progress Tracking**: 10 votes per session before showing results
3. **Leaderboard**: Displays top 3 artworks by win percentage
4. **Smart Pair Selection**: Prevents showing the same pair twice using LocalStorage
5. **Artwork Details**: Modal with high-res images and WikiArt links
6. **Responsive Design**: Desktop (side-by-side) and mobile (stacked) layouts

## Database Schema

### Tables

**paintings**
- `id`: Primary key (auto-increment)
- `wikiart_id`: Unique identifier from WikiArt
- `title`: Artwork title
- `artist`: Artist name
- `year`: Year created
- `style`: Art movement/style
- `genre`: Genre classification
- `image_url`: Standard resolution image
- `image_url_high_res`: High resolution image
- `wins`: Total wins counter
- `total_votes`: Total votes participated
- `win_percentage`: Calculated percentage (wins/total_votes * 100)

**votes**
- `id`: Primary key (auto-increment)
- `painting_a_id`: First painting in comparison
- `painting_b_id`: Second painting in comparison
- `winner_id`: ID of winning painting
- `created_at`: Timestamp of vote

**Indexes**
- `idx_win_percentage`: For fast leaderboard queries
- `idx_votes_created`: For analytics and time-based queries

## API Endpoints

### GET `/api/paintings`
Returns all paintings with current statistics.

**Response:**
```json
{
  "paintings": [
    {
      "id": 1,
      "title": "Starry Night",
      "artist": "Vincent van Gogh",
      "year": 1889,
      "style": "Post-Impressionism",
      "genre": "Landscape",
      "imageUrl": "https://...",
      "imageUrlHighRes": "https://...",
      "winPercentage": 87.5,
      "totalVotes": 1248
    }
  ]
}
```

### POST `/api/vote`
Records a vote and updates statistics.

**Request:**
```json
{
  "paintingAId": 1,
  "paintingBId": 2,
  "winnerId": 1
}
```

**Response:**
```json
{
  "success": true,
  "updatedPaintings": {
    "winner": { "id": 1, "winPercentage": 87.6, "totalVotes": 1249 },
    "loser": { "id": 2, "winPercentage": 45.2, "totalVotes": 892 }
  }
}
```

### GET `/api/leaderboard?limit=3`
Returns top paintings sorted by win percentage.

## Development Workflow

### Local Development

**Backend:**
```bash
cd worker
npm install
wrangler d1 execute art-voting-db --local --file=./schema.sql
wrangler d1 execute art-voting-db --local --file=../data/seed.sql
wrangler dev  # Runs on http://localhost:8787
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev  # Runs on http://localhost:5173
```

### Deployment

**Deploy Worker:**
```bash
cd worker
wrangler deploy
```

**Deploy Frontend:**
```bash
cd frontend
npm run build
wrangler pages deploy dist
```

## Code Conventions

### TypeScript
- Strict mode enabled
- All components and functions should be typed
- Use interfaces for data structures
- Avoid `any` type

### React
- Functional components with hooks
- Custom hooks for shared logic (see `hooks/` directory)
- Component files use `.tsx` extension

### Styling
- Tailwind CSS utility classes
- Dark mode only design system
- Responsive breakpoints: mobile-first approach

### Color Palette
```css
--bg-primary: #0f0f0f
--bg-secondary: #1a1a1a
--bg-card: #262626
--text-primary: #f5f5f5
--text-secondary: #a3a3a3
--accent: #3b82f6
--accent-hover: #2563eb
--border: #404040
```

## LocalStorage Structure

```typescript
interface VotedPair {
  pair: string;      // format: "id1-id2" (smaller id first)
  votedAt: number;   // timestamp
}

interface LocalStorageData {
  votedPairs: VotedPair[];
  sessionVotes: number;
}
```

## Important Algorithms

### Pair Selection
- Randomly selects two different paintings
- Creates normalized pair key (smaller ID first): "1-2" not "2-1"
- Checks against LocalStorage to avoid duplicate pairs
- Max 100 attempts before fallback
- If all pairs voted, shows "all pairs completed" message

### Win Percentage Calculation
```typescript
winPercentage = (wins / totalVotes) * 100
```

## Cloudflare Free Tier Limits

- **Workers**: 100,000 requests/day
- **D1**: 5GB storage, 5M reads/day
- **Pages**: Unlimited requests
- **Bandwidth**: Unlimited

**Optimization Strategy:**
- Cache API responses (5 minutes)
- Batch statistics updates
- CDN caching for images

## Security Considerations

- CORS: Restricted to own domain
- Rate limiting: 100 votes/hour/IP (optional)
- Input validation on all endpoints
- SQL injection prevention via prepared statements
- No authentication required (anonymous voting)

## Future Enhancements (Roadmap)

- [ ] Filter by art style/period
- [ ] Personal leaderboard (user's preferences)
- [ ] Social media sharing
- [ ] Localization (EN/CZ)
- [ ] PWA support
- [ ] Animated confetti on completion
- [ ] "Did you know?" art facts
- [ ] Export results as image

## Testing

- Unit tests for API endpoints needed
- Integration tests for D1 operations needed
- E2E tests for voting flow needed
- Performance testing with Lighthouse
- Cross-browser testing required

## Known Issues / TODOs

- Image loading optimization (lazy loading, progressive)
- Prefetch next pair during voting
- Analytics tracking implementation
- Rate limiting on `/api/vote` endpoint
- Error handling improvements

## Claude Code Instructions

When working on this project:

1. **Read First**: Always read existing files before making changes
2. **TypeScript**: Maintain strict typing, no `any` types
3. **Consistency**: Follow existing patterns in the codebase
4. **Testing**: Add tests for new features
5. **Documentation**: Update this file if architecture changes
6. **PRD Reference**: Check `art-voting-prd.md` for detailed requirements
7. **Git**: Don't commit unless explicitly asked

### Common Tasks

**Adding a new painting:**
- Update `data/paintings.json`
- Run seed script to update database

**Modifying API endpoint:**
- Update `worker/src/index.ts`
- Test with `wrangler dev`

**Adding UI component:**
- Create in `frontend/src/components/`
- Use Tailwind for styling
- Ensure mobile responsiveness

**Database changes:**
- Update `worker/schema.sql`
- Create migration script if needed

## Resources

- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [Hono Documentation](https://hono.dev/)
- [Cloudflare D1 Guide](https://developers.cloudflare.com/d1/)
- [WikiArt](https://www.wikiart.org/) - Image source
- [Tailwind CSS](https://tailwindcss.com/) - Styling framework

## Contact & Context

- **Language**: Project documentation in Czech, code/comments in English
- **Target Audience**: General public interested in art
- **User Journey**: Vote → See results → Vote again
- **Success Metric**: Average 8+ votes per session, 70%+ completion rate
