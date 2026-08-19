"use client";

import Link from "next/link";
import { Calendar, MapPin, Users, DollarSign, ArrowRight } from "lucide-react";

interface Event {
  id: number;
  name: string;
  event_type: string;
  event_date: string;
  location: string;
  guest_count: number;
  budget: number;
}

interface EventCardProps {
  event: Event;
}

export default function EventCard({ event }: EventCardProps) {
  const dateFormatted = new Date(event.event_date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="rounded-2xl border border-gray-150 bg-white p-6 shadow-sm hover:shadow-md transition duration-300 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 uppercase tracking-wider">
            {event.event_type}
          </span>
          <span className="text-xs text-gray-400 font-medium">#{event.id}</span>
        </div>

        <h3 className="mt-4 text-xl font-bold text-gray-900 leading-snug truncate">
          {event.name}
        </h3>

        <div className="mt-4 space-y-2.5 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-gray-400" />
            <span>{dateFormatted}</span>
          </div>

          <div className="flex items-center gap-2">
            <MapPin size={16} className="text-gray-400" />
            <span className="truncate">{event.location}</span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 border-t pt-4 text-xs font-semibold text-gray-600">
          <div className="flex items-center gap-1.5">
            <Users size={15} className="text-blue-500" />
            <span>{event.guest_count} guests</span>
          </div>
          <div className="flex items-center gap-1.5">
            <DollarSign size={15} className="text-green-500" />
            <span>${Number(event.budget).toLocaleString()}</span>
          </div>
        </div>
      </div>

      <Link
        href={`/events/${event.id}`}
        className="mt-6 w-full rounded-xl bg-gray-50 hover:bg-blue-50 hover:text-blue-700 py-3 text-center text-xs font-bold text-gray-700 transition flex items-center justify-center gap-1.5 cursor-pointer border"
      >
        <span>Open Event Hub</span>
        <ArrowRight size={13} />
      </Link>
    </div>
  );
}
