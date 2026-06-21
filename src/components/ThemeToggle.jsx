import React from 'react';
import { useTheme } from '../context/ThemeContext';

export default function ThemeToggle() {
  const { theme, toggleTheme, isDark } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="theme-toggle"
      role="switch"
      aria-checked={isDark}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
    >
      <span className="theme-toggle__track">
        <span
          className="theme-toggle__thumb"
          style={{
            transform: isDark ? 'translateX(0%)' : 'translateX(100%)',
          }}
        >
          <span className="theme-toggle__icon">{isDark ? '◐' : '◑'}</span>
        </span>
      </span>
      <span className="theme-toggle__label">{theme}</span>
    </button>
  );
}
