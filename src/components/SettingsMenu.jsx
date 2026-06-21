import React, { useEffect, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useTimeFormat } from '../context/TimeFormatContext';
import { useSound } from '../context/SoundContext';

/**
 * SettingsMenu
 * ------------
 * Consolidates Theme / Format / Sound — three preferences, not three
 * permanent buttons — behind a single gear icon. The clock-style hamburger
 * stays separate since picking a clock face is the primary interaction,
 * not a settings tweak.
 */
export default function SettingsMenu() {
    const { theme, toggleTheme, isDark } = useTheme();
    const { format, toggleFormat, is24Hour } = useTimeFormat();
    const { enabled: soundEnabled, toggleSound } = useSound();

    const [open, setOpen] = useState(false);
    const rootRef = useRef(null);

    useEffect(() => {
        if (!open) return;
        function handlePointerDown(event) {
            if (rootRef.current && !rootRef.current.contains(event.target)) {
                setOpen(false);
            }
        }
        function handleKeyDown(event) {
            if (event.key === 'Escape') setOpen(false);
        }
        window.addEventListener('pointerdown', handlePointerDown);
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('pointerdown', handlePointerDown);
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [open]);

    return (
        <div className="settings-menu" ref={rootRef}>
            <button
                type="button"
                className="icon-btn"
                onClick={() => setOpen((prev) => !prev)}
                aria-haspopup="true"
                aria-expanded={open}
                aria-label="Settings"
                title="Settings"
            >
                <span className="gear-icon" aria-hidden="true">
                    ⚙
                </span>
            </button>

            {open && (
                <div className="settings-menu__panel" role="menu">
                    <span className="settings-menu__heading">Settings</span>

                    <SettingRow label="Theme">
                        <LiquidSwitch
                            checked={isDark}
                            onChange={toggleTheme}
                            onLabel="Dark"
                            offLabel="Light"
                            ariaLabel={`Switch to ${isDark ? 'light' : 'dark'} mode`}
                        />
                    </SettingRow>

                    <SettingRow label="Time format">
                        <SegmentedControl
                            value={format}
                            onChange={toggleFormat}
                            options={[
                                { id: 'h12', label: '12H' },
                                { id: 'h24', label: '24H' },
                            ]}
                        />
                    </SettingRow>

                    <SettingRow label="Tick sound">
                        <LiquidSwitch
                            checked={soundEnabled}
                            onChange={toggleSound}
                            onLabel="On"
                            offLabel="Off"
                            ariaLabel={`Turn tick sound ${soundEnabled ? 'off' : 'on'}`}
                        />
                    </SettingRow>
                </div>
            )}
        </div>
    );
}

function SettingRow({ label, children }) {
    return (
        <div className="settings-row">
            <span className="settings-row__label">{label}</span>
            {children}
        </div>
    );
}

function LiquidSwitch({ checked, onChange, onLabel, offLabel, ariaLabel }) {
    return (
        <button
            type="button"
            className="liquid-switch"
            role="switch"
            aria-checked={checked}
            aria-label={ariaLabel}
            onClick={onChange}
        >
            <span className="liquid-switch__track">
                <span
                    className="liquid-switch__thumb"
                    style={{ transform: checked ? 'translateX(0%)' : 'translateX(100%)' }}
                />
            </span>
            <span className="liquid-switch__label">{checked ? onLabel : offLabel}</span>
        </button>
    );
}

function SegmentedControl({ value, onChange, options }) {
    return (
        <div className="segmented" role="radiogroup">
            {options.map((opt) => (
                <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={value === opt.id}
                    className={`segmented__item ${value === opt.id ? 'segmented__item--active' : ''}`}
                    onClick={() => {
                        if (value !== opt.id) onChange();
                    }}
                >
                    {opt.label}
                </button>
            ))}
        </div>
    );
}