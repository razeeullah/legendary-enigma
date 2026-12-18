// @ts-check
import fs from 'node:fs';
import path from 'node:path';
import {
  BLOG_CARDS,
  DINING_HIGHLIGHTS,
  DINING_MENU,
  DIRECT_PERKS,
  EXPERIENCES,
  FACILITIES,
  FAQS,
  FILM_CHAPTERS,
  GALLERY,
  HOTEL_CONFIG,
  JOURNEY_LEGS,
  MEETING_USES,
  OFFERS,
  PRIMARY_NAV,
  ROOMS,
  STAY_INTENTS,
  STAY_PREFERENCES,
  STORY_LINKS,
  TOUR_STOPS,
} from '../src/data/hotel.js';
import { GUIDES } from '../src/data/guides.js';
import { buildWhatsAppUrl, formatPKR } from '../src/lib/format.js';

const ROOT = path.resolve(import.meta.dirname, '..');

function esc(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function renderHomepage() {
  const defaultWaUrl = buildWhatsAppUrl(
    HOTEL_CONFIG.whatsappDigits,
    HOTEL_CONFIG.defaultWhatsAppInquiry
  );
  const generalWaUrl = buildWhatsAppUrl(
    HOTEL_CONFIG.whatsappDigits,
    HOTEL_CONFIG.generalWhatsAppInquiry
  );
  const shareWaUrl = buildWhatsAppUrl('', HOTEL_CONFIG.shareWhatsAppText);

  const hotelJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Hotel',
    name: HOTEL_CONFIG.fullName,
    url: HOTEL_CONFIG.canonicalBase,
    description:
      'Hotel in Thandiani, Abbottabad at 2,750 metres — terraced gardens, pine forest, DinX Restaurant and rooms from Rs 9,000 per room per night.',
    telephone: HOTEL_CONFIG.phoneDisplay,
    email: HOTEL_CONFIG.email,
    image: `${HOTEL_CONFIG.canonicalBase}assets/montis-day.jpg`,
    priceRange: 'Rs 9,000–Rs 28,000',
    address: {
      '@type': 'PostalAddress',
      streetAddress: HOTEL_CONFIG.address,
      addressLocality: 'Abbottabad',
      addressCountry: 'PK',
    },
    hasMap: HOTEL_CONFIG.mapsReviewsUrl,
    amenityFeature: FACILITIES.map((f) => ({
      '@type': 'LocationFeatureSpecification',
      name: f.title,
    })),
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  const roomsHtml = ROOMS.map((room) => {
    const occText = `Up to ${room.maxAdults} adults${room.maxChildren ? ` · ${room.maxChildren} child` : ''}`;
    return `
      <article class="room reveal" data-room-card="${esc(room.name)}">
        <div class="ph">
          <img src="${esc(room.image)}" width="${room.width}" height="${room.height}" alt="${esc(room.alt)}" loading="lazy" decoding="async">
        </div>
        <div class="body">
          <span class="room-meta-line">${esc(room.tag)}</span>
          <h3>${esc(room.name)}</h3>
          <p>${esc(room.shortDesc)}</p>
          <ul class="room-capacity" aria-label="Room occupancy">
            <li>${esc(occText)}</li>
            <li>En-suite</li>
          </ul>
          <div class="foot">
            <div class="rate">
              <small>${esc(room.rateLabel)}</small>
              ${room.wasRate ? `<span class="was">${esc(formatPKR(room.wasRate))}</span>` : ''}
              <b data-rate-display="${esc(room.name)}">${esc(formatPKR(room.rate))} / night</b>
              ${room.wasRate && room.wasRate > room.rate ? `<span class="room-savings">Save ${esc(formatPKR(room.wasRate - room.rate))} / night</span>` : ''}
            </div>
            <div class="room-actions">
              <button type="button" class="link-btn link-btn--muted" data-view-room="${esc(room.name)}">Room details</button>
              <button type="button" class="link-btn" data-room="${esc(room.name)}">Select room</button>
            </div>
          </div>
        </div>
      </article>`;
  }).join('\n');

  const facilityPhotos = [FACILITIES[0], FACILITIES[1], FACILITIES[3], FACILITIES[6]];

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light">
<link rel="icon" href="assets/montis-day.jpg" type="image/jpeg">
<title>Hotel in Thandiani | Grand Montis Hotel — Rooms from Rs 9,000</title>
<meta name="description" content="Grand Montis is a hotel in Thandiani, Abbottabad at 2,750 m — terraced gardens, pine forest and DinX Restaurant. Published rates from Rs 9,000 per room per night. Check availability direct on WhatsApp +92 335 0000996.">
<link rel="canonical" href="${esc(HOTEL_CONFIG.canonicalBase)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(HOTEL_CONFIG.fullName)}">
<meta property="og:title" content="Hotel in Thandiani | Grand Montis Hotel — Rooms from Rs 9,000">
<meta property="og:description" content="A quiet mountain hotel on the Thandiani ridge above Abbottabad. Rooms from Rs 9,000 per room per night — check availability direct with the desk on WhatsApp.">
<meta property="og:url" content="${esc(HOTEL_CONFIG.canonicalBase)}">
<meta property="og:image" content="${esc(HOTEL_CONFIG.canonicalBase)}assets/montis-day.jpg">
<meta property="og:image:alt" content="Grand Montis Hotel in Thandiani — white buildings with red roofs above terraced gardens">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Hotel in Thandiani | Grand Montis Hotel — Rooms from Rs 9,000">
<meta name="twitter:description" content="Terraced gardens, pine forest and rooms from Rs 9,000 per room per night in Thandiani, Abbottabad. Book direct on WhatsApp.">
<meta name="twitter:image" content="${esc(HOTEL_CONFIG.canonicalBase)}assets/montis-day.jpg">
<script type="application/ld+json">${JSON.stringify(hotelJsonLd)}</script>
<script type="application/ld+json">${JSON.stringify(faqJsonLd)}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Source+Sans+3:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/main.css">
</head>
<body>
<a class="skip-link" href="#mainContent">Skip to content</a>

<header class="site-header" id="siteHeader">
  <div class="bar">
    <a class="logo" href="#top" aria-label="Grand Montis home">
      <span class="name">${esc(HOTEL_CONFIG.brandName)}</span>
      <span class="sub">${esc(HOTEL_CONFIG.tagline)}</span>
    </a>
    <button class="menu-btn" id="menuBtn" type="button" aria-expanded="false" aria-controls="mainNav">Menu</button>
    <nav class="primary-nav" aria-label="Primary" id="mainNav">
      ${PRIMARY_NAV.map((item) => `<a href="${esc(item.href)}">${esc(item.label)}</a>`).join('')}
    </nav>
    <div class="nav-cta">
      <a class="rating-chip" href="${esc(HOTEL_CONFIG.mapsReviewsUrl)}" target="_blank" rel="noopener" aria-label="Grand Montis on Google Maps — rated ${esc(HOTEL_CONFIG.ratingScore)} from ${HOTEL_CONFIG.ratingCount} Google reviews">★ ${esc(HOTEL_CONFIG.ratingScore)} (${HOTEL_CONFIG.ratingCount})</a>
      <a class="btn" href="#book">Check availability</a>
    </div>
  </div>
</header>

<main id="mainContent">
  <section class="hero" id="top" aria-label="Grand Montis Hotel overview">
    <img class="bg" src="assets/montis-day.jpg" width="1360" height="764" fetchpriority="high" decoding="async" alt="Grand Montis Hotel in Thandiani by day — white buildings with red roofs and a glass lift tower above terraced gardens and flowers">
    <div class="wrap hero-inner">
      <div class="kicker">Thandiani Ridge · Abbottabad · 2,750 m</div>
      <h1>A quiet mountain hotel above the pines.</h1>
      <p class="lead">Terraced lawns, forest views, and DinX dining on Main Thandiani Road — rooms from Rs 9,000 per night, confirmed directly with the front desk.</p>
      <form class="hero-quick" id="heroQuickForm" aria-label="Quick availability check" novalidate>
        <div class="hq-field"><label for="hqCheckin">Check-in</label><input type="date" id="hqCheckin" required></div>
        <div class="hq-field"><label for="hqCheckout">Check-out</label><input type="date" id="hqCheckout" required></div>
        <div class="hq-field"><label for="hqAdults">Adults</label>
          <select id="hqAdults">
            <option value="1">1 adult</option><option value="2" selected>2 adults</option><option value="3">3 adults</option><option value="4">4 adults</option><option value="5">5 adults</option><option value="6">6 adults</option><option value="7">7 adults</option><option value="8">8 adults</option><option value="9">9 adults</option><option value="10">10 adults</option>
          </select>
        </div>
        <div class="hq-field"><label for="hqChildren">Children</label>
          <select id="hqChildren">
            <option value="0" selected>0 children</option><option value="1">1 child</option><option value="2">2 children</option><option value="3">3 children</option><option value="4">4 children</option><option value="5">5 children</option>
          </select>
        </div>
        <div class="hq-field hq-intent"><label for="hqIntent">Stay type</label>
          <select id="hqIntent">
            ${STAY_INTENTS.map((i) => `<option value="${esc(i.id)}">${esc(i.label)}</option>`).join('')}
          </select>
        </div>
        <button class="btn hq-submit" type="submit">See rates &amp; rooms</button>
      </form>
      <p class="form-error hero-quick-error" id="heroQuickError" role="alert" hidden></p>
      <div class="hero-sublinks">
        <a href="#rooms">Browse rooms &amp; rates ↓</a>
        <a href="${esc(defaultWaUrl)}" target="_blank" rel="noopener">Message front desk on WhatsApp →</a>
      </div>
    </div>
  </section>

  <section aria-label="Welcome to Grand Montis">
    <div class="wrap intro">
      <figure class="ph reveal">
        <img src="assets/deluxe.jpg" width="900" height="506" alt="Deluxe Room at Grand Montis with a full wall of pine forest outside the window" loading="lazy" decoding="async">
        <figcaption>Deluxe Room overlooking the pine forest.</figcaption>
      </figure>
      <div class="reveal">
        <div class="eyebrow">Thandiani, Abbottabad</div>
        <h2>High above Abbottabad, away from the crowds.</h2>
        <p>At 2,750 metres — higher than Nathia Gali and far quieter than Murree — Grand Montis sits among terraced gardens and deodar pines, roughly an hour up from Abbottabad.</p>
        <div class="stats">
          <div><b>20+ yrs</b><span>In Thandiani</span></div>
          <div><a class="stat-link" href="${esc(HOTEL_CONFIG.mapsReviewsUrl)}" target="_blank" rel="noopener"><b>★ ${esc(HOTEL_CONFIG.ratingScore)}</b><span>${HOTEL_CONFIG.ratingCount} Google reviews</span></a></div>
          <div><b>~1 hr</b><span>From Abbottabad</span></div>
        </div>
      </div>
    </div>
  </section>

  <section class="rooms-sec" id="rooms">
    <div class="wrap">
      <div class="sec-head reveal">
        <div class="eyebrow">Accommodation</div>
        <h2>Rooms &amp; published rates</h2>
        <p>Published nightly rates per room. Select a room or enter your dates below to send a pre-filled WhatsApp enquiry to the desk.</p>
      </div>
      <div class="room-grid">
        ${roomsHtml}
      </div>
      <p class="rooms-shared-note">All published rates are per room, per night. Breakfast, taxes, and any extra bedding are confirmed in your final total by the front desk on WhatsApp.</p>
      <div class="book-wrap reveal" id="bookWrap">
        <div class="book-head">
          <div class="eyebrow">Direct reservation funnel</div>
          <h3>Check availability &amp; send in two steps</h3>
          <p>Pick your dates and room to see an instant room estimate, then enter your name and WhatsApp number to send directly to the hotel desk. No advance payment required to enquire.</p>
        </div>
        <div class="funnel-context-banner" id="funnelContextBanner" hidden>
          <span id="funnelContextText"></span>
          <button type="button" class="link-btn link-btn--muted" id="funnelContextClear">Clear</button>
        </div>
        <div class="funnel-mobile-bar" id="funnelMobileBar" hidden aria-live="polite">
          <span id="funnelMobileSummary"></span>
          <b id="funnelMobileTotal">—</b>
        </div>
        <div class="funnel-steps" role="tablist" aria-label="Reservation steps">
          <button type="button" class="funnel-step-btn is-active" data-step-btn="1" aria-current="step"><span class="step-num">01</span><span>Dates, guests &amp; room</span></button>
          <button type="button" class="funnel-step-btn" data-step-btn="2"><span class="step-num">02</span><span>Contact &amp; send enquiry</span></button>
        </div>
        <div class="funnel-layout">
          <form class="booking" id="book" aria-label="Reservation enquiry funnel" novalidate>
            <div class="funnel-pane" data-step-pane="1">
              <div class="date-presets" id="datePresets" aria-label="Quick date presets"></div>
              <div class="field"><label for="checkin">Check-in date</label><input type="date" id="checkin" required></div>
              <div class="field"><label for="checkout">Check-out date</label><input type="date" id="checkout" required></div>
              <div class="field wide">
                <label for="stayIntent">Occasion / stay type</label>
                <select id="stayIntent">
                  ${STAY_INTENTS.map((i) => `<option value="${esc(i.id)}">${esc(i.label)}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label for="adults">Adults</label>
                <select id="adults">
                  <option value="1">1</option><option value="2" selected>2</option><option value="3">3</option><option value="4">4</option><option value="5">5</option><option value="6">6</option><option value="7">7</option><option value="8">8</option><option value="9">9</option><option value="10">10</option>
                </select>
              </div>
              <div class="field">
                <label for="children">Children</label>
                <select id="children">
                  <option value="0" selected>0</option><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5">5</option>
                </select>
              </div>
              <div class="room-picker">
                <span class="room-picker-title" id="roomPickerLabel">Select a room (live stay total updates with dates)</span>
                <input type="hidden" id="roomSel" value="">
                <div class="room-picker-grid" id="roomPickerGrid" role="radiogroup" aria-labelledby="roomPickerLabel"></div>
              </div>
              <div class="field">
                <label for="roomsCount">Number of rooms</label>
                <select id="roomsCount">
                  <option value="1" selected>1 room</option>
                  <option value="2">2 rooms</option>
                  <option value="3">3 rooms</option>
                  <option value="4">4 rooms</option>
                  <option value="5">5 rooms</option>
                </select>
              </div>
              <div class="field">
                <label for="driver">Driver with you?</label>
                <select id="driver"><option value="No" selected>No</option><option value="Yes">Yes</option></select>
              </div>
              <div class="field wide"><label for="arrival">Expected arrival time (optional)</label><input type="time" id="arrival"></div>
              <div class="pref-block">
                <span class="room-picker-title">Optional requests (confirmed by the desk)</span>
                <div class="pref-grid">
                  ${STAY_PREFERENCES.map(
                    (pref) =>
                      `<label class="pref-item"><input type="checkbox" data-pref value="${esc(pref.id)}"><span>${esc(pref.label)}</span></label>`
                  ).join('')}
                </div>
              </div>
              <div class="funnel-actions">
                <span class="booking-estimate">Next: enter your name &amp; WhatsApp number to send.</span>
                <div class="btn-group">
                  <button type="button" class="btn" id="step1Next">Continue to send →</button>
                </div>
              </div>
            </div>

            <div class="funnel-pane" data-step-pane="2" hidden>
              <div class="field wide"><label for="guestName">Full name</label><input type="text" id="guestName" required autocomplete="name" placeholder="Your full name"></div>
              <div class="field"><label for="guestPhone">Phone / WhatsApp number</label><input type="tel" id="guestPhone" required autocomplete="tel" placeholder="+92 3XX XXXXXXX"></div>
              <div class="field"><label for="guestEmail">Email address (optional)</label><input type="email" id="guestEmail" autocomplete="email" placeholder="you@example.com"></div>
              <details class="msg-preview" id="step2Preview">
                <summary>Preview WhatsApp message before sending</summary>
                <pre id="step2PreviewText">Choose your dates, room, and name to preview your WhatsApp reservation message.</pre>
              </details>
              <div class="funnel-actions">
                <button type="button" class="btn dark" id="step2Back">← Change dates or room</button>
                <div class="btn-group">
                  <button type="button" class="btn dark" id="funnelCopyBtn">Copy quote</button>
                  <button type="button" class="btn dark" id="funnelEmailBtn">Send by email</button>
                  <button type="submit" class="btn">Send on WhatsApp →</button>
                </div>
              </div>
            </div>

            <p class="form-error" id="bookingError" role="alert" hidden></p>

            <div class="funnel-confirmation" id="funnelConfirm" hidden>
              <span class="eyebrow">Enquiry ready</span>
              <h4>Direct request prepared for Grand Montis</h4>
              <p id="funnelConfirmMsg">WhatsApp opened with your reservation quote. If it did not open automatically, use the button below.</p>
              <div class="funnel-confirm-actions">
                <a class="btn" id="funnelConfirmWaLink" href="${esc(defaultWaUrl)}" target="_blank" rel="noopener">Open WhatsApp with quote →</a>
                <button type="button" class="btn dark" id="funnelConfirmCopy">Copy enquiry text</button>
              </div>
            </div>
          </form>

          <aside class="funnel-summary" id="funnelSummary" aria-label="Stay summary" aria-live="polite">
            <span class="eyebrow">Stay summary</span>
            <h4>Estimated quote</h4>
            <div class="summary-rows">
              <div class="summary-row"><span>Occasion</span><b id="sumIntent">Quiet mountain stay</b></div>
              <div class="summary-row"><span>Dates</span><b id="sumDates">Pick check-in &amp; check-out</b></div>
              <div class="summary-row"><span>Party</span><b id="sumParty">2 adults</b></div>
              <div class="summary-row"><span>Room</span><b id="sumRoom">Select a room</b></div>
              <div class="summary-row" id="sumPackageRow" hidden><span>Package</span><b id="sumPackage"></b></div>
              <div class="summary-row" id="sumPrefsRow" hidden><span>Requests</span><b id="sumPrefs"></b></div>
            </div>
            <div class="summary-total">
              <span>Estimated room total</span>
              <b id="sumTotal">—</b>
            </div>
            <p class="summary-savings" id="sumSavings" hidden></p>
            <p class="summary-note" id="sumNote">Select a quick date or pick your dates and room to see your instant room estimate.</p>
            <ul class="summary-trust">
              <li>No card or payment needed to enquire</li>
              <li>Complimentary on-site parking · driver notes included</li>
              <li>Direct road &amp; weather update before you climb</li>
            </ul>
            <p class="summary-help">Prefer to ask first? <a href="${esc(generalWaUrl)}" target="_blank" rel="noopener">Message ${esc(HOTEL_CONFIG.phoneDisplay)} →</a></p>
          </aside>
        </div>
      </div>
    </div>
  </section>

  <section class="direct" aria-label="Direct booking benefits">
    <div class="wrap grid">
      <div class="reveal">
        <div class="eyebrow eyebrow--light">Book direct</div>
        <h2>Confirmed directly with the hotel desk</h2>
        <p>Enquiries go straight to our team on Thandiani Ridge — no third-party call centres, clear totals, and direct road guidance before you drive up.</p>
        <a class="btn btn--spaced" href="#book">Start a booking enquiry</a>
      </div>
      <ul class="perks reveal">
        ${DIRECT_PERKS.map(
          (p) => `<li><span class="n">${esc(p.numeral)}</span><div><b>${esc(p.title)}</b><span>${esc(p.copy)}</span></div></li>`
        ).join('')}
      </ul>
    </div>
  </section>

  <section class="film" id="film" aria-label="Scroll through the Grand Montis hotel film">
    <div class="film-stage">
      <video id="filmVideo" src="assets/hotel-film.mp4" poster="assets/hotel-film-poster.jpg" muted playsinline preload="metadata" aria-label="Film tour of Grand Montis Hotel — aerial views, entrance, glass lift, dining, lawns, rooms and breakfast above the clouds"></video>
      <div class="film-head">
        <div class="eyebrow eyebrow--light">The property film</div>
        <h2>Inside Grand Montis</h2>
      </div>
      <div class="film-caps" id="filmCaps">
        ${FILM_CHAPTERS.map(
          (ch, idx) => `
          <article class="film-cap${idx === 0 ? ' active' : ''}" data-at="${ch.at}"${idx === 0 ? '' : ' aria-hidden="true"'}>
            <span class="ch">${esc(ch.eyebrow)}</span>
            <h3>${esc(ch.title)}</h3>
            <p>${esc(ch.copy)}</p>
            ${ch.ctaLabel ? `<a class="btn" href="${esc(ch.ctaHref || '#rooms')}">${esc(ch.ctaLabel)}</a>` : ''}
          </article>`
        ).join('')}
      </div>
      <div class="film-rail" aria-label="Film chapters">
        <span class="fill" id="filmFill"></span>
        ${FILM_CHAPTERS.map(
          (ch, idx) =>
            `<button type="button" class="film-dot${idx === 0 ? ' active' : ''}" data-go="${ch.at}" aria-label="${esc(ch.railLabel)}"></button>`
        ).join('')}
      </div>
      <div class="film-hint" id="filmHint">Scroll to move through the film <span class="arr" aria-hidden="true">↓</span></div>
      <div class="film-controls">
        <button type="button" id="filmPlay" aria-label="Play the hotel film">▶ Play film</button>
        <a href="#tour">Skip film ↓</a>
      </div>
    </div>
  </section>

  <section class="ptour" id="tour" aria-label="Scrollable 3D model tour of Grand Montis, from day to night">
    <div class="ptour-stage" id="ptourStage">
      <canvas id="mtourCanvas" aria-label="Grand Montis Hotel in 3D, modelled feature by feature from the hotel's photographs — white buildings with red roofs and a glass lift tower above terraced gardens. Drag sideways to look around; scroll to move through the tour from day to night."></canvas>
      <img class="ptour-fallback" src="assets/montis-day.jpg" width="1360" height="764" alt="Grand Montis Hotel by day — terraced gardens and flowers below white buildings with red roofs and a glass lift tower" loading="lazy" decoding="async">
      <div class="ptour-shade" aria-hidden="true"></div>
      <div class="mtour-chip">Interactive 3D architectural model</div>
      <div class="ptour-head">
        <div class="eyebrow eyebrow--light">3D property walk · Day to night</div>
        <h2>Explore the grounds in 3D</h2>
        <p class="ptour-hint">Scroll to move between stops — drag to look around. <span class="arr" aria-hidden="true">↓</span></p>
      </div>
      <div class="ptour-bottom">
        <div class="ptour-caps" id="ptourCaps">
          ${TOUR_STOPS.map(
            (st, idx) => `
            <article class="ptour-cap${idx === 0 ? ' active' : ''}"${idx === 0 ? '' : ' aria-hidden="true"'}>
              <span class="stop">${esc(st.stop)}</span>
              <h3>${esc(st.title)}</h3>
              <p>${esc(st.copy)}</p>
              ${st.ctaLabel ? `<a class="${st.ctaKind === 'btn' ? 'btn' : 'link-btn'}" href="${esc(st.ctaHref || '#rooms')}">${esc(st.ctaLabel)}</a>` : ''}
            </article>`
          ).join('')}
        </div>
        <div class="mtour-tools" role="group" aria-label="3D model lighting and view">
          <button type="button" data-mode="auto" aria-pressed="true">Auto light</button>
          <button type="button" data-mode="0" aria-pressed="false">Day</button>
          <button type="button" data-mode="1" aria-pressed="false">Dusk</button>
          <button type="button" data-mode="2" aria-pressed="false">Night</button>
          <button type="button" id="snowToggle" aria-pressed="true">Snow</button>
          <span class="sep" aria-hidden="true"></span>
          <button type="button" id="mtourExplode" aria-pressed="false">Exploded view</button>
        </div>
        <div class="tour-controls">
          <button type="button" class="tour-btn" id="tourPrev" aria-label="Previous stop" disabled>↑</button>
          <button type="button" class="tour-btn" id="tourNext" aria-label="Next stop">↓</button>
          <span class="tour-count" id="tourCount" aria-live="polite">Stop 1 of 5</span>
          <a class="tour-skip" href="#dining">Skip tour ↓</a>
        </div>
      </div>
      <div class="mtour-drag" id="mtourDrag">Drag to look around</div>
      <div class="tour-rail" aria-label="Tour stops">
        <div class="tour-rail-line"><span id="tourFill"></span></div>
        ${TOUR_STOPS.map(
          (st, idx) =>
            `<button type="button" class="tour-dot${idx === 0 ? ' active' : ''}" data-go="${idx}" aria-label="${esc(st.railLabel)}">${idx + 1}</button>`
        ).join('')}
      </div>
    </div>
  </section>

  <section id="dining">
    <div class="wrap split">
      <div class="ph reveal"><img src="assets/dining.jpg" width="1368" height="756" alt="DinX Restaurant interior at Grand Montis with buffet and lounge seating" loading="lazy" decoding="async"></div>
      <div class="reveal">
        <div class="eyebrow">Dining</div>
        <h2>DinX Restaurant</h2>
        <p>Pakistani and international cooking served in a glass-walled dining room looking out over the forest.</p>
        <ul class="tick-list">
          ${DINING_HIGHLIGHTS.map((item) => `<li>${esc(item)}</li>`).join('')}
        </ul>
        <div class="menu-preview">
          <h3>Sample menu</h3>
          ${DINING_MENU.map((m) => `<div class="menu-row"><b>${esc(m.name)}</b><i></i><span>${esc(m.note)}</span></div>`).join('')}
        </div>
        <button type="button" class="btn dark" data-room="Best available" data-note="table">Reserve a table</button>
      </div>
    </div>
  </section>

  <section id="experiences" class="section-compact-top section-bordered">
    <div class="wrap">
      <div class="sec-head reveal">
        <div class="eyebrow">On the property</div>
        <h2>Evenings on the ridge</h2>
        <p>Bonfire nights on the lawn, forest walks from the hotel door, and quiet dusk views across the valley.</p>
      </div>
      <div class="exp-grid">
        ${EXPERIENCES.map(
          (exp) => `
          <article class="exp reveal">
            <img src="${esc(exp.image)}" width="${exp.width}" height="${exp.height}" alt="${esc(exp.alt)}" loading="lazy" decoding="async">
            <div class="in"><h3>${esc(exp.title)}</h3><p>${esc(exp.copy)}</p></div>
          </article>`
        ).join('')}
      </div>
    </div>
  </section>

  <section class="facilities-sec" id="facilities">
    <div class="wrap">
      <div class="sec-head reveal">
        <div class="eyebrow">Facilities &amp; services</div>
        <h2>Property facilities</h2>
        <p>Everything available on site for leisure stays, family weekends, and group retreats.</p>
      </div>
      <div class="fac-photos reveal">
        ${facilityPhotos
          .map(
            (fac) => `
          <figure>
            <img src="${esc(fac.image || '')}" width="${fac.width}" height="${fac.height}" alt="${esc(fac.alt || '')}" loading="lazy" decoding="async">
            <figcaption>${esc(fac.title)}</figcaption>
          </figure>`
          )
          .join('')}
      </div>
      <ol class="fac-index reveal">
        ${FACILITIES.map(
          (fac) => `
          <li>
            <span class="no">${esc(fac.number)}</span>
            <div><h3>${esc(fac.title)}</h3><p>${esc(fac.copy)}</p></div>
          </li>`
        ).join('')}
      </ol>
    </div>
  </section>

  <section id="gallery">
    <div class="wrap">
      <div class="sec-head reveal">
        <div class="eyebrow">Gallery</div>
        <h2>Photographs of the hotel</h2>
        <p>Select any photograph to open the full-screen viewer.</p>
      </div>
      <div class="gallery-grid reveal">
        ${GALLERY.map(
          (g) => `
          <button type="button" data-gallery data-cap="${esc(g.caption)}">
            <img src="${esc(g.image)}" width="${g.width}" height="${g.height}" alt="${esc(g.alt)}" loading="lazy" decoding="async">
            <span>${esc(g.label)}</span>
          </button>`
        ).join('')}
      </div>
    </div>
  </section>

  <section class="offers-sec" id="offers">
    <div class="wrap">
      <div class="sec-head reveal">
        <div class="eyebrow">Offers &amp; packages</div>
        <h2>Seasonal stays &amp; packages</h2>
        <p>Priced transparently from published nightly room rates. The desk confirms availability and any optional dining or bonfire arrangements on WhatsApp.</p>
      </div>
      <div class="offer-grid">
        ${OFFERS.map((o) => `
          <article class="offer reveal">
            <span class="when">${esc(o.when)}</span>
            <h3>${esc(o.title)}</h3>
            <p class="offer-price">${esc(o.pricePrefix)} <b>${esc(o.priceValue)}</b></p>
            <p class="offer-basis">${esc(o.basis)}</p>
            <p>${esc(o.summary)}</p>
            <ul>
              ${o.bullets
                .map((b) =>
                  b.label ? `<li><b>${esc(b.label)}</b> ${esc(b.text)}</li>` : `<li>${esc(b.text)}</li>`
                )
                .join('')}
            </ul>
            <div class="foot"><button type="button" class="link-btn" data-offer="${esc(o.id)}">${esc(o.ctaLabel)}</button></div>
          </article>`).join('')}
      </div>
    </div>
  </section>

  <section id="meetings">
    <div class="wrap split">
      <div class="reveal">
        <div class="eyebrow">Events &amp; retreats</div>
        <h2>Meetings, retreats &amp; family gatherings</h2>
        <p>From boardroom offsites to full-property family celebrations, managed by one on-site team.</p>
        <p>Share your <b>headcount, room count, and dates</b> and the desk will prepare one combined quote for rooms, meeting space, and DinX catering — rooms from Rs 9,500 per night.</p>
        <button type="button" class="btn dark btn--spaced" data-room="Best available" data-note="Meeting / event enquiry">Plan an event</button>
      </div>
      <ul class="meet-uses reveal">
        ${MEETING_USES.map(
          (m) => `<li><span class="n">${esc(m.numeral)}</span><div><b>${esc(m.title)}</b><span>${esc(m.copy)}</span></div></li>`
        ).join('')}
      </ul>
    </div>
  </section>

  <section id="location" class="sage-band">
    <div class="wrap">
      <div class="review-band reveal">
        <div class="review-summary">
          <div class="big">${esc(HOTEL_CONFIG.ratingScore)} / 5</div>
          <div>
            <div class="eyebrow">Guest rating</div>
            <p>Rated ${esc(HOTEL_CONFIG.ratingScore)} across ${HOTEL_CONFIG.ratingCount} Google reviews.</p>
          </div>
        </div>
        <div class="trust-links">
          <a class="btn dark" href="${esc(HOTEL_CONFIG.mapsReviewsUrl)}" target="_blank" rel="noopener">Read Google reviews</a>
          <a class="btn" href="${esc(HOTEL_CONFIG.mapsDirectionsUrl)}" target="_blank" rel="noopener">Get directions</a>
        </div>
      </div>

      <div class="sec-head sec-head--spaced reveal">
        <div class="eyebrow">Location &amp; access</div>
        <h2>Getting to Thandiani</h2>
        <p>${esc(HOTEL_CONFIG.address)}. Roughly one hour above Abbottabad. <a href="${esc(HOTEL_CONFIG.mapsDirectionsUrl)}" target="_blank" rel="noopener">Open in Google Maps</a></p>
      </div>
      <div class="journey reveal">
        ${JOURNEY_LEGS.map(
          (leg) => `<div class="leg"><b>${esc(leg.title)}</b><span>${esc(leg.copy)}</span></div>`
        ).join('')}
      </div>
    </div>
  </section>

  <section aria-label="Frequently asked questions">
    <div class="wrap">
      <div class="sec-head sec-head--centered reveal">
        <div class="eyebrow eyebrow--centered">Frequently asked</div>
        <h2>Practical details</h2>
      </div>
      <div class="faq reveal">
        ${FAQS.map((f) => `<details><summary>${esc(f.question)}</summary><p>${esc(f.answer)}</p></details>`).join('')}
      </div>
    </div>
  </section>

  <section id="about" class="about-sec">
    <div class="wrap about-grid">
      <div class="reveal">
        <div class="eyebrow">About the property</div>
        <h2>About Grand Montis</h2>
        <p>A quiet mountain hotel in Thandiani built for unhurried family stays, couples, and corporate retreats.</p>
        <p>Consistent hospitality, mountain dining at DinX, and attentive support from arrival to departure.</p>
      </div>
      <div class="reveal">
        <div class="eyebrow">The company</div>
        <p class="about-company-lead">Warm mountain hospitality paired with practical comforts at 2,750 metres.</p>
        <div class="faq">
          <details><summary>The Vision</summary><p>Thandiani&rsquo;s defining mountain retreat — quiet pines above Abbottabad.</p></details>
          <details><summary>The Mission</summary><p>Memorable stays — curated dining, reliable facilities, and personal care.</p></details>
        </div>
      </div>
    </div>
  </section>

  <section id="blog">
    <div class="wrap">
      <div class="sec-head reveal">
        <div class="eyebrow">Travel guides</div>
        <h2>Field notes &amp; drive guides</h2>
        <p>Seasonal conditions, road guidance from Abbottabad, and dining notes.</p>
      </div>
      <div class="blog-grid reveal">
        ${BLOG_CARDS.map(
          (card) => `
          <a class="blog-card" href="${esc(card.href)}">
            <img src="${esc(card.image)}" width="${card.width}" height="${card.height}" alt="${esc(card.alt)}" loading="lazy" decoding="async">
            <span class="in"><span class="eyebrow">${esc(card.eyebrow)}</span><h3>${esc(card.title)}</h3><p>${esc(card.copy)}</p></span>
          </a>`
        ).join('')}
      </div>
    </div>
  </section>

  <section id="contact" class="section-bordered">
    <div class="wrap community-grid">
      <div class="reveal">
        <div class="eyebrow">Community &amp; enquiries</div>
        <h2>Stay in touch</h2>
        <p>Receive occasional notes on seasonal offers and winter snowfall in Thandiani.</p>
        <a class="btn dark btn--spaced" href="mailto:${esc(HOTEL_CONFIG.email)}?subject=Join%20the%20Grand%20Montis%20community&amp;body=Assalam-o-Alaikum%20Grand%20Montis%2C%0A%0APlease%20add%20me%20to%20the%20community%20list%20for%20seasonal%20offers%20and%20news%20from%20Thandiani.%0A%0AName%3A%20">Join the mailing list</a>
        <ul class="story-list">
          ${STORY_LINKS.map(
            (s) => `<li><a href="${esc(s.href)}"><b>${esc(s.title)}</b><span>${esc(s.subtitle)}</span></a></li>`
          ).join('')}
        </ul>

        <form class="touch-form" id="touchForm" aria-label="Get in touch" novalidate>
          <div class="eyebrow">Send a message</div>
          <label for="tfName">Name<input type="text" id="tfName" required autocomplete="name" placeholder="Your name"></label>
          <label for="tfEmail">Email address<input type="email" id="tfEmail" required autocomplete="email" placeholder="you@example.com"></label>
          <label for="tfSubject">Subject<input type="text" id="tfSubject" placeholder="Booking, event, question…"></label>
          <label for="tfMessage">Message<textarea id="tfMessage" required placeholder="Assalam-o-Alaikum, I would like to ask about…"></textarea></label>
          <p class="form-error" id="touchError" role="alert" hidden></p>
          <p class="touch-success" id="touchSuccess" role="status" aria-live="polite" hidden></p>
          <div class="touch-actions">
            <button class="btn dark" type="submit">Send via WhatsApp</button>
            <button class="btn" type="button" id="tfMail">Send by email</button>
          </div>
          <p class="touch-note">Replies are handled directly by the hotel desk.</p>
        </form>
      </div>

      <div class="contact-card reveal">
        <div class="eyebrow eyebrow--light">Front desk</div>
        <h3>Contact Grand Montis</h3>
        <p>Call, message on WhatsApp, or write directly.</p>
        <a class="contact-row" href="tel:${esc(HOTEL_CONFIG.phoneHref)}"><small>Call / WhatsApp</small><b>${esc(HOTEL_CONFIG.phoneDisplay)}</b></a>
        <a class="contact-row" href="tel:${esc(HOTEL_CONFIG.landlineHref)}"><small>Landline</small><b>${esc(HOTEL_CONFIG.landlineDisplay)}</b></a>
        <a class="contact-row" href="mailto:${esc(HOTEL_CONFIG.email)}"><small>Email</small><b>${esc(HOTEL_CONFIG.email)}</b></a>
        <div class="contact-row"><small>Address</small><b>${esc(HOTEL_CONFIG.address)}</b></div>
        <a class="btn" href="${esc(generalWaUrl)}" target="_blank" rel="noopener">WhatsApp the hotel</a>
        <p class="trust-links">
          <a href="${esc(HOTEL_CONFIG.mapsDirectionsUrl)}" target="_blank" rel="noopener">Directions on Google Maps</a> ·
          <a href="${esc(HOTEL_CONFIG.mapsReviewsUrl)}" target="_blank" rel="noopener">Google reviews (${esc(HOTEL_CONFIG.ratingScore)} · ${HOTEL_CONFIG.ratingCount})</a>
        </p>
      </div>
    </div>
  </section>

  <section class="final" aria-label="Book your stay">
    <img class="bg" src="assets/montis-night.jpg" width="1360" height="769" loading="lazy" decoding="async" alt="Grand Montis Hotel at night, windows and terrace lights glowing on the Thandiani hillside">
    <div class="wrap reveal">
      <div class="eyebrow eyebrow--light eyebrow--centered">Grand Montis · Thandiani</div>
      <h2>Plan your stay in Thandiani</h2>
      <p>Choose your dates and send an enquiry — our team confirms room availability and your final total directly on WhatsApp.</p>
      <a class="btn" href="#book">Check availability</a>
      <p class="share-line">Planning with family? <a href="${esc(shareWaUrl)}" target="_blank" rel="noopener">Share Grand Montis on WhatsApp</a></p>
    </div>
  </section>
</main>

<footer class="site-footer">
  <div class="wrap">
    <div class="foot-grid">
      <div>
        <div class="brand">${esc(HOTEL_CONFIG.brandName)}</div>
        <p>Mountain hospitality in the pines above Abbottabad.</p>
        <p><a href="${esc(HOTEL_CONFIG.mapsReviewsUrl)}" target="_blank" rel="noopener">★ ${esc(HOTEL_CONFIG.ratingScore)} · ${HOTEL_CONFIG.ratingCount} Google reviews</a></p>
        <p class="foot-contact">
          <b>Address:</b> ${esc(HOTEL_CONFIG.address)}<br>
          <a href="tel:${esc(HOTEL_CONFIG.phoneHref)}">${esc(HOTEL_CONFIG.phoneDisplay)}</a> · <a href="tel:${esc(HOTEL_CONFIG.landlineHref)}">${esc(HOTEL_CONFIG.landlineDisplay)}</a><br>
          <a href="mailto:${esc(HOTEL_CONFIG.email)}">${esc(HOTEL_CONFIG.email)}</a>
        </p>
      </div>
      <div>
        <h4>Hotel</h4>
        ${ROOMS.map((r) => `<a href="#rooms">${esc(r.name)}</a>`).join('')}
        <a href="#offers">Offers &amp; packages</a>
      </div>
      <div>
        <h4>Explore</h4>
        <a href="#top">Home</a>
        <a href="#about">About Us</a>
        <a href="#dining">DinX Restaurant</a>
        <a href="#facilities">Facilities</a>
        <a href="#meetings">Meetings &amp; events</a>
        <a href="#experiences">Experiences</a>
        <a href="#gallery">Gallery</a>
        <a href="#location">Location &amp; access</a>
        <a href="guides/thandiani-travel-guide/">The road to Thandiani</a>
        <a href="guides/best-time-to-visit-thandiani/">Best time to visit Thandiani</a>
      </div>
      <div>
        <h4>Reservations</h4>
        <a href="#book">Check availability</a>
        <a href="${esc(generalWaUrl)}" target="_blank" rel="noopener">WhatsApp the hotel</a>
        <a href="${esc(shareWaUrl)}" target="_blank" rel="noopener">Share on WhatsApp</a>
      </div>
    </div>
    <div class="foot-base">
      <span>© 2026 ${esc(HOTEL_CONFIG.fullName)} · Thandiani, Abbottabad.</span>
      <span>${esc(HOTEL_CONFIG.regionLabel)}</span>
    </div>
  </div>
</footer>

<nav class="mobile-bar" aria-label="Quick booking">
  <a class="btn ghost" href="tel:${esc(HOTEL_CONFIG.phoneHref)}">Call</a>
  <a class="btn" href="${esc(defaultWaUrl)}" target="_blank" rel="noopener">WhatsApp</a>
  <a class="btn ghost" href="#bookWrap">Check dates</a>
</nav>

<dialog id="enquiryDialog" aria-labelledby="dlgTitle">
  <button type="button" class="modal-close" id="dlgClose" aria-label="Close">✕</button>
  <div class="modal-in">
    <div class="eyebrow">Direct enquiry</div>
    <h3 id="dlgTitle">Your enquiry is ready</h3>
    <p id="dlgSub">This opens WhatsApp to the hotel desk on ${esc(HOTEL_CONFIG.phoneDisplay)}, pre-filled with your enquiry.</p>
    <div class="enquiry" id="enquiryText"></div>
    <div class="modal-actions">
      <a class="btn" id="waBtn" href="https://wa.me/${esc(HOTEL_CONFIG.whatsappDigits)}" target="_blank" rel="noopener">Send on WhatsApp</a>
      <button type="button" class="btn dark" id="copyBtn">Copy enquiry</button>
      <button type="button" class="btn dark" id="dlgDone">Done</button>
    </div>
  </div>
</dialog>

<dialog class="room-dialog" id="roomDialog" aria-labelledby="roomDlgTitle">
  <button type="button" class="modal-close" id="roomDlgClose" aria-label="Close room details">✕</button>
  <div class="ph"><img id="roomDlgImg" src="assets/deluxe.jpg" width="900" height="506" alt=""></div>
  <div class="modal-in modal-in--tight-top">
    <div class="eyebrow" id="roomDlgTag">Room</div>
    <h3 id="roomDlgTitle">Deluxe Room</h3>
    <p id="roomDlgDesc"></p>
    <ul class="tick-list" id="roomDlgList"></ul>
    <div class="estimate">
      <div><span>Published rate</span><b id="roomDlgRate">—</b></div>
    </div>
    <div class="modal-actions">
      <button type="button" class="btn" id="roomDlgBook">Check availability</button>
      <button type="button" class="btn dark" id="roomDlgDone">Keep exploring</button>
    </div>
  </div>
</dialog>

<dialog class="lightbox" id="lightbox" aria-label="Photo viewer">
  <img id="lbImg" src="assets/aerial.jpg" width="1904" height="901" alt="">
  <div class="bar">
    <button type="button" id="lbPrev" aria-label="Previous photo">←</button>
    <span id="lbCap"></span>
    <button type="button" id="lbNext" aria-label="Next photo">→</button>
    <button type="button" id="lbClose" aria-label="Close photo viewer">✕</button>
  </div>
</dialog>

<dialog id="privacyDialog" aria-labelledby="privTitle">
  <button type="button" class="modal-close" id="privClose" aria-label="Close">✕</button>
  <div class="modal-in">
    <div class="eyebrow">Privacy</div>
    <h3 id="privTitle">Cookie &amp; privacy note</h3>
    <p>This website uses cookies or similar technologies to enhance your browsing experience and provide personalized recommendations. You can accept or decline below; declining does not affect browsing or booking enquiries.</p>
    <div class="modal-actions"><button class="btn dark" id="privDone" type="button">Understood</button></div>
  </div>
</dialog>

<div class="cookie" id="cookieBar" role="dialog" aria-label="Cookie consent" hidden>
  <b>Cookies</b>
  <p>We use cookies to improve your stay. <button type="button" id="cookiePolicy" class="link-inline">Privacy Policy</button></p>
  <div class="row">
    <button type="button" class="primary" id="cookieAccept">Accept</button>
    <button type="button" id="cookieDecline">Decline</button>
  </div>
</div>

<div class="toast" id="toast" role="status" aria-live="polite">Enquiry copied</div>

<script type="module" src="src/main.js"></script>
</body>
</html>
`;
}

function renderGuidePage(guide) {
  const canonicalUrl = `${HOTEL_CONFIG.canonicalBase}guides/${guide.slug}/`;
  const heroImgRel = `../../${guide.heroImage}`;
  const heroImgAbs = `${HOTEL_CONFIG.canonicalBase}${guide.heroImage}`;
  const ctaWaHref = buildWhatsAppUrl(HOTEL_CONFIG.whatsappDigits, guide.ctaWhatsAppText);
  const mobileWaHref = buildWhatsAppUrl(
    HOTEL_CONFIG.whatsappDigits,
    HOTEL_CONFIG.defaultWhatsAppInquiry
  );
  const generalWaHref = buildWhatsAppUrl(
    HOTEL_CONFIG.whatsappDigits,
    HOTEL_CONFIG.generalWhatsAppInquiry
  );

  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.articleHeadline,
    description: guide.description,
    image: heroImgAbs,
    author: { '@type': 'Organization', name: HOTEL_CONFIG.fullName },
    publisher: { '@type': 'Organization', name: HOTEL_CONFIG.fullName },
    mainEntityOfPage: canonicalUrl,
  };

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: HOTEL_CONFIG.fullName, item: HOTEL_CONFIG.canonicalBase },
      { '@type': 'ListItem', position: 2, name: 'Guides', item: `${HOTEL_CONFIG.canonicalBase}#blog` },
      { '@type': 'ListItem', position: 3, name: guide.breadcrumbLabel, item: canonicalUrl },
    ],
  };

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light">
<link rel="icon" href="../../assets/montis-day.jpg" type="image/jpeg">
<title>${esc(guide.title)}</title>
<meta name="description" content="${esc(guide.description)}">
<link rel="canonical" href="${esc(canonicalUrl)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="${esc(HOTEL_CONFIG.fullName)}">
<meta property="og:title" content="${esc(guide.ogTitle)}">
<meta property="og:description" content="${esc(guide.ogDescription)}">
<meta property="og:url" content="${esc(canonicalUrl)}">
<meta property="og:image" content="${esc(heroImgAbs)}">
<meta property="og:image:alt" content="${esc(guide.heroAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(guide.ogTitle)}">
<meta name="twitter:description" content="${esc(guide.twitterDescription)}">
<meta name="twitter:image" content="${esc(heroImgAbs)}">
<script type="application/ld+json">${JSON.stringify(articleLd)}</script>
<script type="application/ld+json">${JSON.stringify(breadcrumbLd)}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Source+Sans+3:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../../css/main.css">
</head>
<body class="guide">
<a class="skip-link" href="#mainContent">Skip to content</a>

