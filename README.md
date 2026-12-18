# Grand Montis Hotel — Website Source

Production-grade static website for Grand Montis Hotel, Thandiani (Abbottabad).

## Architecture
- `src/data/` — Typed JSDoc domain data (`hotel.js`, `guides.js`, `pitch.js`) as the single source of truth
- `src/state/` — Centralized reactive state (`hotelStore.js`) for room rates, discounts, snow toggle, and session counters
- `src/lib/` — Shared formatting (`format.js`) and accessible DOM/dialog/clipboard helpers (`dom.js`)
- `src/features/` — Focused ES modules:
  - `navigation.js` — Sticky header, accessible mobile drawer, scroll reveal
  - `booking.js` — Direct WhatsApp booking form, occupancy validation, room modal, enquiry modal
  - `contact.js` — Validated Get-in-Touch form (WhatsApp/email) and cookie consent
  - `gallery.js` — Keyboard-accessible photo lightbox
  - `scrollFilm.js` — Scroll-scrubbed hotel film with lazy preload
  - `tour3d/` — Modular Three.js property tour (`loadThree.js`, `textures.js`, `model.js`, `snow.js`, `lighting.js`, `index.js`) lazy-loaded on scroll
  - `pitch.js` — Isolated `?pitch=1` owner console, ROI calculator, and guided pitch presenter (not loaded for regular guests)
- `css/` — Tokenized design system (`tokens.css`, `base.css`, `components.css`, `sections.css`, `guides.css`, `pitch.css`, `main.css`)
- `scripts/build-html.mjs` — Generates static SEO-ready `index.html` and `guides/*/index.html` from `src/data/`
- `assets/` — Local photos, hotel film (`hotel-film.mp4`), and Three.js bundle (`three.min.js`)

## Commands
- Rebuild static HTML from typed data:
  `npm run build:html` (or `node scripts/build-html.mjs`)
- Serve locally:
  `npm run serve` (or `python3 -m http.server 8000`) and visit `http://localhost:8000`
- Open `?pitch=1` for the isolated owner console & guided pitch view:
  `http://localhost:8000/?pitch=1`
