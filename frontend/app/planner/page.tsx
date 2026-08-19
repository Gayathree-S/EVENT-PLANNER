"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import Navbar from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import api from "@/lib/api";
import { getAccessToken } from "@/lib/auth";
import Link from "next/link";

interface EventPlan {
  id: number;
  event_name?: string;
  summary?: string;
  schedule?: Array<{ time: string; title: string }>;
  budget_breakdown?: Record<string, number>;
  recommendations?: string[];
  plan_source?: string;
  event?: number;
}

export default function PlannerPage() {
  const router = useRouter();
  const [plans, setPlans] = useState<EventPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    event_type: "WEDDING",
    event_date: "",
    start_time: "",
    end_time: "",
    guest_count: "100",
    budget: "50000",
    venue_type: "INDOOR",
    location: "",
    food_required: true,
    decoration_required: true,
    photography_required: true,
    accessibility_required: true,
    theme: "",
    special_requirements: "",
  });

  useEffect(() => {
    if (!getAccessToken()) {
      router.replace("/login");
      return;
    }

    async function loadPlans() {
      try {
        const response = await api.get("/api/planner/");
        setPlans(Array.isArray(response.data) ? response.data : response.data.results || []);
      } catch (error) {
        console.error("Failed to load plans:", error);
      } finally {
        setLoading(false);
      }
    }

    loadPlans();
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const payload = {
        ...form,
        guest_count: Number(form.guest_count),
        budget: Number(form.budget),
      };

      const createEventResponse = await api.post("/api/events/", payload);
      const eventId = createEventResponse.data.id;

      const planResponse = await api.post("/api/planner/", { event: eventId });
      setPlans((current) => [planResponse.data, ...current]);
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data ? JSON.stringify(err.response.data) : "Unable to create the plan right now.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <Navbar />

        <main className="mx-auto max-w-7xl px-6 py-10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Event Planner</h1>
              <p className="mt-2 text-gray-500">Enter your event details and create a tailored plan.</p>
            </div>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <form onSubmit={handleSubmit} className="rounded-2xl bg-white p-6 shadow">
              <h2 className="text-xl font-semibold">Plan your event</h2>
              <p className="mt-2 text-sm text-gray-500">The planner will use your event information to generate a useful schedule and budget.</p>

              {error && <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>}

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <input className="rounded-lg border px-3 py-2" placeholder="Event name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                <select className="rounded-lg border px-3 py-2" value={form.event_type} onChange={(e) => setForm({ ...form, event_type: e.target.value })}>
                  <option value="WEDDING">Wedding</option>
                  <option value="BIRTHDAY">Birthday</option>
                  <option value="CORPORATE">Corporate</option>
                  <option value="CONFERENCE">Conference</option>
                  <option value="PARTY">Party</option>
                  <option value="ENGAGEMENT">Engagement</option>
                  <option value="REUNION">Reunion</option>
                  <option value="OTHER">Other</option>
                </select>
                <input className="rounded-lg border px-3 py-2" type="date" value={form.event_date} onChange={(e) => setForm({ ...form, event_date: e.target.value })} required />
                <input className="rounded-lg border px-3 py-2" type="time" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} required />
                <input className="rounded-lg border px-3 py-2" type="time" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} />
                <input className="rounded-lg border px-3 py-2" type="number" min="1" value={form.guest_count} onChange={(e) => setForm({ ...form, guest_count: e.target.value })} required />
                <input className="rounded-lg border px-3 py-2" type="number" min="0" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} required />
                <select className="rounded-lg border px-3 py-2" value={form.venue_type} onChange={(e) => setForm({ ...form, venue_type: e.target.value })}>
                  <option value="INDOOR">Indoor</option>
                  <option value="OUTDOOR">Outdoor</option>
                  <option value="BOTH">Both</option>
                </select>
                <input className="rounded-lg border px-3 py-2" placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required />
                <input className="rounded-lg border px-3 py-2" placeholder="Theme" value={form.theme} onChange={(e) => setForm({ ...form, theme: e.target.value })} />
                <textarea className="rounded-lg border px-3 py-2 md:col-span-2" placeholder="Special requirements" value={form.special_requirements} onChange={(e) => setForm({ ...form, special_requirements: e.target.value })} rows={3} />
              </div>

              <div className="mt-5 flex flex-wrap gap-4 text-sm">
                <label className="flex items-center gap-2"><input type="checkbox" checked={form.food_required} onChange={(e) => setForm({ ...form, food_required: e.target.checked })} /> Food required</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={form.decoration_required} onChange={(e) => setForm({ ...form, decoration_required: e.target.checked })} /> Decoration required</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={form.photography_required} onChange={(e) => setForm({ ...form, photography_required: e.target.checked })} /> Photography required</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={form.accessibility_required} onChange={(e) => setForm({ ...form, accessibility_required: e.target.checked })} /> Accessibility required</label>
              </div>

              <button type="submit" disabled={submitting} className="mt-6 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white disabled:opacity-50">
                {submitting ? "Creating plan..." : "Create plan"}
              </button>
            </form>

            <div className="space-y-6">
              <div className="rounded-2xl bg-white p-6 shadow">
                <h2 className="text-xl font-semibold">Latest plans</h2>
                {loading ? <p className="mt-4 text-gray-500">Loading planner...</p> : plans.length === 0 ? <p className="mt-4 text-gray-500">No plans yet.</p> : (
                  <div className="mt-4 space-y-4">
                    {plans.slice(0, 5).map((plan) => (
                      <div key={plan.id} className="rounded-lg border p-3">
                        <div>
                          <p className="font-semibold text-gray-800">{plan.event_name || `Plan #${plan.id}`}</p>
                        </div>
                        <p className="mt-1 text-sm text-gray-600 line-clamp-3">{plan.summary}</p>
                        <div className="mt-3 flex items-center gap-2 border-t pt-2">
                          <Link href={`/events/${plan.event}`} className="text-xs text-blue-600 font-semibold hover:underline">
                            Open Dashboard
                          </Link>
                          <span className="text-gray-300 text-xs">|</span>
                          <Link href={`/venues?eventId=${plan.event}`} className="text-xs text-purple-600 font-semibold hover:underline">
                            Find Venues
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
