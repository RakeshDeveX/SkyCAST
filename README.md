# SkyCAST

**SkyCAST** is a live, iOS-inspired dark-theme weather web application built with React, Vite, TypeScript, Tailwind CSS, Lucide React, and Recharts. Every metric is fetched live from Open-Meteo APIs with zero API keys and zero placeholder data.

## Features

- **Live Global Weather**: Current temperature, feels-like temperature, WMO weather condition & animated icon, humidity, wind speed & compass direction, sea-level pressure, visibility, cloud cover, UV index, and precipitation.
- **24-Hour Forecast**: Horizontally scrollable hourly strip paired with a smooth Recharts temperature area chart.
- **7-Day Outlook**: Daily icons, rain probability, low/high temperatures, and proportional iOS-style temperature range bars.
- **Air Quality (US AQI)**: EPA category badge, scale bar, health guidance, and PM2.5, PM10, O₃, and NO₂ readings.
- **Sunrise & Sunset**: Daylight duration and solar horizon arc positioned to the city's local time.
- **Smart Search & Geolocation**: Debounced Open-Meteo city search with keyboard navigation, browser geolocation on load (with graceful fallback), and `localStorage` persistence for saved/recent cities and `°C/°F` & `km/h/mph` preferences.
- **Auto-Refresh & Resilience**: AbortController request cancellation, short-TTL in-memory caching, 10-minute auto-refresh, manual refresh button, loading skeletons, and offline/error states.
- **Typography**: Styled exclusively in `"Times New Roman", Times, serif` across all UI elements and Recharts SVG charts.

## Project Structure

```text
src/
├── components/   # Modular glassmorphic UI cards, search bar, charts, skeletons
├── hooks/        # useWeather, useLocalTime, useDebounce, useOnlineStatus
├── services/     # Open-Meteo Forecast, Air Quality, Geocoding & localStorage
├── types/        # Strictly typed API and domain interfaces
├── utils/        # WMO code mapping, formatters, dynamic weather themes
├── App.tsx       # Responsive dashboard layout & state orchestration
├── index.css     # Tailwind layers, glassmorphism styles, Times New Roman rules
└── main.tsx      # Application entry point
```

## Getting Started

### Prerequisites

- Node.js 18+ (recommended: Node.js 20 LTS)
- npm 9+

### 1. Install Dependencies

```bash
npm install
```

### 2. Run Locally

```bash
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### 3. Type-Check & Build for Production

```bash
npm run build
```

Preview the production bundle locally:

```bash
npm run preview
```

## Deploying

### Deploy to Vercel

1. Push the project to a GitHub, GitLab, or Bitbucket repository (or install the Vercel CLI: `npm i -g vercel`).
2. Import the repository in [Vercel](https://vercel.com/new) (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
3. Click **Deploy** (or run `vercel --prod` from the project root). No environment variables or API keys are required.

### Deploy to Netlify

1. Push the project to GitHub/GitLab/Bitbucket (or install Netlify CLI: `npm i -g netlify-cli`).
2. In [Netlify](https://app.netlify.com/), choose **Add new site → Import an existing project**, set Build Command to `npm run build` and Publish Directory to `dist`.
3. Click **Deploy site** (or run `netlify deploy --prod --dir=dist`).

## Data Sources

- [Open-Meteo Weather Forecast API](https://open-meteo.com/en/docs)
- [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)
- [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api)
- [BigDataCloud Client-Side Reverse Geocoding](https://www.bigdatacloud.com/free-api/free-reverse-geocode-to-city-api)
