import React from 'react';
import ClockFace from './ClockFace';

export default function AnalogClock() {
  return (
    <section className="clock-panel clock-panel--analog" aria-label="Analog clock">
      <ClockFace shape="circle" />
    </section>
  );
}
