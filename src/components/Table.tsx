import { useEffect, useRef, useState } from "react";
import type { SelectedCoin } from "./charts/PriceLine";

type QuoteUSD = {
  price?: number;
  percent_change_1h?: number;
  percent_change_24h?: number;
  percent_change_7d?: number;
  market_cap?: number;
  volume_24h?: number;
};
type Quote = { USD?: QuoteUSD };
type CoinRow = { id: number; name: string; symbol: string; quote: Quote };

type Props = {
  onSelect: (coin: SelectedCoin) => void;
  selectedId?: number | null;
  refreshMs?: number;
};

export default function Table({
  onSelect,
  selectedId = null,
  refreshMs = 60000,
}: Props) {
  const [data, setData] = useState<CoinRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const firstLoadDone = useRef(false);
  const intervalRef = useRef<number | null>(null);

  const toSelected = (r: CoinRow): SelectedCoin => {
    const u = r.quote?.USD ?? {};
    return {
      id: r.id,
      name: r.name,
      symbol: r.symbol,
      price: u.price ?? 0,
      pct1h: u.percent_change_1h ?? 0,
      pct24h: u.percent_change_24h ?? 0,
      pct7d: u.percent_change_7d ?? 0,
      marketCap: u.market_cap ?? 0,
      volume24h: u.volume_24h ?? 0,
    } as any; //
  };

  const fetchRows = async (signal?: AbortSignal) => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/crypto/listings", {
        signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const rows = (json?.data ?? []) as CoinRow[];
      setData(rows);

      if (!firstLoadDone.current && rows.length && !selectedId) {
        firstLoadDone.current = true;
        onSelect(toSelected(rows[0]));
      }
      if (selectedId) {
        const match = rows.find((x) => x.id === selectedId);
        if (match) onSelect(toSelected(match));
      }
      setError(null);
    } catch (e: any) {
      if (e?.name !== "AbortError") setError(e?.message || "Error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchRows(controller.signal);

    intervalRef.current = window.setInterval(() => {
      if (document.hidden) return;
      fetchRows();
    }, refreshMs);

    const handleVisibility = () => {
      if (!document.hidden) fetchRows();
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      controller.abort();
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [refreshMs, selectedId]);

  const nfPrice = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });
  const nfPct = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

  if (loading)
    return (
      <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-300">
        Cargando...
      </div>
    );
  if (error)
    return (
      <div className="text-xs sm:text-sm text-red-600 dark:text-red-400">
        Error: {error}
      </div>
    );

  return (
    <table className="h-full w-full table-fixed text-xs sm:text-sm text-slate-800 dark:text-slate-100 transition-colors border-separate border-spacing-0">
      <thead className="sticky top-0 z-30 border-b bg-slate-50/95 dark:bg-neutral-900/95 backdrop-blur border-slate-200 dark:border-neutral-800 text-slate-600 dark:text-slate-300 transition-colors">
        <tr>
          <th className="text-left py-2 px-2 w-[24%]">Símbolo</th>
          <th className="hidden sm:table-cell text-left py-2 px-2 w-[30%]">
            Nombre
          </th>
          <th className="text-right py-2 px-2 w-[28%]">Precio</th>
          <th className="text-right py-2 px-2 w-[18%]">Cambio (24h)</th>
        </tr>
      </thead>

      <tbody>
        {data.map((r) => {
          const u = r.quote?.USD ?? {};
          const pct24 = u.percent_change_24h;
          const isSelected = r.id === selectedId;

          const handlePick = () => onSelect(toSelected(r));
          const onKeyDown = (e: React.KeyboardEvent<HTMLTableRowElement>) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handlePick();
            }
          };

          return (
            <tr
              key={r.id}
              role="button"
              tabIndex={0}
              aria-selected={isSelected}
              onClick={handlePick}
              onKeyDown={onKeyDown}
              className={`border-b border-slate-200 dark:border-neutral-800
                          hover:bg-slate-100 dark:hover:bg-neutral-800
                          focus:bg-slate-100 dark:focus:bg-neutral-800
                          ${
                            isSelected ? "bg-slate-200 dark:bg-neutral-800" : ""
                          }
                          outline-none transition-colors`}
            >
              <td className="py-2 px-2">{r.symbol}</td>
              <td className="hidden sm:table-cell py-2 px-2">{r.name}</td>
              <td className="py-2 px-2 text-right">
                {u.price != null ? nfPrice.format(u.price) : "—"}
              </td>
              <td
                className={`py-2 px-2 text-right ${
                  typeof pct24 === "number"
                    ? pct24 < 0
                      ? "text-red-600 dark:text-red-400"
                      : "text-green-600 dark:text-emerald-400"
                    : ""
                }`}
              >
                {typeof pct24 === "number" ? `${nfPct.format(pct24)}%` : "—"}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
