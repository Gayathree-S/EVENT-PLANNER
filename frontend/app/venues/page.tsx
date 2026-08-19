"use client";

import { useEffect, useRef, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MapPin, Search, Plus, Sparkles, Clipboard, Check, Map, RefreshCw } from "lucide-react";

import Navbar from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import MapComponent from "@/components/Map";
import api from "@/lib/api";
import { getAccessToken } from "@/lib/auth";

interface EventOption {
  id: number;
  name?: string;
  title?: string;
  location?: string;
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
  phone?: string;
  website?: string;
}

function VenuesDashboard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEventId = searchParams.get("eventId");

  const [events, setEvents] = useState<EventOption[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<number | "">("");
  const [selectedEventLocation, setSelectedEventLocation] = useState("");
  
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState("");

  // Manual search states
  const [manualQuery, setManualQuery] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);

  // Paste JSON states
  const [showPasteModal, setShowPasteModal] = useState(false);
  const [pastedJson, setPastedJson] = useState("");
  const [pasteError, setPasteError] = useState("");

  // Save changes feedback
  const [savedSuccess, setSavedSuccess] = useState(false);
  const autoSyncAttempted = useRef(new Set<number>());

  useEffect(() => {
    if (!getAccessToken()) {
      router.replace("/login");
      return;
    }

    async function loadEvents() {
      try {
        const response = await api.get("/api/events/");
        const eventData = Array.isArray(response.data) ? response.data : response.data.results || [];
        setEvents(eventData);

        if (eventData.length > 0) {
          // If eventId query param is present, select it. Else select first event.
          let targetEvent = eventData[0];
          if (initialEventId) {
            const found = eventData.find((e: any) => e.id === Number(initialEventId));
            if (found) targetEvent = found;
          }
          setSelectedEventId(targetEvent.id);
          setSelectedEventLocation(targetEvent.location || "Chennai");
          // Use the location saved with this event to load recommendations as
          // soon as the user arrives from the planner.
          loadVenuesForEvent(targetEvent.id, true);
        } else {
          setLoading(false);
        }
      } catch (err) {
        console.error("Failed to load events:", err);
        setError("Unable to load events.");
        setLoading(false);
      }
    }

    loadEvents();
  }, [router, initialEventId]);

  async function loadVenuesForEvent(eventId: number, recommendIfEmpty = false) {
    setLoading(true);
    setError("");
    try {
      const response = await api.get(`/api/maps/venues/?event=${eventId}`);
      const data = Array.isArray(response.data) ? response.data : response.data.results || [];
      setVenues(data);

      // A newly planned event has no saved venues yet. Syncing here uses the
      // event's location on the server, so no additional user action is needed.
      if (recommendIfEmpty && data.length === 0 && !autoSyncAttempted.current.has(eventId)) {
        autoSyncAttempted.current.add(eventId);
        await syncVenuesForEvent(eventId);
      }
    } catch (err) {
      console.error("Failed to load venues:", err);
      setError("Unable to load venues for the selected event.");
    } finally {
      setLoading(false);
    }
  }

  async function handleEventChange(eventIdStr: string) {
    const id = Number(eventIdStr);
    const selected = events.find((e) => e.id === id);
    setSelectedEventId(id);
    setSelectedEventLocation(selected?.location || "Chennai");
    if (selected) {
      loadVenuesForEvent(id, true);
    }
  }

  async function syncVenuesForEvent(eventId: number) {
    setSyncing(true);
    setError("");
    try {
      const response = await api.post("/api/maps/venues/", { event: eventId });
      const data = Array.isArray(response.data) ? response.data : response.data.results || [];
      setVenues(data);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      console.error(err);
      setError("Unable to refresh venues right now. Please try again shortly.");
    } finally {
      setSyncing(false);
    }
  }

  // Keep the existing refresh control for users who want updated results.
  async function handleSyncOverpass() {
    if (!selectedEventId) return;
    await syncVenuesForEvent(selectedEventId);
  }

  // Search through the server so public venue providers are not blocked by browser CORS rules.
  async function handleManualSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!manualQuery.trim()) return;
    setSearchLoading(true);
    setError("");

    try {
      const response = await api.post("/api/maps/venues/", { event: selectedEventId, location: manualQuery.trim() });
      const data = Array.isArray(response.data) ? response.data : response.data.results || [];
      setVenues(data);
      if (data.length === 0) setError("No venues were found for that location. Please try a nearby city or try again shortly.");
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Unable to search venues right now.");
    } finally {
      setSearchLoading(false);
    }
  }

  // Parse pasted raw Overpass JSON
  function handleImportPastedJson() {
    setPasteError("");
    if (!pastedJson.trim()) return;

    try {
      const parsed = JSON.parse(pastedJson);
      const elements = parsed.elements || (Array.isArray(parsed) ? parsed : []);
      if (elements.length === 0) {
        throw new Error("No venue entries were found in the imported data.");
      }

      const parsedVenues = elements.slice(0, 20).map((element: any, idx: number) => {
        const v_lat = element.lat || element.center?.lat || 0;
        const v_lon = element.lon || element.center?.lon || 0;
        const tags = element.tags || {};
        return {
          name: tags.name || `Imported Venue ${idx + 1}`,
          category: tags.amenity || "venue",
          latitude: v_lat,
          longitude: v_lon,
          address: tags["addr:street"] || tags["addr:full"] || "Imported coordinates",
          phone: tags.phone || "",
          website: tags.website || "",
          distance_km: 1.0,
          source: "overpass_manual",
          description: tags.description || `Amenity: ${tags.amenity || "venue"}`
        };
      });

      // Save to backend
      if (selectedEventId) {
        api.post("/api/maps/venues/", {
          event: selectedEventId,
          venues: parsedVenues
        }).then((res) => {
          const savedData = Array.isArray(res.data) ? res.data : res.data.results || [];
          setVenues(savedData);
          setSavedSuccess(true);
          setShowPasteModal(false);
          setPastedJson("");
          setTimeout(() => setSavedSuccess(false), 3000);
        }).catch((err) => {
          console.error(err);
          setPasteError("Failed to save imported venues to the server.");
        });
      } else {
        setVenues(parsedVenues);
        setShowPasteModal(false);
        setPastedJson("");
      }
    } catch (err: any) {
      console.error(err);
      setPasteError(err.message || "Invalid venue data. Please check the imported JSON and try again.");
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Navbar />

      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Venues Explorer
            </h1>
            <p className="mt-2 text-gray-500">
              Discover and save venue options for your event location.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setShowPasteModal(true)}
              className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 shadow-sm cursor-pointer"
            >
              Import Venue Data
            </button>
            <button
              disabled={syncing || !selectedEventId}
              onClick={handleSyncOverpass}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 shadow flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {syncing ? <RefreshCw size={16} className="animate-spin" /> : <RefreshCw size={16} />}
              Sync Location Venues
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-6 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-600 shadow-sm">
            {error}
          </div>
        )}

        {savedSuccess && (
          <div className="mt-6 rounded-xl bg-green-50 border border-green-200 p-4 text-sm text-green-600 shadow-sm flex items-center gap-2">
            <Check size={16} />
            Venues saved and updated successfully!
          </div>
        )}

        {/* Dashboard Control Panel */}
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {/* Column 1: Selector */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <MapPin className="text-blue-500" size={18} />
              Active Event Context
            </h2>
            {events.length > 0 ? (
              <div className="mt-4 space-y-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-gray-400">Select Event</label>
                  <select
                    value={selectedEventId}
                    onChange={(e) => handleEventChange(e.target.value)}
                    className="rounded-xl border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                  >
                    {events.map((event) => (
                      <option key={event.id} value={event.id}>
                        {event.name || event.title || `Event ${event.id}`}
                      </option>
                    ))}
                  </select>
                </div>
                {selectedEventLocation && (
                  <div className="rounded-xl bg-gray-50 p-4 border text-xs text-gray-500 flex justify-between items-center">
                    <div>
                      <span className="font-bold text-gray-700 block">Configured Event Location</span>
                      <span className="mt-1 block">{selectedEventLocation}</span>
                    </div>
                    <span className="rounded-full bg-blue-100 text-blue-700 px-2 py-0.5 font-bold uppercase tracking-wider">
                      Target Area
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <p className="mt-4 text-sm text-gray-500">No events found. Create an event first to sync venues.</p>
            )}
          </div>

          {/* Column 2: Manual Search Tool */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Search className="text-purple-500" size={18} />
              Search Custom Location
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Search another location and link the results to the selected event.
            </p>
            <form onSubmit={handleManualSearch} className="mt-4 flex gap-2">
              <input
                type="text"
                className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500"
                placeholder="E.g., Berlin, London, New York"
                value={manualQuery}
                onChange={(e) => setManualQuery(e.target.value)}
              />
              <button
                type="submit"
                disabled={searchLoading || !selectedEventId}
                className="rounded-xl bg-purple-600 px-5 font-semibold text-white hover:bg-purple-700 transition shadow flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {searchLoading ? "Searching..." : "Search"}
              </button>
            </form>
          </div>
        </div>

        {/* Map and Grid View */}
        <div className="mt-8 space-y-6">
          <MapComponent venues={venues} />

          {loading ? (
            <p className="text-center py-10 text-gray-500 flex items-center justify-center gap-2">
              <RefreshCw className="animate-spin" size={16} />
              Loading venues...
            </p>
          ) : venues.length === 0 ? (
            <div className="rounded-2xl border border-gray-100 bg-white p-16 text-center shadow-sm">
              <Map className="mx-auto text-gray-300" size={40} />
              <h2 className="mt-4 text-xl font-bold text-gray-800">No venues synchronized</h2>
              <p className="mt-2 text-gray-500 max-w-sm mx-auto text-sm">
                We haven't saved any venues for this location yet. Click "Sync Location Venues" or do a custom search.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {venues.map((venue) => (
                <div
                  key={venue.id}
                  className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-bold text-lg text-gray-900 leading-snug">{venue.name}</h3>
                      <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 capitalize shrink-0">
                        {venue.category}
                      </span>
                    </div>

                    {venue.address && (
                      <p className="mt-3 text-xs text-gray-500 flex items-start gap-1">
                        <span className="mt-0.5">📍</span>
                        <span>{venue.address}</span>
                      </p>
                    )}

                    {venue.distance_km !== undefined && (
                      <p className="mt-2 text-xs font-semibold text-gray-600">
                        Distance: {venue.distance_km} km away
                      </p>
                    )}

                    {venue.description && (
                      <p className="mt-4 rounded-xl bg-blue-50/40 border border-blue-100 p-3 text-xs text-blue-800 italic leading-relaxed">
                        {venue.description}
                      </p>
                    )}
                  </div>

                  {(venue.phone || venue.website) && (
                    <div className="mt-6 pt-4 border-t border-gray-100 flex flex-wrap gap-4 text-xs font-semibold text-gray-500">
                      {venue.phone && <span>📞 {venue.phone}</span>}
                      {venue.website && (
                        <a
                          href={venue.website.startsWith("http") ? venue.website : `https://${venue.website}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          🌐 Website
                        </a>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Venue data import modal */}
      {showPasteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-6">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl border flex flex-col max-h-[85vh]">
            <div className="flex items-center justify-between border-b pb-4">
              <h3 className="text-lg font-bold text-gray-900">Import Venue Data</h3>
              <button
                onClick={() => setShowPasteModal(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 flex-1 overflow-y-auto pr-1">
              <p className="text-xs text-gray-500 leading-relaxed">
                Paste venue data in JSON format to add it to the selected event.
              </p>
              
              {pasteError && (
                <div className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-600 border border-red-200">
                  {pasteError}
                </div>
              )}

              <textarea
                className="mt-4 w-full rounded-xl border border-gray-200 p-4 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-blue-500"
                rows={10}
                placeholder='Paste raw JSON here: e.g. {"elements": [{"type": "node", "lat": 13.0, "lon": 80.0, "tags": {"name": "Grand Hall", "amenity": "hall"}}]}'
                value={pastedJson}
                onChange={(e) => setPastedJson(e.target.value)}
              />
            </div>

            <div className="mt-6 border-t pt-4 flex justify-end gap-3">
              <button
                onClick={() => setShowPasteModal(false)}
                className="rounded-xl border px-5 py-2.5 text-sm font-semibold hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleImportPastedJson}
                className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
              >
                Parse & Import
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function VenuesPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Loading Venues Explorer...</p>
      </div>
    }>
      <VenuesDashboard />
    </Suspense>
  );
}
