"use client";

import useSWR from "swr";
import { fetcher } from "@/lib/api";
import MetricCard from "@/components/MetricCard";

export default function LearningPage() {
  const { data } = useSWR("/learning", fetcher, { refreshInterval: 60000 });

  if (!data)
    return (
      <div className="p-12 text-center text-gray-500">
        Loading AI Model Stats...
      </div>
    );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-neon-pink to-neon-yellow">
          AI Learning Center
        </h1>
        <p className="text-secondary mt-1">
          Self-optimizing engine performance metrics
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <MetricCard label="Total Trades Tracked" value={data.total_trades} />
        <MetricCard
          label="Model Win Rate"
          value={`${data.overall_win_rate?.toFixed(1)}%`}
          trend="up"
        />
        <MetricCard
          label="Blacklisted Assets"
          value={data.auto_blacklisted_count}
          subValue="Auto-filtered"
        />
        <MetricCard
          label="Optimizations"
          value={data.version}
          subValue="Schema Version"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Learned Params */}
        <div className="bg-card border border-white/10 rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4 text-neon-cyan">
            Optimized Parameters
          </h3>
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(data.learned_params || {}).map(([key, val]) => (
              <div key={key} className="bg-white/5 p-4 rounded-lg">
                <div className="text-xs text-gray-500 uppercase mb-1">
                  {key.replace(/_/g, " ")}
                </div>
                <div className="font-mono text-xl text-white">
                  {String(val)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Best Tickers */}
        <div className="bg-card border border-white/10 rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4 text-neon-green">
            Top Performers
          </h3>
          <div className="space-y-4">
            {(data.best_tickers || []).map((ticker: string, i: number) => (
              <div
                key={ticker}
                className="flex items-center justify-between p-3 bg-white/5 rounded-lg border-l-4 border-neon-green"
              >
                <span className="font-bold text-white text-lg">
                  #{i + 1} {ticker}
                </span>
                <span className="text-xs text-gray-400 bg-black/20 px-2 py-1 rounded">
                  High Priority
                </span>
              </div>
            ))}
            {(!data.best_tickers || data.best_tickers.length === 0) && (
              <p className="text-gray-500">Not enough data yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
