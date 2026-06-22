import React, { useEffect, useState, useCallback, useRef } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { ClockTypeProvider, useClockType } from './context/ClockTypeContext';
import { TimeFormatProvider } from './context/TimeFormatContext';
import { SoundProvider, useSound } from './context/SoundContext';
import { useDateTime } from './hooks/useDateTime';
import SettingsMenu from './components/SettingsMenu';
import ClockTypeMenu from './components/ClockTypeMenu';
import ExtraMetrics from './components/ExtraMetrics';
import DigitalClock from './components/clocks/DigitalClock';
import AnalogClock from './components/clocks/AnalogClock';
import CircularClock from './components/clocks/CircularClock';
import SquareClock from './components/clocks/SquareClock';
import PendulumClock from './components/clocks/PendulumClock';

const CLOCK_COMPONENTS = {
  digital: DigitalClock,
  analog: AnalogClock,
  circular: CircularClock,
  square: SquareClock,
  pendulum: PendulumClock,
};

function Instrument() {
  const [theater, setTheater] = useState(false);
  const [idle, setIdle] = useState(false);
  const { clockType } = useClockType();
  const { hours24 } = useDateTime();
  const { playTick } = useSound();
  const previousHourRef = useRef(hours24);
  const idleTimerRef = useRef(null);

  const toggleTheater = useCallback(() => {
    setTheater((prev) => !prev);
  }, []);

  // Esc exits theater mode — expected behavior for any fullscreen-style UI.
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && theater) {
        setTheater(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [theater]);

  // Soft tick on the hour, only when the optional sound is enabled.
  useEffect(() => {
    if (previousHourRef.current !== hours24) {
      previousHourRef.current = hours24;
      playTick();
    }
  }, [hours24, playTick]);

  // Idle dimming — after a stretch of no interaction, ease the brightness
  // down slightly. Suits a desk display left running for hours; resets on
  // any pointer, key, or touch activity.
  useEffect(() => {
    const IDLE_DELAY_MS = 15000;

    function resetIdleTimer() {
      setIdle(false);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => setIdle(true), IDLE_DELAY_MS);
    }

    const events = ['mousemove', 'keydown', 'pointerdown', 'touchstart', 'wheel'];
    events.forEach((evt) => window.addEventListener(evt, resetIdleTimer));
    resetIdleTimer();

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, resetIdleTimer));
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, []);

  const ActiveClock = CLOCK_COMPONENTS[clockType] ?? DigitalClock;

  return (
    <div
      className={`app-shell ${theater ? 'app-shell--theater' : ''} ${idle ? 'app-shell--idle' : ''
        }`}
    >
      <div className="app-ambient" />

      {theater && (
        <button
          type="button"
          className="icon-btn theater-exit"
          onClick={toggleTheater}
          aria-label="Exit theater mode"
          title="Exit theater mode (Esc)"
        >
          ▢
        </button>
      )}

      <div className="app-instrument">
        <div className="app-toprow">
          <div className="app-toprow__group">
            <SettingsMenu />
            <ClockTypeMenu />
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheater}
            aria-label="Enter theater mode"
            title="Theater mode — fill the screen"
          >
            ▢
          </button>
        </div>

        {/* key={clockType} forces a remount on switch, which is what lets
            the crossfade animation play every time instead of just once.
            ExtraMetrics is co-located inside the panel for visual unity. */}
        <div key={clockType} className="clock-theme-fade clock-panel-outer">
          <ActiveClock />
          <ExtraMetrics />
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <TimeFormatProvider>
        <SoundProvider>
          <ClockTypeProvider>
            <Instrument />
          </ClockTypeProvider>
        </SoundProvider>
      </TimeFormatProvider>
    </ThemeProvider>
  );
}