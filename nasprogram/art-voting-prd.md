# PRD: Art Voting Application (Hot or NOT pro umění)

## 1. Přehled projektu

Webová aplikace typu "Hot or NOT" pro slavné obrazy, kde uživatelé porovnávají dva obrazy a vybírají, který se jim líbí více. Aplikace běží na Cloudflare (free tier) a zobrazuje globální žebříček nejoblíbenějších děl.

## 2. Technologický stack

### Frontend
- **React** (single-page application)
- **Tailwind CSS** pro styling (tmavý režim)
- **LocalStorage** pro tracking hlasovaných párů

### Backend
- **Cloudflare Workers** (serverless API)
- **Cloudflare D1** (SQLite databáze) pro ukládání hlasování a metadat obrazů
- **Statický hosting** přes Cloudflare Pages

### Datové zdroje
- **WikiArt API** nebo statická data z WikiArt pro metadata
- Obrázky načítané z externích URL (vysoká kvalita)

## 3. Datová struktura

### 3.1 Databázová schémata (D1)

```sql
-- Tabulka obrazů
CREATE TABLE paintings (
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
CREATE TABLE votes (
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
CREATE INDEX idx_win_percentage ON paintings(win_percentage DESC);
CREATE INDEX idx_votes_created ON votes(created_at);
```

### 3.2 LocalStorage struktura

```typescript
interface VotedPair {
  pair: string; // format: "id1-id2" (vždy menší id první)
  votedAt: number; // timestamp
}

interface LocalStorageData {
  votedPairs: VotedPair[];
  sessionVotes: number; // počet hlasování v aktuální session
}
```

## 4. Funkční požadavky

### 4.1 Výběr obrazů (Top 100 z WikiArt)

**Kritéria:**
- Malby vytvořené po roce 1850
- Top 100 nejznámějších/nejoblíbenějších děl z WikiArt
- Pouze malby (ne sochy, fotografie, atd.)

**Příklady umělců a období:**
- Impresionismus: Monet, Renoir, Degas
- Post-impresionismus: Van Gogh, Gauguin, Cézanne
- Modernismus: Picasso, Matisse, Kandinsky
- Surrealismus: Dalí, Magritte
- Expresionismus: Munch, Klimt
- Pop Art: Warhol, Lichtenstein

### 4.2 Hlasovací flow

1. **Úvodní obrazovka**
   - Nadpis aplikace
   - Krátký popis (1-2 věty)
   - Tlačítko "Začít hlasovat"
   - Odkaz na žebříček (viditelný vždy)

2. **Hlasovací obrazovka**
   - Dva obrazy vedle sebe (responsive: nad sebou na mobilu)
   - Každý obraz zobrazuje:
     - Obrázek (vysoká kvalita)
     - Tlačítko "Tento obraz" nebo "❤️" pro hlasování
   - Progress bar: "Hlasování X/10"
   - Tlačítko "Zobrazit výsledky" (kdykoliv)
   
3. **Po kliknutí na obraz**
   - Krátká animace (fade out/in)
   - Zobrazí se nový pár obrazů
   - Aktualizuje se progress bar

4. **Po 10 hlasováních**
   - Automatické přesměrování na výsledky
   - Gratulace (např. "Skvělé! Podívejte se na nejoblíbenější obrazy")

### 4.3 Výsledková obrazovka

**Zobrazení:**
- Top 3 nejlépe hodnocené obrazy (podle win percentage)
- Pro každý obraz:
  - Velký náhled obrazu
  - Název díla
  - Jméno umělce
  - Rok vytvoření
  - Styl/žánr
  - Win percentage (např. "87% vítězství")
  - Celkový počet hlasování
- Tlačítko "Hlasovat znovu"

**Detail obrazu (modal):**
- Kliknutím na obraz v žebříčku se otevře modal s:
  - Velký obrázek (high-res)
  - Kompletní metadata
  - Odkaz na WikiArt (nové okno)

### 4.4 Algoritmus výběru párů

```typescript
function selectRandomPair(allPaintings, votedPairs) {
  let attempts = 0;
  const maxAttempts = 100;
  
  while (attempts < maxAttempts) {
    // Náhodný výběr dvou různých obrazů
    const painting1 = allPaintings[random(0, allPaintings.length)];
    const painting2 = allPaintings[random(0, allPaintings.length)];
    
    if (painting1.id === painting2.id) continue;
    
    // Vytvoř normalizovaný klíč páru (menší id první)
    const pairKey = [painting1.id, painting2.id].sort().join('-');
    
    // Zkontroluj, jestli uživatel už tento pár nehlasoval
    if (!votedPairs.includes(pairKey)) {
      return { painting1, painting2, pairKey };
    }
    
    attempts++;
  }
  
  // Fallback: všechny páry byly použity, reset LocalStorage
  return null; // Frontend zobrazí "Hlasovali jste pro všechny možné páry!"
}
```

