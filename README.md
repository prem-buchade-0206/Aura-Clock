# ◐ Aura Clock

> A precision instrument timepiece for the web. Inspired by Braun, Bang & Olufsen, and vacuum fluorescent displays.

![Aura Clock](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)

---

## What it is

Aura Clock is a premium digital timepiece built as a web app — not a widget, not a demo. It's designed to sit on a second monitor or fullscreen display the way a physical desk clock would: quiet, precise, and considered.

Five clock faces. Two themes. A single `requestAnimationFrame` loop that drives everything. Zero layout shifts.

---

## Clock Faces

| Face         | Description                                                                                                                         |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Digital**  | VFD-style readout with per-digit odometer slide animation and an amber glow that intensifies in the final 10 seconds of each minute |
| **Analog**   | Precision round dial with smooth second hand, depth-shadow hands, and an AM/PM label                                                |
| **Square**   | Bauhaus-inspired square case with minimal cardinal markers — not a circle in a square frame                                         |
| **Circular** | Sweeping ring arcs track seconds (amber) and minutes (teal) around a digital center readout                                         |
| **Pendulum** | Analog face above a swinging pendulum bob — second-synced, ambient-lit                                                              |

---

## Features

- **Theater Mode** — strips all chrome and scales the clock to fill any screen. Exit with `Esc` or hover to reveal the exit button
- **Dark / Light themes** — true obsidian void vs. architectural studio white. Persisted across sessions
- **12H / 24H format** — applies to Digital and Circular faces
- **Mechanical tick sound** — off by default. A synthesized noise-burst transient (3kHz bandpass) that reads as a physical clock contact, not a UI chime
- **Idle dimming** — after 15 seconds of no interaction, the display eases to 45% opacity. Revives on any input
- **Instrument data strip** — Date, timezone (IANA + offset), day-of-year, ISO week number — embedded in the panel as a second section, not a floating card
- **Dot-grid surface** — a faint 24px repeating grid and a horizontal desk-edge rule anchor the instrument to a physical surface

---

## Tech Stack

```
React 18          — component rendering
Vite 5            — build tool, dev server
Tailwind CSS v4   — native @theme tokens, no PostCSS
JetBrains Mono    — single typeface, all weights
Web Audio API     — synthesized tick, no audio assets
```

**No PostCSS. No autoprefixer. No external animation libraries.**

Tailwind v4's `@tailwindcss/vite` plugin handles CSS bundling and vendor prefixing natively via its Rust engine.

---

## Performance Architecture

The entire clock runs on a **single `requestAnimationFrame` loop** with a two-tier update model:

```
rAF loop (60fps)
├── High-frequency broadcast via subscribeMs()
│   ├── Digital sweep underline  → DOM ref write, no re-render
│   ├── Circular seconds ring    → DOM ref write, no re-render
│   └── Analog second hand       → DOM ref write, no re-render
│
└── Low-frequency React commit
    └── Only when the second changes (~1fps)
        └── setSnapshot() → re-render of clock digits, metrics
```

The sweep animations and second hands run at 60fps without ever touching React state. Components like `ExtraMetrics`, the settings menu, and the top bar are provably inert during millisecond ticks.

---

## Project Structure

```
Aura-clock/
├── src/
│   ├── App.jsx                      # Root — providers, layout, theater mode, idle dim
│   ├── main.jsx
│   ├── index.css                    # Tailwind v4 @theme tokens + custom layers
│   │
│   ├── context/
│   │   ├── ThemeContext.jsx          # Dark/light, localStorage, html[data-theme]
│   │   ├── ClockTypeContext.jsx      # Active face, localStorage
│   │   ├── TimeFormatContext.jsx     # 12H/24H, localStorage
│   │   └── SoundContext.jsx          # Tick sound, Web Audio API, localStorage
│   │
│   ├── hooks/
│   │   └── useDateTime.js            # rAF loop, two-tier update, subscribeMs
│   │
│   ├── utils/
│   │   └── timeFormatters.js         # Pure helpers: pad, meridiem, ISO week, etc.
│   │
│   └── components/
│       ├── SettingsMenu.jsx          # Gear icon → theme, format, sound panel
│       ├── ClockTypeMenu.jsx         # Hamburger → face selector with SVG thumbnails
│       ├── ClockTypeThumbnail.jsx    # 28px inline SVG sketch of each face
│       ├── ExtraMetrics.jsx          # Instrument data strip (date, zone, day, week)
│       │
│       └── clocks/
│           ├── ClockFace.jsx         # Shared SVG dial: ticks, hands, meridiem
│           ├── DigitalClock.jsx      # VFD readout, odometer digits, anticipation glow
│           ├── AnalogClock.jsx       # Round case wrapping ClockFace
│           ├── SquareClock.jsx       # Square Bauhaus case wrapping ClockFace
│           ├── CircularClock.jsx     # Ring arc dial with ref-driven sweep
│           └── PendulumClock.jsx     # Analog + CSS-animated pendulum bob
│
├── vite.config.js
├── package.json
└── index.html                        # Inline SVG favicon, meta description
```

---

## Getting Started

```bash
# Clone or unzip the project
cd Aura-clock

# Install dependencies
npm install

# Start the dev server (opens at localhost:5173)
npm run dev

# Production build
npm run build

# Preview the production build
npm run preview
```

Node 18+ required.

---

## Settings

All preferences persist in `localStorage` across sessions.

| Setting     | Key                 | Default           |
| ----------- | ------------------- | ----------------- |
| Theme       | `Aura-clock-theme`  | System preference |
| Clock face  | `Aura-clock-type`   | Digital           |
| Time format | `Aura-clock-format` | 12H               |
| Tick sound  | `Aura-clock-sound`  | Off               |

---

## Design Decisions

**Why a single typeface?**
JetBrains Mono at different weights and letter-spacings reads as instrument firmware. A second decorative font would break that register.

**Why no external animation library?**
Every animation in the app is either a CSS keyframe, a CSS transition, or a direct DOM ref write. The motion budget is intentionally small — instruments don't animate, they update.

**Why noise-burst tick instead of a sine wave?**
A pure sine at ~1760Hz reads as a UI notification. A white noise burst through a 3kHz bandpass filter with a 3ms attack and 60ms decay matches the frequency profile of a real mechanical contact — you recognise it as a clock without being told.

**Why `min(10vw, 20vh)` for theater mode?**
`vw` alone overflows on widescreen displays. `vh` alone is too small on portrait. `min()` picks whichever axis would overflow first and sizes relative to that — the readout fills the screen on any aspect ratio without clipping.

---

## Browser Support

Requires a modern browser with support for:

- `CSS custom properties`
- `color-mix()`
- `backdrop-filter`
- `Web Audio API`
- `requestAnimationFrame`

Chrome 112+, Firefox 113+, Safari 16.4+.

---

## License

MIT
