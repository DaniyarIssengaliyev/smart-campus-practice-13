import { useMemo, useRef, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Clock,
  DoorClosed,
  MapPin,
  Users,
  XCircle,
} from 'lucide-react';
import { rooms, bookings, defaultCurrentMinutes } from '@/data';
import { checkAvailability } from '@/logic';
import { Booking, CheckResult, labelToMinutes, minutesToLabel, Room } from '@/types';
import Timeline from '@/components/Timeline';
import { explainAvailability, reasonCodeFromResult, type ExplanationResponse } from '@/explanation';

function App() {
  const [selectedRoomId, setSelectedRoomId] = useState<string>(rooms[0].id);
  const [startLabel, setStartLabel] = useState('09:00');
  const [endLabel, setEndLabel] = useState('10:00');
  const [currentLabel, setCurrentLabel] = useState(minutesToLabel(defaultCurrentMinutes));
  const [result, setResult] = useState<CheckResult | null>(null);
  const [explanation, setExplanation] = useState<ExplanationResponse | null>(null);
  const [explanationError, setExplanationError] = useState('');
  const [explaining, setExplaining] = useState(false);
  const [mockMode, setMockMode] = useState<'success' | 'timeout' | 'error'>('success');
  const requestId = useRef(0);

  const clearExplanation = () => {
    requestId.current += 1;
    setExplanation(null);
    setExplanationError('');
    setExplaining(false);
  };

  const clearResult = () => {
    clearExplanation();
    setResult(null);
  };


  const selectedRoom: Room | undefined = rooms.find((r) => r.id === selectedRoomId);
  const roomBookings: Booking[] = useMemo(
    () => bookings.filter((b) => b.roomId === selectedRoomId).sort((a, b) => a.start - b.start),
    [selectedRoomId]
  );

  const startMin = labelToMinutes(startLabel);
  const endMin = labelToMinutes(endLabel);
  const currentMin = labelToMinutes(currentLabel);

  const handleCheck = () => {
    clearExplanation();
    const res = checkAvailability(selectedRoom, startMin, endMin, currentMin, bookings);
    setResult(res);
  };

  const handleReset = () => {
    clearResult();
  };

  const handleExplain = async () => {
    if (!result || !selectedRoom) return;
    const id = ++requestId.current;
    setExplaining(true);
    setExplanation(null);
    setExplanationError('');
    try {
      const response = await explainAvailability({
        roomLabel: selectedRoom.name,
        startMinutes: startMin,
        endMinutes: endMin,
        isAvailable: result.decision === 'available',
        reasonCode: reasonCodeFromResult(result),
      }, { mode: mockMode });
      if (id === requestId.current) setExplanation(response);
    } catch {
      if (id === requestId.current) setExplanationError('Explanation input is invalid. Review your selected times.');
    } finally {
      if (id === requestId.current) setExplaining(false);
    }
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-200">
      {/* Header */}
      <header className="bg-slate-800 text-white shadow-lg">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="bg-sky-500 rounded-lg p-2">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold">Smart Campus Room Availability</h1>
              <p className="text-xs sm:text-sm text-slate-300">
                Check whether a room is free for your requested time slot
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: form */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 sm:p-6">
            <h2 className="text-base font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-500" />
              Booking Request
            </h2>

            {/* Room selector */}
            <label className="block text-sm font-medium text-slate-600 mb-1.5">Room</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
              {rooms.map((room) => {
                const isSelected = room.id === selectedRoomId;
                return (
                  <button
                    key={room.id}
                    onClick={() => {
                      setSelectedRoomId(room.id);
                      clearResult();
                    }}
                    className={`text-left rounded-lg border p-3 transition-all ${
                      isSelected
                        ? 'border-sky-500 bg-sky-50 ring-1 ring-sky-500'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm text-slate-800">{room.name}</span>
                      {room.blocked ? (
                        <span className="flex items-center gap-1 text-[10px] font-semibold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded">
                          <DoorClosed className="w-3 h-3" /> Blocked
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                          Open
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 mt-1 text-[11px] text-slate-400">
                      <MapPin className="w-3 h-3" /> {room.building}
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-slate-400">
                      <Users className="w-3 h-3" /> {room.capacity} seats
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Current time */}
            <label className="block text-sm font-medium text-slate-600 mb-1.5">
              Current Time
            </label>
            <input
              type="time"
              value={currentLabel}
              onChange={(e) => {
                setCurrentLabel(e.target.value);
                clearResult();
              }}
              className="w-full sm:w-40 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 mb-4 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />

            {/* Start / End */}
            <div className="grid grid-cols-2 gap-4 mb-5">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1.5">
                  Start Time
                </label>
                <input
                  type="time"
                  value={startLabel}
                  onChange={(e) => {
                    setStartLabel(e.target.value);
                    clearResult();
                  }}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1.5">End Time</label>
                <input
                  type="time"
                  value={endLabel}
                  onChange={(e) => {
                    setEndLabel(e.target.value);
                    clearResult();
                  }}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
            </div>

            {/* Duration preview */}
            <div className="mb-5 text-sm text-slate-500 bg-slate-50 rounded-lg px-3 py-2">
              Duration: <span className="font-semibold text-slate-700">{endMin - startMin} min</span>
              {' · '}
              Slot: {minutesToLabel(startMin)} – {minutesToLabel(endMin)}
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={handleCheck}
                className="flex-1 bg-sky-600 hover:bg-sky-700 text-white font-medium text-sm rounded-lg px-4 py-2.5 transition-colors"
              >
                Check Availability
              </button>
              <button
                onClick={handleReset}
                className="px-4 py-2.5 text-sm font-medium text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Right: result + timeline */}
          <div className="space-y-6">
            {/* Result card */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 sm:p-6">
              <h2 className="text-base font-semibold text-slate-800 mb-4">Availability Result</h2>

              {!result && (
                <p className="text-sm text-slate-400">
                  Fill in the form and press “Check Availability” to see the result.
                </p>
              )}

              {result && (
                <div>
                  <div
                    className={`flex items-center gap-3 rounded-lg p-4 mb-3 ${
                      result.decision === 'available'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {result.decision === 'available' ? (
                      <CheckCircle2 className="w-6 h-6 flex-shrink-0" />
                    ) : (
                      <XCircle className="w-6 h-6 flex-shrink-0" />
                    )}
                    <div>
                      <p className="font-bold text-base">
                        {result.decision === 'available' ? 'Available' : 'Unavailable'}
                      </p>
                      <p className="text-xs opacity-80">
                        {result.decision === 'available'
                          ? `${selectedRoom?.name} is free for ${minutesToLabel(startMin)} – ${minutesToLabel(endMin)}.`
                          : `${selectedRoom?.name} is not available for ${minutesToLabel(startMin)} – ${minutesToLabel(endMin)}.`}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-slate-200 mt-4 pt-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={handleExplain}
                        disabled={explaining || !Number.isFinite(startMin) || !Number.isFinite(endMin) || startMin >= endMin}
                        className="rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white px-3 py-2 text-sm font-medium"
                      >
                        {explaining ? 'Explaining…' : 'Explain availability'}
                      </button>
                      <label htmlFor="mock-mode" className="text-xs text-slate-500">Mock AI mode:</label>
                      <select
                        id="mock-mode"
                        aria-label="Mock AI mode"
                        value={mockMode}
                        onChange={(event) => {
                          clearExplanation();
                          setMockMode(event.target.value as 'success' | 'timeout' | 'error');
                        }}
                        className="border border-slate-300 rounded-lg p-2 text-xs"
                      >
                        <option value="success">Normal</option>
                        <option value="timeout">Timeout</option>
                        <option value="error">API error</option>
                      </select>
                    </div>
                    {explanation && (
                      <div aria-live="polite" className="mt-3 bg-indigo-50 border border-indigo-100 rounded-lg px-3 py-3">
                        <p className="text-xs font-semibold text-indigo-700 mb-1">
                          {explanation.source === 'mock' ? 'Mock AI explanation (not booking status)' : 'Safe fallback (mock unavailable)'}
                        </p>
                        <p className="text-sm text-slate-700">{explanation.explanation}</p>
                      </div>
                    )}
                    {explanationError && <p role="alert" className="text-xs text-rose-700 mt-2">{explanationError}</p>}
                    <p className="text-xs text-slate-400 mt-2">Only the confirmed booking checker decides availability. No bookings are saved.</p>
                  </div>

                  {result.reasons.length > 0 && (
                    <ul className="space-y-1.5">
                      {result.reasons.map((reason, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-sm text-slate-600 bg-slate-50 rounded-lg px-3 py-2"
                        >
                          <span className="text-rose-500 mt-0.5">•</span>
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {/* Timeline */}
            <Timeline
              bookings={roomBookings}
              candidateStart={result ? startMin : null}
              candidateEnd={result ? endMin : null}
              result={result}
            />

            {/* Existing bookings list */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 sm:p-6">
              <h3 className="text-sm font-semibold text-slate-700 mb-3">
                Existing Bookings — {selectedRoom?.name}
              </h3>
              {roomBookings.length === 0 ? (
                <p className="text-sm text-slate-400">No existing bookings for this room.</p>
              ) : (
                <ul className="space-y-2">
                  {roomBookings.map((b) => (
                    <li
                      key={b.id}
                      className="flex items-center justify-between text-sm bg-slate-50 rounded-lg px-3 py-2"
                    >
                      <span className="font-medium text-slate-700">
                        {minutesToLabel(b.start)} – {minutesToLabel(b.end)}
                      </span>
                      <span className="text-slate-400 text-xs">{b.bookedBy}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 mt-6">
          This is a prototype with fictional sample data. No bookings are saved or confirmed.
        </p>
      </main>
    </div>
  );
}

export default App;
