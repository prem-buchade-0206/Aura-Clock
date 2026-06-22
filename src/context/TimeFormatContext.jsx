import React, {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback,
    useMemo,
} from 'react';

const TimeFormatContext = createContext(null);
const STORAGE_KEY = 'aura-clock-format';

function getInitialFormat() {
    if (typeof window === 'undefined') return 'h12';
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === 'h24' ? 'h24' : 'h12';
}

export function TimeFormatProvider({ children }) {
    const [format, setFormat] = useState(getInitialFormat);

    useEffect(() => {
        window.localStorage.setItem(STORAGE_KEY, format);
    }, [format]);

    const toggleFormat = useCallback(() => {
        setFormat((prev) => (prev === 'h12' ? 'h24' : 'h12'));
    }, []);

    const value = useMemo(
        () => ({ format, toggleFormat, is24Hour: format === 'h24' }),
        [format, toggleFormat]
    );

    return (
        <TimeFormatContext.Provider value={value}>
            {children}
        </TimeFormatContext.Provider>
    );
}

export function useTimeFormat() {
    const ctx = useContext(TimeFormatContext);
    if (!ctx) {
        throw new Error('useTimeFormat must be used within a TimeFormatProvider');
    }
    return ctx;
}