import { useMemo } from "react";

interface Props {
  count?: number;
}

const LEAF_PATH = "M12 2C7 7 4 11 4 15a8 8 0 0016 0c0-4-3-8-8-13z";

export const LeafParticles = ({ count = 8 }: Props) => {
  const leaves = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 8,
        duration: 7 + Math.random() * 5,
        size: 14 + Math.random() * 14,
        hue: 130 + Math.random() * 40,
      })),
    [count]
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      {leaves.map((l) => (
        <svg
          key={l.id}
          viewBox="0 0 24 24"
          className="leaf-fall absolute"
          style={{
            left: `${l.left}%`,
            top: -20,
            width: l.size,
            height: l.size,
            color: `hsl(${l.hue} 60% 55%)`,
            animationDelay: `${l.delay}s`,
            animationDuration: `${l.duration}s`,
            filter: "drop-shadow(0 2px 4px hsl(140 60% 20% / 0.4))",
          }}
          fill="currentColor"
        >
          <path d={LEAF_PATH} />
        </svg>
      ))}
    </div>
  );
};
