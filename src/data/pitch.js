// @ts-check

/**
 * Isolated pitch-mode content (?pitch=1) so guest page payloads stay clean.
 */

export const PITCH_NOTES = [
  {
    anchor: '#top .hero-inner',
    num: '1',
    title: 'A clear hero — the hotel itself, nothing in the way.',
    text: 'It opens on Grand Montis by day: terraced gardens, flowers, red roofs and the glass lift tower, not a stock ridge. No form, no effects — one promise and two actions. Booking lives with the rooms below, where dates + room go straight into a pre-filled WhatsApp enquiry, every tap tracked.',
  },
  {
    anchor: '.intro > div:last-child',
    num: '2',
    title: 'Positioning before decoration.',
    text: "One promise — “the quiet escape” — repeated everywhere. The current site's “refined comfort / elegant interiors” could describe any hotel in Pakistan; this copy could only describe Grand Montis.",
  },
  {
    anchor: '#rooms > .wrap',
    num: '3',
    title: 'The hotel’s real published rates, finally selling.',
    text: 'Standard Rs 9,500 · Deluxe Rs 14,500 · Royal Suite Rs 9,000 (was Rs 22,000) · Family Executive Rs 28,000 — with adult/child occupancy on every card. The current site even shows the Royal Suite as “-144% Off”; here the maths is right (59% saved) and every card ends in a booking enquiry.',
  },
  {
    anchor: '.direct .grid > div:first-child',
    num: '4',
    title: 'Direct-booking perks must be honourable.',
    text: "Final perks are agreed with the hotel (best rate, breakfast, late checkout) — only what staff can actually deliver, stated plainly. That's what moves guests off OTAs.",
  },
  {
    anchor: '#film .film-stage',
    num: '▶',
    title: "The hotel's own film, turned into the scroll.",
    text: 'No stock footage — this is Grand Montis itself, scrubbed frame by frame as the guest scrolls, with chapters that end in a booking action. It proves the property before the scrollable 3D model sells the experience.',
  },
  {
    anchor: '#ptourStage',
    num: '◐',
    title: 'A true 3D render of the hotel.',
    text: 'Every block is modelled from the photographs and aerials — upper terrace block, centre block with its red hip roof, turret and dormer, four-storey right wing with glass gable, freestanding checkered glass lift, lower terrace building, lawns, statues, gazebos, stone terraces and the pine hill — then lit day to dusk to night as the guest scrolls. Drag to look around; exploded view lifts every roof.',
    extraClass: 'ptour-note',
  },
  {
    anchor: '#dining .split > div:last-child',
    num: '5',
    title: 'Real photography only.',
    text: "Room and dining photos on this concept are Grand Montis's own. The final build budgets one proper shoot — dawn mist, terrace, bonfire at night — worth more than any plugin.",
  },
  {
    anchor: '#experiences > .wrap',
    num: '6',
    title: 'Experiences are packages waiting to happen.',
    text: 'Bonfire + dinner + Royal Suite is a honeymoon product; trekking + family suite is a weekend product. The offers section below turns moments into priced packages.',
  },
  {
    anchor: '#facilities > .wrap',
    num: '11',
    title: 'Nothing from the current site is lost.',
    text: "All ten facilities from grandmontishotel.com and its social pages are here — now as picture cards shot from the hotel's own film and photographs, so guests see the suite, the dining room and the lawns instead of reading a diamond-bullet list.",
  },
  {
    anchor: '#offers > .wrap',
    num: '7',
    title: 'An offers page the hotel controls.',
    text: "The audit found agents selling a PKR 79,999 couple package while the hotel's own site had no offers page at all. Phase 2 prices packages with transparent room-rate maths only (2 × published rate); meals/bonfire/late checkout stay ask-the-desk until the hotel confirms inclusions.",
  },
  {
    anchor: '#meetings .split > div:first-child',
    num: '12',
    title: 'Events are the highest-value bookings.',
    text: 'One wedding or retreat fills the house. The current site buries meetings on a thin page; here it gets a homepage section, an enquiry path, and the Corporate Retreat package above it — three doors into the same sale.',
  },
  {
    anchor: '#location .review-band',
    num: '8',
    title: 'Trust, honestly.',
    text: 'A nearby competitor shows 4.6★ from 822 reviews. Closing that gap starts with showing real reviews and asking every happy guest — the system is part of the build, the quotes are never fabricated.',
  },
  {
    anchor: '#location > .wrap',
    num: '9',
    title: 'The location page is a conversion page.',
    text: "Every unanswered “how is the road?” on Facebook is a booking that didn't happen. Honest road guidance + WhatsApp directions turn hesitation into arrivals.",
  },
  {
    anchor: '#about .about-grid > div:last-child',
    num: '14',
    title: 'About, company, vision, mission — all kept.',
    text: 'Every word of the current About page is here, structured to read instead of scroll past. Vision/Mission were empty accordions on the live site; draft copy is supplied for the owner to approve or replace.',
  },
  {
    anchor: '#contact .community-grid > div:first-child',
    num: '13',
    title: 'The community list is an owned channel.',
    text: 'The current site asks guests to “join our community” with nowhere to join. Here the list captures past guests for seasonal offers — repeat bookings that cost no commission at all. Stories double as the SEO content the audit found missing.',
  },
  {
    anchor: '.final > .wrap',
    num: '10',
    title: 'One action, everywhere.',
    text: 'Hero, rooms, offers, footer, sticky mobile bar — every path leads to the same tracked enquiry. That focus is what makes this a booking machine instead of a brochure.',
    extraClass: 'note-centered',
  },
];

