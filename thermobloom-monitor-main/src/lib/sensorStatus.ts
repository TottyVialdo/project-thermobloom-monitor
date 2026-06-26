export type TempCategory = "cold" | "normal" | "warning" | "danger";

export interface StatusInfo {
  category: TempCategory;
  label: string;
  emoji: string;
  textClass: string;
  bgGradient: string;
  glow: string;
  ringHsl: string;
}

export function getTempStatus(temp: number): StatusInfo {
  if (temp > 35) {
    return {
      category: "danger",
      label: "Panas Ekstrim",
      emoji: "🔥",
      textClass: "text-status-danger",
      bgGradient: "bg-gradient-danger",
      glow: "shadow-glow-danger",
      ringHsl: "var(--status-danger)",
    };
  }
  if (temp >= 30) {
    return {
      category: "warning",
      label: "Panas",
      emoji: "🌶️",
      textClass: "text-status-warning",
      bgGradient: "bg-gradient-warning",
      glow: "shadow-glow-warning",
      ringHsl: "var(--status-warning)",
    };
  }
  if (temp >= 18) {
    return {
      category: "normal",
      label: "Sejuk",
      emoji: "🍃",
      textClass: "text-status-normal",
      bgGradient: "bg-gradient-normal",
      glow: "shadow-glow-normal",
      ringHsl: "var(--status-normal)",
    };
  }
  return {
    category: "cold",
    label: "Dingin",
    emoji: "❄️",
    textClass: "text-status-cold",
    bgGradient: "bg-gradient-cold",
    glow: "shadow-glow-cold",
    ringHsl: "var(--status-cold)",
  };
}

export function getHumidityStatus(humidity: number) {
  if (humidity > 75) return { label: "Lembap", textClass: "text-status-cold" };
  if (humidity >= 40) return { label: "Nyaman", textClass: "text-status-normal" };
  return { label: "Kering", textClass: "text-status-warning" };
}
