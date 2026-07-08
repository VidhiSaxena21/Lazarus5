# SolarShield AI

Explainable AI Dashboard for Aditya-L1 Solar Flare Prediction — a NASA mission-control style dashboard with real-time WebSocket streaming of simulated solar data, AI predictions, and SHAP-like feature explanations.

## Run it

```bash
npm install
npm run dev
```

This starts:
- the API server (Express + WebSocket) on `http://localhost:3001`
- the React frontend (Vite) on `http://localhost:5173`

Open **http://localhost:5173** in your browser. The frontend automatically proxies `/api` and `/ws` requests to the backend, so no extra configuration is needed.

## Production build

```bash
npm run build
npm start
```

`npm run build` builds the static frontend into `client/dist` and compiles the server into `server/dist`. `npm start` only runs the API server — to serve the built frontend in production, add static-file serving to `server/src/app.ts` pointing at `client/dist`, or host the two separately (frontend behind a static host / CDN, backend as a Node service).

## Stack

- **Frontend:** React 19 + TailwindCSS v4 + Framer Motion + Recharts
- **Backend:** Express 5 + `ws` (WebSocket)
- No database — the backend runs a deterministic solar simulation engine in memory (quiet → rising → active → pre-flare → flare → recovery cycle).

## Project structure

```
solarshield-standalone/
├── client/              # React + Vite frontend
│   └── src/
│       ├── components/  # Dashboard panels (graphs, prediction core, timeline, etc.)
│       └── hooks/        # useApi.ts — polling fetch hooks for REST endpoints
└── server/              # Express API + WebSocket server
    └── src/
        ├── routes/       # /api/* routes
        └── services/     # Solar simulation, prediction, timeline, status, history
```

## API

- `GET /api/live-data` — current reading + 30-min rolling series + current phase
- `GET /api/prediction` — flare probability, class, lead time, risk
- `GET /api/explanation` — SHAP-like feature importances driving the prediction
- `GET /api/timeline` — recent solar event timeline
- `GET /api/history` — 24-hour historical probability + X-ray flux
- `WS /ws/live` — streams one new reading + prediction per second
