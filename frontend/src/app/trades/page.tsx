"use client";

import useSWR from "swr";
import { fetcher } from "@/lib/api";

export default function TradesPage() {
  const { data, error } = useSWR("/trades", fetcher, { refreshInterval: 5000 });
  const openTrades = data?.open || [];
  const history = data?.history || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Trade Management</h1>
        <p className="text-secondary">
          Track active positions and historical performance.
        </p>
      </div>

      {/* OPEN POSITIONS */}
      <section>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-neon-green/80 animate-pulse"></span>
          Open Positions ({openTrades.length})
        </h2>

        <div className="overflow-x-auto rounded-xl border border-white/10 bg-deep/50">
          <table className="w-full text-left">
            <thead className="bg-white/5 text-xs text-gray-400 uppercase">
              <tr>
                <th className="px-6 py-4">Epic</th>
                <th className="px-6 py-4">Size</th>
                <th className="px-6 py-4">P&L</th>
                <th className="px-6 py-4">Open Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {openTrades.map((t: any) => (
                <tr key={t.position?.dealId} className="hover:bg-white/5">
                  <td className="px-6 py-4 text-white font-mono">
                    {t.market?.epic}
                  </td>
                  <td className="px-6 py-4 font-mono">{t.position?.size}</td>
                  <td
                    className={`px-6 py-4 font-mono font-bold ${t.position?.upl > 0 ? "text-neon-green" : "text-neon-red"}`}
                  >
                    ${t.position?.upl?.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-400">
                    {t.position?.createdDate}
                  </td>
                </tr>
              ))}
              {openTrades.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-8 text-center text-gray-500 italic"
                  >
                    No open positions.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* HISTORY */}
      <section>
        <h2 className="text-xl font-semibold mb-4 text-gray-300">
          Activity Log
        </h2>
        <div className="bg-card border border-white/10 rounded-xl p-4 h-[400px] overflow-y-auto font-mono text-sm space-y-2">
          {history.map((log: any, i: number) => (
            <div
              key={i}
              className="flex gap-4 border-b border-white/5 pb-2 last:border-0 last:pb-0"
            >
              <span className="text-gray-500 shrink-0">{log.time}</span>
              <span
                className={`uppercase font-bold shrink-0 w-24 ${
                  log.type === "trade"
                    ? "text-neon-cyan"
                    : log.type === "error"
                      ? "text-neon-red"
                      : "text-gray-400"
                }`}
              >
                {log.type}
              </span>
              <span className="text-gray-300">{log.message}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
