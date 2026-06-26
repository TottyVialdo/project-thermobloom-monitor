import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Reading } from "@/lib/sensorApi";

interface Props {
  data: Reading[];
  height?: number;
}

const formatTime = (iso: string) => {
  const d = new Date(iso);
  return `${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`;
};

export const SensorChart = ({ data, height = 280 }: Props) => {
  const chartData = data.map((d) => ({
    time: formatTime(d.timestamp),
    temperature: d.temperature,
    humidity: d.humidity,
  }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(var(--neon-cyan))" stopOpacity={0.55} />
            <stop offset="100%" stopColor="hsl(var(--neon-cyan))" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="humGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(var(--neon-purple))" stopOpacity={0.45} />
            <stop offset="100%" stopColor="hsl(var(--neon-purple))" stopOpacity={0} />
          </linearGradient>
          <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 6" vertical={false} />
        <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} interval="preserveStartEnd" />
        <YAxis yAxisId="t" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
        <YAxis yAxisId="h" orientation="right" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
        <Tooltip
          contentStyle={{
            background: "hsl(var(--popover))",
            border: "1px solid hsl(var(--neon-cyan) / 0.4)",
            borderRadius: 12,
            fontSize: 12,
            boxShadow: "0 0 20px hsl(var(--neon-cyan) / 0.25)",
          }}
          labelStyle={{ color: "hsl(var(--muted-foreground))" }}
          formatter={(value: number, name: string) => [
            `${value.toFixed(1)}${name === "temperature" ? "°C" : "%"}`,
            name === "temperature" ? "Suhu" : "Kelembapan",
          ]}
        />
        <Area
          yAxisId="t"
          type="monotone"
          dataKey="temperature"
          stroke="hsl(var(--neon-cyan))"
          strokeWidth={2.6}
          fill="url(#tempGrad)"
          dot={false}
          activeDot={{ r: 5, fill: "hsl(var(--neon-cyan))", stroke: "hsl(var(--neon-cyan))", filter: "url(#neonGlow)" }}
          style={{ filter: "drop-shadow(0 0 6px hsl(var(--neon-cyan) / 0.7))" }}
        />
        <Area
          yAxisId="h"
          type="monotone"
          dataKey="humidity"
          stroke="hsl(var(--neon-purple))"
          strokeWidth={2.2}
          fill="url(#humGrad)"
          dot={false}
          activeDot={{ r: 5, fill: "hsl(var(--neon-purple))", stroke: "hsl(var(--neon-purple))", filter: "url(#neonGlow)" }}
          style={{ filter: "drop-shadow(0 0 5px hsl(var(--neon-purple) / 0.6))" }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};
