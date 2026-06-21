import React, { useEffect, useRef } from 'react';
import { useDateTime } from '../../hooks/useDateTime';
import { useTimeFormat } from '../../context/TimeFormatContext';

const SIZE = 240;
const CENTER = SIZE / 2;
const SECOND_RADIUS = 108;
const MINUTE_RADIUS = 92;
const SECOND_CIRC = 2 * Math.PI * SECOND_RADIUS;
const MINUTE_CIRC = 2 * Math.PI * MINUTE_RADIUS;

export default function CircularClock() {
  const { hours12, hours24Padded, minutes, seconds, minutesNum, meridiem, subscribeMs } =
    useDateTime();
  const { is24Hour } = useTimeFormat();
  const secondRingRef = useRef(null);

  const hoursDisplay = is24Hour ? hours24Padded : hours12;

  // Seconds ring sweeps smoothly, frame by frame, without re-rendering React.
  useEffect(() => {
    const unsubscribe = subscribeMs((msFraction, now) => {
      if (!secondRingRef.current) return;
      const fraction = (now.getSeconds() + msFraction) / 60;
      const offset = SECOND_CIRC * (1 - fraction);
      secondRingRef.current.style.strokeDashoffset = String(offset);
    });
    return unsubscribe;
  }, [subscribeMs]);

  const minuteFraction = minutesNum / 60;
  const minuteOffset = MINUTE_CIRC * (1 - minuteFraction);

  return (
    <section className="clock-panel clock-panel--circular" aria-label="Circular clock">
      <div className="circular-dial" style={{ width: SIZE, height: SIZE }}>
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="circular-dial__svg">
          <circle cx={CENTER} cy={CENTER} r={SECOND_RADIUS} className="ring-track" />
          <circle cx={CENTER} cy={CENTER} r={MINUTE_RADIUS} className="ring-track ring-track--inner" />

          {/* Minutes — slow ring, low-key teal */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={MINUTE_RADIUS}
            className="ring-fill ring-fill--minute"
            strokeDasharray={MINUTE_CIRC}
            strokeDashoffset={minuteOffset}
            transform={`rotate(-90 ${CENTER} ${CENTER})`}
          />

          {/* Seconds — fast ring, amber, driven via ref each frame */}
          <circle
            ref={secondRingRef}
            cx={CENTER}
            cy={CENTER}
            r={SECOND_RADIUS}
            className="ring-fill ring-fill--second"
            strokeDasharray={SECOND_CIRC}
            transform={`rotate(-90 ${CENTER} ${CENTER})`}
          />
        </svg>

        <div className="circular-dial__center">
          <span className="circular-dial__time">
            {hoursDisplay}:{minutes}
          </span>
          <span className="circular-dial__seconds">:{seconds}</span>
          {!is24Hour && <span className="circular-dial__meridiem">{meridiem}</span>}
        </div>
      </div>
    </section>
  );
}