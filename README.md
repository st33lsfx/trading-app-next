# 🚀 Elite Hybrid Trading Bot (FastAPI + Next.js)

**Architecture:** Hybrid (Python Backend + React Frontend)
**Strategy:** Elite 15 Volume Profile + VWAP Confluence
**Target:** Capital.com (CFD) / Trading 212

---

## 1. Executive Summary: Why this Architecture?

We have successfully migrated from a monolithic Streamlit script to a professional **Client-Server Architecture**.

- **Reliability (Backend):** The trading logic now runs on **FastAPI**. It is decoupled from the UI, meaning if you close your browser, the bot **keeps running 24/7**.
- **Performance (Frontend):** **Next.js** provides a significantly faster, more responsive dashboard with instant page loads and real-time updates (via SWR).
- **Scalability:** You can now deploy the backend to a cheap worker (Render/Railway) and the frontend to a global CDN (Vercel) for free.
- **Security:** Secrets are managed via Environment Variables, not stored in session state.

---

## 2. Project Structure

```
trading-app/
├── backend/                 # Python FastAPI Server
│   ├── main.py             # API Entry Point & Config
│   ├── bot_logic.py        # Core TradingBot Class
│   ├── elite_strategy.py   # Volume Profile Logic
│   ├── learning_engine.py  # AI Optimization
│   └── requirements.txt    # Python Dependencies
│
└── frontend/               # Next.js React Dashboard
    ├── src/app/            # Pages (Dashboard, Signals, Trades)
    ├── src/components/     # UI Components (Neon Theme)
    └── tailwind.config.ts  # Cyberpunk Design System
```

---

## 3. Local Development Guide

### Step 1: Start the Backend (Python)

1.  Navigate to the project root.
2.  Create a virtual environment (optional but recommended):
    ```bash
    python3 -m venv venv
    source venv/bin/activate
    ```
3.  Install dependencies:
    ```bash
    pip install -r backend/requirements.txt
    ```
4.  Setup `.env`:
    Copy `backend/.env.example` to `backend/.env` and fill in your Capital.com keys.
5.  Run the server:
    ```bash
    uvicorn backend.main:app --reload --port 8000
    ```
    _API will be live at http://localhost:8000_

### Step 2: Start the Frontend (Next.js)

1.  Open a new terminal.
2.  Navigate to `frontend/`:
    ```bash
    cd frontend
    ```
3.  Install dependencies:
    ```bash
    npm install
    ```
4.  Run the development server:
    ```bash
    npm run dev
    ```
    _Dashboard is live at http://localhost:3000_

---

## 4. Deployment Guide (Production)

### Part A: Backend (Render.com)

1.  Push your code to GitHub.
2.  Create a new **Web Service** on Render.
3.  Connect your repo.
4.  **Settings:**
    - **Root Directory:** `.` (or leave empty)
    - **Build Command:** `pip install -r backend/requirements.txt`
    - **Start Command:** `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
5.  **Environment Variables:** Add all keys from your `.env` (CAPITAL_API_KEY, etc.).
6.  _Note:_ For true 24/7 background tasks, consider using a **Background Worker**, but a Web Service works for this API-first design if `startup_event` initiates the loop.

### Part B: Frontend (Vercel)

1.  Go to Vercel.com and "Add New Project".
2.  Import your GitHub repo.
3.  **Framework Preset:** Next.js (Automatic).
4.  **Root Directory:** `frontend` (Important! Click "Edit" and select the frontend folder).
5.  **Environment Variables:**
    - No sensitive keys needed here.
    - If your backend is on Render, you might need to update the API URL in `frontend/src/lib/api.ts` to point to your Render URL (e.g., `https://your-bot.onrender.com/api`).
6.  Deploy.

---

## 5. Migration Strategy

You can migrate gradually:

1.  **Phase 1 (Parallel Run):** Keep your Streamlit bot running locally or on the cloud. Deploy this new system in `DRY_RUN` mode (set `CAPITAL_MODE=demo`).
2.  **Phase 2 (Verification):** Compare the signals in the new Dashboard vs Streamlit.
3.  **Phase 3 (Switch):** Once confident, stop the Streamlit bot and enable `CAPITAL_MODE=live` on the new backend.

## 6. Maintenance

- **Learning Data:** The bot now saves learning data to Supabase (if configured) or local files. On Render, local files are ephemeral, so **Supabase is highly recommended**.
- **Logs:** View logs in your Render dashboard or stdout locally.
