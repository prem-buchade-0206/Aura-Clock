import React from 'react';
import { useDateTime } from '../hooks/useDateTime';

/**
 * ExtraMetrics deliberately re-renders on the same once-per-second cadence
 * as the main snapshot (it shares the hook), but since the hook only
 * commits state on second-boundaries — not on every animation frame — this
 * stays cheap, and it never re-renders on millisecond sweep ticks at all.
 */
export default function ExtraMetrics() {
  const { calendarLine, timezoneOffset, timezoneName, dayOfYear, isoWeek } =
    useDateTime();

  return (
    <div className="metrics-row">
      <Metric label="Date" value={calendarLine} />
      <Metric label="Zone" value={timezoneOffset} sub={timezoneName} />
      <Metric label="Day" value={String(dayOfYear).padStart(3, '0')} />
      <Metric label="Week" value={String(isoWeek).padStart(2, '0')} />
    </div>
  );
}

function Metric({ label, value, sub }) {
  return (
    <div className="metric">
      <span className="metric__label">{label}</span>
      <span className="metric__value">{value}</span>
      {sub ? <span className="metric__sub">{sub}</span> : null}
    </div>
  );
}
