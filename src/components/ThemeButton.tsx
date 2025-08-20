import { useTheme } from "./theme/ThemeProvider";

export default function ThemeButton() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-pressed={isDark}
      title="Cambiar tema"
      className="
        inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-sm transition-colors
        border-slate-300 bg-white text-slate-700 hover:bg-slate-100
        focus:outline-none focus:ring-2 focus:ring-blue-500/50
        dark:border-neutral-700 dark:bg-neutral-800 dark:text-slate-100 dark:hover:bg-neutral-700
      "
    >
      <span aria-hidden="true">{isDark ? "🌙" : "☀️"}</span>
      <span className="hidden sm:inline">{isDark ? "Dark" : "Light"}</span>
    </button>
  );
}
