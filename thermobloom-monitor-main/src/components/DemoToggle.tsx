import { cn } from "@/lib/utils";
import type { DemoMode } from "@/lib/sensorApi";

interface Props {
  value: DemoMode;
  onChange: (m: DemoMode) => void;
}

const OPTIONS: { value: DemoMode; label: string; emoji: string }[] = [
  { value: "auto", label: "Auto", emoji: "🎲" },
  { value: "cold", label: "Dingin", emoji: "❄️" },
  { value: "normal", label: "Sejuk", emoji: "🍃" },
  { value: "warning", label: "Panas", emoji: "🌶️" },
  { value: "danger", label: "Ekstrim", emoji: "🔥" },
];

export const DemoToggle = ({ value, onChange }: Props) => (
  <div className="glass rounded-full p-1 inline-flex flex-wrap gap-1">
    {OPTIONS.map((o) => (
      <button
        key={o.value}
        onClick={() => onChange(o.value)}
        className={cn(
          "px-3 py-1.5 rounded-full text-xs font-medium transition-all",
          value === o.value
            ? "bg-primary text-primary-foreground shadow-glow-normal"
            : "text-muted-foreground hover:text-foreground"
        )}
      >
        <span className="mr-1">{o.emoji}</span>
        {o.label}
      </button>
    ))}
  </div>
);
