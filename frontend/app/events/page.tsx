"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import Navbar from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import Loading from "@/components/Loading";
import api from "@/lib/api";

import type { Event } from "@/types/event";

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadEvents() {
      try {
        const response = await api.get(
          "/api/events/"
        );

        const data = response.data;

        setEvents(
          Array.isArray(data)
            ? data
            : data.results || []
        );
      } catch (error) {
        console.error(error);
        setError("Unable to load events.");
      } finally {
        setLoading(false);
      }
    }

    loadEvents();
  }, []);

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <Navbar />

        <main className="mx-auto max-w-7xl px-6 py-10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">
                Events
              </h1>

              <p className="mt-2 text-gray-600">
                Discover and manage events.
              </p>
            </div>

            <Link
              href="/events/create"
              className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white"
            >
              + Create Event
            </Link>
          </div>

          {loading && <Loading />}

          {error && (
            <div className="mt-8 rounded-lg bg-red-50 p-4 text-red-600">
              {error}
            </div>
          )}

          {!loading &&
            !error &&
            events.length === 0 && (
              <div className="mt-10 rounded-2xl bg-white p-10 text-center shadow-sm">
                <h2 className="text-xl font-semibold">
                  No events found
                </h2>

                <p className="mt-2 text-gray-500">
                  Create your first event.
                </p>
              </div>
            )}

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <Link
                key={event.id}
                href={`/events/${event.id}`}
                className="rounded-2xl bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <h2 className="text-xl font-bold">
                  {event.title}
                </h2>

                {event.description && (
                  <p className="mt-2 line-clamp-3 text-gray-600">
                    {event.description}
                  </p>
                )}

                {event.date && (
                  <p className="mt-4 text-sm text-gray-500">
                    📅 {event.date}
                  </p>
                )}

                {event.location && (
                  <p className="mt-2 text-sm text-gray-500">
                    📍 {event.location}
                  </p>
                )}
              </Link>
            ))}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}