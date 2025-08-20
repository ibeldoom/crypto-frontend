import Header from "./components/Header";
import TradingLayout from "./components/TradingLayout";
import "./App.css";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col overflow-hidden bg-slate-50 text-slate-800 dark:bg-neutral-950 dark:text-slate-100 transition-colors">
      <Header />
      <main className="flex-1 overflow-hidden p-4">
        <TradingLayout />
      </main>
    </div>
  );
}
