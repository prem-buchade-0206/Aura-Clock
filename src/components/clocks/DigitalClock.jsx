import React, { memo, useEffect, useRef } from 'react';
import { useDateTime } from '../../hooks/useDateTime';
import { useTimeFormat } from '../../context/TimeFormatContext';

/**
 * Digit
 * -----
 * A single character cell. When the character changes, the parent
 * DigitGroup supplies a new key so React unmounts the old span and mounts
 * a fresh one — this triggers @keyframes digit-slide-in, producing the
 * odometer-style vertical slide on each tick.
 */
const Digit = memo(function Digit({ char, glow = false, glowIntensity = 1 }) {
  // glowIntensity: 1 = normal, >1 = anticipation peak at second 59.
  // Rather than toggling a class, we drive the text-shadow directly so
  // the ramp is smooth across seconds 50-59 without needing a full re-CSS.
  const style = glow && glowIntensity > 1
    ? { '--glow-intensity': glowIntensity }
    : undefined;

  return (
    <span
      className={`clock-digit ${glow ? 'clock-digit--glow' : ''} ${glow && glowIntensity > 1 ? 'clock-digit--anticipate' : ''
        }`}
      style={style}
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

function DigitGroup({ value, glow = false, glowIntensity = 1 }) {
  return (
    <span className="clock-group">
      {value.split('').map((char, i) => (
        <Digit
          key={`${i}-${char}`}
          char={char}
          glow={glow}
          glowIntensity={glowIntensity}
        />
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
    secondsNum,
    meridiem,
    subscribeMs,
  } = useDateTime();
  const { is24Hour } = useTimeFormat();

  const hoursDisplay = is24Hour ? hours24Padded : hours12;

  // Anticipation ramp: seconds 50-59 → intensity 1.0 → 2.2 linearly.
  // Below 50 the intensity is exactly 1 so the glow is unchanged.
  const anticipationIntensity = secondsNum >= 50
    ? 1 + ((secondsNum - 50) / 9) * 1.2
    : 1;

  const sweepRef = useRef(null);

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
        <DigitGroup value={seconds} glow glowIntensity={anticipationIntensity} />
        {!is24Hour && <span className="clock-meridiem">{meridiem}</span>}
      </div>

      <div className="clock-sweep-track">
        <div ref={sweepRef} className="clock-sweep-fill" />
      </div>
    </section>
  );
}