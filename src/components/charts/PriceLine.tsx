import { useEffect, useRef } from "react";
import { createChart, AreaSeries, LineStyle } from "lightweight-charts";
import type {
  IChartApi,
  ISeriesApi,
  LineData,
  Time,
  IPriceLine,
  SeriesMarker,
  ISeriesMarkersPluginApi,
} from "lightweight-charts";
import { createSeriesMarkers } from "lightweight-charts"; // ✅ v5: desde el paquete principal
import { useTheme } from "../theme/ThemeProvider";
import { chartPalette } from "./chartPalette";

export type SelectedCoin = {
  id: number;
  name: string;
  symbol: string;
  price: number;
  pct1h: number;
  pct24h: number;
  pct7d: number;
};

type Props = {
  coin: SelectedCoin | null;
  /** Alturas responsive del contenedor externo */
  heightClasses?: string; // ej: "h-[260px] sm:h-[360px] md:h-[520px] lg:h-[750px]"
};

export default function PriceLine({ coin, heightClasses }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Area"> | null>(null);
  const priceLineRef = useRef<IPriceLine | null>(null);
  const p1hLineRef = useRef<IPriceLine | null>(null);
  const markersApiRef = useRef<ISeriesMarkersPluginApi<Time> | null>(null);

  const labelMapRef = useRef<Record<number, string>>({});
  const { theme } = useTheme();

  // Montaje
  useEffect(() => {
    const el = containerRef.current;
    const wrap = wrapRef.current;
    if (!el || !wrap) return;

    const rect = wrap.getBoundingClientRect();
    const pal = chartPalette(theme);

    const chart = createChart(el, {
      width: Math.max(0, Math.floor(rect.width)),
      height: Math.max(120, Math.floor(rect.height)),
      layout: pal.layout,
      grid: pal.grid,
      rightPriceScale: {
        ...pal.rightPriceScale,
        scaleMargins: { top: 0.12, bottom: 0.12 },
      },
      timeScale: pal.timeScale,
      crosshair: {
        vertLine: {
          color: pal.layout.textColor as string,
          style: LineStyle.Dashed,
          width: 1,
          labelVisible: false,
        },
        horzLine: {
          color: pal.layout.textColor as string,
          style: LineStyle.Dashed,
          width: 1,
          labelVisible: false,
        },
      },
    });
    chartRef.current = chart;

    chart.applyOptions({
      timeScale: {
        ...pal.timeScale,
        timeVisible: false, // pon true si quieres horas también
        tickMarkFormatter: (
          time: number,
          _t: any,
          locale: Intl.LocalesArgument
        ) => {
          const d = new Date((time as number) * 1000);
          return d.toLocaleDateString(locale, {
            day: "2-digit",
            month: "short",
          });
        },
      },
    });

    chart.applyOptions({
      timeScale: { ...pal.timeScale, timeVisible: true, secondsVisible: false },
    });

    // Serie tipo Área
    const series = chart.addSeries(AreaSeries);
    series.applyOptions({
      lineWidth: 2,
      lineColor: pal.lineColor,
      topColor:
        theme === "dark" ? "rgba(16,185,129,0.18)" : "rgba(14,165,233,0.18)",
      bottomColor: "rgba(0,0,0,0)",
      priceFormat: { type: "price", precision: 2, minMove: 0.01 },
      priceLineVisible: false, // usamos price line manual
    });
    seriesRef.current = series;

    // Resize reactivo
    const ro = new ResizeObserver(() => {
      const r = wrap.getBoundingClientRect();
      chart.applyOptions({
        width: Math.max(0, Math.floor(r.width)),
        height: Math.max(120, Math.floor(r.height)),
      });
    });
    ro.observe(wrap);

    // Tooltip con crosshair
    chart.subscribeCrosshairMove((param) => {
      const tip = tooltipRef.current;
      if (!tip || !param.point || !param.time) {
        if (tip) tip.style.display = "none";
        return;
      }
      const { x, y } = param.point;
      const bounds = el.getBoundingClientRect();
      if (x < 0 || y < 0 || x > bounds.width || y > bounds.height) {
        tip.style.display = "none";
        return;
      }
      const series = seriesRef.current;
      if (!series) return;
      const d = param.seriesData.get(series) as LineData | undefined;
      if (!d || d.value == null) {
        tip.style.display = "none";
        return;
      }
      const timeSec = param.time as number;
      const label =
        labelMapRef.current[timeSec] ??
        new Date(timeSec * 1000).toLocaleString();
      tip.innerHTML = `<strong>${label}</strong><br/>$${Number(
        d.value
      ).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
      tip.style.left = `${x + 12}px`;
      tip.style.top = `${y + 12}px`;
      tip.style.display = "block";
    });

    return () => {
      ro.disconnect();
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
      priceLineRef.current = null;
      markersApiRef.current?.setMarkers([]);
      markersApiRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // crear una vez

  // Datos
  useEffect(() => {
    const chart = chartRef.current;
    const series = seriesRef.current;
    if (!coin || !chart || !series) return;

    const now = Math.floor(Date.now() / 1000);
    const pNow = coin.price;
    const p1h = pNow / (1 + (coin.pct1h ?? 0) / 100);
    const p24h = pNow / (1 + (coin.pct24h ?? 0) / 100);
    const p7d = pNow / (1 + (coin.pct7d ?? 0) / 100);

    const t7d = now - 7 * 24 * 3600;
    const t24 = now - 24 * 3600;
    const t1h = now - 1 * 3600;

    const data: LineData[] = [
      { time: t7d as Time, value: p7d },
      { time: t24 as Time, value: p24h },
      { time: t1h as Time, value: p1h },
      { time: now as Time, value: pNow },
    ];

    // etiquetas para tooltip
    labelMapRef.current = {
      [t7d]: "7d",
      [t24]: "24h",
      [t1h]: "1h",
      [now]: "Ahora",
    };

    // set data
    series.setData(data);

    // price line (actualiza si existe)
    if (priceLineRef.current) {
      series.removePriceLine(priceLineRef.current);
      priceLineRef.current = null;
    }
    priceLineRef.current = series.createPriceLine({
      price: pNow,
      color: "#10b981",
      lineWidth: 1,
      lineStyle: LineStyle.Dotted,
      title: "Ahora",
      axisLabelVisible: false,
    });

    if (p1hLineRef.current) {
      series.removePriceLine(p1hLineRef.current);
      p1hLineRef.current = null;
    }

    p1hLineRef.current = series.createPriceLine({
      price: p1h,
      color: "#3b82f6", // azul
      lineWidth: 1,
      lineStyle: LineStyle.Dashed,
      title: "1h",
      axisLabelVisible: true,
    });

    // marcadores con plugin v5
    const markers: SeriesMarker<Time>[] = [
      {
        time: t7d as Time,
        position: "aboveBar",
        color: "#94a3b8",
        shape: "circle",
        text: "7d",
      },
      {
        time: t24 as Time,
        position: "aboveBar",
        color: "#94a3b8",
        shape: "circle",
        text: "24h",
      },
      {
        time: t1h as Time,
        position: "aboveBar",
        color: "#94a3b8",
        shape: "circle",
        text: "1h",
      },
      {
        time: now as Time,
        position: "aboveBar",
        color: "#10b981",
        shape: "circle",
        text: "Ahora",
      },
    ];

    if (!markersApiRef.current) {
      markersApiRef.current = createSeriesMarkers(series, markers);
    } else {
      markersApiRef.current.setMarkers(markers);
    }

    chart.timeScale().fitContent();
  }, [coin]);

  // Tema
  useEffect(() => {
    const chart = chartRef.current;
    const series = seriesRef.current;
    if (!chart || !series) return;
    const pal = chartPalette(theme);
    chart.applyOptions({
      layout: pal.layout,
      grid: pal.grid,
      rightPriceScale: {
        ...pal.rightPriceScale,
        scaleMargins: { top: 0.12, bottom: 0.12 },
      },
      timeScale: pal.timeScale,
      crosshair: {
        vertLine: {
          color: pal.layout.textColor as string,
          style: LineStyle.Dashed,
          width: 1,
          labelVisible: false,
        },
        horzLine: {
          color: pal.layout.textColor as string,
          style: LineStyle.Dashed,
          width: 1,
          labelVisible: false,
        },
      },
    });
    series.applyOptions({
      lineColor: pal.lineColor,
      topColor:
        theme === "dark" ? "rgba(16,185,129,0.18)" : "rgba(14,165,233,0.18)",
      bottomColor: "rgba(0,0,0,0)",
    });
  }, [theme]);

  return (
    <div
      ref={wrapRef}
      className={
        "relative w-full " +
        (heightClasses ?? "h-[260px] sm:h-[360px] md:h-[520px] lg:h-[750px]")
      }
    >
      {/* Chart canvas */}
      <div ref={containerRef} className="absolute inset-0" />

      {/* Tooltip flotante */}
      <div
        ref={tooltipRef}
        className="pointer-events-none absolute hidden rounded-md px-2 py-1 text-xs shadow-lg
                   bg-black/70 text-white dark:bg-black/70"
      />
    </div>
  );
}
