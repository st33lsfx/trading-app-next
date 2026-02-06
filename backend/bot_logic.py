
import asyncio
import os
import time
import logging
from datetime import datetime, date
from typing import List, Dict, Optional
import threading

# Import adapters and local modules
from backend.capital_client import CapitalClient
from backend.elite_strategy import EliteStrategy
from backend.learning_engine import get_learning_engine
from backend.telegram_notifier import get_telegram_notifier
import backend.market_utils as market_utils

# Setup basic logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger("TradingBot")

class BotLogic:
    def __init__(self):
        self.is_running = False
        self.client: Optional[CapitalClient] = None
        self.broker = "capital" 
        self.trade_amount = 200.0  # CZK defaults
        self.max_positions = 5
        self.active_categories = ["Forex", "Crypto", "Commodities", "US Stocks"]
        
        # State
        self.open_trades = []
        self.signals_cache = []
        self.last_update = datetime.now()
        self.status_message = "Initializing..."
        
        # Configuration
        self.api_key = os.getenv("CAPITAL_API_KEY")
        self.login = os.getenv("CAPITAL_LOGIN")
        self.password = os.getenv("CAPITAL_PASSWORD")
        self.base_url = os.getenv("CAPITAL_BASE_URL", "https://demo-api-capital.backend-capital.com")
        self.mode = os.getenv("CAPITAL_MODE", "demo")
        
        # Components
        self.learning_engine = get_learning_engine(use_supabase=True)
        self.telegram = get_telegram_notifier(
            os.getenv("TELEGRAM_BOT_TOKEN"), 
            os.getenv("TELEGRAM_CHAT_ID")
        )
        
        # Strategy
        self.strategy_config = {
            "min_rr_ratio": 2.0,
            "risk_reward": 2.0,
            "atr_sl_mult": 1.5,
            "rsi_buy": 60,
            "rsi_sell": 40
        }
        self.strategy = EliteStrategy(self.strategy_config)
        
        # Watchlist (Elite 15)
        self.watchlist = [
            {"epic": "BTCUSD", "yf": "BTC-USD", "name": "Bitcoin"},
            {"epic": "ETHUSD", "yf": "ETH-USD", "name": "Ethereum"},
            {"epic": "SOLUSD", "yf": "SOL-USD", "name": "Solana"},
            {"epic": "BNBUSD", "yf": "BNB-USD", "name": "Binance Coin"},
            {"epic": "EURUSD", "yf": "EURUSD=X", "name": "EUR/USD"},
            {"epic": "GBPUSD", "yf": "GBPUSD=X", "name": "GBP/USD"},
            {"epic": "USDJPY", "yf": "USDJPY=X", "name": "USD/JPY"},
            {"epic": "AUDUSD", "yf": "AUDUSD=X", "name": "AUD/USD"},
            {"epic": "USDCAD", "yf": "USDCAD=X", "name": "USD/CAD"},
            {"epic": "NZDUSD", "yf": "NZDUSD=X", "name": "NZD/USD"},
            {"epic": "USDCHF", "yf": "USDCHF=X", "name": "USD/CHF"},
            {"epic": "EURGBP", "yf": "EURGBP=X", "name": "EUR/GBP"},
            {"epic": "GBPJPY", "yf": "GBPJPY=X", "name": "GBP/JPY"},
            {"epic": "EURJPY", "yf": "EURJPY=X", "name": "EUR/JPY"},
            {"epic": "GOLD", "yf": "GC=F", "name": "Gold"}
        ]
        
        # Background loop
        self._loop_task = None
        
        # Init Client
        self.init_client()

    def init_client(self):
        if self.api_key and self.login:
            try:
                self.client = CapitalClient(
                    self.api_key, 
                    self.login, 
                    self.password, 
                    self.base_url
                )
                logger.info("Capital.com Client initialized")
                self.status_message = "Connected to Capital.com"
            except Exception as e:
                logger.error(f"Failed to connect: {e}")
                self.status_message = f"Connection Error: {str(e)}"

    async def start(self):
        if self.is_running: return
        self.is_running = True
        self.status_message = "Running"
        logger.info("Bot started")
        
        # Start background loop
        asyncio.create_task(self.run_loop())

    async def stop(self):
        self.is_running = False
        self.status_message = "Stopped"
        logger.info("Bot stopped")

    async def run_loop(self):
        """Main trading loop running every 5 minutes."""
        while self.is_running:
            try:
                logger.info("Starting scan cycle...")
                await self.scan_market()
                self.last_update = datetime.now()
            except Exception as e:
                logger.error(f"Error in trading loop: {e}")
            
            # Wait 5 minutes (or check stop signal more often)
            for _ in range(300): 
                if not self.is_running: break
                await asyncio.sleep(1)

    async def scan_market(self):
        """Scan checklist assets."""
        if not self.client: return
        
        results = []
        
        # 1. Update Positions
        self.open_trades = self.client.get_positions()
        
        # 2. Loop through watchlist
        for asset in self.watchlist:
            if not self.is_running: break
            
            ticker = asset['yf']
            epic = asset['epic']
            
            # Skip if already open
            if any(t['market']['epic'] == epic for t in self.open_trades):
                results.append({
                    "ticker": ticker,
                    "signal": "OPEN",
                    "reason": "Position already open"
                })
                continue

            try:
                # Fetch Data
                df = market_utils.get_data(ticker, period="5d", interval="15m")
                if df is None or len(df) < 50:
                    continue
                
                # Analyze
                analysis = self.strategy.get_signal(df)
                signal = analysis.get("signal")
                confidence = analysis.get("confidence", 0)
                
                result_entry = {
                    "ticker": ticker,
                    "epic": epic,
                    "signal": signal,
                    "confidence": confidence,
                    "vp_reason": analysis.get("reason", ""),
                    "sl": analysis.get("sl"),
                    "tp": analysis.get("tp"),
                    "price": df['Close'].iloc[-1],
                    "timestamp": datetime.now().isoformat()
                }
                
                results.append(result_entry)
                
                # Execute Trade Logic
                if signal in ["BUY", "SELL"] and confidence > 0.6:
                    self.execute_trade(result_entry, signal)
                    
            except Exception as e:
                logger.error(f"Error analyzing {ticker}: {e}")
                
        self.signals_cache = results

    def execute_trade(self, signal_data, direction):
        """Execute trade via Capital.com API."""
        if not self.client: return
        
        epic = signal_data['epic']
        sl = signal_data['sl']
        tp = signal_data['tp']
        
        # Risk Management Check
        if len(self.open_trades) >= self.max_positions:
            logger.info(f"Skipping trade {epic}: Max positions reached")
            return

        try:
            # Get size (simplified for now)
            info = self.client.get_instrument_info(epic)
            min_size = info.get('min_size', 0.1)
            
            # Place Order
            logger.info(f"Placing {direction} order for {epic}...")
            if self.mode == "live":
                # Real execution
                self.client.place_market_order(
                    epic, 
                    size=min_size, # Use min size for safety in v1
                    direction=direction, 
                    stop_loss=sl, 
                    take_profit=tp
                )
                self.telegram.send_message(f"🚨 <b>TRADE EXECUTED</b>\n{direction} {epic}\nSL: {sl}\nTP: {tp}")
            else:
                logger.info("Dry run - Trade simulated")
                
        except Exception as e:
            logger.error(f"Trade failed: {e}")

    def get_status(self):
        """Return full bot status."""
        equity = 0
        if self.client:
            acc = self.client.get_account_info()
            if acc and 'accounts' in acc:
                equity = acc['accounts'][0]['balance']['total']
                
        return {
            "status": "Running" if self.is_running else "Stopped",
            "mode": self.mode,
            "last_update": self.last_update.isoformat(),
            "positions": len(self.open_trades),
            "equity": equity,
            "active_strategies": ["Volume Profile", "VWAP", "Elite15"],
            "watchlist_size": len(self.watchlist)
        }

# Global Singleton
bot_instance = BotLogic()

def get_bot():
    return bot_instance
