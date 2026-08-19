"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, CheckCircle2, Circle } from "lucide-react";

interface ChecklistProps {
  eventId: number;
}

interface ChecklistItem {
  id: string;
  task: string;
  completed: boolean;
}

const DEFAULT_TASKS = [
  "Verify event venue reservation details",
  "Finalize menu choices with caterer",
  "Distribute digital invitations to guests",
  "Review decoration arrangement plan",
  "Confirm slot timing with photographer",
  "Organize event music playlist/DJ schedule",
  "Check parking options and access paths",
];

export default function Checklist({ eventId }: ChecklistProps) {
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [taskText, setTaskText] = useState("");

  // Load from local storage
  useEffect(() => {
    const key = `event_${eventId}_checklist`;
    const stored = localStorage.getItem(key);
    if (stored) {
      try {
        setItems(JSON.parse(stored));
      } catch (e) {
        console.error(e);
      }
    } else {
      // Setup default seed tasks
      const seed = DEFAULT_TASKS.map((t) => ({
        id: crypto.randomUUID(),
        task: t,
        completed: false,
      }));
      setItems(seed);
      localStorage.setItem(key, JSON.stringify(seed));
    }
  }, [eventId]);

  function saveItems(newItems: ChecklistItem[]) {
    setItems(newItems);
    localStorage.setItem(`event_${eventId}_checklist`, JSON.stringify(newItems));
  }

  function handleAddTask(e: React.FormEvent) {
    e.preventDefault();
    if (!taskText.trim()) return;

    const newItem: ChecklistItem = {
      id: crypto.randomUUID(),
      task: taskText.trim(),
      completed: false,
    };

    saveItems([...items, newItem]);
    setTaskText("");
  }

  function toggleComplete(id: string) {
    const updated = items.map((item) =>
      item.id === id ? { ...item, completed: !item.completed } : item
    );
    saveItems(updated);
  }

  function handleDeleteTask(id: string) {
    saveItems(items.filter((item) => item.id !== id));
  }

  // Progress metrics
  const completedCount = items.filter((item) => item.completed).length;
  const totalCount = items.length;
  const percentComplete = Math.min(100, Math.round((completedCount / totalCount) * 100)) || 0;

  return (
    <div className="space-y-6">
      {/* Progress header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Preparations Checklist</h2>
          <p className="text-xs text-gray-400">
            Track key milestones and requirements leading to event day.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-gray-500">
            {completedCount}/{totalCount} Completed
          </span>
          <span className="rounded-full bg-blue-50 text-blue-700 px-3 py-1 text-xs font-bold shadow-sm">
            {percentComplete}% Done
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-300"
          style={{ width: `${percentComplete}%` }}
        />
      </div>

      {/* Checklist Grid */}
      <div className="grid gap-6 md:grid-cols-5 items-start">
        {/* Task lists */}
        <div className="md:col-span-3 space-y-2">
          {items.map((item) => (
            <div
              key={item.id}
              className={`flex items-center justify-between rounded-xl border p-4 transition ${
                item.completed ? "bg-gray-50 border-gray-150 opacity-70" : "bg-white hover:border-blue-300"
              }`}
            >
              <button
                onClick={() => toggleComplete(item.id)}
                className="flex items-center gap-3 text-left font-medium text-sm text-gray-700 flex-1 cursor-pointer"
              >
                {item.completed ? (
                  <CheckCircle2 className="text-green-500 shrink-0" size={20} />
                ) : (
                  <Circle className="text-gray-300 shrink-0 hover:text-blue-500" size={20} />
                )}
                <span className={item.completed ? "line-through text-gray-400" : "text-gray-850"}>
                  {item.task}
                </span>
              </button>

              <button
                onClick={() => handleDeleteTask(item.id)}
                className="text-red-400 hover:text-red-600 transition ml-3 cursor-pointer"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>

        {/* Add custom item card */}
        <div className="md:col-span-2 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h3 className="text-base font-bold text-gray-800 mb-3">Add Custom Task</h3>
          <p className="text-xs text-gray-400 leading-relaxed mb-4">
            Create tasks specific to your decorators, catering guidelines, seating charts, or transport logistics.
          </p>

          <form onSubmit={handleAddTask} className="space-y-3">
            <input
              type="text"
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="E.g., Contact catering supervisor"
              value={taskText}
              onChange={(e) => setTaskText(e.target.value)}
              required
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 py-2.5 font-semibold text-white transition text-xs shadow-sm cursor-pointer"
            >
              Add Task
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
