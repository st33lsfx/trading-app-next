
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import asyncio
from typing import List, Optional

from backend.bot_logic import get_bot

app = FastAPI(title="Trading Bot API", version="3.0")

# CORS Setup (Allow Next.js frontend)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to Vercel domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Models
class BotStatus(BaseModel):
    status: str
    mode: str
    last_update: str
    positions: int
    equity: float
    active_strategies: List[str]

class Signal(BaseModel):
    ticker: str
    signal: str
    confidence: float
    reason: Optional[str] = None
    vp_reason: Optional[str] = None
    price: float

# Routes
@app.get("/")
def read_root():
    return {"message": "Trading Bot API is running"}

@app.get("/api/status", response_model=BotStatus)
def get_status():
    bot = get_bot()
    return bot.get_status()

@app.get("/api/signals", response_model=List[Signal])
def get_signals():
    bot = get_bot()
    # Map internal signals to Pydantic model
    return [
        Signal(
            ticker=s['ticker'],
            signal=s['signal'],
            confidence=s.get('confidence', 0),
            reason=s.get('reason'),
            vp_reason=s.get('vp_reason'),
            price=s.get('price', 0)
        ) for s in bot.signals_cache
    ]

@app.get("/api/trades")
def get_trades():
    bot = get_bot()
    # Return both open positions and history
    return {
        "open": bot.open_trades,
        "history": bot.learning_engine.activity_log
    }

@app.get("/api/learning")
def get_learning():
    bot = get_bot()
    return bot.learning_engine.get_stats_summary()

@app.post("/api/start")
async def start_bot():
    bot = get_bot()
    await bot.start()
    return {"status": "started"}

@app.post("/api/stop")
async def stop_bot():
    bot = get_bot()
    await bot.stop()
    return {"status": "stopped"}

@app.on_event("startup")
async def startup_event():
    # Start bot automatically on server start if configured
    bot = get_bot()
    # Optional: Auto-start
    # await bot.start()
