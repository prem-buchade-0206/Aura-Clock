import React, { useEffect, useRef } from 'react';
import { useDateTime } from '../../hooks/useDateTime';

/**
 * ClockFace
 * ---------
 * Renders the analog dial itself (ticks + hands), independent of the case
 * around it. Analog and Pendulum reuse the circular dial; Square gets its
 * own minimal marker set and hand geometry rather than just a circle
 * dropped into a square frame.
 *
 * The second hand rotates via the same ref + subscribeMs pattern used by
 * the digital sweep underline: a direct DOM transform write on every frame,
 * with zero React state and zero re-renders outside this component.
 *
 * Hands are always read against a 12-hour face (a physical clock only has
 * 12 positions) — the meridiem label beneath the dial is what disambiguates
 * AM/PM, since the hour-toggle's 12h/24h setting only applies to the
 * digital-style readouts where 24-hour numerals are actually meaningful.
 */
export default function ClockFace({ shape = 'circle', size = 280, showMeridiem = true }) {
  const { hours24, minutesNum, secondsNum, meridiem, subscribeMs } = useDateTime();
  const secondHandRef = useRef(null);

  useEffect(() => {
    const unsubscribe = subscribeMs((msFraction, now) => {
      if (!secondHandRef.current) return;
      const s = now.getSeconds() + msFraction;
      const angle = (s / 60) * 360;
      secondHandRef.current.style.transform = `rotate(${angle}deg)`;
    });
    return unsubscribe;
  }, [subscribeMs]);

  const hour12 = hours24 % 12;
  const hourAngle = ((hour12 + minutesNum / 60) / 12) * 360;
  const minuteAngle = ((minutesNum + secondsNum / 60) / 60) * 360;

  const cx = 100;
  const cy = 100;
  const radius = 86;
  const isSquare = shape === 'square';

  return (
    <div
      className={`clock-face clock-face--${shape}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 200 200" className="clock-face__svg">
        {isSquare ? (
          <rect x="6" y="6" width="188" height="188" rx="20" className="face-case face-case--square" />
        ) : (
          <circle cx={cx} cy={cy} r="94" className="face-case" />
        )}

        {isSquare ? (
          <rect x={cx - radius} y={cy - radius} width={radius * 2} height={radius * 2} rx="10" className="face-dial face-dial--square" />
        ) : (
          <circle cx={cx} cy={cy} r={radius} className="face-dial" />
        )}

        {isSquare ? <SquareMarkers cx={cx} cy={cy} radius={radius} /> : <CircleTicks cx={cx} cy={cy} radius={radius} />}

        {/* Hour hand */}
        <g
          className="face-hand face-hand--hour"
          style={{ transform: `rotate(${hourAngle}deg)`, transformOrigin: '100px 100px' }}
        >
          <line x1="100" y1="100" x2="100" y2="56" strokeLinecap={isSquare ? 'butt' : 'round'} />
        </g>

        {/* Minute hand */}
        <g
          className="face-hand face-hand--minute"
          style={{ transform: `rotate(${minuteAngle}deg)`, transformOrigin: '100px 100px' }}
        >
          <line x1="100" y1="100" x2="100" y2="34" strokeLinecap={isSquare ? 'butt' : 'round'} />
        </g>

        {/* Second hand — smooth, ref-driven, no React re-render */}
        <g ref={secondHandRef} className="face-hand face-hand--second" style={{ transformOrigin: '100px 100px' }}>
          <line x1="100" y1="116" x2="100" y2="28" />
        </g>

        <circle cx={cx} cy={cy} r="4.5" className="face-pivot" />
      </svg>

      {showMeridiem && <span className="clock-face__meridiem">{meridiem}</span>}
    </div>
  );
}

function CircleTicks({ cx, cy, radius }) {
  return Array.from({ length: 60 }, (_, i) => {
    const isHourTick = i % 5 === 0;
    const angle = (i / 60) * 360;
    const outer = radius - 2;
    const inner = isHourTick ? outer - 9 : outer - 4;
    return (
      <line
        key={i}
        x1={polar(cx, cy, outer, angle).x}
        y1={polar(cx, cy, outer, angle).y}
        x2={polar(cx, cy, inner, angle).x}
        y2={polar(cx, cy, inner, angle).y}
        className={isHourTick ? 'face-tick face-tick--hour' : 'face-tick'}
      />
    );
  });
}

/**
 * Minimal Bauhaus-style markers: a bold square mark at 12/3/6/9 only, plus
 * a small dot at the eight intermediate hours. No 60-step minute ring —
 * that circular density is exactly what made the square theme read as "a
 * circle wearing a square coat" instead of its own face.
 */
function SquareMarkers({ cx, cy, radius }) {
  return Array.from({ length: 12 }, (_, i) => {
    const angle = (i / 12) * 360;
    const isCardinal = i % 3 === 0;
    const pos = polar(cx, cy, radius - (isCardinal ? 14 : 10), angle);
    if (isCardinal) {
      return (
        <rect
          key={i}
          x={pos.x - 4}
          y={pos.y - 4}
          width="8"
          height="8"
          className="face-tick face-tick--square"
        />
      );
    }
    return <circle key={i} cx={pos.x} cy={pos.y} r="2" className="face-tick face-tick--square-dot" />;
  });
}

function polar(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}