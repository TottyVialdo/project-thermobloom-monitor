interface Props {
  label?: string;
  size?: "sm" | "md" | "lg";
}

export const LoadingSpinner = ({ label = "Memuat data sensor...", size = "md" }: Props) => {
  const dim = size === "sm" ? 28 : size === "lg" ? 64 : 44;
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-10">
      <div className="relative" style={{ width: dim, height: dim }}>
        <div
          className="absolute inset-0 rounded-full border-2 border-muted"
          style={{ borderTopColor: "hsl(var(--primary))" }}
        />
        <div
          className="absolute inset-1 rounded-full border-2 border-transparent animate-spin"
          style={{
            borderTopColor: "hsl(var(--primary))",
            animationDuration: "1.2s",
          }}
        />
        <div
          className="absolute inset-3 rounded-full animate-spin"
          style={{
            border: "2px solid transparent",
            borderRightColor: "hsl(var(--status-warning))",
            animationDuration: "1.8s",
            animationDirection: "reverse",
          }}
        />
      </div>
      {label && <p className="text-sm text-muted-foreground font-mono">{label}</p>}
    </div>
  );
};
