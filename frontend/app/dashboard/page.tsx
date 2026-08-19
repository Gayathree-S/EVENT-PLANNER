"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { getAccessToken, getUser, logout } from "@/lib/auth";
import api from "@/lib/api";

interface User {
  id?: number;
  username?: string;
  email?: string;
  first_name?: string;
  last_name?: string;
}

interface Event {
  id: number;
  name?: string;
  title?: string;
  description?: string;
  date?: string;
  location?: string;
}

export default function DashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getAccessToken();

    if (!token) {
      router.replace("/login");
      return;
    }

    setUser(getUser());

    async function loadEvents() {
      try {
        const response = await api.get("/api/events/");
        setEvents(response.data);
      } catch (error) {
        console.error("Failed to load events:", error);
      } finally {
        setLoading(false);
      }
    }

    loadEvents();
  }, [router]);

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">Loading dashboard...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <nav className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link
            href="/dashboard"
            className="text-2xl font-bold text-blue-600"
          >
            EventPlanner
          </Link>

          <div className="flex items-center gap-4">
            <Link
              href="/events"
              className="text-gray-600 hover:text-blue-600"
            >
              Events
            </Link>

            <Link
              href="/planner"
              className="text-gray-600 hover:text-blue-600"
            >
              Planner
            </Link>

            <button
              onClick={handleLogout}
              className="rounded-lg bg-red-500 px-4 py-2 text-white hover:bg-red-600"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">
            Welcome
            {user?.first_name
              ? `, ${user.first_name}`
              : user?.username
                ? `, ${user.username}`
                : ""}
            !
          </h1>

          <p className="mt-2 text-gray-500">
            Manage your events and plans from here.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Link
            href="/events"
            className="rounded-2xl bg-white p-6 shadow transition hover:shadow-lg"
          >
            <h2 className="text-xl font-semibold">
              Events
            </h2>

            <p className="mt-2 text-gray-500">
              Create and manage your events.
            </p>

            <p className="mt-4 text-3xl font-bold text-blue-600">
              {events.length}
            </p>
          </Link>

          <Link
            href="/planner"
            className="rounded-2xl bg-white p-6 shadow transition hover:shadow-lg"
          >
            <h2 className="text-xl font-semibold">
              Planner
            </h2>

            <p className="mt-2 text-gray-500">
              Plan your event activities.
            </p>
          </Link>

          <Link
            href="/venues"
            className="rounded-2xl bg-white p-6 shadow transition hover:shadow-lg"
          >
            <h2 className="text-xl font-semibold">
              Venues
            </h2>

            <p className="mt-2 text-gray-500">
              Find and manage event venues.
            </p>
          </Link>
        </div>

        <section className="mt-10 rounded-2xl bg-white p-6 shadow">
          <h2 className="text-2xl font-semibold">
            Recent Events
          </h2>

          {events.length === 0 ? (
            <div className="mt-6 text-center text-gray-500">
              <p>No events found.</p>

              <Link
                href="/events"
                className="mt-4 inline-block rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
              >
                Create an Event
              </Link>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {events.map((event) => (
                <div
                  key={event.id}
                  className="rounded-lg border p-4"
                >
                  <h3 className="font-semibold">
                    {event.name ||
                      event.title ||
                      "Untitled Event"}
                  </h3>

                  {event.description && (
                    <p className="mt-1 text-sm text-gray-500">
                      {event.description}
                    </p>
                  )}

                  {event.date && (
                    <p className="mt-2 text-sm">
                      Date: {event.date}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}