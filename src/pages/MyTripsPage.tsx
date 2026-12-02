import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  MapPin,
  Plus,
  Route,
  Save,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { SetupNotice } from '../components/common/SetupNotice';
import { ApiError, apiRequest } from '../lib/api';
import { downloadItineraryPdf } from '../lib/pdfExport';
import { SAMPLE_DESTINATIONS } from '../lib/sampleData';

interface StopDraft {
  id?: string;
  title: string;
  location_name: string;
  latitude: number | null;
  longitude: number | null;
  stop_order: number;
  arrival_date: string;
  departure_date: string;
  notes: string;
  hotel_booking_id: string | null;
  flight_booking_id: string | null;
  external_hotel_ref: string;
  external_flight_ref: string;
  estimated_cost: number;
}

interface ItineraryRecord {
  id: string;
  title: string;
  description: string;
  start_date: string | null;
  end_date: string | null;
  currency: string;
  total_budget: number;
  itinerary_stops: StopDraft[];
  collaborators?: Array<{ id: string; invited_email: string; role: string; status: string }>;
}

interface SavedBookingRef {
  id: string;
  title: string;
  booking_type: 'flight' | 'hotel';
  provider_reference: string | null;
  total_amount: number;
}

export function MyTripsPage() {
  const [itineraries, setItineraries] = useState<ItineraryRecord[]>([]);
  const [bookings, setBookings] = useState<SavedBookingRef[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [title, setTitle] = useState('Northern Pakistan & Heritage Tour');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [currency, setCurrency] = useState('PKR');
  const [stops, setStops] = useState<StopDraft[]>([
    {
      title: 'Islamabad Arrival',
      location_name: 'Islamabad, Pakistan',
      latitude: 33.6844,
      longitude: 73.0479,
      stop_order: 0,
      arrival_date: '',
      departure_date: '',
      notes: '',
      hotel_booking_id: null,
      flight_booking_id: null,
      external_hotel_ref: '',
      external_flight_ref: '',
      estimated_cost: 0,
    },
  ]);

  const [collabEmail, setCollabEmail] = useState('');
  const [routeResult, setRouteResult] = useState<{
    configured: boolean;
    legs: Array<{ from: string; to: string; distanceKm: number; durationMinutes: number }>;
    message?: string;
  } | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [setupRequired, setSetupRequired] = useState(false);

  const loadData = () => {
    apiRequest<{ itineraries: ItineraryRecord[] }>('/api/itineraries')
      .then((res) => {
        setItineraries(res.itineraries || []);
        if (res.itineraries?.length && !selectedId) {
          hydrateForm(res.itineraries[0]);
        }
      })
      .catch((err) => {
        if (err instanceof ApiError && err.status === 503) setSetupRequired(true);
      });

    apiRequest<{ bookings: SavedBookingRef[] }>('/api/bookings')
      .then((res) => setBookings(res.bookings || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hydrateForm = (it: ItineraryRecord) => {
    setSelectedId(it.id);
    setTitle(it.title);
    setDescription(it.description || '');
    setStartDate(it.start_date || '');
    setEndDate(it.end_date || '');
    setCurrency(it.currency || 'USD');
    setRouteResult(null);
    setStops(
      (it.itinerary_stops || []).map((s, idx) => ({
        ...s,
        stop_order: idx,
        arrival_date: s.arrival_date || '',
        departure_date: s.departure_date || '',
        notes: s.notes || '',
        external_hotel_ref: s.external_hotel_ref || '',
        external_flight_ref: s.external_flight_ref || '',
        estimated_cost: Number(s.estimated_cost || 0),
      })),
    );
  };

  const resetNewItinerary = () => {
    setSelectedId(null);
    setTitle('New Multi-City Journey');
    setDescription('');
    setStartDate('');
    setEndDate('');
    setStops([]);
    setRouteResult(null);
  };

  const calculatedBudget = useMemo(() => {
    const linkedIds = new Set<string>();
    let total = 0;
    for (const s of stops) {
      total += Number(s.estimated_cost || 0);
      if (s.hotel_booking_id) linkedIds.add(s.hotel_booking_id);
      if (s.flight_booking_id) linkedIds.add(s.flight_booking_id);
    }
    for (const b of bookings) {
      if (linkedIds.has(b.id)) total += Number(b.total_amount || 0);
    }
    return total;
  }, [stops, bookings]);

  const addStopFromPreset = (presetSlug: string) => {
    const dest = SAMPLE_DESTINATIONS.find((d) => d.slug === presetSlug);
    setStops((prev) => [
      ...prev,
      {
        title: dest ? `Stay in ${dest.name}` : 'New Stop',
        location_name: dest ? `${dest.name}, ${dest.country}` : '',
        latitude: dest?.latitude ?? null,
        longitude: dest?.longitude ?? null,
        stop_order: prev.length,
        arrival_date: '',
        departure_date: '',
        notes: '',
        hotel_booking_id: null,
        flight_booking_id: null,
        external_hotel_ref: '',
        external_flight_ref: '',
        estimated_cost: 0,
      },
    ]);
  };

  const moveStop = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= stops.length) return;
    setStops((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next.map((s, idx) => ({ ...s, stop_order: idx }));
    });
  };

  const updateStop = (index: number, patch: Partial<StopDraft>) => {
    setStops((prev) => prev.map((s, idx) => (idx === index ? { ...s, ...patch } : s)));
  };

  const removeStop = (index: number) => {
    setStops((prev) =>
      prev.filter((_, idx) => idx !== index).map((s, idx) => ({ ...s, stop_order: idx })),
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMsg(null);
    try {
      const payload = {
        title,
        description,
        start_date: startDate || null,
        end_date: endDate || null,
        currency,
        stops: stops.map((s, idx) => ({
          ...s,
          stop_order: idx,
          arrival_date: s.arrival_date || null,
          departure_date: s.departure_date || null,
        })),
      };

      const res = selectedId
        ? await apiRequest<{ itinerary: ItineraryRecord }>(`/api/itineraries/${selectedId}`, {
            method: 'PUT',
            body: JSON.stringify(payload),
          })
        : await apiRequest<{ itinerary: ItineraryRecord }>('/api/itineraries', {
            method: 'POST',
            body: JSON.stringify(payload),
          });

      setStatusMsg('Itinerary saved to your account.');
      hydrateForm(res.itinerary);
      loadData();
    } catch (err) {
      if (err instanceof ApiError && err.status === 503) {
        setSetupRequired(true);
      } else {
        setError(err instanceof Error ? err.message : 'Unable to save itinerary.');
      }
    }
  };

  const handleComputeRoutes = async () => {
    if (!selectedId) {
      setError('Save your itinerary first to compute verified route distances.');
      return;
    }
    setError(null);
    try {
      const res = await apiRequest<typeof routeResult>(`/api/itineraries/${selectedId}/routes`, {
        method: 'POST',
      });
      setRouteResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to calculate route distances.');
    }
  };

  const handleInviteCollaborator = async () => {
    if (!selectedId || !collabEmail.trim()) return;
    setError(null);
    try {
      await apiRequest(`/api/itineraries/${selectedId}/collaborators`, {
        method: 'POST',
        body: JSON.stringify({ email: collabEmail.trim(), role: 'editor' }),
      });
      setCollabEmail('');
      setStatusMsg('Collaborator added.');
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to invite collaborator.');
    }
  };

  const handleExportPdf = () => {
    downloadItineraryPdf({
      title,
      description,
      start_date: startDate || null,
      end_date: endDate || null,
      currency,
      total_budget: calculatedBudget,
      itinerary_stops: stops,
    });
  };

  return (
    <DashboardLayout
      title="My Trips & Itinerary Planner"
      subtitle="Craft multi-city routes, attach confirmed bookings, and export polished PDFs."
    >
      {setupRequired && (
        <div className="mb-6">
          <SetupNotice
            title="Database Setup Required for Cloud Persistence"
            message="Configure Supabase credentials to persist itineraries and collaborator sharing. You can still build a draft and export a PDF right now."
            requiredEnv={['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY']}
            provider="Supabase"
          />
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[260px_1fr]">
        <div className="roamora-card h-fit space-y-3 p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#006CE4]">
              Saved Trips
            </h2>
            <button
              type="button"
              onClick={resetNewItinerary}
              className="inline-flex items-center gap-1 rounded-full bg-[#D6E6FC]/70 px-2.5 py-1 text-xs font-semibold text-[#006CE4]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              New
            </button>
          </div>
          {itineraries.length === 0 ? (
            <p className="text-xs text-[#1A1A1A]/65">No saved itineraries yet.</p>
          ) : (
            <ul className="space-y-1.5">
              {itineraries.map((it) => (
                <li key={it.id}>
                  <button
                    type="button"
                    onClick={() => hydrateForm(it)}
                    className={`w-full rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                      selectedId === it.id
                        ? 'bg-[#006CE4] font-semibold text-white'
                        : 'bg-[#F5F8FD] text-[#1A1A1A] hover:bg-[#D6E6FC]/50'
                    }`}
                  >
                    <span className="block truncate">{it.title}</span>
                    <span className="text-[11px] opacity-80">
                      {it.itinerary_stops?.length || 0} stops · {it.currency}{' '}
                      {Number(it.total_budget || 0).toFixed(0)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <div className="roamora-card space-y-4 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#006CE4]">
                  Calculated Trip Total (Saved Bookings + Stops)
                </p>
                <p className="font-display text-3xl font-bold text-[#1A1A1A]">
                  {currency} {calculatedBudget.toFixed(2)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleComputeRoutes}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#8DBCF5] px-4 py-2 text-xs font-semibold text-[#006CE4] hover:bg-[#F5F8FD]"
                >
                  <Route className="h-3.5 w-3.5" aria-hidden="true" />
                  Route Distances
                </button>
                <button
                  type="button"
                  onClick={handleExportPdf}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#D6E6FC] px-4 py-2 text-xs font-semibold text-[#1A1A1A] hover:bg-[#8DBCF5]/60"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Export PDF
                </button>
                <button
                  type="submit"
                  className="roamora-btn-primary inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold"
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  Save Trip
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase text-[#1A1A1A]/75">
                  Trip Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#D6E2F5] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#1A1A1A]/75">
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-xl border border-[#D6E2F5] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#1A1A1A]/75">
                  End Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-xl border border-[#D6E2F5] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Trip summary or notes..."
              className="w-full rounded-xl border border-[#D6E2F5] px-3 py-2 text-sm"
            />

            {routeResult && (
              <div className="rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-4 text-xs">
                {!routeResult.configured ? (
                  <p className="text-[#006CE4]">{routeResult.message}</p>
                ) : routeResult.legs.length === 0 ? (
                  <p>Add at least two stops with coordinates to compute driving distances.</p>
                ) : (
                  <ul className="space-y-1">
                    {routeResult.legs.map((leg, i) => (
                      <li key={i}>
                        {leg.from} → {leg.to}: <strong>{leg.distanceKm} km</strong> ({leg.durationMinutes} min)
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {error && (
              <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-800">
                {error}
              </p>
            )}
            {statusMsg && (
              <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs text-emerald-800">
                {statusMsg}
              </p>
            )}
          </div>

          <div className="roamora-card space-y-4 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-bold text-[#1A1A1A]">
                Multi-City Stops ({stops.length})
              </h2>
              <div className="flex flex-wrap gap-2">
                <select
                  aria-label="Add destination stop"
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) {
                      addStopFromPreset(e.target.value === 'custom' ? '' : e.target.value);
                      e.target.value = '';
                    }
                  }}
                  className="rounded-full border border-[#8DBCF5] bg-[#F5F8FD] px-3.5 py-1.5 text-xs font-semibold text-[#006CE4]"
                >
                  <option value="" disabled>
                    + Add Stop
                  </option>
                  {SAMPLE_DESTINATIONS.map((d) => (
                    <option key={d.slug} value={d.slug}>
                      {d.name}, {d.country}
                    </option>
                  ))}
                  <option value="custom">Custom City Stop</option>
                </select>
              </div>
            </div>

            {stops.map((stop, idx) => (
              <div
                key={idx}
                className="space-y-3 rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-[#006CE4]">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    Stop {idx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveStop(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move stop up"
                      className="rounded-lg border border-[#D6E2F5] bg-white p-1.5 disabled:opacity-40"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveStop(idx, 1)}
                      disabled={idx === stops.length - 1}
                      aria-label="Move stop down"
                      className="rounded-lg border border-[#D6E2F5] bg-white p-1.5 disabled:opacity-40"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeStop(idx)}
                      aria-label="Remove stop"
                      className="rounded-lg border border-rose-200 bg-white p-1.5 text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <input
                    type="text"
                    required
                    placeholder="Stop Title"
                    value={stop.title}
                    onChange={(e) => updateStop(idx, { title: e.target.value })}
                    className="rounded-xl border border-[#D6E2F5] bg-white px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="City, Country"
                    value={stop.location_name}
                    onChange={(e) => updateStop(idx, { location_name: e.target.value })}
                    className="rounded-xl border border-[#D6E2F5] bg-white px-3 py-2 text-sm"
                  />
                  <input
                    type="date"
                    value={stop.arrival_date}
                    onChange={(e) => updateStop(idx, { arrival_date: e.target.value })}
                    className="rounded-xl border border-[#D6E2F5] bg-white px-3 py-2 text-sm"
                  />
                  <input
                    type="date"
                    value={stop.departure_date}
                    onChange={(e) => updateStop(idx, { departure_date: e.target.value })}
                    className="rounded-xl border border-[#D6E2F5] bg-white px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    placeholder="Flight Reference (e.g. PNR)"
                    value={stop.external_flight_ref}
                    onChange={(e) => updateStop(idx, { external_flight_ref: e.target.value })}
                    className="rounded-xl border border-[#D6E2F5] bg-white px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Hotel Confirmation Ref"
                    value={stop.external_hotel_ref}
                    onChange={(e) => updateStop(idx, { external_hotel_ref: e.target.value })}
                    className="rounded-xl border border-[#D6E2F5] bg-white px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    placeholder="Stop Budget"
                    value={stop.estimated_cost}
                    onChange={(e) => updateStop(idx, { estimated_cost: Number(e.target.value) })}
                    className="rounded-xl border border-[#D6E2F5] bg-white px-3 py-2 text-sm"
                  />
                </div>

                {bookings.length > 0 && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <select
                      value={stop.flight_booking_id || ''}
                      onChange={(e) =>
                        updateStop(idx, { flight_booking_id: e.target.value || null })
                      }
                      className="rounded-xl border border-[#D6E2F5] bg-white px-3 py-2 text-xs"
                    >
                      <option value="">Attach Saved Flight Booking (Optional)</option>
                      {bookings
                        .filter((b) => b.booking_type === 'flight')
                        .map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.title} ({b.provider_reference || 'Pending'})
                          </option>
                        ))}
                    </select>
                    <select
                      value={stop.hotel_booking_id || ''}
                      onChange={(e) =>
                        updateStop(idx, { hotel_booking_id: e.target.value || null })
                      }
                      className="rounded-xl border border-[#D6E2F5] bg-white px-3 py-2 text-xs"
                    >
                      <option value="">Attach Saved Hotel Booking (Optional)</option>
                      {bookings
                        .filter((b) => b.booking_type === 'hotel')
                        .map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.title} ({b.provider_reference || 'Pending'})
                          </option>
                        ))}
                    </select>
                  </div>
                )}

                <input
                  type="text"
                  placeholder="Day notes, restaurant bookings, museum tickets..."
                  value={stop.notes}
                  onChange={(e) => updateStop(idx, { notes: e.target.value })}
                  className="w-full rounded-xl border border-[#D6E2F5] bg-white px-3 py-2 text-sm"
                />
              </div>
            ))}
          </div>

          {selectedId && (
            <div className="roamora-card space-y-3 p-6">
              <h3 className="font-display text-xl font-bold text-[#1A1A1A]">
                Collaborator Access
              </h3>
              <div className="flex flex-wrap gap-2">
                <input
                  type="email"
                  value={collabEmail}
                  onChange={(e) => setCollabEmail(e.target.value)}
                  placeholder="co-traveler@example.com"
                  className="flex-1 rounded-xl border border-[#D6E2F5] px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={handleInviteCollaborator}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#006CE4] px-4 py-2 text-xs font-semibold text-white"
                >
                  <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  Invite Editor
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </DashboardLayout>
  );
}
