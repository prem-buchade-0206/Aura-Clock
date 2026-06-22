import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from 'react';

const ClockTypeContext = createContext(null);
const STORAGE_KEY = 'aura-clock-type';

export const CLOCK_TYPES = [
  { id: 'digital', label: 'Digital', glyph: '88' },
  { id: 'analog', label: 'Analog', glyph: '◷' },
  { id: 'circular', label: 'Circular', glyph: '◯' },
  { id: 'square', label: 'Square', glyph: '▢' },
  { id: 'pendulum', label: 'Pendulum', glyph: '⏲' },
];

const VALID_IDS = CLOCK_TYPES.map((t) => t.id);

function getInitialClockType() {
  if (typeof window === 'undefined') return 'digital';
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return VALID_IDS.includes(stored) ? stored : 'digital';
}

export function ClockTypeProvider({ children }) {
  const [clockType, setClockType] = useState(getInitialClockType);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, clockType);
  }, [clockType]);

  const selectClockType = useCallback((id) => {
    if (VALID_IDS.includes(id)) setClockType(id);
  }, []);

  const value = useMemo(
    () => ({ clockType, selectClockType }),
    [clockType, selectClockType]
  );

  return (
    <ClockTypeContext.Provider value={value}>
      {children}
    </ClockTypeContext.Provider>
  );
}

export function useClockType() {
  const ctx = useContext(ClockTypeContext);
  if (!ctx) {
    throw new Error('useClockType must be used within a ClockTypeProvider');
  }
  return ctx;
}
