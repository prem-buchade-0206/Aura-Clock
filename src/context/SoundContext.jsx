import React, {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback,
    useMemo,
    useRef,
} from 'react';

const SoundContext = createContext(null);
const STORAGE_KEY = 'luxe-clock-sound';

export function SoundProvider({ children }) {
    const [enabled, setEnabled] = useState(() => {
        if (typeof window === 'undefined') return false;
        return window.localStorage.getItem(STORAGE_KEY) === 'on';
    });
    const audioCtxRef = useRef(null);

    useEffect(() => {
        window.localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
    }, [enabled]);

    // Lazily creates the AudioContext and resumes it if suspended. Browsers
    // only allow this reliably when called synchronously inside a user
    // gesture's call stack (a click handler) — calling it from a useEffect
    // triggered indirectly by the clock (e.g. on the hour) can leave the
    // context permanently suspended with no error and no sound.
    const ensureContext = useCallback(() => {
        try {
            if (!audioCtxRef.current) {
                const Ctx = window.AudioContext || window.webkitAudioContext;
                audioCtxRef.current = new Ctx();
            }
            if (audioCtxRef.current.state === 'suspended') {
                audioCtxRef.current.resume();
            }
            return audioCtxRef.current;
        } catch (err) {
            return null;
        }
    }, []);

    // A short, soft instrument "tick" — synthesized, no audio asset needed.
    const playTone = useCallback((ctx) => {
        if (!ctx) return;
        try {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = 1760;
            const t0 = ctx.currentTime;
            gain.gain.setValueAtTime(0.0001, t0);
            gain.gain.exponentialRampToValueAtTime(0.14, t0 + 0.004);
            gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.09);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(t0);
            osc.stop(t0 + 0.1);
        } catch (err) {
            // Audio isn't available in every environment — fail silently.
        }
    }, []);

    // Toggling sound ON happens inside the click handler itself, so the
    // AudioContext is created/resumed in a guaranteed-valid gesture context
    // AND the user gets an immediate audible confirmation that it worked —
    // rather than silently waiting for the next hour to find out.
    const toggleSound = useCallback(() => {
        setEnabled((prev) => {
            const next = !prev;
            if (next) {
                const ctx = ensureContext();
                playTone(ctx);
            }
            return next;
        });
    }, [ensureContext, playTone]);

    const playTick = useCallback(() => {
        if (!enabled) return;
        const ctx = ensureContext();
        playTone(ctx);
    }, [enabled, ensureContext, playTone]);

    const value = useMemo(
        () => ({ enabled, toggleSound, playTick }),
        [enabled, toggleSound, playTick]
    );

    return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export function useSound() {
    const ctx = useContext(SoundContext);
    if (!ctx) {
        throw new Error('useSound must be used within a SoundProvider');
    }
    return ctx;
}