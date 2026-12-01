import { Booking, minutesToLabel } from '@/types';
import { CheckResult } from '@/types';

interface Props {
  bookings: Booking[];
  candidateStart: number | null;
  candidateEnd: number | null;
  result: CheckResult | null;
}

const DAY_START = 7 * 60; // 07:00
const DAY_END = 20 * 60; // 20:00
const SPAN = DAY_END - DAY_START;

function toPercent(min: number): number {
  return ((min - DAY_START) / SPAN) * 100;
}

const HOUR_MARKS = Array.from({ length: 14 }, (_, i) => 7 * 60 + i * 60);
const MOBILE_HOUR_MARKS = [420, 600, 780, 960, 1140]; // 07:00, 10:00, 13:00, 16:00, 19:00

export default function Timeline({ bookings, candidateStart, candidateEnd, result }: Props) {
  const candidateLeft =
    candidateStart !== null && candidateStart >= DAY_START && candidateStart <= DAY_END
      ? toPercent(candidateStart)
      : null;
  const candidateWidth =
    candidateStart !== null && candidateEnd !== null
      ? toPercent(Math.min(candidateEnd, DAY_END)) - toPercent(Math.max(candidateStart, DAY_START))
      : 0;

  const candidateColor =
    result?.decision === 'available'
      ? 'bg-emerald-400'
      : result?.decision === 'unavailable'
      ? 'bg-rose-400'
      : 'bg-sky-400';

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-700 mb-3">Daily Timeline (07:00 – 20:00)</h3>

      <div className="relative h-16 bg-slate-100 rounded-lg overflow-hidden">
        {/* hour gridlines */}
        {HOUR_MARKS.map((m) => (
          <div
            key={m}
            className="absolute top-0 bottom-0 w-px bg-slate-200"
            style={{ left: `${toPercent(m)}%` }}
          />
        ))}

        {/* existing bookings */}
        {bookings.map((b) => {
          const left = toPercent(Math.max(b.start, DAY_START));
          const width = toPercent(Math.min(b.end, DAY_END)) - left;
          if (width <= 0) return null;
          return (
            <div
              key={b.id}
              className="absolute top-2 bottom-2 bg-slate-400 rounded flex items-center justify-center overflow-hidden"
              style={{ left: `${left}%`, width: `${width}%` }}
              title={`${minutesToLabel(b.start)}–${minutesToLabel(b.end)} — ${b.bookedBy}`}
            >
              {width > 12 && (
                <span className="text-[9px] text-white font-medium truncate px-1">
                  {minutesToLabel(b.start)}–{minutesToLabel(b.end)}
                </span>
              )}
            </div>
          );
        })}

        {/* candidate interval */}
        {candidateLeft !== null && candidateWidth > 0 && (
          <div
            className={`absolute top-2 bottom-2 ${candidateColor} rounded border-2 border-white shadow-sm flex items-center justify-center overflow-hidden opacity-90`}
            style={{ left: `${candidateLeft}%`, width: `${candidateWidth}%` }}
          >
            {candidateWidth > 10 && (
              <span className="text-[9px] text-white font-bold truncate px-1">
                {minutesToLabel(candidateStart!)}–{minutesToLabel(candidateEnd!)}
              </span>
            )}
          </div>
        )}
      </div>

      {/* hour labels */}
      <div className="relative h-5 mt-1">
        {/* Mobile: fewer labels to avoid overlap at 375px */}
        {MOBILE_HOUR_MARKS.map((m) => (
          <span
            key={m}
            className="absolute text-[10px] text-slate-400 -translate-x-1/2 sm:hidden"
            style={{ left: `${toPercent(m)}%` }}
          >
            {minutesToLabel(m)}
          </span>
        ))}
        {/* Desktop: full labels */}
        {HOUR_MARKS.map((m) => (
          <span
            key={m}
            className="absolute text-[10px] text-slate-400 -translate-x-1/2 hidden sm:block"
            style={{ left: `${toPercent(m)}%` }}
          >
            {minutesToLabel(m)}
          </span>
        ))}
      </div>

      <div className="flex flex-wrap gap-4 mt-3 text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-3 bg-slate-400 rounded" /> Existing bookings
        </span>
        <span className="flex items-center gap-1.5">
          <span className={`inline-block w-3 h-3 ${candidateColor} rounded`} /> Your request
        </span>
      </div>
    </div>
  );
}
