"use client";

import { MapPin, Info, Compass, ShieldAlert } from "lucide-react";

interface LocationCardProps {
  location: string;
  venuesCount: number;
  latitude?: number;
  longitude?: number;
  onSyncClick?: () => void;
}

export default function LocationCard({
  location,
  venuesCount,
  latitude,
  longitude,
  onSyncClick,
}: LocationCardProps) {
  return (
    <div className="rounded-2xl border border-gray-150 bg-white p-6 shadow-sm flex flex-col justify-between h-full">
      <div>
        <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
          <Compass className="text-blue-500 animate-spin-slow" size={20} />
          Geographic Status
        </h3>

        <div className="mt-4 flex items-center gap-3 bg-gray-50 border rounded-xl p-4">
          <div className="rounded-full bg-blue-100 p-2 text-blue-600">
            <MapPin size={20} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase block">Configured Address</span>
            <span className="text-sm font-bold text-gray-800 block truncate max-w-[200px]">
              {location || "Unspecified"}
            </span>
          </div>
        </div>

        {latitude && longitude ? (
          <div className="mt-4 grid grid-cols-2 gap-2 text-xs border rounded-xl p-3 bg-gray-50/50">
            <div>
              <span className="text-gray-400 block font-semibold">LATITUDE</span>
              <span className="font-mono text-gray-700 block mt-0.5">{latitude.toFixed(5)}</span>
            </div>
            <div>
              <span className="text-gray-400 block font-semibold">LONGITUDE</span>
              <span className="font-mono text-gray-700 block mt-0.5">{longitude.toFixed(5)}</span>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-yellow-50 p-3 text-xs text-yellow-700 border border-yellow-200">
            <ShieldAlert size={14} className="shrink-0" />
            <span>Click Sync below to geocode location coords.</span>
          </div>
        )}
      </div>

      <div className="mt-6 border-t pt-4 flex items-center justify-between gap-4">
        <div className="text-xs">
          <span className="text-gray-400 block">Saved Matches</span>
          <span className="font-bold text-gray-800 block mt-0.5">{venuesCount} venues saved</span>
        </div>

        {onSyncClick && (
          <button
            onClick={onSyncClick}
            className="rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white shadow-sm cursor-pointer transition"
          >
            Re-sync coords
          </button>
        )}
      </div>
    </div>
  );
}
