# Markets Terminal

A professional financial markets terminal, served as a Streamlit app: global overview and morning briefing, equity indices, stocks, FX, fixed income, commodities, crypto, volatility, macroeconomics, economic calendar, market news, watchlists, comparison mode, alerts and a live data-source monitor.

Phase 2 adds an instrument research panel (overview, chart, valuation, technicals, fundamentals, history, related markets), a historical database back to 1960 with event annotations, cross-asset analytics, an expanded news section (Finews, Reuters, Boursorama, FINMA) and the **Daily Market Intelligence** PDF report.

Every figure shows its provider, timestamp and status (real-time, delayed or end-of-day). Nothing is simulated: when a source does not respond, a warning is shown instead of a value.

## How it works

- `app.py` is the Streamlit entry point. It uses `st.App` to serve, next to the Streamlit page, the terminal interface (`/terminal/`) and its data API (`/terminal/api/`).
- `terminal/` is the data engine (Python): providers, caching and rate limiting, live quote store fed by the Yahoo Finance stream, background refresh loops, alerts and SQLite storage for watchlists and alerts.
- `frontend/` is the interface (React, TypeScript, Tailwind, Lightweight Charts). `frontend/dist` is the built version served by the app.
- `terminal_page.py` is the Streamlit page that displays the terminal full screen.

## Data sources (free, no API key required)

- **Prices**: Yahoo Finance (live stream + polling); FX and crypto near real-time, most exchanges delayed 10–20 minutes
- **Rates**: US Treasury, Deutsche Bundesbank, Bank of England, ECB Data Portal, FRED
- **Macro**: FRED and ALFRED (vintages), Eurostat, ONS, OECD, Swiss National Bank
- **Volatility**: Cboe, STOXX
- **Crypto market cap**: CoinGecko
- **Calendar**: Forex Factory weekly feed and official central bank calendars
- **News**: public RSS feeds (CNBC, MarketWatch, Financial Times, Bloomberg, Investing.com, Fed, ECB, BoE, BoJ, SNB)

Optional free keys (`FRED_API_KEY`, `COINGECKO_API_KEY`) can be set as environment variables or Streamlit secrets.

## Daily Market Intelligence

- Click **GENERATE DAILY MARKET REPORT** on the Daily Market Intelligence page to build the PDF on demand.
- The app also generates it every weekday at 07:30 Paris time while it is running.
- The GitHub workflow `.github/workflows/daily-report.yml` generates it every weekday at 07:30 Paris time and commits it to `reports/`, so the archive persists on Streamlit Community Cloud.

## Run locally

```bash
pip install -r requirements.txt
python -m streamlit run app.py
```

Then open http://localhost:8501.

To rebuild the interface after changing `frontend/src` (Node.js required): `cd frontend && npm install && npm run build`.

For information only, not investment advice.
