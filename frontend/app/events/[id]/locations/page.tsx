"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import Navbar from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import Loading from "@/components/Loading";
import api from "@/lib/api";

import type { Event } from "@/types/event";

export default function EventDetailsPage() {
  const params = useParams();

  const [event, setEvent] =
    useState<Event | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {
    async function loadEvent() {
      try {
        const response = await api.get(
          `/api/events/${params.id}/`
        );

        setEvent(response.data);
      } catch (error) {
        console.error(error);
        setError("Event not found.");
      } finally {
        setLoading(false);
      }
    }

    loadEvent();
  }, [params.id]);

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <Navbar />

        <main className="mx-auto max-w-4xl px-6 py-10">
          {loading && <Loading />}

          {error && (
            <div className="rounded-lg bg-red-50 p-5 text-red-600">
              {error}
            </div>
          )}

          {event && (
            <div className="rounded-2xl bg-white p-8 shadow-sm">
              <h1 className="text-3xl font-bold">
                {event.title}
              </h1>

              {event.description && (
                <p className="mt-5 text-gray-600">
                  {event.description}
                </p>
              )}

              <div className="mt-8 space-y-4">
                {event.date && (
                  <Info
                    label="Date"
                    value={event.date}
                  />
                )}

                {event.location && (
                  <Info
                    label="Location"
                    value={event.location}
                  />
                )}

                {event.category && (
                  <Info
                    label="Category"
                    value={event.category}
                  />
                )}

                {event.budget && (
                  <Info
                    label="Budget"
                    value={`₹${event.budget}`}
                  />
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </ProtectedRoute>
  );
}

function Info({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg bg-gray-50 p-4">
      <p className="text-sm text-gray-500">
        {label}
      </p>

      <p className="mt-1 font-semibold">
        {value}
      </p>
    </div>
  );
}