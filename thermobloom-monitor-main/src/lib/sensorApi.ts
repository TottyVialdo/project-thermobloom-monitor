// Menghapus semua simulasi — sekarang pure real-time dari backend NestJS.
//   fetchWebSensors  -> GET {VITE_SENSOR_API_URL}/web
//   fetchMobileSensors -> GET {VITE_SENSOR_API_URL}/mobile

export interface Reading {
  timestamp: string;
  temperature: number;
  humidity: number;
}

export interface WebPayload {
  source: "web";
  current: Reading;
  history: Reading[];
  stats: { min: number; max: number; avg: number; minH: number; maxH: number; avgH: number };
  device: { id: string; location: string; uptimeHours: number };
}

export interface MobilePayload {
  source: "mobile";
  current: Reading;
  recent: Reading[]; // 5 terakhir
  device: { id: string; location: string };
}

const STALE_THRESHOLD_MS = 15_000; // 15 detik — ESP32 ngirim tiap 3 detik, kalo lewat 15 detik berarti disconnect

/** Cek apakah reading masih fresh (dalam 15 detik terakhir) */
export function isReadingFresh(reading: { timestamp: string }): boolean {
  const age = Date.now() - new Date(reading.timestamp).getTime();
  return age < STALE_THRESHOLD_MS;
}

function getApiBaseUrl(): string {
  const value = import.meta.env.VITE_SENSOR_API_URL?.toString().trim();
  if (!value) {
    throw new Error("VITE_SENSOR_API_URL belum dikonfigurasi — setel ke URL backend NestJS, misal http://localhost:3000/api/sensor");
  }
  return value.replace(/\/$/, "");
}

export function getSensorEndpointLabel(): string {
  try {
    return getApiBaseUrl();
  } catch {
    return "(VITE_SENSOR_API_URL belum dikonfigurasi)";
  }
}

export async function fetchWebSensors(): Promise<WebPayload> {
  const base = getApiBaseUrl();
  const url = `${base}/web`;

  const res = await fetch(url, {
    headers: { Accept: "application/json" },
  });

  if (!res.ok) {
    throw new Error(`Backend merespon ${res.status}: ${res.statusText}`);
  }

  const data = await res.json();
  return data as WebPayload;
}

export async function fetchMobileSensors(): Promise<MobilePayload> {
  const base = getApiBaseUrl();
  const url = `${base}/mobile`;

  const res = await fetch(url, {
    headers: { Accept: "application/json" },
  });

  if (!res.ok) {
    throw new Error(`Backend merespon ${res.status}: ${res.statusText}`);
  }

  const data = await res.json();
  return data as MobilePayload;
}

// === Retry wrapper (max 3) ===
export async function fetchWithRetry<T>(fn: () => Promise<T>, max = 3): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= max; attempt++) {
    try {
      return await fn();
    } catch (e) {
      lastErr = e;
      if (attempt < max) {
        await new Promise((r) => setTimeout(r, 600 * attempt));
      }
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("Unknown error");
}