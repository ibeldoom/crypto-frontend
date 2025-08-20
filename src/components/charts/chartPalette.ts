import type { Theme } from "../theme/ThemeProvider";

export function chartPalette(theme: Theme) {
  const isDark = theme === "dark";
  return {
    layout: {
      background: { color: isDark ? "#0b0f19" : "#ffffff" },
      textColor: isDark ? "#e5e7eb" : "#0f172a",
    },
    grid: {
      vertLines: { color: isDark ? "#1f2937" : "#e5e7eb" },
      horzLines: { color: isDark ? "#1f2937" : "#e5e7eb" },
    },
    rightPriceScale: { borderColor: isDark ? "#374151" : "#cbd5e1" },
    timeScale: { borderColor: isDark ? "#374151" : "#cbd5e1" },
    lineColor: isDark ? "#10b981" : "#0ea5e9", // puedes ajustar
    candle: {
      upColor: isDark ? "#22c55e" : "#16a34a",
      downColor: isDark ? "#ef4444" : "#dc2626",
      wickUpColor: isDark ? "#22c55e" : "#16a34a",
      wickDownColor: isDark ? "#ef4444" : "#dc2626",
      borderUpColor: isDark ? "#22c55e" : "#16a34a",
      borderDownColor: isDark ? "#ef4444" : "#dc2626",
    },
  };
}
