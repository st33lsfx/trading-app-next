"use client";

import useSWR from "swr";
import { fetcher } from "@/lib/api";
import SignalsTable from "@/components/SignalsTable";
import { RefreshCcw } from "lucide-react";

export default function SignalsPage() {
  const {
    data: signals,
    mutate,
    isValidating,
  } = useSWR("/signals", fetcher, { refreshInterval: 15000 });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Market Signals</h1>
          <p className="text-secondary mt-1">
            Real-time analysis of the Elite 15 assets
          </p>
        </div>
        <button
          onClick={() => mutate()}
          disabled={isValidating}
          className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 disabled:opacity-50"
        >
          <RefreshCcw
            size={20}
            className={isValidating ? "animate-spin" : ""}
          />
        </button>
      </div>

      <div className="bg-card border border-white/10 rounded-xl p-1 overflow-hidden">
        {signals && <SignalsTable signals={signals} />}
        {!signals && (
          <div className="p-12 text-center text-gray-500">
            Loading market data...
          </div>
        )}
      </div>
    </div>
  );
}
