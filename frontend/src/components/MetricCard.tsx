interface MetricCardProps {
  label: string;
  value: string | number;
  subValue?: string;
  trend?: "up" | "down" | "neutral";
}

export default function MetricCard({
  label,
  value,
  subValue,
  trend,
}: MetricCardProps) {
  return (
    <div className="bg-card border border-white/10 rounded-xl p-6 relative overflow-hidden group hover:border-neon-cyan/50 hover:shadow-[0_0_20px_rgba(0,245,255,0.1)] transition-all duration-300">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-neon-cyan to-neon-pink opacity-0 group-hover:opacity-100 transition-opacity" />

      <p className="text-secondary text-xs uppercase tracking-wider font-semibold mb-2">
        {label}
      </p>

      <div className="flex items-baseline gap-2">
        <h3 className="text-3xl font-bold text-white font-mono">{value}</h3>
      </div>

      {subValue && (
        <p
          className={`text-sm mt-1 ${trend === "up" ? "text-neon-green" : trend === "down" ? "text-neon-red" : "text-gray-400"}`}
        >
          {subValue}
        </p>
      )}
    </div>
  );
}
