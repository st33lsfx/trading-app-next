import { AlertCircle, TrendingUp, TrendingDown, Minus } from "lucide-react";

interface Signal {
  ticker: string;
  signal: "BUY" | "SELL" | "NEUTRAL";
  confidence: number;
  reason: string;
  vp_reason: string;
  price: number;
}

export default function SignalsTable({ signals }: { signals: Signal[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-white/10 bg-deep/50">
      <table className="w-full text-left">
        <thead>
          <tr className="bg-white/5 border-b border-white/10 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            <th className="px-6 py-4">Asset</th>
            <th className="px-6 py-4">Signal</th>
            <th className="px-6 py-4">Confidence</th>
            <th className="px-6 py-4">Context (Volume Profile)</th>
            <th className="px-6 py-4">Price</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {signals.map((signal) => {
            const isBuy = signal.signal === "BUY";
            const isSell = signal.signal === "SELL";
            const isNeutral = signal.signal === "NEUTRAL";

            return (
              <tr
                key={signal.ticker}
                className="hover:bg-white/5 transition-colors"
              >
                <td className="px-6 py-4 font-mono font-bold text-white">
                  {signal.ticker}
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`
                    inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold border
                    ${
                      isBuy
                        ? "bg-neon-green/10 border-neon-green/30 text-neon-green"
                        : isSell
                          ? "bg-neon-pink/10 border-neon-pink/30 text-neon-pink"
                          : "bg-gray-800 border-gray-700 text-gray-400"
                    }
                  `}
                  >
                    {isBuy && <TrendingUp size={14} />}
                    {isSell && <TrendingDown size={14} />}
                    {isNeutral && <Minus size={14} />}
                    {signal.signal}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="w-24 h-2 bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${isBuy ? "bg-neon-green" : isSell ? "bg-neon-pink" : "bg-gray-600"}`}
                      style={{ width: `${signal.confidence * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-400 mt-1 block">
                    {(signal.confidence * 100).toFixed(0)}%
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-300">
                  {signal.vp_reason || signal.reason}
                </td>
                <td className="px-6 py-4 font-mono text-white">
                  ${signal.price?.toFixed(2)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
