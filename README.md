# MY AI-OS

MY AI-OS is a personal planning workspace for goals, daily tasks, focus sessions, learning, skills, notes, progress reports, and career planning. It uses a dark interface with a responsive sidebar and dashboard.

## Run locally

Requirements: Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Enter an email to create or reopen a workspace. The app stores that workspace in this browser's local storage; it does not create a protected account or sync data between devices. Anyone with access to the same browser profile can access its saved data. Use a non-sensitive email label if you prefer.

## Features

- Dashboard and calendar for tasks and goals
- Goal milestones, planner tasks, and completion tracking
- Focus sessions with productivity history
- Learning courses, skill tracking, and notes
- Career guide and role roadmap generators
- Reports and achievements based on workspace data
- Local coaching assistant with quick prompts
- Browser-local persistence per email label

The coaching assistant calls the server API when it is available and uses a local response engine as a fallback. Chat history and the rest of the workspace remain in this browser's local storage; they are not uploaded to MongoDB.

## Build and preview

```bash
npm run build
npm run preview
```

## Chat API and database

The browser app uses `localStorage` for workspace data and chat history. The older Express data API can use MongoDB when `MONGODB_URI` is set; otherwise it stores JSON in `server/data/`. No MongoDB connection is configured in this checkout, and the browser app does not currently sync its local workspace to that server database.

The standalone chat API keeps the Gemini key on the server. For local development:

1. Copy `server/.env.example` to `server/.env` and add your Gemini API key there.
2. Run `npm --prefix server ci` once.
3. Start the API with `npm --prefix server run dev:chat`.
4. In a second terminal, run `npm run dev` from the project root.

The API health endpoint is `http://localhost:5000/api/health`. Without a Gemini key, it returns a local mock response. Chat requests are rate-limited and limited to 2,000 characters. Never put `GEMINI_API_KEY` in a `VITE_` variable.

## Deployment

The frontend is a static Vite app. The existing GitHub Actions workflow builds and publishes `dist/` to GitHub Pages. To enable real AI on the live site, deploy the root `render.yaml` as a Render Blueprint, add the Gemini API key and the exact GitHub Pages origin to its `GEMINI_API_KEY` and `WEB_ORIGIN` environment values, then add the Render service URL as the GitHub repository variable `VITE_API_BASE_URL`. The Pages workflow injects that URL during the build. Without those hosting values, the site still opens and the local coach remains available.

