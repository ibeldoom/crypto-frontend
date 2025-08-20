import ThemeButton from "./ThemeButton";

type Props = {};

export default function Header({}: Props) {
  return (
    <header className="sticky top-0 z-50 border-b transition-colors bg-white/70 dark:bg-neutral-900/70 supports-[backdrop-filter]:bg-white/60 dark:supports-[backdrop-filter]:bg-neutral-900/60 backdrop-blur border-slate-200 dark:border-neutral-800">
      <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-blue-600 dark:text-blue-400">
          CryptoInvestment
        </h1>

        <nav className="flex items-center gap-3">
          <ThemeButton />
        </nav>
      </div>
    </header>
  );
}
