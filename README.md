# EcoGrid AI

A renewable-energy grid dashboard that estimates solar and wind output from physics formulas, plans a battery charge/discharge schedule, and lets you stress-test "what if" weather scenarios in the browser.

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Chart.js](https://img.shields.io/badge/Chart.js-FF6384?style=flat-square&logo=chartdotjs&logoColor=white)

## What it is

EcoGrid AI is a prototype control-room view for a small microgrid with a solar farm, a wind farm, a battery energy storage system (BESS) and a city load. It is aimed at students and engineers who want to see how weather drives renewable output and how a battery can shift energy from cheap hours to expensive ones.

All data is simulated. The server generates weather readings from smooth sine curves plus a little random noise, and keeps users, battery state and grid state in memory. There is no database and no live weather feed yet.

### The problem it explores

Solar and wind output swing with clouds and wind speed, while demand peaks in the morning and evening. Grid operators need a forecast of how much renewable power is coming and a plan for when to store or release battery energy. This project models both in a simple, inspectable way.

## How the "AI" works

There is no trained machine-learning model in this repository. The forecasts are deterministic formulas, and the recommendations are if/else rules:

- **Solar forecast** (`server/services/aiEngine.js`): panel area x effective irradiance x efficiency. Cloud cover reduces irradiance by up to 75 percent, efficiency starts at 22 percent and drops 0.35 percent per degree above 25 °C. The "confidence band" is a fixed percentage that widens with cloud cover.
- **Wind forecast**: the standard power equation P = 0.5 x air density x swept area x v³ x Cp, with Cp = 0.45, a 60 m rotor, 3 m/s cut-in, 14 m/s rated speed (3 MW cap per turbine) and 25 m/s cut-out.
- **24-hour profile**: sine-shaped solar, wind and two-peak demand curves with random noise added on each call.
- **Recommendations** (`server/controllers/aiController.js`): cloud cover above 60 percent suggests pre-charging the battery, wind above 15 m/s suggests exporting surplus, otherwise "operating optimally". The confidence percentages on these cards are fixed numbers.
- **Battery schedule** (`server/services/batteryOptimizer.js`): an hour-by-hour greedy rule over a built-in 24-hour tariff table. Charge when the price is under $0.12/kWh or surplus is above 10 MW; discharge when the price is over $0.28/kWh or the deficit is more than 5 MW, while keeping a reserve. It is a heuristic, not a linear-programming solver.

## Features

Working end to end:

- KPI cards (solar, wind, battery state of charge, demand, CO₂ offset, savings, renewable share) refreshed from the API every 5 seconds
- Generation vs demand chart and 24-hour battery schedule chart (Chart.js)
- Scenario workbench: sliders for irradiance, cloud cover, wind speed and temperature call the forecast API and redraw the chart and recommendation cards
- Animated canvas "digital twin" of the microgrid with moving energy particles; solar and wind node values follow the live metrics
- Sign-in modal that stores a JWT in `localStorage`
- Light/dark theme toggle
- Server-side security headers, a simple in-memory rate limiter (500 requests per 15 minutes per IP) and removal of `<script>` tags from request bodies

UI only (buttons render but are not connected to the API yet):

- Saving battery reserve and dispatch-mode settings
- CSV / PDF report export
- Admin user table and "Add user" form

## Architecture

```mermaid
flowchart LR
    B[Browser client] -->|"fetch /api/*"| E[Express server]
    E --> W["WeatherService (simulated readings)"]
    E --> A["AIEngine (solar/wind formulas)"]
    E --> O["BatteryOptimizer (rule-based schedule)"]
    E --> D[(In-memory store)]
    E -->|static files| B
```

The Express app in `server/index.js` serves the `client/` folder as static files and mounts five route groups under `/api`. Unknown paths fall back to `client/index.html`.

## Tech stack

| Area | Used |
|------|------|
| Server | Node.js (ES modules), Express 4 |
| Auth | `jsonwebtoken`, `bcryptjs` |
| Config | `dotenv` |
| Client | HTML, CSS, vanilla JavaScript modules, Canvas 2D |
| Charts | Chart.js (loaded from the jsDelivr CDN) |

`helmet` and `express-rate-limit` are listed in `package.json` but not imported; the project uses its own middleware instead.

## Running locally

**Prerequisites:** Node.js 18 or later and npm.

```bash
npm install
cp .env.example .env      # then set JWT_SECRET to your own random value
npm start                 # node server/index.js
```

Open `http://localhost:5000` (or the port set in `PORT`). `npm run dev` runs the same command; there is no build step and no file watcher.

### Environment variables

See [`.env.example`](.env.example). Only `PORT`, `NODE_ENV` and `JWT_SECRET` affect the current code. `MONGODB_URI`, `OPENWEATHER_API_KEY` and `REDIS_URL` are read into the config object but nothing uses them yet.

## API

| Method | Path | Notes |
|--------|------|-------|
| GET | `/api/health` | Status and version |
| POST | `/api/auth/login` | Returns a JWT (see the security notes below) |
| POST | `/api/auth/register` | Creates an in-memory user |
| GET | `/api/auth/me` | Current user from the token |
| GET | `/api/auth/users` | List users |
| PUT | `/api/auth/role` | Change a user's role (Utility Admin only) |
| GET | `/api/energy/realtime` | Live metrics plus simulated weather |
| GET | `/api/energy/telemetry` | 24-hour solar, wind, demand and surplus curves |
| POST | `/api/ai/forecast` | Body: `solarIrradianceWM2`, `cloudCoverPercent`, `temperatureC`, `windSpeedMS`, `numTurbines`, `panelAreaM2` (all optional) |
| GET | `/api/battery/status` | Battery state |
| POST | `/api/battery/optimize` | 24-hour charge/discharge schedule and projected savings |
| PUT | `/api/battery/settings` | `targetReservePercent`, `status`, `dispatchMode` (Grid Engineer or Utility Admin) |
| GET | `/api/grid/status` | Grid state and active alerts |
| DELETE | `/api/grid/alerts/:alertId` | Dismiss an alert (Grid Engineer or Utility Admin) |

Example:

```bash
curl -X POST http://localhost:5000/api/ai/forecast \
  -H "Content-Type: application/json" \
  -d '{"cloudCoverPercent":70,"windSpeedMS":16}'
```

### Security notes (demo mode)

Authentication is relaxed on purpose for demos and is not production-safe:

- `/api/auth/login` does not check the password. Unknown emails are created on the fly, and any email containing "admin" gets the Utility Admin role.
- Requests without a `Bearer` token are treated as a default Grid Engineer, so most endpoints are open.
- `/api/auth/register` accepts a `role` field from the client.
- `JWT_SECRET` falls back to a hard-coded string if it is not set in `.env`.

## Project structure

```
ecogrid-ai/
├── client/
│   ├── index.html
│   ├── css/            # main, components, dashboard, digital-twin
│   └── js/
│       ├── app.js          # page logic, polling, sliders
│       ├── api.js          # REST client
│       ├── chartEngine.js  # Chart.js wrappers
│       ├── digitalTwin.js  # canvas microgrid animation
│       └── uiEffects.js    # cursor and background effects
├── server/
│   ├── index.js
│   ├── config/config.js
│   ├── controllers/    # auth, energy, ai, battery, grid
│   ├── routes/
│   ├── services/       # aiEngine, batteryOptimizer, weatherService
│   ├── middleware/     # auth, rate limiter, security headers, errors
│   └── database/db.js  # in-memory store
├── .env.example
└── package.json
```

## Testing

No automated tests yet. To smoke-test, start the server and call `GET /api/health`.

## Roadmap

- Pull real weather from OpenWeather or NASA POWER instead of simulated readings
- Train and evaluate an actual forecasting model on historical generation data, and report its error
- Replace the greedy battery rule with a proper optimisation (for example linear programming)
- Persist data in a database
- Enforce password checks, require tokens on protected routes, and stop accepting roles from the client
- Wire up the settings, export and admin panels
- Add unit tests for the formulas and the scheduler

## Author

Built by [Shreeya S](https://github.com/shreeyasriram10). `package.json` lists the author as "EcoGrid AI Team".

## License

License: not yet specified. (`package.json` says MIT, but there is no LICENSE file.)
