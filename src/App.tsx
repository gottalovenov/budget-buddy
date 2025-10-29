
import React, { useEffect, useMemo, useState } from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from "recharts";
import { useTranslation } from "react-i18next";
import { formatCurrency, getCurrencySymbol } from "./utils/format";
import { useLocalStorage } from "./hooks/useLocalStorage";

type Expense = {
  id: string;
  date: string;
  amount: number;
  category: string;
  note: string;
  currency: string;
};

const categories = [
  "Food",
  "Transport",
  "Rent",
  "Insurance",
  "Shopping",
  "Education",
  "Leisure",
  "Other",
];

const COLORS = ["#36C2CE", "#3C79E6", "#FACC15", "#FB7185", "#10B981", "#6366F1", "#F59E0B", "#A855F7"];

export default function App() {
  const { t, i18n } = useTranslation();
  const [expenses, setExpenses] = useLocalStorage<Expense[]>("bb-expenses", []);
  const [currency, setCurrency] = useLocalStorage("bb-currency", "CHF");
  const [theme, setTheme] = useLocalStorage("bb-theme", "light");

  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    amount: "",
    category: categories[0],
    note: "",
  });

  // language auto detection on first run (i18next handles detection but this ensures categories translation)
  useEffect(() => {
    const userLang = navigator.language.toLowerCase();
    const base = userLang.split("-")[0];
    const supported = ["en", "de", "fr", "es", "pt"];
    if (supported.includes(base)) i18n.changeLanguage(base);
  }, [i18n]);

  const addExpense = () => {
    if (!form.amount) return;
    const newExpense: Expense = {
      id: crypto.randomUUID(),
      date: form.date,
      amount: Number(form.amount),
      category: form.category,
      note: form.note,
      currency,
    };
    setExpenses([newExpense, ...expenses]);
    setForm({ ...form, amount: "", note: "" });
  };

  const removeExpense = (id: string) => {
    setExpenses(expenses.filter((e) => e.id !== id));
  };

  const totals = useMemo(() => {
    const byCategory: Record<string, number> = {};
    categories.forEach((c) => (byCategory[c] = 0));
    expenses.forEach((e) => (byCategory[e.category] += e.amount));
    const total = expenses.reduce((s, e) => s + e.amount, 0);
    return { byCategory, total };
  }, [expenses]);

  const chartData = Object.entries(totals.byCategory).map(([name, value]) => ({ name: t(name), value }));

  const handleThemeToggle = () => setTheme(theme === "light" ? "dark" : "light");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 flex flex-col">
      <header className="bg-bb-gradient text-white p-4 flex justify-between items-center">
        <h1 className="text-lg font-semibold">Budget Buddy</h1>
        <div className="flex gap-2 items-center">
          <select
            className="bg-white/20 text-white rounded px-2 py-1 text-sm"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          >
            {["CHF", "EUR", "USD", "GBP", "JPY", "PHP"].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <button
            onClick={handleThemeToggle}
            className="bg-white/20 px-2 py-1 rounded text-sm hover:bg-white/30"
            title="Toggle theme"
          >
            {theme === "light" ? "🌙" : "☀️"}
          </button>
        </div>
      </header>

      <main className="flex-1 p-4 space-y-4 overflow-y-auto">
        <section className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-4 shadow-sm">
          <h2 className="text-base font-semibold mb-2">{t("add_expense")}</h2>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <input
              type="date"
              className="border rounded px-2 py-1 dark:bg-slate-700"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
            <input
              type="number"
              className="border rounded px-2 py-1 dark:bg-slate-700"
              placeholder={t("amount")}
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
            <select
              className="border rounded px-2 py-1 dark:bg-slate-700"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {categories.map((c) => (
                <option key={c} value={c}>{t(c)}</option>
              ))}
            </select>
            <input
              className="border rounded px-2 py-1 dark:bg-slate-700"
              placeholder={t("note")}
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
            />
          </div>
          <button
            onClick={addExpense}
            className="mt-3 w-full bg-bb-gradient text-white rounded-lg py-2 font-semibold"
          >
            {t("add")}
          </button>
        </section>

        <section className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-4 shadow-sm">
          <h2 className="text-base font-semibold mb-2">{t("overview")}</h2>
          <p className="text-xl font-bold mb-3">
            {formatCurrency(totals.total, currency)} {getCurrencySymbol(currency)}
          </p>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v) => formatCurrency(v as number, currency)} />
                <Bar dataKey="value" radius={[5, 5, 0, 0]}>
                  {chartData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-4 shadow-sm">
          <h2 className="text-base font-semibold mb-2">{t("expenses")}</h2>
          <ul className="divide-y divide-slate-200 dark:divide-slate-700 text-sm">
            {expenses.map((e) => (
              <li key={e.id} className="py-2 flex justify-between">
                <div>
                  <p className="font-medium">
                    {formatCurrency(e.amount, e.currency)} {getCurrencySymbol(e.currency)}
                  </p>
                  <p className="text-xs text-slate-500">{t(e.category)} • {e.date}</p>
                  {e.note && <p className="text-xs text-slate-400">{e.note}</p>}
                </div>
                <button
                  className="text-red-500 hover:text-red-600"
                  onClick={() => removeExpense(e.id)}
                  title="Delete"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="text-center text-xs text-slate-400 py-4">
        Budget Buddy © 2025
      </footer>
    </div>
  );
}
