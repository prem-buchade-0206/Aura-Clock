import React, { memo, useEffect, useRef } from 'react';
import { useDateTime } from '../../hooks/useDateTime';
import { useTimeFormat } from '../../context/TimeFormatContext';

/**
 * Digit
 * -----
 * A single character cell. Memoized so React skips reconciliation entirely
 * for digits that haven't changed this tick (e.g. the hour digit during a
 * seconds-only update). Tabular-nums + fixed cell width is what keeps the
 * whole readout from "wiggling" as digit glyphs of different natural widths
 * swap in and out.
 */
const Digit = memo(function Digit({ char, glow = false }) {
  return (
    <span
      key={char}
      className={`clock-digit ${glow ? 'clock-digit--glow' : ''}`}
      aria-hidden="true"
    >
      {char}
    </span>
  );
});

const Separator = memo(function Separator({ pulse = false }) {
  return (
    <span className={`clock-colon ${pulse ? 'clock-colon--pulse' : ''}`}>
      :
    </span>
  );
});

function DigitGroup({ value, glow = false }) {
  return (
    <span className="clock-group">
      {value.split('').map((char, i) => (
        <Digit key={i} char={char} glow={glow} />
      ))}
    </span>
  );
}

export default function DigitalClock() {
  const {
    hours12,
    hours24Padded,
    minutes,
    seconds,
    meridiem,
    subscribeMs,
  } = useDateTime();
  const { is24Hour } = useTimeFormat();

  const hoursDisplay = is24Hour ? hours24Padded : hours12;

  const sweepRef = useRef(null);

  // Millisecond-resolution sweep underline. Subscribes directly to the
  // hook's rAF broadcast and mutates the DOM via ref — this never touches
  // React state, so it cannot trigger a render of ClockDisplay, App, or any
  // peripheral card. Pure CSS transform writes, 60x/sec, isolated.
  useEffect(() => {
    const unsubscribe = subscribeMs((msFraction) => {
      if (sweepRef.current) {
        sweepRef.current.style.transform = `scaleX(${msFraction})`;
      }
    });
    return unsubscribe;
  }, [subscribeMs]);

  return (
    <section
      className="clock-panel"
      role="timer"
      aria-label={`Current time ${hoursDisplay}:${minutes}:${seconds}${is24Hour ? '' : ` ${meridiem}`
        }`}
    >
      <div className="clock-readout">
        <DigitGroup value={hoursDisplay} />
        <Separator />
        <DigitGroup value={minutes} />
        <Separator pulse />
        <DigitGroup value={seconds} glow />
        {!is24Hour && <span className="clock-meridiem">{meridiem}</span>}
      </div>

      <div className="clock-sweep-track">
        <div ref={sweepRef} className="clock-sweep-fill" />
      </div>
    </section>
  );
}