### 4.5 Výpočet win percentage

```typescript
function calculateWinPercentage(wins: number, totalVotes: number): number {
  if (totalVotes === 0) return 0;
  return (wins / totalVotes) * 100;
}
```

## 5. API Endpointy (Cloudflare Workers)

### 5.1 GET `/api/paintings`
**Účel:** Získat všechny obrazy pro frontend

**Response:**
```json
{
  "paintings": [
    {
      "id": 1,
      "title": "Hvězdná noc",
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

### 5.2 POST `/api/vote`
**Účel:** Zaznamenat hlasování

**Request body:**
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
    "winner": {
      "id": 1,
      "winPercentage": 87.6,
      "totalVotes": 1249
    },
    "loser": {
      "id": 2,
      "winPercentage": 45.2,
      "totalVotes": 892
    }
  }
}
```

**Validace:**
- Oba obrazy existují v databázi
- winnerId je jeden z paintingAId nebo paintingBId
- (Optional) Rate limiting: max 100 hlasování za hodinu z jedné IP

### 5.3 GET `/api/leaderboard`
**Účel:** Získat top obrazy

**Query params:**
- `limit` (default: 3, max: 20)

**Response:**
```json
{
  "leaderboard": [
    {
      "id": 1,
      "title": "Hvězdná noc",
      "artist": "Vincent van Gogh",
      "year": 1889,
      "style": "Post-Impressionism",
      "genre": "Landscape",
      "imageUrl": "https://...",
      "imageUrlHighRes": "https://...",
      "winPercentage": 87.5,
      "totalVotes": 1248,
      "rank": 1
    }
  ]
}
```

## 6. UI/UX specifikace

### 6.1 Design principy
- **Tmavý režim:** Výchozí a jediný režim
- **Minimalistický:** Zaměření na obrazy, ne na UI
- **Responzivní:** Desktop (obrazy vedle sebe) / Mobile (obrazy nad sebou)
- **Rychlý:** Okamžité načítání, prefetch dalšího páru

### 6.2 Barevná paleta (tmavý režim)
```css
:root {
  --bg-primary: #0f0f0f;
  --bg-secondary: #1a1a1a;
  --bg-card: #262626;
  --text-primary: #f5f5f5;
  --text-secondary: #a3a3a3;
  --accent: #3b82f6;
  --accent-hover: #2563eb;
  --border: #404040;
}
```

### 6.3 Typografie
- **Nadpisy:** Inter nebo system font, bold
- **Body text:** Inter nebo system font, regular
- **Metadata:** Menší velikost, text-secondary

### 6.4 Komponenty

#### Voting Card
```
┌─────────────────────────────────┐
│                                 │
│      [High-res Image]           │
│         (占据主要空间)           │
│                                 │
├─────────────────────────────────┤
│  Název díla                     │
│  Umělec, Rok                    │
│  [❤️ Líbí se mi více]          │
└─────────────────────────────────┘
```

#### Leaderboard Card
```
┌─────────────────────────────────┐
│  🥇 1. místo                     │
├─────────────────────────────────┤
│      [Image]                    │
│                                 │
│  Hvězdná noc                    │
│  Vincent van Gogh • 1889        │
│  Post-Impressionism             │
│                                 │
│  ✓ 87.5% vítězství              │
│  📊 1,248 hlasování              │
└─────────────────────────────────┘
```

### 6.5 Animace
- Fade-out při hlasování: 200ms
- Fade-in nového páru: 300ms
- Hover efekty na tlačítkách: scale(1.05)
- Loading skeleton pro obrázky

## 7. Data seeding

### 7.1 Získání top 100 obrazů z WikiArt

**Přístup:**
1. Manuální kurátorování pomocí WikiArt "Most Popular Paintings"
2. Filtrace: pouze malby po roce 1850
3. Export metadat do JSON
4. Seed script pro D1 databázi

**Požadovaná metadata pro každý obraz:**
```json
{
  "wikiartId": "starry-night-1889",
  "title": "Hvězdná noc",
  "artist": "Vincent van Gogh",
  "year": 1889,
  "style": "Post-Impressionism",
  "genre": "Landscape",
  "imageUrl": "https://uploads8.wikiart.org/images/vincent-van-gogh/starry-night-1889.jpg",
  "imageUrlHighRes": "https://uploads8.wikiart.org/00142/images/vincent-van-gogh/starry-night-1889.jpg!Large.jpg"
}
```

