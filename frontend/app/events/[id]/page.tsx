"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Users,
  DollarSign,
  Briefcase,
  Sparkles,
  ClipboardList,
  Map,
  Clock,
} from "lucide-react";

import Navbar from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import Loading from "@/components/Loading";
import api from "@/lib/api";
import BudgetCard from "@/components/BudgetCard";
import Checklist from "@/components/Checklist";
import Timeline from "@/components/Timeline";
import MapComponent from "@/components/Map";

interface FullEvent {
  id: number;
  name: string;
  event_type: string;
  event_date: string;
  start_time: string;
  end_time?: string;
  guest_count: number;
  budget: number;
  venue_type: string;
  location: string;
  food_required: boolean;
  catering_type?: string;
  decoration_required: boolean;
  decoration_style?: string;
  photography_required: boolean;
  music_required: boolean;
  parking_required: boolean;
  accommodation_required: boolean;
  accessibility_required: boolean;
  theme?: string;
  special_requirements?: string;
}

interface EventPlan {
  id: number;
  event: number;
  summary: string;
  schedule: Array<{ time: string; title: string }>;
  budget_breakdown: Record<string, number>;
  recommendations: string[];
  plan_source?: string;
}

interface Venue {
  id: number;
  name: string;
  category: string;
  latitude: number;
  longitude: number;
  address?: string;
  distance_km?: number;
  description?: string;
  source?: string;
}

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function EventDetailPage({ params }: PageProps) {
  const router = useRouter();
  const resolvedParams = use(params);
  const eventId = resolvedParams.id;

  const [event, setEvent] = useState<FullEvent | null>(null);
  const [plan, setPlan] = useState<EventPlan | null>(null);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<"plan" | "venues" | "checklist" | "budget">("plan");

  useEffect(() => {
    async function loadEventData() {
      try {
        const [eventRes, plansRes, venuesRes] = await Promise.all([
          api.get(`/api/events/${eventId}/`),
          api.get("/api/planner/"),
          api.get(`/api/maps/venues/?event=${eventId}`),
        ]);

        setEvent(eventRes.data);

        // Find the plan corresponding to this event
        const allPlans = Array.isArray(plansRes.data)
          ? plansRes.data
          : plansRes.data.results || [];
        const eventPlan = allPlans.find((p: EventPlan) => p.event === Number(eventId));
        setPlan(eventPlan || null);

        setVenues(
          Array.isArray(venuesRes.data)
            ? venuesRes.data
            : venuesRes.data.results || []
        );
      } catch (err: any) {
        console.error("Failed to load event details:", err);
        setError("Unable to load event details. It might have been deleted.");
      } finally {
        setLoading(false);
      }
    }

    loadEventData();
  }, [eventId]);

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <div className="mt-20">
            <Loading />
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  if (error || !event) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <main className="mx-auto max-w-xl px-6 py-20 text-center">
            <h1 className="text-2xl font-bold text-red-600">Error</h1>
            <p className="mt-2 text-gray-500">{error || "Event not found"}</p>
            <Link
              href="/events"
              className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-2 font-semibold text-white shadow hover:bg-blue-700"
            >
              Back to Events
            </Link>
          </main>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50 pb-20">
        <Navbar />

        <main className="mx-auto max-w-7xl px-6 py-10">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Link
                href="/events"
                className="flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-blue-600"
              >
                <ArrowLeft size={16} />
                Back to events
              </Link>
              <h1 className="mt-3 text-3xl font-bold text-gray-900">{event.name}</h1>
              <div className="mt-2 flex flex-wrap gap-4 text-sm text-gray-500">
                <span className="flex items-center gap-1.5">
                  <Calendar size={16} />
                  {event.event_date} @ {event.start_time}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin size={16} />
                  {event.location}
                </span>
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 uppercase">
                  {event.event_type}
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              <Link
                href={`/venues?eventId=${event.id}`}
                className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold hover:bg-gray-50"
              >
                Find Venues
              </Link>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="mt-8 grid gap-4 grid-cols-2 md:grid-cols-4">
            <StatCard icon={<Users className="text-blue-500" />} label="Expected Guests" value={`${event.guest_count} guests`} />
            <StatCard icon={<DollarSign className="text-green-500" />} label="Overall Budget" value={`$${event.budget}`} />
            <StatCard icon={<Briefcase className="text-purple-500" />} label="Setting" value={event.venue_type.toLowerCase()} />
            <StatCard icon={<Clock className="text-orange-500" />} label="Duration" value={event.end_time ? `${event.start_time} - ${event.end_time}` : `${event.start_time} onwards`} />
          </div>

          {/* Tab Navigation */}
          <div className="mt-10 border-b border-gray-200">
            <nav className="flex gap-6">
              <TabButton active={activeTab === "plan"} label="Event Plan" onClick={() => setActiveTab("plan")} icon={<Sparkles size={16} />} />
              <TabButton active={activeTab === "checklist"} label="Preparations Checklist" onClick={() => setActiveTab("checklist")} icon={<ClipboardList size={16} />} />
              <TabButton active={activeTab === "budget"} label="Budget Tracker" onClick={() => setActiveTab("budget")} icon={<DollarSign size={16} />} />
              <TabButton active={activeTab === "venues"} label={`Venues (${venues.length})`} onClick={() => setActiveTab("venues")} icon={<Map size={16} />} />
            </nav>
          </div>

          {/* Tab Content Panels */}
          <div className="mt-8">
            {activeTab === "plan" && (
              <div className="grid gap-8 lg:grid-cols-3">
                <div className="lg:col-span-2 space-y-6">
                  {plan ? (
                    <>
                      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                        <h2 className="text-xl font-bold flex items-center gap-2">
                          <Sparkles className="text-blue-500 animate-pulse" size={18} />
                          Event Overview
                        </h2>
                        <p className="mt-4 text-gray-700 leading-relaxed">{plan.summary}</p>
                      </div>

                      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                        <h2 className="text-xl font-bold mb-4">Event Day Schedule</h2>
                        <Timeline schedule={plan.schedule} />
                      </div>
                    </>
                  ) : (
                    <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
                      <Sparkles className="mx-auto text-gray-300" size={32} />
                      <h3 className="mt-4 text-lg font-semibold text-gray-800">No event plan available yet</h3>
                      <p className="mt-2 text-sm text-gray-500">Wait a few seconds or regenerate the plan.</p>
                      <button
                        onClick={async () => {
                          setLoading(true);
                          try {
                            const res = await api.post("/api/planner/", { event: event.id });
                            setPlan(res.data);
                          } catch (e) {
                            console.error(e);
                          } finally {
                            setLoading(false);
                          }
                        }}
                        className="mt-6 rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white"
                      >
                        Generate Plan
                      </button>
                    </div>
                  )}
                </div>

                {/* Recommendations */}
                <div className="space-y-6">
                  <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-800">Catering & Styling</h3>
                    <div className="mt-4 space-y-3 text-sm text-gray-600">
                      <p>
                        <strong>Food Required:</strong> {event.food_required ? `Yes (${event.catering_type || "Standard"})` : "No"}
                      </p>
                      <p>
                        <strong>Decoration Required:</strong> {event.decoration_required ? `Yes (${event.decoration_style || "Standard"})` : "No"}
                      </p>
                      {event.theme && (
                        <p>
                          <strong>Style Theme:</strong> {event.theme}
                        </p>
                      )}
                      {event.special_requirements && (
                        <div className="mt-3 rounded-lg bg-gray-50 p-3 text-xs border">
                          <strong>Special Notes:</strong> {event.special_requirements}
                        </div>
                      )}
                    </div>
                  </div>

                  {plan && plan.recommendations && (
                    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                      <h3 className="text-lg font-bold text-gray-800">Smart Tips</h3>
                      <ul className="mt-4 space-y-3 text-sm text-gray-600">
                        {plan.recommendations.map((rec, index) => (
                          <li key={index} className="flex gap-2">
                            <span className="text-blue-500 font-bold">•</span>
                            <span>{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "checklist" && (
              <div className="max-w-3xl mx-auto rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <Checklist eventId={event.id} />
              </div>
            )}

            {activeTab === "budget" && (
              <div className="max-w-3xl mx-auto space-y-6">
                <BudgetCard
                  eventId={event.id}
                  totalBudget={event.budget}
                  plannedBudget={plan?.budget_breakdown || {}}
                />
              </div>
            )}

            {activeTab === "venues" && (
              <div className="space-y-6">
                <MapComponent venues={venues} />

                {venues.length === 0 ? (
                  <div className="rounded-2xl border border-gray-100 bg-white p-10 text-center shadow-sm">
                    <h3 className="text-lg font-semibold text-gray-800">No synced venues found</h3>
                    <p className="mt-2 text-sm text-gray-500">
                      Refresh nearby venue options for this event location.
                    </p>
                    <Link
                      href={`/venues?eventId=${event.id}`}
                      className="mt-6 inline-block rounded-xl bg-blue-600 px-5 py-2 font-semibold text-white"
                    >
                      Search Venues
                    </Link>
                  </div>
                ) : (
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {venues.map((venue) => (
                      <div key={venue.id} className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100 hover:shadow-md transition">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="font-bold text-lg text-gray-800">{venue.name}</h3>
                          <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 capitalize">
                            {venue.category}
                          </span>
                        </div>
                        {venue.address && <p className="mt-3 text-xs text-gray-500">📍 {venue.address}</p>}
                        {venue.distance_km !== undefined && (
                          <p className="mt-2 text-xs font-semibold text-gray-600">
                            Distance: {venue.distance_km} km away
                          </p>
                        )}
                        {venue.description && (
                          <p className="mt-4 rounded-xl bg-blue-50/50 border border-blue-100 p-3 text-xs text-blue-800 italic">
                            {venue.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm flex items-center gap-4">
      <div className="rounded-xl bg-gray-50 p-3">{icon}</div>
      <div>
        <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">{label}</p>
        <p className="mt-1 font-bold text-gray-800">{value}</p>
      </div>
    </div>
  );
}

function TabButton({
  active,
  label,
  onClick,
  icon,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  icon: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 border-b-2 px-1 pb-4 text-sm font-semibold transition cursor-pointer ${
        active
          ? "border-blue-600 text-blue-600"
          : "border-transparent text-gray-400 hover:border-gray-300 hover:text-gray-600"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
