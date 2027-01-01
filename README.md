# *The Years of Rice and Salt* — Interactive Atlas & Soul Timeline

A 100% static client-side interactive historical atlas, reincarnation network, and reading companion for Kim Stanley Robinson's alternate-history novel *The Years of Rice and Salt* (1405–2088).

## Highlights

- **Interactive Alternate-History World Atlas**: Dynamic geopolitical eras, sub-national overlays (Western Yingzhou / Fangzhang, Hodenosaunee Confederacy, Gansu Long War front), ocean & macro-region cartographic typography, directional journey routes, radial marker decluttering, and interactive city dossiers.
- **Core & Extended Jati Lineages**: Trace the core recurring souls (**B**, **K**, **I**, **P**) including canonical mid-book rebirths (*Kokila → Kya*, *Insef → Ibn Ezra*, *The Kerala → Kiyoaki*) and toggle the extended jati (**S** and **Z**).
- **Reading Companion Tools**: Spoiler Shield (`Up to Book I–IX`), instant global search (`Ctrl+K` or `/`), URL deep-linking with browser history support, Hijri/dynastic calendars, and real-world historical parallels.
- **Multi-Century Visualizations**: Relational swimlane graph, 3-mode Chronology Matrix (Incarnations, 4-axis Worldviews, all soul-pair Relationships), 700-year Worldview Trajectory charts, and complete Bardo Interludes (Prologue through Book X).

## Local Development

**Prerequisites:** Node.js 20+

```bash
npm install
npm run dev
```

## Quality Checks & Build

```bash
npm run lint   # TypeScript type-checking
npm test       # Data integrity test suite (Vitest)
npm run build  # Production static bundle in dist/
```
