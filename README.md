# ClarityESG — Production Deployment Guide

## Architecture

```
Browser (Netlify)  →  FastAPI (Railway)  →  Groq AI
                   ↑
n8n Cloud  ─────────  (Gmail / Slack / Jira triggers)
```

**Groq API key lives ONLY on Railway. It never touches the browser.**

---

## Project Structure

```
clarityesg-prod/
├── backend/                       ← Deploy to Railway
│   ├── main.py                    ← FastAPI entry (CORS + router registration)
│   ├── routes/
│   │   ├── health.py              ← GET /health, GET /api/models
│   │   ├── analyse.py             ← POST /api/analyse  (manual trigger)
│   │   └── webhook.py             ← POST /api/webhook  (n8n automated trigger)
│   ├── services/
│   │   ├── groq_client.py         ← ONLY file that uses GROQ_API_KEY
│   │   └── pipeline.py            ← classify() → map_frameworks() → detect_gaps()
│   ├── models/
│   │   └── schemas.py             ← All Pydantic request/response models
│   ├── requirements.txt
│   ├── Procfile
│   └── .env.example
│
├── frontend/                      ← Deploy to Netlify (drag & drop)
│   ├── index.html                 ← Entry point — loads all scripts in order
│   ├── src/
│   │   ├── styles/
│   │   │   ├── tokens.css         ← ALL design variables (edit here)
│   │   │   ├── base.css           ← Reset + keyframe animations
│   │   │   ├── components.css     ← Every reusable UI primitive
│   │   │   └── layout.css         ← Shell, sidebar, topbar, grids
│   │   ├── utils/
│   │   │   ├── store.js           ← Central state (localStorage persistence)
│   │   │   ├── router.js          ← SPA page routing
│   │   │   ├── toast.js           ← Notification system
│   │   │   ├── api.js             ← ALL fetch calls to backend (one URL to change)
│   │   │   ├── helpers.js         ← Pure utility functions
│   │   │   └── orbs.js            ← Animated orb canvas background
│   │   └── components/
│   │       ├── Sidebar/
│   │       │   ├── NavItem.js     ← Single nav item primitive
│   │       │   └── Sidebar.js     ← Full sidebar with nav + footer
│   │       ├── CredentialsPanel/
│   │       │   ├── ServiceCard.js ← One card per integration (n8n/Gmail/Slack/Jira)
│   │       │   └── CredentialsPanel.js ← Slide-over panel
│   │       ├── Pipeline/
│   │       │   ├── DropZone.js    ← Drag & drop file input
│   │       │   ├── StepList.js    ← Pipeline step status display
│   │       │   ├── ResultsPanel.js ← Full results render
│   │       │   └── PipelinePage.js ← Orchestrates all pipeline components
│   │       ├── Dashboard/
│   │       │   └── DashboardPage.js
│   │       ├── Sources/
│   │       │   └── SourcesPage.js
│   │       ├── Activity/
│   │       │   └── ActivityPage.js
│   │       └── Settings/
│   │           └── SettingsPage.js
└── netlify.toml
```

---

## Step 1 — Deploy Backend to Railway

1. Push `backend/` to a GitHub repo
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Set these **Environment Variables** in Railway:

| Variable | Value |
|---|---|
| `GROQ_API_KEY` | `gsk_...` (from console.groq.com) |
| `GROQ_MODEL` | `llama3-70b-8192` |
| `ALLOWED_ORIGINS` | `https://your-app.netlify.app,http://localhost:5500` |
| `WEBHOOK_SECRET` | any random string (used by n8n) |

4. Railway auto-detects the Procfile and deploys.
5. Copy your Railway URL: `https://your-app.up.railway.app`

---

## Step 2 — Deploy Frontend to Netlify

1. Go to [netlify.com](https://netlify.com) → Add new site → Deploy manually
2. Drag & drop the entire `frontend/` folder
3. Once deployed, go to **Site settings → Build & deploy** and note your Netlify URL
4. Go back to Railway → update `ALLOWED_ORIGINS` to include your Netlify URL

---

## Step 3 — Connect Frontend to Backend

In the app: click **⚙ Config** → **Backend API** → enter your Railway URL.

Or edit `frontend/index.html` line 13:
```html
<meta name="api-url" content="https://your-app.up.railway.app">
```
Then re-deploy to Netlify.

---

## Step 4 — Set up n8n (optional, for auto-intake)

1. Create free account at [n8n.io](https://n8n.io)
2. In ClarityESG → Settings → Download n8n Workflow JSON
3. Import into n8n → Add Gmail/Slack/Jira credentials
4. Update the HTTP Request node URL to your Railway URL + `/api/webhook`
5. Add `X-Webhook-Secret` header matching your `WEBHOOK_SECRET` env var
6. Activate the workflow

---

## Local Development

```bash
# Backend
cd backend
pip install -r requirements.txt
cp .env.example .env   # fill in GROQ_API_KEY
uvicorn main:app --reload

# Frontend — just open in browser
# Or use Live Server in VS Code (port 5500)
open frontend/index.html
```

---

## Adding a New Page

1. Create `frontend/src/components/MyPage/MyPage.js`
2. Export `{ render, bind }` functions
3. Add `<script src="src/components/MyPage/MyPage.js">` to `index.html`
4. Add to `NAV_ITEMS` array in `Sidebar/Sidebar.js`
5. Register with `Router.register('mypage', MyPage.render, MyPage.bind)` in `index.html` bootstrap

## Adding a New Integration

1. Add one object to `SERVICE_DEFINITIONS` in `CredentialsPanel/ServiceCard.js`
2. That's it — the card renders automatically.

## Changing the Backend URL

Change `utils/api.js` — all fetch calls read from the `<meta name="api-url">` tag.
Zero other files to touch.
