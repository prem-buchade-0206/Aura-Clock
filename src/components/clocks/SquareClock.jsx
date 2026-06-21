import React from 'react';
import ClockFace from './ClockFace';

export default function SquareClock() {
  return (
    <section className="clock-panel clock-panel--analog" aria-label="Square clock">
      <ClockFace shape="square" />
    </section>
  );
}
