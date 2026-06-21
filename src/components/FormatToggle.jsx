import React from 'react';
import { useTimeFormat } from '../context/TimeFormatContext';

export default function FormatToggle() {
    const { is24Hour, toggleFormat } = useTimeFormat();

    return (
        <button
            type="button"
            className="icon-btn format-toggle"
            onClick={toggleFormat}
            aria-label={`Switch to ${is24Hour ? '12-hour' : '24-hour'} format`}
            title={`Switch to ${is24Hour ? '12-hour' : '24-hour'} format`}
        >
            {is24Hour ? '24H' : '12H'}
        </button>
    );
}