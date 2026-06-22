import React from 'react';

/**
 * ClockTypeThumbnail
 * ------------------
 * A 28px inline SVG sketch of each clock face, rendered as a small
 * preview glyph inside the clock-style menu. Intent: you should be
 * able to recognise what you're selecting before you click it, rather
 * than clicking a label blind and waiting for the crossfade to settle.
 */
export default function ClockTypeThumbnail({ type, active }) {
    const size = 28;
    const cx = 14;
    const cy = 14;

    const cls = active ? 'thumb-active' : 'thumb';

    switch (type) {
        case 'digital':
            return (
                <svg width={size} height={size} viewBox="0 0 28 28" className={cls}>
                    <rect x="1" y="1" width="26" height="26" rx="4" fill="none"
                        stroke="currentColor" strokeWidth="1.2" opacity="0.35" />
                    <text x="14" y="19" textAnchor="middle"
                        fontSize="10" fontWeight="500" fontFamily="monospace"
                        fill="currentColor" letterSpacing="0.5">
                        88:88
                    </text>
                </svg>
            );

        case 'analog':
            return (
                <svg width={size} height={size} viewBox="0 0 28 28" className={cls}>
                    <circle cx={cx} cy={cy} r="12" fill="none"
                        stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
                    {/* Hour hand */}
                    <line x1="14" y1="14" x2="14" y2="7"
                        stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    {/* Minute hand */}
                    <line x1="14" y1="14" x2="19" y2="10"
                        stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                    <circle cx="14" cy="14" r="1.5" fill="currentColor" />
                </svg>
            );

        case 'circular':
            return (
                <svg width={size} height={size} viewBox="0 0 28 28" className={cls}>
                    {/* Track rings */}
                    <circle cx={cx} cy={cy} r="12" fill="none"
                        stroke="currentColor" strokeWidth="2" opacity="0.18" />
                    <circle cx={cx} cy={cy} r="8.5" fill="none"
                        stroke="currentColor" strokeWidth="1.5" opacity="0.18" />
                    {/* Progress arcs (~75% and ~50% filled) */}
                    <circle cx={cx} cy={cy} r="12" fill="none"
                        stroke="currentColor" strokeWidth="2" opacity="0.8"
                        strokeDasharray={`${0.75 * 2 * Math.PI * 12} ${2 * Math.PI * 12}`}
                        transform="rotate(-90 14 14)" strokeLinecap="round" />
                    <circle cx={cx} cy={cy} r="8.5" fill="none"
                        stroke="currentColor" strokeWidth="1.5" opacity="0.5"
                        strokeDasharray={`${0.5 * 2 * Math.PI * 8.5} ${2 * Math.PI * 8.5}`}
                        transform="rotate(-90 14 14)" strokeLinecap="round" />
                    <text x="14" y="17" textAnchor="middle"
                        fontSize="5" fontFamily="monospace"
                        fill="currentColor" opacity="0.7">
                        12:00
                    </text>
                </svg>
            );

        case 'square':
            return (
                <svg width={size} height={size} viewBox="0 0 28 28" className={cls}>
                    <rect x="2" y="2" width="24" height="24" rx="4" fill="none"
                        stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
                    {/* Cardinal square markers */}
                    {[[14, 4], [24, 14], [14, 24], [4, 14]].map(([x, y], i) => (
                        <rect key={i} x={x - 2} y={y - 2} width="4" height="4"
                            fill="currentColor" opacity="0.6" />
                    ))}
                    {/* Hour hand */}
                    <line x1="14" y1="14" x2="14" y2="8"
                        stroke="currentColor" strokeWidth="2" />
                    {/* Minute hand */}
                    <line x1="14" y1="14" x2="19" y2="10"
                        stroke="currentColor" strokeWidth="1.2" />
                    <circle cx="14" cy="14" r="1.5" fill="currentColor" />
                </svg>
            );

        case 'pendulum':
            return (
                <svg width={size} height={size} viewBox="0 0 28 28" className={cls}>
                    {/* Clock face */}
                    <circle cx="14" cy="10" r="8" fill="none"
                        stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
                    <line x1="14" y1="10" x2="14" y2="5"
                        stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    <line x1="14" y1="10" x2="17" y2="7"
                        stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                    <circle cx="14" cy="10" r="1.2" fill="currentColor" />
                    {/* Pendulum rod + bob */}
                    <line x1="14" y1="18" x2="11" y2="25"
                        stroke="currentColor" strokeWidth="1.2" opacity="0.7"
                        strokeLinecap="round" />
                    <circle cx="11" cy="25" r="2.2" fill="currentColor" opacity="0.7" />
                </svg>
            );

        default:
            return null;
    }
}