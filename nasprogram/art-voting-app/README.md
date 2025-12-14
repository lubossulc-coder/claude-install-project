# Art Voting - Hot or NOT pro umění

Webová aplikace typu "Hot or NOT" pro slavné obrazy. Uživatelé porovnávají dva obrazy a vybírají, který se jim líbí více.

## Technologie

- **Frontend**: React, TypeScript, Tailwind CSS, Vite
- **Backend**: Cloudflare Workers, Hono, D1 (SQLite)
- **Data**: 40 kurátorovaných obrazů z WikiArt

## Struktura projektu

```
art-voting-app/
├── frontend/     # React SPA
├── worker/       # Cloudflare Worker API
└── data/         # Seed data (paintings.json, seed.sql)
```

## Lokální vývoj

### Požadavky

- Node.js 18+
- npm nebo pnpm
- Wrangler CLI (`npm install -g wrangler`)

### 1. Spuštění Backend (Worker API)

```bash
cd worker
npm install

# Inicializace lokální D1 databáze
wrangler d1 execute art-voting-db --local --file=./schema.sql
wrangler d1 execute art-voting-db --local --file=../data/seed.sql

# Spuštění dev serveru
wrangler dev
```

API běží na `http://localhost:8787`

### 2. Spuštění Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend běží na `http://localhost:5173`

## API Endpointy

| Endpoint | Metoda | Popis |
|----------|--------|-------|
| `/api/paintings` | GET | Všechny obrazy |
| `/api/vote` | POST | Zaznamenání hlasu |
| `/api/leaderboard` | GET | Top obrazy (?limit=3) |

### POST /api/vote

```json
{
  "paintingAId": 1,
  "paintingBId": 2,
  "winnerId": 1
}
```

## Funkce

- **Hlasování**: Porovnávání dvou náhodných obrazů
- **Progress**: Sledování počtu hlasování (10 na session)
- **Žebříček**: Top 3 nejoblíbenější obrazy
- **LocalStorage**: Pamatuje si hlasované páry
- **Responzivní design**: Tmavý režim, mobile-friendly
- **Detail obrazu**: Modal s high-res obrázkem a odkaz na WikiArt

## Produkční deployment

```bash
# Vytvoření D1 databáze na Cloudflare
wrangler d1 create art-voting-db

# Aktualizace database_id ve wrangler.toml

# Deploy Worker
cd worker
wrangler deploy

# Build a deploy Frontend
cd frontend
npm run build
wrangler pages deploy dist
```
