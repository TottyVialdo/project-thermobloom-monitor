import { useMemo } from "react";

interface Props {
  count?: number;
  intensity?: "small" | "large";
}

export const FireParticles = ({ count = 12, intensity = "large" }: Props) => {
  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 1.6,
        size: (intensity === "large" ? 6 : 4) + Math.random() * 6,
        duration: 1.2 + Math.random() * 1.2,
      })),
    [count, intensity]
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      {particles.map((p) => (
        <span
          key={p.id}
          className="fire-particle absolute bottom-0 rounded-full blur-[1px]"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            background:
              "radial-gradient(circle, hsl(50 100% 65%) 0%, hsl(25 100% 55%) 45%, hsl(0 90% 45% / 0.4) 100%)",
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
      {/* glow base */}
      <div
        className="absolute inset-x-0 bottom-0 h-1/2"
        style={{
          background:
            "radial-gradient(ellipse at bottom, hsl(14 100% 50% / 0.35) 0%, transparent 70%)",
        }}
      />
    </div>
  );
};
