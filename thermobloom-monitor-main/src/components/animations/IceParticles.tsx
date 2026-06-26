import { useMemo } from "react";

interface Props {
  count?: number;
}

export const IceParticles = ({ count = 14 }: Props) => {
  const crystals = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        top: Math.random() * 100,
        delay: Math.random() * 2,
        size: 6 + Math.random() * 10,
      })),
    [count]
  );

  const mists = useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 5,
        size: 60 + Math.random() * 80,
      })),
    []
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      {/* mist */}
      {mists.map((m) => (
        <div
          key={`m-${m.id}`}
          className="cold-mist absolute rounded-full blur-2xl"
          style={{
            left: `${m.left}%`,
            bottom: 0,
            width: m.size,
            height: m.size,
            background: "hsl(199 89% 70% / 0.35)",
            animationDelay: `${m.delay}s`,
          }}
        />
      ))}
      {/* crystals */}
      {crystals.map((c) => (
        <svg
          key={c.id}
          viewBox="0 0 24 24"
          className="ice-shimmer absolute"
          style={{
            left: `${c.left}%`,
            top: `${c.top}%`,
            width: c.size,
            height: c.size,
            color: "hsl(199 95% 80%)",
            animationDelay: `${c.delay}s`,
            filter: "drop-shadow(0 0 4px hsl(199 95% 70%))",
          }}
          fill="currentColor"
        >
          <path d="M12 2v20M2 12h20M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="12" cy="12" r="1.5" />
        </svg>
      ))}
    </div>
  );
};
