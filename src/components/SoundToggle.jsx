import React from 'react';
import { useSound } from '../context/SoundContext';

export default function SoundToggle() {
    const { enabled, toggleSound } = useSound();

    return (
        <button
            type="button"
            className={`icon-btn sound-toggle ${enabled ? '' : 'sound-toggle--muted'}`}
            onClick={toggleSound}
            aria-pressed={enabled}
            aria-label={`Turn tick sound ${enabled ? 'off' : 'on'}`}
            title={`Tick sound: ${enabled ? 'on' : 'off'}`}
        >
            <span aria-hidden="true">♪</span>
        </button>
    );
}