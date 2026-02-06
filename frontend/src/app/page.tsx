"use client";

import useSWR from "swr";
import { fetcher, postCommand } from "@/lib/api";
import MetricCard from "@/components/MetricCard";
import StatusBadge from "@/components/StatusBadge";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Play, Square } from "lucide-react";

export default function Dashboard() {
  const { data: status, mutate } = useSWR("/status", fetcher, {
    refreshInterval: 5000,
  });
  const { data: trades } = useSWR("/trades", fetcher, {
    refreshInterval: 10000,
  });

  const handleStart = async () => {
    await postCommand("api/start");
    mutate();
  };

  const handleStop = async () => {
    await postCommand("api/stop");
    mutate();
  };

  // Mock chart data if no history yet
  const chartData = [
    { name: "Mon", eq: 2000 },
    { name: "Tue", eq: 2050 },
    { name: "Wed", eq: 2080 },
    { name: "Thu", eq: 2040 },
    { name: "Fri", eq: 2150 },
  ];

  return (
    <div className="space-y-8">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
            Dashboard
          </h1>
          <p className="text-secondary mt-1">Real-time performance overview</p>
        </div>

        <div className="flex items-center gap-4">
          <StatusBadge status={status?.status || "Unknown"} />

          <button
            onClick={handleStart}
            className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-neon-cyan/20 to-neon-cyan/10 border border-neon-cyan/50 rounded-lg font-semibold text-neon-cyan hover:shadow-[0_0_15px_rgba(0,245,255,0.3)] transition-all"
          >
            <Play size={16} fill="currentColor" /> START
          </button>

          <button
            onClick={handleStop}
            className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-neon-pink/20 to-neon-pink/10 border border-neon-pink/50 rounded-lg font-semibold text-neon-pink hover:shadow-[0_0_15px_rgba(255,0,170,0.3)] transition-all"
          >
            <Square size={16} fill="currentColor" /> STOP
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          label="Equity"
          value={`$${(status?.equity || 0).toFixed(2)}`}
          subValue="+7.5% today"
          trend="up"
        />
        <MetricCard
          label="Open Positions"
          value={status?.positions || 0}
          subValue="Max: 5"
        />
        <MetricCard
          label="Win Rate"
          value="68%"
          subValue="Last 20 trades"
          trend="up"
        />
        <MetricCard
          label="Profit Factor"
          value="2.15"
          subValue="Excellent"
          trend="up"
        />
      </div>

      {/* Main Chart Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[400px]">
        {/* Equity Curve */}
        <div className="lg:col-span-2 bg-card border border-white/10 rounded-xl p-6 flex flex-col">
          <h3 className="text-lg font-semibold mb-6">Equity Curve</h3>
          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorEq" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00f5ff" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#00f5ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="name"
                  stroke="#555"
                  tick={{ fill: "#8892a6" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  stroke="#555"
                  tick={{ fill: "#8892a6" }}
                  axisLine={false}
                  tickLine={false}
                  domain={["auto", "auto"]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0a0f1c",
                    borderColor: "#333",
                  }}
                  itemStyle={{ color: "#00f5ff" }}
                />
                <Area
                  type="monotone"
                  dataKey="eq"
                  stroke="#00f5ff"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorEq)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Activity Log */}
        <div className="bg-card border border-white/10 rounded-xl p-6 overflow-hidden flex flex-col">
          <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
          <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin">
            {trades?.history?.slice(0, 10).map((log: any, i: number) => (
              <div
                key={i}
                className="text-sm p-3 rounded-lg bg-white/5 border border-white/5 hover:border-white/20 transition-colors"
              >
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>{log.time}</span>
                  <span className="uppercase">{log.type}</span>
                </div>
                <p className="text-gray-300">{log.message}</p>
              </div>
            ))}
            {!trades?.history?.length && (
              <p className="text-gray-500 italic">No activity yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
