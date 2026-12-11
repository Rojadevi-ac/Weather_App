# Isobar Weather

A three-screen weather observatory: a short cloud-reading game, a live global weather dashboard, and forecast/history reports. Built with React + TypeScript, FastAPI, MySQL, and the free Open-Meteo APIs.

## Run locally

Requirements: Node.js 20+, Python 3.10+, and Docker Compose.

1. Start the MySQL database:

   ```sh
   docker compose up -d mysql
   ```

2. Install backend requirements and start FastAPI:

   ```sh
   cd backend
   python -m venv .venv
   .venv\Scripts\activate
   pip install -r requirements.txt
   uvicorn app.main:app --reload
   ```

   The API uses `mysql+pymysql://weather:weather@localhost:3307/isobar` by default. Compose maps host port 3307 to MySQL port 3306 so it can coexist with a local MySQL service. Set `DATABASE_URL` to another MySQL/PyMySQL connection string when needed; SQLite is not supported. Tables are created at startup.

3. In a separate terminal, install and start the frontend from the project root:

   ```sh
   npm install
   npm run dev
   ```

   Open `http://localhost:5173`. The first screen is a one-question cloud quiz; answering correctly opens the forecast. `VITE_API_BASE_URL` can override the default API address (`http://localhost:8000`).

## Screens

- **Sky School** — a small cloud-identification puzzle that unlocks the rest of the app.
- **Weather** — live conditions, humidity/dew point, wind, pressure, precipitation, a seven-day outlook, and local clocks for twelve cities. Selecting a city highlights it and loads its local forecast.
- **Reports** — hourly, daily, weekly, and annual charts with summary metrics and CSV export. The annual view aggregates the previous 12 complete calendar months from Open-Meteo Archive; shorter views use the forecast API.

Lookups are saved to the MySQL `city_lookups` table and can be inspected with `GET /api/history`. All weather data is provided by [Open-Meteo](https://open-meteo.com/); no API key is required.

## API

- `GET /api/health`
- `GET /api/cities`
- `GET /api/weather/{city_id}`
- `GET /api/reports/{city_id}?period=hourly|daily|weekly|annual`
- `GET /api/history?limit=20`
