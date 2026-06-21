import React from 'react';
import ClockFace from './ClockFace';

export default function PendulumClock() {
  return (
    <section
      className="clock-panel clock-panel--pendulum"
      aria-label="Pendulum clock"
    >
      <div className="pendulum-case">
        <ClockFace shape="circle" size={240} showMeridiem={false} />
        <div className="pendulum-rod-wrap">
          <div className="pendulum-rod">
            <span className="pendulum-bob" />
          </div>
        </div>
      </div>
    </section>
  );
}