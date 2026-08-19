"use client";

interface MapProps {
  venues: Array<{
    id: number;
    name?: string;
    latitude?: number;
    longitude?: number;
  }>;
}

export default function Map({ venues }: MapProps) {
  const validVenues = venues.filter((venue) => venue.latitude && venue.longitude);

  if (validVenues.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-6 text-sm text-gray-500">
        No map coordinates available yet for these venues.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold text-gray-700">Venue overview</div>
          <div className="text-sm text-gray-500">A simple map-style summary of the best matches.</div>
        </div>
        <div className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
          {validVenues.length} nearby options
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {validVenues.map((venue) => (
          <div key={venue.id} className="rounded-lg border border-gray-200 bg-gray-50 p-3">
            <p className="font-medium text-gray-800">{venue.name || `Venue ${venue.id}`}</p>
            <p className="mt-1 text-sm text-gray-500">
              Coordinates: {venue.latitude}, {venue.longitude}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
