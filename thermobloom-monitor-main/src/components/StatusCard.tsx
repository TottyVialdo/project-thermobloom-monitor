import { motion } from "framer-motion";
import { Droplets, Thermometer } from "lucide-react";
import { getHumidityStatus, getTempStatus } from "@/lib/sensorStatus";
import { FireParticles } from "./animations/FireParticles";
import { LeafParticles } from "./animations/LeafParticles";
import { IceParticles } from "./animations/IceParticles";
import { cn } from "@/lib/utils";

interface Props {
  temperature: number;
  humidity: number;
  variant?: "large" | "small";
  location?: string;
}

export const StatusCard = ({ temperature, humidity, variant = "large", location }: Props) => {
  const status = getTempStatus(temperature);
  const humStatus = getHumidityStatus(humidity);
  const isLarge = variant === "large";

  const renderAnim = () => {
    if (status.category === "danger") return <FireParticles count={isLarge ? 18 : 8} intensity={isLarge ? "large" : "small"} />;
    if (status.category === "warning") return <FireParticles count={isLarge ? 8 : 5} intensity="small" />;
    if (status.category === "normal") return <LeafParticles count={isLarge ? 10 : 5} />;
    return <IceParticles count={isLarge ? 16 : 8} />;
  };

  const tempClass = cn(
    "font-mono font-bold tracking-tight tabular-nums",
    isLarge ? "text-7xl md:text-8xl" : "text-6xl",
    status.textClass,
    (status.category === "danger" || status.category === "warning") && "flame-text",
    status.category === "warning" && "heat-haze"
  );

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className={cn(
        "relative overflow-hidden rounded-2xl border border-border/60",
        "bg-gradient-card",
        status.glow,
        isLarge ? "p-8 md:p-10" : "p-6"
      )}
    >
      {/* status-tinted overlay */}
      <div className={cn("absolute inset-0 opacity-60", status.bgGradient)} />
      {renderAnim()}

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
              <Thermometer className="w-3.5 h-3.5" />
              <span>Suhu Saat Ini</span>
            </div>
            {location && <p className="text-xs text-muted-foreground/70 mt-1">{location}</p>}
          </div>
          <span
            className={cn(
              "px-3 py-1 rounded-full text-xs font-semibold backdrop-blur",
              "bg-background/40 border border-border/60",
              status.textClass
            )}
          >
            {status.emoji} {status.label}
          </span>
        </div>

        <div className="flex items-end gap-2">
          <span className={cn(tempClass, "neon-text-cyan")}>{temperature.toFixed(1)}</span>
          <span className={cn("text-2xl md:text-3xl font-mono mb-2 md:mb-3 neon-text-cyan", status.textClass)}>°C</span>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-border/40 pt-4">
          <div className="flex items-center gap-2">
            <Droplets className={cn("w-4 h-4", humStatus.textClass)} />
            <span className="text-sm text-muted-foreground">Kelembapan</span>
          </div>
          <div className="text-right">
            <span className="font-mono text-lg font-semibold neon-text-purple text-neon-purple">{humidity.toFixed(0)}%</span>
            <span className={cn("ml-2 text-xs", humStatus.textClass)}>{humStatus.label}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
