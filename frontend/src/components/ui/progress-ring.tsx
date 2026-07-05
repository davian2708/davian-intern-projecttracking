export function ProgressRing({ value, size = 44 }: { value: number; size?: number }) {
  const stroke = 4;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={radius} strokeWidth={stroke} className="fill-none stroke-border" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        strokeWidth={stroke}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        className="fill-none stroke-accent transition-all duration-500"
      />
      <text
        x="50%"
        y="50%"
        className="fill-ink text-[10px] font-medium rotate-90"
        style={{ transformOrigin: "center", transformBox: "fill-box" }}
        textAnchor="middle"
        dominantBaseline="middle"
      >
        {value}%
      </text>
    </svg>
  );
}