### 7.2 Seed script
```bash
# wrangler d1 execute DB --file=./seed.sql
```

## 8. Deployment na Cloudflare

### 8.1 Struktura projektu
```
art-voting-app/
├── frontend/          # React SPA
│   ├── src/
│   ├── public/
│   └── package.json
├── worker/            # Cloudflare Worker
│   ├── src/
│   │   └── index.ts
│   └── wrangler.toml
├── data/
│   └── paintings.json # Top 100 obrazů s metadaty
└── README.md
```

### 8.2 wrangler.toml konfigurace
```toml
name = "art-voting-api"
main = "src/index.ts"
compatibility_date = "2024-01-01"

[[d1_databases]]
binding = "DB"
database_name = "art-voting-db"
database_id = "xxx-xxx-xxx"

[vars]
ENVIRONMENT = "production"
```

### 8.3 Deploy steps
```bash
# 1. Deploy Worker
cd worker
wrangler deploy

# 2. Create D1 database
wrangler d1 create art-voting-db

# 3. Run migrations
wrangler d1 execute art-voting-db --file=./schema.sql
wrangler d1 execute art-voting-db --file=./seed.sql

# 4. Deploy Frontend
cd frontend
npm run build
wrangler pages deploy dist
```

## 9. Non-functional requirements

### 9.1 Performance
- Time to First Byte (TTFB): < 200ms
- Largest Contentful Paint (LCP): < 2.5s
- First Input Delay (FID): < 100ms
- Image loading: Progressive / lazy loading
- Prefetch: Další pár obrazů během hlasování

### 9.2 Cloudflare Free Tier limity
- **Workers:** 100,000 requestů/den
- **D1:** 5 GB storage, 5 milionů řádků čtení/den
- **Pages:** Unlimited requests
- **Bandwidth:** Unlimited

**Optimalizace:**
- Cache API responses (5 minut)
- Batch updates pro statistiky
- CDN cache pro obrázky

### 9.3 Bezpečnost
- CORS: Pouze vlastní doména
- Rate limiting: 100 hlasování/hodina/IP
- Input validace na všech endpointech
- SQL injection prevence (prepared statements)

## 10. Future enhancements (v1.1+)

- [ ] Filtrování podle stylu/období
- [ ] Osobní žebříček (co se líbilo mně)
- [ ] Sdílení na sociální sítě
- [ ] Lokalizace (EN/CZ)
- [ ] PWA podpora
- [ ] Dark/Light mode toggle
- [ ] Animovaný konfetti při dokončení
- [ ] "Did you know?" fakta o obrazech
- [ ] Export osobních výsledků jako obrázek

## 11. Success metrics

### KPIs
- Průměrný počet hlasování na session: > 8
- Completion rate (dokončí 10 hlasování): > 70%
- Bounce rate: < 40%
- Čas na stránce: > 2 minuty

### Analytics tracking
- Počet session
- Počet hlasování celkem
- Nejpopulárnější obrazy
- Drop-off rate po X hlasováních

## 12. Testing checklist

- [ ] Unit testy pro API endpointy
- [ ] Integration testy pro D1 operace
- [ ] E2E testy pro voting flow
- [ ] Responzivita na mobile/desktop
- [ ] Performance testing (Lighthouse)
- [ ] Cross-browser testing
- [ ] Rate limiting funkčnost
- [ ] LocalStorage persistence

## 13. Documentation

### Pro uživatele
- README.md s instrukcemi pro local development
- Deployment guide

### Pro vývojáře
- API dokumentace (OpenAPI/Swagger)
- Databázové schéma
- Architektura diagramy

---

## Poznámky pro Claude Code

**Priorita implementace:**
1. ✅ Vytvoř databázové schéma a seed data (top 100 obrazů)
2. ✅ Implementuj Cloudflare Worker s API endpointy
3. ✅ Vytvoř React frontend s voting flow
4. ✅ Implementuj LocalStorage tracking
5. ✅ Přidej leaderboard
6. ✅ Styling (tmavý režim, responzivní)
7. ✅ Testing & deployment

**Technické poznámky:**
- Použij TypeScript pro type safety
- Obrázky z WikiArt často mají různé velikosti → použij CSS object-fit
- Prefetch další pár obrazů pomocí `<link rel="prefetch">`
- Image loading: použij placeholder blur během načítání
- Consider using WikiArt CDN URLs pro vysokou kvalitu

**Cloudflare specifika:**
- Využij Workers KV jako cache layer (optional)
- D1 má eventual consistency → OK pro tento use case
- Pages deployment automaticky z Git repozitáře
