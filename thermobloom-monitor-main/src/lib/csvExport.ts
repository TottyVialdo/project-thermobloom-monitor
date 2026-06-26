import type { Reading } from "./sensorApi";
import { getTempStatus } from "./sensorStatus";

function pad(n: number) {
  return n.toString().padStart(2, "0");
}

function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function statusKeterangan(category: string): string {
  switch (category) {
    case "danger": return "Panas Ekstrim";
    case "warning": return "Panas";
    case "normal": return "Sejuk";
    case "cold": return "Es";
    default: return "-";
  }
}

function statusLabel(category: string): string {
  switch (category) {
    case "danger": return "Danger";
    case "warning": return "Warning";
    case "normal": return "Normal";
    case "cold": return "Dingin";
    default: return "-";
  }
}

export function readingsToCSV(readings: Reading[]): string {
  const header = "Timestamp,Suhu (°C),Kelembapan (%),Status,Keterangan";
  const rows = readings.map((r) => {
    const s = getTempStatus(r.temperature);
    return [
      formatTimestamp(r.timestamp),
      r.temperature.toFixed(1),
      r.humidity.toFixed(0),
      statusLabel(s.category),
      statusKeterangan(s.category),
    ].join(",");
  });
  return [header, ...rows].join("\n");
}

export function downloadCSV(readings: Reading[], filename?: string) {
  const csv = readingsToCSV(readings);
  const bom = "\uFEFF"; // Excel UTF-8
  const blob = new Blob([bom + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const name = filename ?? `thermobloom-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.csv`;
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
