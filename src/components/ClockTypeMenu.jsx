import React, { useEffect, useRef, useState, useCallback } from 'react';
import { CLOCK_TYPES, useClockType } from '../context/ClockTypeContext';
import { useSound } from '../context/SoundContext';
import ClockTypeThumbnail from './ClockTypeThumbnail';

export default function ClockTypeMenu() {
  const { clockType, selectClockType } = useClockType();
  const { playTick } = useSound();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, CLOCK_TYPES.findIndex((t) => t.id === clockType))
  );
  const rootRef = useRef(null);
  const itemRefs = useRef([]);

  const handleSelect = useCallback(
    (id) => {
      selectClockType(id);
      playTick();
      setOpen(false);
    },
    [selectClockType, playTick]
  );

  // Close on outside click and on Escape.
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

  // Focus the active item whenever the panel opens or the active index moves.
  useEffect(() => {
    if (open) itemRefs.current[activeIndex]?.focus();
  }, [open, activeIndex]);

  function handleMenuKeyDown(event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((i) => (i + 1) % CLOCK_TYPES.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((i) => (i - 1 + CLOCK_TYPES.length) % CLOCK_TYPES.length);
    } else if (event.key === 'Home') {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setActiveIndex(CLOCK_TYPES.length - 1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleSelect(CLOCK_TYPES[activeIndex].id);
    }
  }

  return (
    <div className="clock-menu" ref={rootRef}>
      <button
        type="button"
        className="icon-btn"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label="Choose clock style"
        title="Choose clock style"
      >
        <span className="hamburger" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </button>

      {open && (
        <div
          className="clock-menu__panel"
          role="menu"
          onKeyDown={handleMenuKeyDown}
        >
          <span className="clock-menu__heading">Clock style</span>
          {CLOCK_TYPES.map((type, index) => (
            <button
              key={type.id}
              ref={(el) => (itemRefs.current[index] = el)}
              type="button"
              role="menuitemradio"
              tabIndex={index === activeIndex ? 0 : -1}
              aria-checked={clockType === type.id}
              className={`clock-menu__item ${clockType === type.id ? 'clock-menu__item--active' : ''
                }`}
              onFocus={() => setActiveIndex(index)}
              onClick={() => handleSelect(type.id)}
            >
              <span className="clock-menu__thumb">
                <ClockTypeThumbnail type={type.id} active={clockType === type.id} />
              </span>
              <span>{type.label}</span>
              {clockType === type.id && (
                <span className="clock-menu__check" aria-hidden="true">
                  ✓
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}