<header class="site-header" id="siteHeader">
  <div class="bar">
    <a class="logo" href="../../" aria-label="Grand Montis home">
      <span class="name">${esc(HOTEL_CONFIG.brandName)}</span>
      <span class="sub">${esc(HOTEL_CONFIG.tagline)}</span>
    </a>
    <button class="menu-btn" id="menuBtn" type="button" aria-expanded="false" aria-controls="mainNav">Menu</button>
    <nav class="primary-nav" aria-label="Primary" id="mainNav">
      <a href="../../#rooms">Rooms &amp; rates</a>
      <a href="../../#dining">Dining</a>
      <a href="../../#location">Location</a>
      <a href="${esc(guide.navSiblingHref)}">${esc(guide.navSiblingLabel)}</a>
      <a href="../../#contact">Contact</a>
    </nav>
    <div class="nav-cta">
      <a class="rating-chip" href="tel:${esc(HOTEL_CONFIG.phoneHref)}">${esc(HOTEL_CONFIG.phoneDisplay)}</a>
      <a class="btn" href="../../#rooms">Rooms from Rs 9,000</a>
    </div>
  </div>
</header>

<main id="mainContent">
  <section class="guide-hero" aria-label="${esc(guide.breadcrumbLabel)}">
    <img src="${esc(heroImgRel)}" alt="${esc(guide.heroAlt)}" fetchpriority="high" decoding="async">
    <div class="wrap">
      <p class="crumbs"><a href="../../">${esc(HOTEL_CONFIG.fullName)}</a> · <a href="../../#blog">Guides</a> · ${esc(guide.breadcrumbLabel)}</p>
      <h1>${guide.heroHeadingHtml}</h1>
      <p class="lead">${esc(guide.heroLead)}</p>
    </div>
  </section>

  <section class="guide-body">
    <div class="wrap">
      ${guide.bodyHtml.trim()}

      <div class="guide-cta">
        <h2>${guide.ctaHeadingHtml}</h2>
        <p>${esc(guide.ctaCopy)}</p>
        <div class="row">
          <a class="btn" href="../../#rooms">See rooms &amp; rates</a>
          <a class="btn ghost" href="${esc(ctaWaHref)}" target="_blank" rel="noopener">WhatsApp the desk</a>
        </div>
      </div>

      <p class="guide-next">${esc(guide.nextIntro)} <a href="${esc(guide.nextHref)}">${esc(guide.nextLabel)}</a></p>
    </div>
  </section>
