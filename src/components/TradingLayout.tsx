import Table from "./Table";
import PriceLine from "./charts/PriceLine";
import type { SelectedCoin } from "./charts/PriceLine";
import { useState } from "react";

export default function TradingLayout() {
  const [selected, setSelected] = useState<SelectedCoin | null>(null);

  return (
    <div className="w-full overflow-hidden">
      <div className="flex flex-col lg:flex-row gap-3 pb-3 h-full">
        <section
          className="order-1 lg:order-none flex-1 min-w-0 rounded-xl p-3 mb-3 border transition-colors
                     bg-white dark:bg-neutral-900
                     border-slate-200 dark:border-neutral-800"
        >
          <header className="mb-3 flex flex-wrap items-center gap-2 justify-between">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
              {selected
                ? `${selected.name} (${selected.symbol})`
                : "Selecciona una moneda"}
            </h2>
            {selected && (
              <div className="text-sm text-slate-600 dark:text-slate-300">
                ${selected.price.toLocaleString()} • 1h{" "}
                {selected.pct1h.toFixed(2)}% • 24h {selected.pct24h.toFixed(2)}%
                • 7d {selected.pct7d.toFixed(2)}%
              </div>
            )}
          </header>

          <PriceLine
            coin={selected}
            heightClasses="h-[260px] sm:h-[360px] md:h-[520px] lg:h-[750px]"
          />
        </section>
        <aside
          className="order-2 lg:order-none shrink-0 rounded-xl p-3 w-full lg:w-[440px] overflow-y-auto mb-3 border transition-colors
                     bg-white dark:bg-neutral-900
                     border-slate-200 dark:border-neutral-800
                     max-h-[50vh] lg:max-h-none"
        >
          <Table
            onSelect={setSelected}
            selectedId={selected?.id ?? null}
            refreshMs={60000}
          />
        </aside>
      </div>
    </div>
  );
}
