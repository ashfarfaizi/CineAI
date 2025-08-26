# CineAI Pro

A lightweight front-end movie recommender with mood-based categories and real API-backed results (no API key required).

## Project Structure

- `index.html` – UI and styles (Tailwind via CDN)
- `app.js` – Client-side logic and API integration
- `CineAI.txt` – Original single-file prototype (kept for reference)
- `docs/skills.md` – Relevant skills overview
- `docs/technologies.md` – Technologies used

## Run Locally

You can run this as a simple static site.

### Option 1: Double-click
- Double-click `index.html` to open in your browser.

### Option 2: Python HTTP server
- Windows PowerShell / macOS / Linux:
```bash
# Python 3
python -m http.server 5500
# then open http://localhost:5500/index.html
```

### Option 3: Node http-server (if you have Node.js)
```bash
npx --yes http-server -p 5500 -c-1
# then open http://localhost:5500/index.html
```

## API

- Uses SampleAPIs public movies dataset:
  - Adventure: `https://api.sampleapis.com/movies/adventure`
  - Comedy (mapped to Relaxed): `https://api.sampleapis.com/movies/comedy`
  - Romance: `https://api.sampleapis.com/movies/romance`
  - Thriller: `https://api.sampleapis.com/movies/thriller`
- No API key required.

## Notes
- Styling preserved from the prototype. Logic is externalized to `app.js`.
- If you want a different API (TMDB, OMDb), share the key and I’ll wire it without changing styling.


