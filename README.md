# *The Years of Rice and Salt* — Interactive Atlas & Soul Timeline

**Live Demo:** https://years-rice-salt.alvin-851.workers.dev/

An interactive, 100% static historical atlas, reincarnation network, and reading companion for Kim Stanley Robinson's alternate-history novel *The Years of Rice and Salt* (1405–2088).

Built with an archival cartographic aesthetic supporting both **Light Parchment** and **Nocturnal Obsidian** dark themes, the app traces recurring souls, shifting empires, evolving worldviews, and bardo debates across seven centuries.

---

## Features

### Interactive Alternate-History World Atlas
- **Ten Dynamic Geopolitical Eras (Books I–X)**: Watch Firanja depopulate and repopulate, Ming fleets cross the Great Ocean (*Dahai*), Samarqand spark the scientific revolution, the Hodenosaunee Confederacy consolidate, Travancore industrialize, and the Long War reshape Central Asia.
- **Sub-National Overlays & Ocean Typography**: Custom GeoJSON overlays for *Western Yingzhou / Fangzhang*, the *Hodenosaunee Confederacy*, and the *Gansu–Tarim Asura Front*, layered with archival ocean and macro-region lettering.
- **Cartographic Controls**: Switch between Eurasia- and Pacific-centered projections, pan with pointer capture, zoom via controls / double-click / `Ctrl+Scroll`, inspect directional lifetime journey arcs, click decluttered soul markers in dense hubs (Samarqand, Gansu, Nsara), and open interactive **City Dossiers**.
- **Scroll-Driven Chronicle**: Scroll through all ten books below the map to watch borders, cities, and cultural markers evolve in sync.

### Core & Extended Jati Lineages
- **Core Souls (`B`, `K`, `I`, `P`)**: Dual-encoded by mineral-ink color and geometric shape (circle, diamond, square, triangle), including canonical mid-book rebirths (*Kokila → Kya*, *Insef → Ibn Ezra*, *The Kerala → Kiyoaki*) and canonical *Peng-ti* in Book VII.
- **Toggleable Extended Jati (`+S/Z`)**: Reveal secondary recurring souls **S (The Sovereign)** and **Z (The Warrior)** across the Atlas, Graph, Timeline, Souls, and Era Folio views.

### Five Complementary Views
1. **Atlas**: Interactive world map, era scrubber with Hijri/dynastic calendars and real-world historical parallels, contextual character/era panel, and scroll chronicle.
2. **Graph**: Swimlane reincarnation network showing horizontal rebirth threads, gender/form shifts, and vertical intra-era bond arcs (with a responsive card layout on small screens).
3. **Timeline**: 10-book chronology matrix with **Incarnations**, **4-Axis Worldviews**, and **All-Pairs Relationships** modes plus interactive Bardo links.
4. **Souls**: Lineage dossiers, two-life worldview comparator, and a **Seven-Century Trajectory** chart (compare all four axes for one soul, or compare all souls on a single axis).
5. **Bardo**: All eleven threshold debates (Prologue through Book X) alongside key structural divergences.

### Reading Companion & Accessibility
- **Spoiler Shield**: Restrict every view, chart, bardo interlude, and search result to your current reading progress (`Up to Book I–IX` or `All Books`).
- **Global Search (`Ctrl+K` / `/`)**: Instant keyboard-navigable search across incarnations, books, cities, and bardo debates.
- **URL Deep-Linking**: Shareable query-string state (`?view=...&book=...&inc=...&ext=1&max=...`) synced with browser Back/Forward history.
- **Light & Dark Mode**: Automatic `prefers-color-scheme` support with a header toggle (`light-dark()` CSS tokens across UI, map, and SVG charts) and zero flash on load.
- **Keyboard Shortcuts**: `Ctrl+K` or `/` (search), `←` / `→` (previous/next era), `Space` (play/pause tour), `Esc` (close panel/dialog).

---

## Tech Stack

- **UI & Build**: React 19, TypeScript, Tailwind CSS v4, Vite 8
- **Cartography**: `d3-geo` (Natural Earth projection), `topojson-client`, `world-atlas`
- **Icons & Testing**: `lucide-react`, Vitest
- **Hosting**: Cloudflare Workers Static Assets (`wrangler.jsonc`)

---

## Getting Started

**Prerequisites:** Node.js 20+

```bash
git clone https://github.com/alvinqingxing/years-rice-salt.git
cd years-rice-salt
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

### Scripts

```bash
npm run dev      # Start local Vite dev server on port 3000
npm run lint     # Run TypeScript type check (tsc --noEmit)
npm test         # Run Vitest data-integrity test suite
npm run build    # Build production static bundle into dist/
npm run preview  # Preview the production bundle locally
```

---

## Project Structure

```text
src/
├── assets/images/        # Archival engraving plates
├── components/           # Atlas map, Graph, Timeline, Souls, Bardo, Search, Drawer
├── data/
│   ├── atlasData.ts      # Books I–X, core & extended jati incarnations, Bardo interludes
│   ├── geopoliticsData.ts# Era empire mappings & major alternate-history cities
│   ├── alternatePolities.ts # Sub-national GeoJSON overlays & ocean/region labels
│   ├── bondStyles.ts     # Shared relationship bond styling
│   ├── worldGeo.ts       # Cached TopoJSON country feature extraction
│   └── __tests__/        # Vitest dataset integrity checks
├── hooks/
│   └── useColorScheme.ts # System-aware light/dark theme hook
├── App.tsx
└── index.css             # Archival light/dark design tokens & styling
```

---

## Literary Attribution

All characters, alternate-history eras, and narrative concepts are inspired by *The Years of Rice and Salt* (2002) by **Kim Stanley Robinson**. This is an unofficial, non-commercial fan companion and study atlas.

## License

MIT License — Copyright © 2027 **Alvin Lim Cheng Hin**. See [LICENSE](./LICENSE) for details.