</main>

<footer class="site-footer">
  <div class="wrap">
    <div class="foot-grid">
      <div>
        <div class="brand">${esc(HOTEL_CONFIG.brandName)}</div>
        <p>Mountain hospitality in the pines above Abbottabad.</p>
        <p class="foot-contact">${esc(HOTEL_CONFIG.address)}<br>
        <a href="tel:${esc(HOTEL_CONFIG.phoneHref)}">${esc(HOTEL_CONFIG.phoneDisplay)}</a> · <a href="tel:${esc(HOTEL_CONFIG.landlineHref)}">${esc(HOTEL_CONFIG.landlineDisplay)}</a><br>
        <a href="mailto:${esc(HOTEL_CONFIG.email)}">${esc(HOTEL_CONFIG.email)}</a></p>
      </div>
      <div>
        <h4>Hotel</h4>
        <a href="../../#rooms">Rooms &amp; rates</a>
        <a href="../../#offers">Offers &amp; packages</a>
        <a href="../../#dining">DinX Restaurant</a>
        <a href="../../#meetings">Meetings &amp; events</a>
      </div>
      <div>
        <h4>Guides</h4>
        <a href="../thandiani-travel-guide/">The road to Thandiani</a>
        <a href="../best-time-to-visit-thandiani/">Best time to visit Thandiani</a>
        <a href="../../#location">Location &amp; FAQ</a>
      </div>
      <div>
        <h4>Book</h4>
        <a href="../../#book">Check availability</a>
        <a href="${esc(generalWaHref)}" target="_blank" rel="noopener">WhatsApp the hotel</a>
      </div>
    </div>
    <div class="foot-base">
      <span>© 2026 ${esc(HOTEL_CONFIG.fullName)} · Thandiani, Abbottabad.</span>
      <span>${esc(HOTEL_CONFIG.regionLabel)}</span>
    </div>
  </div>
</footer>

<nav class="mobile-bar" aria-label="Quick booking">
  <a class="btn ghost" href="tel:${esc(HOTEL_CONFIG.phoneHref)}">Call</a>
  <a class="btn" href="${esc(mobileWaHref)}" target="_blank" rel="noopener">WhatsApp</a>
  <a class="btn ghost" href="../../#rooms">Rates</a>
</nav>

<script type="module" src="../../src/guide.js"></script>
</body>
</html>
`;
}

function buildAll() {
  fs.writeFileSync(path.join(ROOT, 'index.html'), renderHomepage(), 'utf8');
  console.log('Generated index.html');

  for (const guide of GUIDES) {
    const outPath = path.join(ROOT, 'guides', guide.slug, 'index.html');
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, renderGuidePage(guide), 'utf8');
    console.log(`Generated guides/${guide.slug}/index.html`);
  }
}

buildAll();
