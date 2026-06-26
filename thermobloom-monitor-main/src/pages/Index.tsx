import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Activity, Clock, Cpu, MapPin, TrendingDown, TrendingUp, Wifi, WifiOff } from "lucide-react";
import { useIsMobile } from "@/hooks/useIsMobile";
import {
  fetchMobileSensors,
  fetchWebSensors,
  fetchWithRetry,
  getSensorEndpointLabel,
  isReadingFresh,
  type MobilePayload,
  type WebPayload,
} from "@/lib/sensorApi";
import { getTempStatus } from "@/lib/sensorStatus";
import { StatusCard } from "@/components/StatusCard";
import { SensorChart } from "@/components/SensorChart";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { ErrorState } from "@/components/ErrorState";
import { ExportCSVButton } from "@/components/ExportCSVButton";
import { cn } from "@/lib/utils";

const REFRESH_MS = 3000;

const Index = () => {
  const isMobile = useIsMobile();
  const [webData, setWebData] = useState<WebPayload | null>(null);
  const [mobileData, setMobileData] = useState<MobilePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [connected, setConnected] = useState(false);
  const connectedRef = useRef(connected);

  const load = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      setError(null);
      try {
        if (isMobile) {
          const data = await fetchWithRetry(() => fetchMobileSensors(), 3);
          setMobileData(data);
          // Cek freshness — kalo data lebih dari 15 detik, anggap ESP disconnect
          const fresh = isReadingFresh(data.current);
          if (fresh !== connectedRef.current) {
            setConnected(fresh);
            connectedRef.current = fresh;
          }
        } else {
          const data = await fetchWithRetry(() => fetchWebSensors(), 3);
          setWebData(data);
          const fresh = isReadingFresh(data.current);
          if (fresh !== connectedRef.current) {
            setConnected(fresh);
            connectedRef.current = fresh;
          }
        }
        setLastUpdate(new Date());
      } catch (e) {
        setError(e instanceof Error ? e.message : "Terjadi kesalahan tak terduga");
        if (connectedRef.current) {
          setConnected(false);
          connectedRef.current = false;
        }
      } finally {
        setLoading(false);
      }
    },
    [isMobile]
  );

  useEffect(() => {
    load();
    const id = setInterval(() => load(true), REFRESH_MS);
    return () => clearInterval(id);
  }, [load]);

  return (
    <main className="min-h-screen px-4 py-6 md:px-8 md:py-10">
      <div className="max-w-6xl mx-auto">
        <Header isMobile={isMobile} lastUpdate={lastUpdate} endpoint={getSensorEndpointLabel()} connected={connected} loading={loading && !webData && !mobileData} />

        <div className="mb-4 rounded-xl border border-dashed border-border/70 bg-background/40 p-3 text-xs text-muted-foreground">
          Data real-time dari ESP32/DHT22 &mdash; pastikan backend NestJS berjalan dan <span className="font-mono text-foreground">VITE_SENSOR_API_URL</span> mengarah ke <span className="font-mono text-foreground">http://localhost:3000/api/sensor</span>
        </div>

        {loading && !webData && !mobileData ? (
          <LoadingSpinner size="lg" />
        ) : error ? (
          <ErrorState message={error} onRetry={() => load()} />
        ) : isMobile && mobileData ? (
          <MobileView data={mobileData} />
        ) : webData ? (
          <DesktopView data={webData} />
        ) : null}

        <Footer />
      </div>
    </main>
  );
};

const Header = ({
  isMobile,
  lastUpdate,
  endpoint,
  connected,
  loading,
}: {
  isMobile: boolean;
  lastUpdate: Date | null;
  endpoint: string;
  connected: boolean;
  loading: boolean;
}) => (
  <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
    <div className="flex items-center gap-3">
      <div className="w-11 h-11 rounded-xl bg-gradient-normal border border-border/60 flex items-center justify-center pulse-glow">
        <Activity className="w-5 h-5 text-primary" />
      </div>
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
          Thermo<span className="text-primary">Bloom</span>
        </h1>
        <p className="text-xs text-muted-foreground font-mono">
          Monitoring Suhu & Kelembapan Real-time
        </p>
      </div>
    </div>
    <div className="flex flex-col items-start sm:items-end gap-1 text-xs font-mono text-muted-foreground">
      {/* Connection indicator */}
      <span className="inline-flex items-center gap-2">
        {loading ? (
          <>
            <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" />
            <span className="text-yellow-400 font-semibold">Menghubungkan...</span>
          </>
        ) : connected ? (
          <>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
            <span className="text-emerald-400 font-semibold">ESP32 Terhubung</span>
          </>
        ) : (
          <>
            <span className="w-2 h-2 rounded-full bg-red-500" />
            <span className="text-red-400 font-semibold">ESP32 Terputus</span>
          </>
        )}
      </span>
      {lastUpdate && connected && (
        <span className="inline-flex items-center gap-1.5">
          <Clock className="w-3 h-3" />
          Update {lastUpdate.toLocaleTimeString("id-ID")}
        </span>
      )}
    </div>
  </header>
);

