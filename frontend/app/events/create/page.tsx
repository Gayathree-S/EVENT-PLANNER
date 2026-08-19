"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Sparkles, Calendar, Users, DollarSign, MapPin } from "lucide-react";

import Navbar from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import api from "@/lib/api";
import { getAccessToken } from "@/lib/auth";

export default function CreateEventPage() {
  const router = useRouter();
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
    food_required: false,
    catering_type: "",
    decoration_required: false,
    decoration_style: "",
    photography_required: false,
    music_required: false,
    parking_required: false,
    accommodation_required: false,
    accessibility_required: false,
    theme: "",
    special_requirements: "",
  });

  useEffect(() => {
    if (!getAccessToken()) {
      router.replace("/login");
    }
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

      const response = await api.post("/api/events/", payload);
      const newEvent = response.data;

      // Automatically trigger plan creation for the new event!
      await api.post("/api/planner/", { event: newEvent.id });

      router.push(`/events/${newEvent.id}`);
    } catch (err: any) {
      console.error(err);
      setError(
        err?.response?.data
          ? Object.entries(err.response.data)
              .map(([k, v]) => `${k}: ${JSON.stringify(v)}`)
              .join(" | ")
          : "Unable to create the event. Please verify the input values."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 pb-20">
        <Navbar />

        <main className="mx-auto max-w-4xl px-6 py-10">
          <Link
            href="/events"
            className="flex w-fit items-center gap-2 text-sm font-semibold text-gray-600 transition hover:text-blue-600"
          >
            <ArrowLeft size={16} />
            Back to events
          </Link>

          <div className="mt-6 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Create Event
              </h1>
              <p className="mt-2 text-gray-500">
                Provide the event details to generate a schedule and budget plan automatically.
              </p>
            </div>
          </div>

          {error && (
            <div className="mt-6 rounded-xl bg-red-50 p-4 border border-red-200 text-sm text-red-600 shadow-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            {/* Step 1: Basic Info */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-lg font-bold text-gray-800">
                <Calendar className="text-blue-500" size={20} />
                General Details
              </h2>
              <div className="mt-6 grid gap-6 md:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Event Name</label>
                  <input
                    type="text"
                    className="rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    placeholder="E.g., John & Jane Wedding"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Event Type</label>
                  <select
                    className="rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                    value={form.event_type}
                    onChange={(e) => setForm({ ...form, event_type: e.target.value })}
                  >
                    <option value="WEDDING">Wedding</option>
                    <option value="BIRTHDAY">Birthday</option>
                    <option value="CORPORATE">Corporate Event</option>
                    <option value="CONFERENCE">Conference</option>
                    <option value="PARTY">Party</option>
                    <option value="ENGAGEMENT">Engagement</option>
                    <option value="REUNION">Family Reunion</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Date</label>
                  <input
                    type="date"
                    className="rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    value={form.event_date}
                    onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Start Time</label>
                    <input
                      type="time"
                      className="rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      value={form.start_time}
                      onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">End Time</label>
                    <input
                      type="time"
                      className="rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      value={form.end_time}
                      onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Step 2: Planning & Scale */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-lg font-bold text-gray-800">
                <Users className="text-purple-500" size={20} />
                Scale & Budget
              </h2>
              <div className="mt-6 grid gap-6 md:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Guest Count</label>
                  <div className="relative">
                    <Users size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="number"
                      min="1"
                      className="w-full rounded-xl border border-gray-200 pl-10 pr-4 py-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      value={form.guest_count}
                      onChange={(e) => setForm({ ...form, guest_count: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Total Budget ($)</label>
                  <div className="relative">
                    <DollarSign size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="number"
                      min="0"
                      className="w-full rounded-xl border border-gray-200 pl-10 pr-4 py-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      value={form.budget}
                      onChange={(e) => setForm({ ...form, budget: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Venue Setting</label>
                  <select
                    className="rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                    value={form.venue_type}
                    onChange={(e) => setForm({ ...form, venue_type: e.target.value })}
                  >
                    <option value="INDOOR">Indoor</option>
                    <option value="OUTDOOR">Outdoor</option>
                    <option value="BOTH">Indoor & Outdoor</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-3">
                  <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Location / City</label>
                  <div className="relative">
                    <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      className="w-full rounded-xl border border-gray-200 pl-10 pr-4 py-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      placeholder="E.g., Chennai, Tamil Nadu, India"
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      required
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Step 3: Requirements */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-lg font-bold text-gray-800">
                <Sparkles className="text-yellow-500" size={20} />
                Amenities & Services
              </h2>
              <div className="mt-6 space-y-5">
                <div className="grid gap-4 md:grid-cols-2">
                  <label className="flex items-center gap-3 rounded-xl border p-4 hover:bg-gray-50 transition cursor-pointer font-medium text-gray-800">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      checked={form.food_required}
                      onChange={(e) => setForm({ ...form, food_required: e.target.checked })}
                    />
                    <div>
                      <p className="text-sm font-semibold">Catering / Food</p>
                      <p className="text-xs text-gray-400">Meals or snacks for guests</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 rounded-xl border p-4 hover:bg-gray-50 transition cursor-pointer font-medium text-gray-800">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      checked={form.decoration_required}
                      onChange={(e) => setForm({ ...form, decoration_required: e.target.checked })}
                    />
                    <div>
                      <p className="text-sm font-semibold">Decorations</p>
                      <p className="text-xs text-gray-400">Floral, lightings, and drapery</p>
                    </div>
                  </label>
                </div>

                {/* Conditional details fields */}
                {(form.food_required || form.decoration_required) && (
                  <div className="grid gap-6 md:grid-cols-2 rounded-xl bg-gray-50 p-4 border border-dashed">
                    {form.food_required && (
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-gray-500">Catering Preference</label>
                        <input
                          type="text"
                          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                          placeholder="E.g., Vegetarian, Buffet, Fine Dining"
                          value={form.catering_type}
                          onChange={(e) => setForm({ ...form, catering_type: e.target.value })}
                        />
                      </div>
                    )}
                    {form.decoration_required && (
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-gray-500">Decoration Theme Style</label>
                        <input
                          type="text"
                          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                          placeholder="E.g., Modern, Rustic, Royal, Minimalist"
                          value={form.decoration_style}
                          onChange={(e) => setForm({ ...form, decoration_style: e.target.value })}
                        />
                      </div>
                    )}
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-3">
                  <label className="flex items-center gap-3 rounded-lg border p-3 hover:bg-gray-50 transition cursor-pointer text-sm">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      checked={form.photography_required}
                      onChange={(e) => setForm({ ...form, photography_required: e.target.checked })}
                    />
                    Photography
                  </label>

                  <label className="flex items-center gap-3 rounded-lg border p-3 hover:bg-gray-50 transition cursor-pointer text-sm">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      checked={form.music_required}
                      onChange={(e) => setForm({ ...form, music_required: e.target.checked })}
                    />
                    Live Music / DJ
                  </label>

                  <label className="flex items-center gap-3 rounded-lg border p-3 hover:bg-gray-50 transition cursor-pointer text-sm">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      checked={form.parking_required}
                      onChange={(e) => setForm({ ...form, parking_required: e.target.checked })}
                    />
                    Guest Parking
                  </label>

                  <label className="flex items-center gap-3 rounded-lg border p-3 hover:bg-gray-50 transition cursor-pointer text-sm">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      checked={form.accommodation_required}
                      onChange={(e) => setForm({ ...form, accommodation_required: e.target.checked })}
                    />
                    Accommodation
                  </label>

                  <label className="flex items-center gap-3 rounded-lg border p-3 hover:bg-gray-50 transition cursor-pointer text-sm">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      checked={form.accessibility_required}
                      onChange={(e) => setForm({ ...form, accessibility_required: e.target.checked })}
                    />
                    Wheelchair Access
                  </label>
                </div>
              </div>
            </div>

            {/* Step 4: Notes & Aesthetics */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-800">Additional Instructions</h2>
              <div className="mt-6 grid gap-6">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Theme / Color Palette</label>
                  <input
                    type="text"
                    className="rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    placeholder="E.g., Emerald Green & Gold, Fairy Tale, Pastel Lavender"
                    value={form.theme}
                    onChange={(e) => setForm({ ...form, theme: e.target.value })}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Special Requests / Requirements</label>
                  <textarea
                    className="rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    rows={4}
                    placeholder="List details about stage specs, sound limits, food allergies, VIP invites, etc."
                    value={form.special_requirements}
                    onChange={(e) => setForm({ ...form, special_requirements: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 py-4 font-bold text-white shadow-md transition-all hover:opacity-95 hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting ? (
                <span>Creating event plan...</span>
              ) : (
                <>
                  <Sparkles size={18} />
                  <span>Create & Generate Plan</span>
                </>
              )}
            </button>
          </form>
        </main>
      </div>
    </ProtectedRoute>
  );
}
