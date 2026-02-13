interface ProgressRingProps {
  totalMinutes: number;
  completedMinutes: number;
}

const ProgressRing = ({ totalMinutes, completedMinutes }: ProgressRingProps) => {
  const remaining = Math.max(0, totalMinutes - completedMinutes);
  const percentage = totalMinutes > 0 ? (completedMinutes / totalMinutes) * 100 : 0;
  const clampedPercentage = Math.min(100, percentage);

  const size = 200;
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clampedPercentage / 100) * circumference;

  const hours = Math.floor(remaining / 60);
  const mins = remaining % 60;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg viewBox={`0 0 ${size} ${size}`} className="-rotate-90 w-44 h-44 sm:w-52 sm:h-52">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="hsl(var(--muted))"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="hsl(var(--primary))"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="progress-ring"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Restante</span>
        <span className="text-3xl sm:text-4xl font-bold font-display text-foreground">
          {hours}h {String(mins).padStart(2, "0")}m
        </span>
        <span className="text-xs sm:text-sm text-muted-foreground mt-1">
          {clampedPercentage.toFixed(0)}% concluído
        </span>
      </div>
    </div>
  );
};

export default ProgressRing;