// ===================== DESKTOP =====================
const DesktopView = ({ data }: { data: WebPayload }) => {
  const status = getTempStatus(data.current.temperature);
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="grid grid-cols-1 lg:grid-cols-3 gap-5"
    >
      {/* Big status card */}
      <div className="lg:col-span-2">
        <StatusCard
          temperature={data.current.temperature}
          humidity={data.current.humidity}
          variant="large"
          location={data.device.location}
        />
      </div>

      {/* Stats panel */}
      <div className="space-y-4">
        <DeviceCard data={data} />
        <StatGrid stats={data.stats} accent={status.textClass} />
      </div>

      {/* Chart */}
      <div className="lg:col-span-3 glass rounded-2xl p-6 animate-fade-in">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-semibold">Riwayat 4 Jam Terakhir</h2>
            <p className="text-xs text-muted-foreground">Temperatur (°C) &amp; Kelembapan (%)</p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <Legend color="hsl(var(--neon-cyan))" label="Suhu" />
            <Legend color="hsl(var(--neon-purple))" label="Kelembapan" />
          </div>
        </div>
        <SensorChart data={data.history} height={300} />
      </div>

      {/* History table */}
      <div className="lg:col-span-3 glass rounded-2xl p-6 animate-fade-in">
        <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
          <h2 className="text-lg font-semibold">Tabel Riwayat</h2>
          <ExportCSVButton data={[...data.history].reverse()} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
                <th className="py-2 pr-4">Waktu</th>
                <th className="py-2 pr-4">Suhu</th>
                <th className="py-2 pr-4">Kelembapan</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {[...data.history].reverse().slice(0, 10).map((r) => {
                const s = getTempStatus(r.temperature);
                return (
                  <tr key={r.timestamp} className="border-b border-border/40 last:border-none">
                    <td className="py-2.5 pr-4 font-mono text-muted-foreground">
                      {new Date(r.timestamp).toLocaleTimeString("id-ID")}
                    </td>
                    <td className={cn("py-2.5 pr-4 font-mono font-semibold", s.textClass)}>
                      {r.temperature.toFixed(1)}°C
                    </td>
                    <td className="py-2.5 pr-4 font-mono">{r.humidity.toFixed(0)}%</td>
                    <td className="py-2.5">
                      <span className={cn("text-xs font-medium", s.textClass)}>
                        {s.emoji} {s.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
};

const Legend = ({ color, label }: { color: string; label: string }) => (
  <span className="inline-flex items-center gap-2 text-muted-foreground">
    <span className="w-3 h-3 rounded-full" style={{ background: color }} />
    {label}
  </span>
);

const DeviceCard = ({ data }: { data: WebPayload }) => (
  <div className="glass rounded-2xl p-5">
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Perangkat</h3>
      {data.history.length > 0 ? (
        <Wifi className="w-4 h-4 text-emerald-400" />
      ) : (
        <WifiOff className="w-4 h-4 text-red-400" />
      )}
    </div>
    <div className="space-y-3 text-sm">
      <Row icon={<Cpu className="w-4 h-4" />} label="ID Sensor" value={data.device.id} />
      <Row icon={<MapPin className="w-4 h-4" />} label="Lokasi" value={data.device.location} />
      <Row icon={<Clock className="w-4 h-4" />} label="Uptime" value={`${data.device.uptimeHours} jam`} />
    </div>
  </div>
);

const Row = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) => (
  <div className="flex items-center justify-between">
    <span className="inline-flex items-center gap-2 text-muted-foreground">
      {icon} {label}
    </span>
    <span className="font-mono">{value}</span>
  </div>
);

const StatGrid = ({ stats, accent }: { stats: WebPayload["stats"]; accent: string }) => (
  <div className="glass rounded-2xl p-5">
    <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
      Statistik Suhu
    </h3>
    <div className="grid grid-cols-3 gap-3 text-center">
      <StatPill icon={<TrendingDown className="w-3.5 h-3.5" />} label="Min" value={`${stats.min.toFixed(1)}°`} className="text-status-cold" />
      <StatPill icon={<Activity className="w-3.5 h-3.5" />} label="Avg" value={`${stats.avg.toFixed(1)}°`} className={accent} />
      <StatPill icon={<TrendingUp className="w-3.5 h-3.5" />} label="Max" value={`${stats.max.toFixed(1)}°`} className="text-status-danger" />
    </div>
  </div>
);

const StatPill = ({
  icon,
  label,
  value,
  className,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  className?: string;
}) => (
  <div className="rounded-xl bg-background/40 border border-border/40 p-3">
    <div className="flex items-center justify-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
      {icon} {label}
    </div>
    <div className={cn("font-mono text-lg font-bold mt-1", className)}>{value}</div>
  </div>
);

// ===================== MOBILE =====================
const MobileView = ({ data }: { data: MobilePayload }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-5"
    >
      <StatusCard
        temperature={data.current.temperature}
        humidity={data.current.humidity}
        variant="small"
        location={data.device.location}
      />

      <div className="flex justify-center">
        <ExportCSVButton data={[...data.recent].reverse()} />
      </div>

      <div className="glass rounded-2xl p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">
          5 Pengukuran Terakhir
        </h2>
        <ul className="divide-y divide-border/40">
          {[...data.recent].reverse().map((r) => {
            const s = getTempStatus(r.temperature);
            return (
              <li key={r.timestamp} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <span className="text-lg">{s.emoji}</span>
                  <div>
                    <div className={cn("font-mono font-semibold", s.textClass)}>
                      {r.temperature.toFixed(1)}°C
                    </div>
                    <div className="text-xs text-muted-foreground font-mono">
                      {new Date(r.timestamp).toLocaleTimeString("id-ID")}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-mono">{r.humidity.toFixed(0)}%</div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {s.label}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </motion.div>
  );
};

const Footer = () => (
  <footer className="mt-10 text-center text-xs text-muted-foreground font-mono">
    ThermoBloom · BFF Pattern · Web &amp; Mobile endpoints
  </footer>
);

export default Index;
