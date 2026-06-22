import React from 'react';
import { useDateTime } from '../hooks/useDateTime';

/**
 * ExtraMetrics
 * ------------
 * Secondary instrument readout — now rendered inside the clock panel
 * as a second section separated by a labelled hairline rule.
 * This gives the clock and its data strip a physical relationship
 * (one case, two sections) rather than two floating cards.
 */
export default function ExtraMetrics() {
  const { calendarLine, timezoneOffset, timezoneName, dayOfYear, isoWeek } =
    useDateTime();

  return (
    <>
      <div className="metrics-divider">
        <div className="metrics-divider__line" />
        <span className="metrics-divider__label">Instrument Data</span>
        <div className="metrics-divider__line" />
      </div>

      <div className="metrics-row">
        <Metric label="Date" value={calendarLine} />
        <Metric label="Zone" value={timezoneOffset} sub={timezoneName} />
        <Metric label="Day" value={String(dayOfYear).padStart(3, '0')} />
        <Metric label="Week" value={String(isoWeek).padStart(2, '0')} />
      </div>
    </>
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