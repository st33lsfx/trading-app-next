interface StatusBadgeProps {
  status: string; // "Running" | "Stopped"
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const isRunning = status === "Running";

  return (
    <div
      className={`
      inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-sm font-semibold
      ${
        isRunning
          ? "bg-neon-green/10 border-neon-green/30 text-neon-green"
          : "bg-neon-red/10 border-neon-red/30 text-neon-red"
      }
    `}
    >
      <span
        className={`w-2 h-2 rounded-full ${isRunning ? "bg-neon-green animate-pulse" : "bg-neon-red"}`}
      />
      {status.toUpperCase()}
    </div>
  );
}
