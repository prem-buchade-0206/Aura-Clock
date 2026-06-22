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

    // A mechanical-sounding "tick" — a noise burst convolved through a
    // sharp bandpass filter reads as a physical transient rather than a
    // UI chime. Built entirely from the Web Audio API; no asset needed.
    const playTone = useCallback((ctx) => {
        if (!ctx) return;
        try {
            const t0 = ctx.currentTime;

            // White noise source (short buffer, looped for the attack window).
            const bufferSize = ctx.sampleRate * 0.04; // 40 ms of noise
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }
            const noise = ctx.createBufferSource();
            noise.buffer = buffer;

            // Bandpass — centres the click energy around 3 kHz, which is the
            // frequency range real mechanical clock contacts produce.
            const bandpass = ctx.createBiquadFilter();
            bandpass.type = 'bandpass';
            bandpass.frequency.value = 3000;
            bandpass.Q.value = 0.6;

            // High-shelf boost to sharpen the transient attack further.
            const shelf = ctx.createBiquadFilter();
            shelf.type = 'highshelf';
            shelf.frequency.value = 6000;
            shelf.gain.value = 6;

            // Very fast attack, very fast decay — the whole event is ~60 ms.
            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.0001, t0);
            gain.gain.exponentialRampToValueAtTime(0.28, t0 + 0.003);
            gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.06);

            noise.connect(bandpass);
            bandpass.connect(shelf);
            shelf.connect(gain);
            gain.connect(ctx.destination);

            noise.start(t0);
            noise.stop(t0 + 0.07);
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