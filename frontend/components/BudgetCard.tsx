"use client";

import { useState, useEffect } from "react";
import { DollarSign, Plus, Trash2, AlertCircle } from "lucide-react";

interface BudgetCardProps {
  eventId: number;
  totalBudget: number;
  plannedBudget: Record<string, number>;
}

interface Expense {
  id: string;
  name: string;
  category: string;
  amount: number;
}

export default function BudgetCard({ eventId, totalBudget, plannedBudget }: BudgetCardProps) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("venue");
  const [amount, setAmount] = useState("");

  // Load from local storage
  useEffect(() => {
    const key = `event_${eventId}_expenses`;
    const stored = localStorage.getItem(key);
    if (stored) {
      try {
        setExpenses(JSON.parse(stored));
      } catch (e) {
        console.error(e);
      }
    }
  }, [eventId]);

  function saveExpenses(newExpenses: Expense[]) {
    setExpenses(newExpenses);
    localStorage.setItem(`event_${eventId}_expenses`, JSON.stringify(newExpenses));
  }

  function handleAddExpense(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !amount.trim()) return;

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) return;

    const newExpense: Expense = {
      id: crypto.randomUUID(),
      name: name.trim(),
      category,
      amount: numAmount,
    };

    saveExpenses([...expenses, newExpense]);
    setName("");
    setAmount("");
  }

  function handleDeleteExpense(id: string) {
    saveExpenses(expenses.filter((exp) => exp.id !== id));
  }

  // Calculate totals
  const totalActual = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const remaining = totalBudget - totalActual;
  const percentUsed = Math.min(100, Math.round((totalActual / totalBudget) * 100)) || 0;

  // Group actual expenses by category
  const actualByCategory = expenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
    return acc;
  }, {} as Record<string, number>);

  // Compile list of all categories involved
  const allCategories = Array.from(
    new Set([...Object.keys(plannedBudget), ...Object.keys(actualByCategory)])
  );

  return (
    <div className="space-y-6">
      {/* Overview Card */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <DollarSign className="text-green-500" size={20} />
          Budget Allocation Control
        </h2>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-gray-50 p-4 border text-center">
            <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider block">Limit</span>
            <span className="mt-1 text-2xl font-black text-gray-800">${totalBudget.toLocaleString()}</span>
          </div>
          <div className="rounded-xl bg-blue-50/50 p-4 border border-blue-100 text-center">
            <span className="text-xs text-blue-500 font-semibold uppercase tracking-wider block">Spent</span>
            <span className="mt-1 text-2xl font-black text-blue-700">${totalActual.toLocaleString()}</span>
          </div>
          <div className={`rounded-xl p-4 border text-center ${remaining < 0 ? "bg-red-50 border-red-200 text-red-700" : "bg-green-50 border-green-200 text-green-700"}`}>
            <span className="text-xs font-semibold uppercase tracking-wider block">Remaining</span>
            <span className="mt-1 text-2xl font-black">${remaining.toLocaleString()}</span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-6">
          <div className="flex justify-between items-center text-xs text-gray-500 font-semibold mb-2">
            <span>Progress Spent</span>
            <span className={percentUsed > 90 ? "text-red-500" : ""}>{percentUsed}% Used</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                percentUsed > 95
                  ? "bg-red-600 animate-pulse"
                  : percentUsed > 80
                    ? "bg-yellow-500"
                    : "bg-blue-600"
              }`}
              style={{ width: `${percentUsed}%` }}
            />
          </div>
        </div>
      </div>

      {/* Detail breakdowns */}
      <div className="grid gap-6 md:grid-cols-5">
        {/* Tracker Form */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm md:col-span-2">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Plus className="text-blue-500" size={18} />
            Add Expense Log
          </h3>
          <form onSubmit={handleAddExpense} className="space-y-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-400">Expense Label</label>
              <input
                type="text"
                placeholder="E.g., Hall Deposit, Wedding cake"
                className="rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-400">Category Group</label>
              <select
                className="rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="venue">Venue Rent</option>
                <option value="catering">Catering / Food</option>
                <option value="decor">Decorations</option>
                <option value="photography">Photography</option>
                <option value="staffing">Staffing</option>
                <option value="miscellaneous">Miscellaneous</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-400">Amount ($)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                className="rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 py-3 font-semibold text-white transition cursor-pointer text-sm shadow-sm"
            >
              Add Expense Log
            </button>
          </form>
        </div>

        {/* Expenses List & comparison table */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm md:col-span-3 flex flex-col h-full justify-between">
          <div>
            <h3 className="text-lg font-bold text-gray-800 mb-4">Actuals vs Planned</h3>
            <div className="space-y-4">
              {allCategories.map((cat) => {
                const plannedVal = plannedBudget[cat] || 0;
                const actualVal = actualByCategory[cat] || 0;
                const statusPercent = Math.min(100, plannedVal > 0 ? Math.round((actualVal / plannedVal) * 100) : 0);

                return (
                  <div key={cat} className="space-y-1.5 border-b pb-3 last:border-0 last:pb-0">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-gray-700 capitalize">{cat}</span>
                      <span className="text-gray-400">
                        Spent: <span className="font-semibold text-gray-700">${actualVal}</span> of ${plannedVal}
                      </span>
                    </div>
                    {plannedVal > 0 && (
                      <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            statusPercent > 100 ? "bg-red-500" : "bg-green-500"
                          }`}
                          style={{ width: `${statusPercent}%` }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {expenses.length > 0 && (
            <div className="mt-8 border-t pt-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Logged History</h4>
              <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                {expenses.map((exp) => (
                  <div key={exp.id} className="flex items-center justify-between bg-gray-50 border rounded-lg px-3 py-2 text-xs">
                    <div>
                      <span className="font-semibold text-gray-800">{exp.name}</span>
                      <span className="ml-2 text-gray-400 capitalize bg-gray-200/50 rounded px-1">{exp.category}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-gray-800">${exp.amount}</span>
                      <button
                        onClick={() => handleDeleteExpense(exp.id)}
                        className="text-red-500 hover:text-red-700 transition cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