export const PITCH_STEPS = [
  {
    sel: '#top',
    title: 'The hook — a clear hero, not a brochure',
    text: '“Above the crowds. In the pines.” The real hotel, one promise, two actions — no form, no clutter. Booking sits with the rooms, where dates turn into a pre-filled WhatsApp enquiry. Today guests leave to ask “rent per day?” on Facebook — this page answers before they ask.',
  },
  {
    sel: '#film',
    film: true,
    title: 'The real hotel — scroll the film',
    text: 'This is Grand Montis’ own film, scrubbed by the scroll: aerial arrival, the sign and glass lift, DinX, the lawns at dusk, rooms, mist over the ridge, breakfast above the clouds. No stock footage, no brochure words — the property sells itself, chapter by chapter, and ends on “Dine above the clouds” with a booking action.',
  },
  {
    sel: '#tour',
    tour: true,
    title: 'The hotel in 3D — day to night',
    text: 'Guests scroll and the camera travels around a true 3D model of the hotel, built feature by feature from its photographs — terraced gardens, the checkered glass lift, balconies and rooms, into dusk, ending on the whole property lit at night. Drag to look around, switch Day/Dusk/Night live, even lift the roofs in exploded view. It still ends in a booking action.',
  },
  {
    sel: '#rooms',
    title: 'Rooms that sell themselves',
    text: 'The hotel’s real published rates on every card — Standard Rs 9,500, Deluxe Rs 14,500, Royal Suite Rs 9,000 special (was Rs 22,000, “-144% Off” bug fixed to 59%), Family Executive Rs 28,000 — with adult/child occupancy. Tap “View room” for the room page in miniature.',
  },
  {
    sel: '#facilities',
    title: 'Every feature from the current site — covered',
    text: 'Nothing is lost in the redesign: Register/Sign in, About/Company/Vision/Mission, Blog, snooker room, high-speed Wi-Fi, 24/7 room service, meeting spaces, complimentary parking, DinX signature dining, join-our-community, the Get-in-Touch form, cookie consent and both real phone numbers. Each one rewritten to sell, with an enquiry path attached.',
  },
  {
    sel: '#demo',
    title: 'The owner runs it — no code, no agency',
    text: 'Change a rate live and watch the guest estimate move. Then the commission maths: every booking shifted from an agent to direct keeps that commission in the hotel. This report is the renewal argument.',
  },
  {
    sel: '#pitch',
    title: 'Why rebuild — the audit',
    text: 'Reachability 3/10, booking 2/10, SEO 2/10, trust 3/10. Agents already sell Grand Montis packages the hotel never listed. The hotel is sellable; the website is not.',
  },
  {
    sel: '.tier-grid',
    title: 'Investment — Signature is the anchor',
    text: 'Essential $1,500, Premium $2,500, Signature $3,500 — and the 3D model tour, hotel scroll film, owner console and ROI reporting only live in Signature. Six weeks from hosting fix to launch.',
  },
  {
    sel: '.final',
    title: 'The close',
    text: '“Verify the hosting. Approve the concept. Start taking direct bookings.” One action everywhere on the page, every tap counted — that focus is what makes the Signature build pay for itself.',
  },
];

export const PITCH_AUDIT_SCORES = [
  { label: 'Reachability', value: '3/10', pct: 30 },
  { label: 'Booking path', value: '2/10', pct: 20 },
  { label: 'SEO', value: '2/10', pct: 20 },
  { label: 'Trust & reviews', value: '3/10', pct: 30 },
];

export const PITCH_TIERS = [
  {
    name: 'Essential',
    price: '$1,500',
    featured: false,
    items: [
      'New homepage + rooms, dining, location',
      'WhatsApp booking funnel',
      'Rates & offers pages',
      'SEO foundations + redirects',
    ],
    ctaLabel: 'Start with Essential →',
    tierValue: 'Essential ($1,500)',
  },
  {
    name: 'Premium',
    price: '$2,500',
    featured: false,
    items: [
      'Everything in Essential',
      'Individual room pages + gallery',
      'Packages & seasonal offers engine',
      'Reviews system + analytics report',
    ],
    ctaLabel: 'Start with Premium →',
    tierValue: 'Premium ($2,500)',
  },
  {
    name: 'Signature',
    price: '$3,500',
    featured: true,
    badge: 'This demo',
    items: [
      'Everything in Premium',
      '3D model tour, day to night + hotel scroll film',
      'Owner console — rates & offers, no code',
      'Direct-booking perks + ROI reporting',
      'Photo-shoot art direction',
    ],
    ctaLabel: 'Build the Signature site',
    tierValue: 'Signature ($3,500)',
  },
];

export const PITCH_TIMELINE = [
  { week: 'Week 1', task: 'Verify hosting reachability, lock rates & room names' },
  { week: 'Week 2', task: 'Copy, sitemap & design system' },
  { week: 'Week 3', task: 'Photo shoot on the ridge' },
  { week: 'Week 4', task: 'Build: pages, booking, 3D tour' },
  { week: 'Week 5', task: 'Owner console, SEO, redirects' },
  { week: 'Week 6', task: 'Staff training & launch' },
];
